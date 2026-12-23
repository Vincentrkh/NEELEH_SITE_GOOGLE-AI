import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS } from "@/lib/permissions";
import {
  hasProductionAccess,
  validateProductionAssignee,
} from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminTaskUpdateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string; taskId: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (
    !hasProductionAccess(user, [
      PERMISSIONS.PRODUCTION_TASK_ASSIGN,
      PERMISSIONS.PRODUCTION_PROJECT_MANAGE,
      PERMISSIONS.PRODUCTION_MANAGE,
    ])
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: projectId, taskId } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminTaskUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const now = new Date();

  try {
    const result = await withProductionSchema(() =>
      db.$transaction(async (tx) => {
        const existing = await tx.productionTask.findFirst({
          where: { id: taskId, projectId },
          include: {
            project: { select: { companyId: true, sourceRequestId: true } },
          },
        });
        if (!existing) return { status: 404 as const, error: "Task not found." };

        if (input.assigneeId !== undefined && input.assigneeId) {
          const check = await validateProductionAssignee(tx, input.assigneeId);
          if (!check.ok) {
            return { status: 400 as const, error: check.reason, code: check.code };
          }
        }

        const data: Record<string, unknown> = {};
        if (input.title !== undefined) data.title = input.title;
        if (input.description !== undefined) data.description = input.description || null;
        if (input.priority !== undefined) data.priority = input.priority;
        if (input.assigneeId !== undefined) data.assigneeId = input.assigneeId || null;
        if (input.estimatedHours !== undefined) data.estimatedHours = input.estimatedHours;
        if (input.actualHours !== undefined) data.actualHours = input.actualHours;
        if (input.deadlineAt !== undefined) {
          data.deadlineAt = input.deadlineAt ? new Date(input.deadlineAt) : null;
        }
        if (input.status !== undefined) {
          data.status = input.status;
          data.completedAt = input.status === "COMPLETED" ? now : null;
        }
        if (input.archived === true) data.archivedAt = now;
        if (input.archived === false) data.archivedAt = null;

        if (Object.keys(data).length === 0) {
          return { status: 200 as const, task: existing };
        }

        const updated = await tx.productionTask.update({
          where: { id: taskId },
          data,
          include: { assignee: { select: { id: true, name: true, nameEn: true } } },
        });

        await tx.productionActivity.create({
          data: {
            projectId,
            companyId: existing.project.companyId,
            requestId: existing.project.sourceRequestId,
            actorId: user.id,
            kind: "TASK_UPDATED",
            fromStatus: existing.status,
            toStatus: updated.status,
            message: `Task "${updated.title}" updated (${existing.status} → ${updated.status}).`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.task.updated",
          entityType: "ProductionTask",
          entityId: taskId,
          before: { status: existing.status, assigneeId: existing.assigneeId },
          after: { status: updated.status, assigneeId: updated.assigneeId },
        });

        return { status: 200 as const, task: updated };
      }),
    );

    if (result.status !== 200) {
      return NextResponse.json(
        {
          ok: false,
          error: result.error,
          ...("code" in result && result.code ? { code: result.code } : {}),
        },
        { status: result.status },
      );
    }
    return NextResponse.json({ ok: true, task: result.task });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/projects/[id]/tasks/[taskId] PATCH]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
