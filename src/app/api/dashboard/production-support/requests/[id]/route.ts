import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { canTransitionProductionStatus } from "@/lib/domain/production-support";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import {
  listEligibleProductionAssignees,
  validateProductionAssignee,
} from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminRequestUpdateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const canView =
    user.roles.includes("ADMIN") ||
    hasPermission(user.permissions, PERMISSIONS.PRODUCTION_VIEW);
  if (!canView) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
  }

  try {
    const [request, staff] = await withProductionSchema(() =>
      Promise.all([
        db.productionRequest.findUnique({
          where: { id },
          include: {
            lead: true,
            company: true,
            contact: true,
            project: {
              select: {
                id: true,
                projectCode: true,
                title: true,
                status: true,
                acceptedProposalId: true,
                budgetAmount: true,
                currency: true,
              },
            },
            assignedTo: { select: { id: true, name: true, nameEn: true, email: true } },
            proposals: {
              where: { archivedAt: null },
              orderBy: [{ version: "desc" }, { createdAt: "desc" }],
              include: {
                createdBy: { select: { id: true, name: true, nameEn: true } },
                project: { select: { id: true, projectCode: true, status: true } },
                revisions: {
                  orderBy: { revisionNumber: "desc" },
                  include: {
                    createdBy: { select: { id: true, name: true, nameEn: true } },
                  },
                },
              },
            },
            activities: {
              orderBy: { createdAt: "desc" },
              include: {
                actor: { select: { id: true, name: true, nameEn: true } },
              },
            },
          },
        }),
        listEligibleProductionAssignees(db),
      ]),
    );

    if (!request) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, request, staff });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: 503 },
      );
    }
    console.error("[dashboard/production-support/requests/[id] GET]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const canManage =
    user.roles.includes("ADMIN") ||
    hasPermission(user.permissions, PERMISSIONS.PRODUCTION_MANAGE);
  if (!canManage) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminRequestUpdateSchema.safeParse(body);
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
        const existing = await tx.productionRequest.findUnique({ where: { id } });
        if (!existing) {
          return { status: 404 as const, error: "Request not found" };
        }

        const updateData: Record<string, unknown> = {};
        const activities: Array<{
          requestId: string;
          leadId: string;
          companyId: string | null;
          contactId: string | null;
          actorId: string;
          kind: string;
          message: string;
          fromStatus?: string;
          toStatus?: string;
        }> = [];

        if (input.workflowStatus && input.workflowStatus !== existing.workflowStatus) {
          const check = canTransitionProductionStatus(
            existing.workflowStatus,
            input.workflowStatus,
          );
          if (!check.ok) {
            return {
              status: 409 as const,
              error: check.reason || "Invalid status transition.",
            };
          }
          updateData.workflowStatus = input.workflowStatus;
          activities.push({
            requestId: id,
            leadId: existing.leadId,
            companyId: existing.companyId,
            contactId: existing.contactId,
            actorId: user.id,
            kind: "STATUS_CHANGE",
            message: input.note?.trim()
              ? `Status changed from ${existing.workflowStatus} to ${input.workflowStatus}. Note: ${input.note.trim()}`
              : `Status changed from ${existing.workflowStatus} to ${input.workflowStatus}.`,
            fromStatus: existing.workflowStatus,
            toStatus: input.workflowStatus,
          });
        } else if (input.note?.trim()) {
          activities.push({
            requestId: id,
            leadId: existing.leadId,
            companyId: existing.companyId,
            contactId: existing.contactId,
            actorId: user.id,
            kind: "NOTE",
            message: input.note.trim(),
          });
        }

        if (input.assignedToId !== undefined) {
          const nextAssigneeId = input.assignedToId || null;
          if (nextAssigneeId) {
            const check = await validateProductionAssignee(tx, nextAssigneeId);
            if (!check.ok) {
              return {
                status: 400 as const,
                error: check.reason,
                code: check.code,
              };
            }
            if (nextAssigneeId !== existing.assignedToId) {
              activities.push({
                requestId: id,
                leadId: existing.leadId,
                companyId: existing.companyId,
                contactId: existing.contactId,
                actorId: user.id,
                kind: "ASSIGNMENT_CHANGE",
                message: `Assigned to ${check.user.name}.`,
              });
            }
          } else if (existing.assignedToId) {
            activities.push({
              requestId: id,
              leadId: existing.leadId,
              companyId: existing.companyId,
              contactId: existing.contactId,
              actorId: user.id,
              kind: "ASSIGNMENT_CHANGE",
              message: "Assignee cleared.",
            });
          }
          updateData.assignedToId = nextAssigneeId;
        }

        if (input.technicalRequirements !== undefined) {
          updateData.technicalRequirements = input.technicalRequirements || null;
        }
        if (input.estimatedWorkScope !== undefined) {
          updateData.estimatedWorkScope = input.estimatedWorkScope;
        }
        if (input.expectedDeadline !== undefined) {
          updateData.expectedDeadline = input.expectedDeadline
            ? new Date(input.expectedDeadline)
            : null;
        }

        const updated =
          Object.keys(updateData).length > 0
            ? await tx.productionRequest.update({
                where: { id },
                data: updateData,
                include: {
                  assignedTo: { select: { id: true, name: true, nameEn: true } },
                },
              })
            : await tx.productionRequest.findUnique({
                where: { id },
                include: {
                  assignedTo: { select: { id: true, name: true, nameEn: true } },
                },
              });

        for (const act of activities) {
          await tx.productionActivity.create({ data: act });
        }

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.request.updated",
          entityType: "ProductionRequest",
          entityId: id,
          before: {
            workflowStatus: existing.workflowStatus,
            assignedToId: existing.assignedToId,
          },
          after: {
            ...updateData,
            ...(input.note?.trim() ? { noteAdded: true } : {}),
          },
        });

        return { status: 200 as const, request: updated };
      }),
    );

    if (result.status !== 200) {
      return NextResponse.json(
        {
          error: result.error,
          ...("code" in result && result.code ? { code: result.code } : {}),
        },
        { status: result.status },
      );
    }

    return NextResponse.json({ ok: true, request: result.request });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: 503 },
      );
    }
    console.error("[dashboard/production-support/requests/[id] PATCH]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
