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
import { adminDeliverableUpdateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string; deliverableId: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (
    !hasProductionAccess(user, [
      PERMISSIONS.PRODUCTION_PROJECT_MANAGE,
      PERMISSIONS.PRODUCTION_QC_REVIEW,
      PERMISSIONS.PRODUCTION_MANAGE,
    ])
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: projectId, deliverableId } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminDeliverableUpdateSchema.safeParse(body);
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
        const existing = await tx.productionDeliverable.findFirst({
          where: { id: deliverableId, projectId },
          include: {
            project: { select: { companyId: true, sourceRequestId: true } },
          },
        });
        if (!existing) return { status: 404 as const, error: "Deliverable not found." };

        const data: Record<string, unknown> = {};
        if (input.title !== undefined) data.title = input.title;
        if (input.fileFormat !== undefined) data.fileFormat = input.fileFormat;
        if (input.specification !== undefined) data.specification = input.specification || null;
        if (input.revisionLabel !== undefined) data.revisionLabel = input.revisionLabel;
        if (input.required !== undefined) data.required = input.required;
        if (input.clientVisible !== undefined) data.clientVisible = input.clientVisible;
        if (input.reviewNotes !== undefined) data.reviewNotes = input.reviewNotes || null;
        if (input.submittedAt !== undefined) {
          data.submittedAt = input.submittedAt ? new Date(input.submittedAt) : null;
        }
        if (input.clientAcceptedAt !== undefined) {
          data.clientAcceptedAt = input.clientAcceptedAt
            ? new Date(input.clientAcceptedAt)
            : null;
        }
        if (input.qcStatus !== undefined) {
          if (
            (input.qcStatus === "APPROVED" || input.qcStatus === "CHANGES_REQUESTED") &&
            !hasProductionAccess(user, [
              PERMISSIONS.PRODUCTION_QC_REVIEW,
              PERMISSIONS.PRODUCTION_MANAGE,
            ])
          ) {
            return {
              status: 403 as const,
              error: "QC approval/rejection requires production.qc.review permission.",
            };
          }
          data.qcStatus = input.qcStatus;
          if (input.qcStatus === "APPROVED") {
            data.approvedAt = now;
            data.reviewedAt = now;
            data.reviewerId = user.id;
          } else if (input.qcStatus === "CHANGES_REQUESTED") {
            data.approvedAt = null;
            data.reviewedAt = now;
            data.reviewerId = user.id;
          }
        }
        if (input.archived === true) data.archivedAt = now;
        if (input.archived === false) data.archivedAt = null;

        if (Object.keys(data).length === 0) {
          return { status: 200 as const, deliverable: existing };
        }

        const updated = await tx.productionDeliverable.update({
          where: { id: deliverableId },
          data,
        });

        await tx.productionActivity.create({
          data: {
            projectId,
            companyId: existing.project.companyId,
            requestId: existing.project.sourceRequestId,
            actorId: user.id,
            kind: "DELIVERABLE_UPDATED",
            fromStatus: existing.qcStatus,
            toStatus: updated.qcStatus,
            message: `Deliverable "${updated.title}" updated (${existing.qcStatus} → ${updated.qcStatus}).`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.deliverable.updated",
          entityType: "ProductionDeliverable",
          entityId: deliverableId,
          before: { qcStatus: existing.qcStatus, required: existing.required },
          after: { qcStatus: updated.qcStatus, required: updated.required },
        });

        return { status: 200 as const, deliverable: updated };
      }),
    );

    if (result.status !== 200) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, deliverable: result.deliverable });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/projects/[id]/deliverables/[deliverableId] PATCH]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
