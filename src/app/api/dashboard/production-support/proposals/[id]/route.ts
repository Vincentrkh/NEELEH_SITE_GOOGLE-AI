import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { canTransitionProposalStatus } from "@/lib/domain/production-support";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import {
  adminProposalArchiveSchema,
  adminProposalUpdateSchema,
} from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const canManageProposal =
    user.roles.includes("ADMIN") ||
    hasPermission(user.permissions, PERMISSIONS.PRODUCTION_PROPOSAL_MANAGE);
  if (!canManageProposal) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid proposal ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminProposalUpdateSchema.safeParse(body);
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
        const existing = await tx.productionProposal.findUnique({
          where: { id },
          include: {
            request: { select: { leadId: true, companyId: true, contactId: true } },
          },
        });
        if (!existing) {
          return { status: 404 as const, error: "Proposal not found" };
        }
        if (existing.archivedAt) {
          return { status: 409 as const, error: "Archived proposals cannot be modified." };
        }

        const isTerminal = ["ACCEPTED", "REJECTED", "EXPIRED", "VOIDED"].includes(existing.status);
        const commercialChangeRequested =
          input.estimatedHours !== undefined ||
          input.proposedPrice !== undefined ||
          input.currency !== undefined ||
          input.scope !== undefined ||
          input.deliverables !== undefined ||
          input.deadline !== undefined;

        if (isTerminal && (commercialChangeRequested || (input.status && input.status !== existing.status))) {
          return {
            status: 409 as const,
            error: `Proposal in terminal status ${existing.status} cannot be modified.`,
          };
        }

        if (input.status !== undefined && input.status !== existing.status) {
          if (input.status === "ACCEPTED") {
            return {
              status: 409 as const,
              error:
                "Direct status change to ACCEPTED is not allowed. Use POST /proposals/[id]/accept to atomically accept and create the project.",
            };
          }
          if (input.status === "VOIDED") {
            return {
              status: 409 as const,
              error:
                "Direct status change to VOIDED is not allowed. Use POST /proposals/[id]/void with a required reason.",
            };
          }
          const transition = canTransitionProposalStatus(existing.status, input.status);
          if (!transition.ok) {
            return {
              status: 409 as const,
              error: transition.reason || "Invalid proposal status transition.",
            };
          }
        }

        const data: Record<string, unknown> = {};
        if (input.estimatedHours !== undefined) data.estimatedHours = input.estimatedHours;
        if (input.proposedPrice !== undefined) data.proposedPrice = input.proposedPrice;
        if (input.currency !== undefined) data.currency = input.currency;
        if (input.scope !== undefined) data.scope = input.scope;
        if (input.deliverables !== undefined) data.deliverables = input.deliverables;
        if (input.deadline !== undefined) {
          data.deadline = input.deadline ? new Date(input.deadline) : null;
        }
        if (input.status !== undefined) {
          data.status = input.status;
          if (input.status === "SENT" && !existing.sentAt) {
            data.sentAt = now;
          }
          if (
            (input.status === "ACCEPTED" || input.status === "REJECTED") &&
            !existing.respondedAt
          ) {
            data.respondedAt = now;
          }
        }

        if (Object.keys(data).length === 0) {
          return { status: 200 as const, proposal: existing };
        }

        const nextSnapshot = {
          estimatedHours:
            input.estimatedHours !== undefined ? input.estimatedHours : existing.estimatedHours,
          proposedPrice:
            input.proposedPrice !== undefined ? input.proposedPrice : existing.proposedPrice,
          currency: input.currency !== undefined ? input.currency : existing.currency,
          scope: input.scope !== undefined ? input.scope : existing.scope,
          deliverables:
            input.deliverables !== undefined ? input.deliverables : existing.deliverables,
          deadline:
            input.deadline !== undefined
              ? input.deadline
                ? new Date(input.deadline)
                : null
              : existing.deadline,
          statusSnapshot: input.status !== undefined ? input.status : existing.status,
        };

        const revAgg = await tx.productionProposalRevision.aggregate({
          where: { proposalId: id },
          _max: { revisionNumber: true },
        });
        const nextRevisionNumber = (revAgg._max.revisionNumber ?? 0) + 1;

        const revision = await tx.productionProposalRevision.create({
          data: {
            proposalId: id,
            revisionNumber: nextRevisionNumber,
            estimatedHours: nextSnapshot.estimatedHours,
            proposedPrice: nextSnapshot.proposedPrice,
            currency: nextSnapshot.currency,
            scope: nextSnapshot.scope,
            deliverables: nextSnapshot.deliverables,
            deadline: nextSnapshot.deadline,
            statusSnapshot: nextSnapshot.statusSnapshot,
            changeSummary:
              input.changeSummary?.trim() ||
              `Updated proposal (${existing.status} → ${nextSnapshot.statusSnapshot})`,
            createdById: user.id,
          },
        });

        data.currentRevisionId = revision.id;

        const row = await tx.productionProposal.update({
          where: { id },
          data,
          include: {
            createdBy: { select: { id: true, name: true, nameEn: true } },
            revisions: { orderBy: { revisionNumber: "desc" }, take: 5 },
          },
        });

        await tx.productionActivity.create({
          data: {
            requestId: existing.requestId,
            leadId: existing.request.leadId,
            companyId: existing.request.companyId,
            contactId: existing.request.contactId,
            proposalId: existing.id,
            actorId: user.id,
            kind: "PROPOSAL_UPDATED",
            fromStatus: existing.status,
            toStatus: row.status,
            message: `Proposal ${existing.proposalNumber} (v${existing.version}, rev #${nextRevisionNumber}) updated (${row.status}).`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.proposal.updated",
          entityType: "ProductionProposal",
          entityId: id,
          before: {
            status: existing.status,
            proposedPrice: existing.proposedPrice,
            revisionId: existing.currentRevisionId,
          },
          after: {
            status: row.status,
            proposedPrice: row.proposedPrice,
            revisionId: revision.id,
            revisionNumber: nextRevisionNumber,
          },
        });

        return { status: 200 as const, proposal: row };
      }),
    );

    if (result.status !== 200) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ ok: true, proposal: result.proposal });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: 503 },
      );
    }
    if (
      err &&
      typeof err === "object" &&
      (err as { code?: unknown }).code === "P2002"
    ) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Another active (non-archived) proposal for this request is already ACCEPTED.",
          code: "DUPLICATE_ACCEPTED_PROPOSAL",
        },
        { status: 409 },
      );
    }
    console.error("[dashboard/production-support/proposals/[id] PATCH]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}

/**
 * Safe archival replaces unrestricted hard deletion of commercial proposals.
 * Preserves the proposal row, all immutable revisions, activity timeline, and audit trail.
 */
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const canManageProposal =
    user.roles.includes("ADMIN") ||
    hasPermission(user.permissions, PERMISSIONS.PRODUCTION_PROPOSAL_MANAGE);
  if (!canManageProposal) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid proposal ID" }, { status: 400 });
  }

  let archiveReason = "Archived by authorized CRM user.";
  try {
    const rawBody = await req.text();
    if (rawBody.trim()) {
      const parsed = adminProposalArchiveSchema.safeParse(JSON.parse(rawBody));
      if (parsed.success && parsed.data.reason) {
        archiveReason = parsed.data.reason;
      }
    }
  } catch {
    // Allow DELETE with no body for existing client compatibility
  }

  const now = new Date();

  try {
    const result = await withProductionSchema(() =>
      db.$transaction(async (tx) => {
        const existing = await tx.productionProposal.findUnique({
          where: { id },
          include: {
            request: { select: { leadId: true, companyId: true, contactId: true } },
          },
        });
        if (!existing) {
          return { status: 404 as const, error: "Proposal not found" };
        }
        if (existing.archivedAt) {
          return { status: 409 as const, error: "Proposal is already archived." };
        }
        if (existing.status === "ACCEPTED") {
          return {
            status: 409 as const,
            error: "Accepted proposals cannot be archived or deleted.",
          };
        }
        if (existing.status === "SENT") {
          return {
            status: 409 as const,
            error:
              "SENT proposals cannot be archived directly. Use POST /proposals/[id]/void with a reason to preserve commercial history.",
          };
        }

        const archived = await tx.productionProposal.update({
          where: { id },
          data: {
            archivedAt: now,
            archiveReason,
          },
        });

        await tx.productionActivity.create({
          data: {
            requestId: existing.requestId,
            leadId: existing.request.leadId,
            companyId: existing.request.companyId,
            contactId: existing.request.contactId,
            proposalId: existing.id,
            actorId: user.id,
            kind: "PROPOSAL_ARCHIVED",
            message: `Proposal ${existing.proposalNumber} (v${existing.version}) archived. Reason: ${archiveReason}`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.proposal.archived",
          entityType: "ProductionProposal",
          entityId: id,
          before: {
            proposalNumber: existing.proposalNumber,
            requestId: existing.requestId,
            status: existing.status,
            archivedAt: null,
          },
          after: {
            archivedAt: now.toISOString(),
            archiveReason,
          },
        });

        return { status: 200 as const, proposal: archived };
      }),
    );

    if (result.status !== 200) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ ok: true, archived: true, proposal: result.proposal });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: 503 },
      );
    }
    console.error("[dashboard/production-support/proposals/[id] DELETE]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
