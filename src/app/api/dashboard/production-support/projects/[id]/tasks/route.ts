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
import { adminTaskCreateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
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

  const { id: projectId } = await context.params;
  if (!projectId || projectId.length > 80) {
    return NextResponse.json({ error: "Invalid project ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminTaskCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  const input = parsed.data;

  try {
    const result = await withProductionSchema(() =>
      db.$transaction(async (tx) => {
        const project = await tx.productionProject.findUnique({
          where: { id: projectId },
          select: { id: true, companyId: true, sourceRequestId: true, projectCode: true },
        });
        if (!project) return { status: 404 as const, error: "Project not found." };

        if (input.assigneeId) {
          const check = await validateProductionAssignee(tx, input.assigneeId);
          if (!check.ok) {
            return { status: 400 as const, error: check.reason, code: check.code };
          }
        }

        const task = await tx.productionTask.create({
          data: {
            projectId,
            title: input.title,
            description: input.description || null,
            priority: input.priority,
            assigneeId: input.assigneeId || null,
            estimatedHours: input.estimatedHours,
            actualHours: input.actualHours,
            deadlineAt: input.deadlineAt ? new Date(input.deadlineAt) : null,
            status: input.status,
            completedAt: input.status === "COMPLETED" ? new Date() : null,
          },
          include: { assignee: { select: { id: true, name: true, nameEn: true } } },
        });

        await tx.productionActivity.create({
          data: {
            projectId,
            companyId: project.companyId,
            requestId: project.sourceRequestId,
            actorId: user.id,
            kind: "TASK_CREATED",
            toStatus: task.status,
            message: `Task "${task.title}" created on ${project.projectCode}.`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.task.created",
          entityType: "ProductionTask",
          entityId: task.id,
          after: { projectId, title: task.title, assigneeId: task.assigneeId, status: task.status },
        });

        return { status: 201 as const, task };
      }),
    );

    if (result.status !== 201) {
      return NextResponse.json(
        {
          ok: false,
          error: result.error,
          ...("code" in result && result.code ? { code: result.code } : {}),
        },
        { status: result.status },
      );
    }
    return NextResponse.json({ ok: true, task: result.task }, { status: 201 });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/projects/[id]/tasks POST]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
