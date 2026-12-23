import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  canMarkProjectDelivered,
  canTransitionProjectStatus,
} from "@/lib/domain/production-support";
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
import { adminProjectUpdateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_VIEW)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid project ID" }, { status: 400 });
  }

  try {
    const project = await withProductionSchema(() =>
      db.productionProject.findUnique({
        where: { id },
        include: {
          company: true,
          primaryContact: true,
          sourceRequest: { select: { id: true, referenceCode: true, workflowStatus: true, softwareAndVersion: true } },
          acceptedProposal: { select: { id: true, proposalNumber: true, proposedPrice: true, currency: true, estimatedHours: true } },
          acceptedRevision: { select: { id: true, revisionNumber: true, scope: true, deliverables: true, statusSnapshot: true } },
          manager: { select: { id: true, name: true, nameEn: true } },
          tasks: {
            where: { archivedAt: null },
            orderBy: { createdAt: "asc" },
            include: { assignee: { select: { id: true, name: true, nameEn: true } } },
          },
          deliverables: {
            where: { archivedAt: null },
            orderBy: { createdAt: "asc" },
            include: { reviewer: { select: { id: true, name: true, nameEn: true } } },
          },
          qcReviews: {
            orderBy: { createdAt: "desc" },
            include: {
              reviewer: { select: { id: true, name: true, nameEn: true } },
              deliverable: { select: { id: true, title: true } },
              task: { select: { id: true, title: true } },
            },
          },
          paymentRecords: {
            orderBy: { createdAt: "desc" },
            include: { recordedBy: { select: { id: true, name: true, nameEn: true } } },
          },
          files: {
            where: { archivedAt: null },
            orderBy: { createdAt: "desc" },
          },
          comms: {
            orderBy: { createdAt: "desc" },
            take: 50,
            include: { sentBy: { select: { id: true, name: true, nameEn: true } } },
          },
          activities: {
            orderBy: { createdAt: "desc" },
            take: 80,
            include: { actor: { select: { id: true, name: true, nameEn: true } } },
          },
        },
      }),
    );

    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
    return NextResponse.json({ ok: true, project });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/projects/[id] GET]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (
    !hasProductionAccess(user, [
      PERMISSIONS.PRODUCTION_PROJECT_MANAGE,
      PERMISSIONS.PRODUCTION_MANAGE,
    ])
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid project ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminProjectUpdateSchema.safeParse(body);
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
        const existing = await tx.productionProject.findUnique({
          where: { id },
          include: {
            deliverables: {
              where: { archivedAt: null },
              select: { title: true, required: true, qcStatus: true, archivedAt: true },
            },
          },
        });
        if (!existing) return { status: 404 as const, error: "Project not found." };

        if (input.managerId !== undefined && input.managerId) {
          const check = await validateProductionAssignee(tx, input.managerId);
          if (!check.ok) {
            return { status: 400 as const, error: check.reason, code: check.code };
          }
        }

        if (input.status !== undefined && input.status !== existing.status) {
          const transition = canTransitionProjectStatus(existing.status, input.status);
          if (!transition.ok) {
            return {
              status: 409 as const,
              error: transition.reason || "Invalid project status transition.",
            };
          }
          if (input.status === "DELIVERED" || input.status === "CLOSED") {
            const gate = canMarkProjectDelivered(existing.deliverables);
            if (!gate.ok) {
              return {
                status: 409 as const,
                error: gate.reason || "Required deliverables must pass QC before delivery.",
                code: "QC_GATE_BLOCKED",
              };
            }
          }
        }

        const data: Record<string, unknown> = {};
        if (input.title !== undefined) data.title = input.title;
        if (input.managerId !== undefined) data.managerId = input.managerId || null;
        if (input.status !== undefined) {
          data.status = input.status;
          if (input.status === "DELIVERED" && !existing.actualDeliveryAt) {
            data.actualDeliveryAt = now;
          }
        }
        if (input.targetDeliveryAt !== undefined) {
          data.targetDeliveryAt = input.targetDeliveryAt
            ? new Date(input.targetDeliveryAt)
            : null;
        }
        if (input.actualDeliveryAt !== undefined) {
          data.actualDeliveryAt = input.actualDeliveryAt
            ? new Date(input.actualDeliveryAt)
            : null;
        }
        if (input.internalNotes !== undefined) {
          data.internalNotes = input.internalNotes || null;
        }

        if (Object.keys(data).length === 0) {
          return { status: 200 as const, project: existing };
        }

        const updated = await tx.productionProject.update({ where: { id }, data });

        await tx.productionActivity.create({
          data: {
            projectId: id,
            requestId: existing.sourceRequestId,
            companyId: existing.companyId,
            contactId: existing.primaryContactId,
            actorId: user.id,
            kind: "PROJECT_UPDATED",
            fromStatus: existing.status,
            toStatus: updated.status,
            message: `Project ${existing.projectCode} updated (${existing.status} → ${updated.status}).`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.project.updated",
          entityType: "ProductionProject",
          entityId: id,
          before: { status: existing.status, managerId: existing.managerId },
          after: { status: updated.status, managerId: updated.managerId },
        });

        return { status: 200 as const, project: updated };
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
    return NextResponse.json({ ok: true, project: result.project });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/projects/[id] PATCH]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
