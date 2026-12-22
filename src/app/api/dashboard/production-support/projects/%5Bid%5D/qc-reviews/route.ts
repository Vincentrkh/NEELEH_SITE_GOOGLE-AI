import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminQcReviewCreateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

/**
 * Records an immutable QC review.
 * - APPROVED: marks linked deliverable APPROVED (approvedAt/reviewedAt/reviewerId) and task COMPLETED.
 * - CHANGES_REQUESTED: returns linked deliverable to CHANGES_REQUESTED and task to REWORK_REQUIRED.
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (
    !hasProductionAccess(user, [
      PERMISSIONS.PRODUCTION_QC_REVIEW,
      PERMISSIONS.PRODUCTION_MANAGE,
    ])
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: projectId } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminQcReviewCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  const input = parsed.data;
  if (!input.deliverableId && !input.taskId) {
    return NextResponse.json(
      { error: "At least one of deliverableId or taskId is required for a QC review." },
      { status: 400 },
    );
  }

  const now = new Date();

  try {
    const result = await withProductionSchema(() =>
      db.$transaction(async (tx) => {
        const project = await tx.productionProject.findUnique({
          where: { id: projectId },
          select: { id: true, companyId: true, sourceRequestId: true, projectCode: true },
        });
        if (!project) return { status: 404 as const, error: "Project not found." };

        if (input.deliverableId) {
          const del = await tx.productionDeliverable.findFirst({
            where: { id: input.deliverableId, projectId },
            select: { id: true },
          });
          if (!del) return { status: 404 as const, error: "Deliverable not found on this project." };
        }

        if (input.taskId) {
          const task = await tx.productionTask.findFirst({
            where: { id: input.taskId, projectId },
            select: { id: true },
          });
          if (!task) return { status: 404 as const, error: "Task not found on this project." };
        }

        const review = await tx.productionQcReview.create({
          data: {
            projectId,
            deliverableId: input.deliverableId || null,
            taskId: input.taskId || null,
            reviewerId: user.id,
            decision: input.decision,
            checklistJson: JSON.stringify(input.checklist),
            notes: input.notes || null,
          },
          include: {
            reviewer: { select: { id: true, name: true, nameEn: true } },
            deliverable: { select: { id: true, title: true } },
            task: { select: { id: true, title: true } },
          },
        });

        if (input.deliverableId) {
          await tx.productionDeliverable.update({
            where: { id: input.deliverableId },
            data: {
              qcStatus: input.decision,
              reviewerId: user.id,
              reviewNotes: input.notes || null,
              reviewedAt: now,
              approvedAt: input.decision === "APPROVED" ? now : null,
            },
          });
        }

        if (input.taskId) {
          await tx.productionTask.update({
            where: { id: input.taskId },
            data: {
              status:
                input.decision === "APPROVED" ? "COMPLETED" : "REWORK_REQUIRED",
              completedAt: input.decision === "APPROVED" ? now : null,
            },
          });
        }

        await tx.productionActivity.create({
          data: {
            projectId,
            companyId: project.companyId,
            requestId: project.sourceRequestId,
            actorId: user.id,
            kind: "QC_REVIEWED",
            toStatus: input.decision,
            message: `QC review recorded (${input.decision})${review.deliverable ? ` for deliverable "${review.deliverable.title}"` : ""}${review.task ? ` / task "${review.task.title}"` : ""}.`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.qc.reviewed",
          entityType: "ProductionQcReview",
          entityId: review.id,
          after: {
            projectId,
            deliverableId: review.deliverableId,
            taskId: review.taskId,
            decision: review.decision,
          },
        });

        return { status: 201 as const, review };
      }),
    );

    if (result.status !== 201) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, review: result.review }, { status: 201 });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/projects/[id]/qc-reviews POST]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
