import type { Prisma, PrismaClient } from "@prisma/client";
import {
  canTransitionProposalStatus,
  generateProductionCode,
} from "@/lib/domain/production-support";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { validateProductionAssignee } from "@/lib/production-support-auth";

type DbLike = PrismaClient;

export type AcceptProposalInput = {
  proposalId: string;
  actorId: string;
  projectTitle?: string;
  managerId?: string | null;
  targetDeliveryAt?: string | null;
  internalNotes?: string | null;
};

export type AcceptProposalResult =
  | {
      ok: true;
      proposal: Prisma.ProductionProposalGetPayload<{
        include: { revisions: true };
      }>;
      project: Prisma.ProductionProjectGetPayload<Record<string, never>>;
      revisionId: string;
    }
  | {
      ok: false;
      status: 400 | 404 | 409;
      error: string;
      code: string;
    };

/**
 * Atomically accepts a SENT proposal and provisions exactly ONE ProductionProject.
 * Everything runs inside a single Prisma transaction:
 *   1. Validate managerId (if provided) is eligible staff (never STUDENT).
 *   2. Verify proposal exists, is not archived, is in SENT status, and no project exists for the request.
 *   3. Create an immutable ACCEPTED ProductionProposalRevision snapshot.
 *   4. Update ProductionProposal -> ACCEPTED (protected by partial unique index ProductionProposal_one_accepted_per_request).
 *   5. Create ProductionProject linked to acceptedProposalId (unique) and sourceRequestId (unique).
 *   6. Transition request -> APPROVED and lead -> CONVERTED / WON (recording convertedAt if unset).
 *   7. Log ProductionActivity entries and AuditLog inside the same transaction.
 */
export async function acceptProposalAtomically(
  client: DbLike,
  input: AcceptProposalInput,
): Promise<AcceptProposalResult> {
  const now = new Date();

  try {
    return await client.$transaction(async (tx) => {
      const existing = await tx.productionProposal.findUnique({
        where: { id: input.proposalId },
        include: {
          request: {
            include: {
              lead: true,
              project: { select: { id: true, projectCode: true } },
            },
          },
          project: { select: { id: true, projectCode: true } },
        },
      });

      if (!existing) {
        return {
          ok: false as const,
          status: 404 as const,
          error: "Proposal not found.",
          code: "NOT_FOUND",
        };
      }

      if (existing.archivedAt) {
        return {
          ok: false as const,
          status: 409 as const,
          error: "Archived proposals cannot be accepted.",
          code: "PROPOSAL_ARCHIVED",
        };
      }

      if (existing.status === "VOIDED") {
        return {
          ok: false as const,
          status: 409 as const,
          error: "Voided proposals cannot be accepted.",
          code: "PROPOSAL_VOIDED",
        };
      }

      const transition = canTransitionProposalStatus(existing.status, "ACCEPTED");
      if (!transition.ok) {
        return {
          ok: false as const,
          status: 409 as const,
          error: `Only SENT proposals can be accepted (current status: ${existing.status}).`,
          code: "INVALID_STATUS",
        };
      }

      if (existing.project || existing.request.project) {
        const existingCode =
          existing.project?.projectCode ?? existing.request.project?.projectCode;
        return {
          ok: false as const,
          status: 409 as const,
          error: `A production project (${existingCode}) already exists for this request.`,
          code: "PROJECT_ALREADY_EXISTS",
        };
      }

      let resolvedManagerId: string | null =
        input.managerId !== undefined
          ? input.managerId || null
          : existing.request.assignedToId ?? null;

      if (resolvedManagerId) {
        const check = await validateProductionAssignee(tx, resolvedManagerId);
        if (!check.ok) {
          return {
            ok: false as const,
            status: 400 as const,
            error: check.reason,
            code: check.code,
          };
        }
        resolvedManagerId = check.user.id;
      }

      const revAgg = await tx.productionProposalRevision.aggregate({
        where: { proposalId: existing.id },
        _max: { revisionNumber: true },
      });
      const nextRevisionNumber = (revAgg._max.revisionNumber ?? 0) + 1;

      const revision = await tx.productionProposalRevision.create({
        data: {
          proposalId: existing.id,
          revisionNumber: nextRevisionNumber,
          estimatedHours: existing.estimatedHours,
          proposedPrice: existing.proposedPrice,
          currency: existing.currency,
          scope: existing.scope,
          deliverables: existing.deliverables,
          deadline: existing.deadline,
          statusSnapshot: "ACCEPTED",
          changeSummary: `Proposal accepted atomically (rev #${nextRevisionNumber})`,
          createdById: input.actorId,
        },
      });

      const updatedProposal = await tx.productionProposal.update({
        where: { id: existing.id },
        data: {
          status: "ACCEPTED",
          respondedAt: existing.respondedAt ?? now,
          currentRevisionId: revision.id,
        },
        include: {
          revisions: { orderBy: { revisionNumber: "desc" } },
        },
      });

      let projectCode = generateProductionCode("PRJ");
      for (let attempt = 0; attempt < 5; attempt++) {
        const dup = await tx.productionProject.findUnique({
          where: { projectCode },
          select: { id: true },
        });
        if (!dup) break;
        projectCode = generateProductionCode("PRJ");
      }

      const title =
        input.projectTitle?.trim() ||
        `${existing.request.lead.companyName} — ${existing.request.referenceCode}`;

      const targetDeliveryAt = input.targetDeliveryAt
        ? new Date(input.targetDeliveryAt)
        : existing.deadline ?? existing.request.expectedDeadline ?? null;

      const project = await tx.productionProject.create({
        data: {
          projectCode,
          companyId: existing.request.companyId ?? existing.request.lead.companyId,
          primaryContactId:
            existing.request.contactId ?? existing.request.lead.contactId,
          sourceRequestId: existing.requestId,
          acceptedProposalId: existing.id,
          acceptedRevisionId: revision.id,
          title,
          managerId: resolvedManagerId,
          status: "APPROVED",
          budgetAmount: existing.proposedPrice,
          currency: existing.currency,
          targetDeliveryAt,
          internalNotes: input.internalNotes?.trim() || null,
        },
      });

      await tx.productionRequest.update({
        where: { id: existing.requestId },
        data: {
          workflowStatus: "APPROVED",
        },
      });

      await tx.productionLead.update({
        where: { id: existing.request.leadId },
        data: {
          status: "CONVERTED",
          salesStage: "WON",
          qualificationStatus: "QUALIFIED",
          convertedAt: existing.request.lead.convertedAt ?? now,
        },
      });

      await tx.productionActivity.create({
        data: {
          requestId: existing.requestId,
          leadId: existing.request.leadId,
          companyId: existing.request.companyId ?? existing.request.lead.companyId,
          contactId: existing.request.contactId ?? existing.request.lead.contactId,
          proposalId: existing.id,
          projectId: project.id,
          actorId: input.actorId,
          kind: "PROPOSAL_ACCEPTED",
          fromStatus: existing.status,
          toStatus: "ACCEPTED",
          message: `Proposal ${existing.proposalNumber} (rev #${nextRevisionNumber}) accepted.`,
        },
      });

      await tx.productionActivity.create({
        data: {
          requestId: existing.requestId,
          leadId: existing.request.leadId,
          companyId: existing.request.companyId ?? existing.request.lead.companyId,
          contactId: existing.request.contactId ?? existing.request.lead.contactId,
          proposalId: existing.id,
          projectId: project.id,
          actorId: input.actorId,
          kind: "PROJECT_CREATED",
          toStatus: "APPROVED",
          message: `Operational project ${project.projectCode} created from accepted proposal ${existing.proposalNumber}.`,
        },
      });

      await recordAuditLogTx(tx, {
        actorId: input.actorId,
        action: "production.proposal.accepted_and_project_created",
        entityType: "ProductionProposal",
        entityId: existing.id,
        before: {
          proposalStatus: existing.status,
          requestWorkflowStatus: existing.request.workflowStatus,
          leadSalesStage: existing.request.lead.salesStage,
        },
        after: {
          proposalStatus: "ACCEPTED",
          acceptedRevisionId: revision.id,
          projectId: project.id,
          projectCode: project.projectCode,
          requestWorkflowStatus: "APPROVED",
          leadSalesStage: "WON",
        },
      });

      return {
        ok: true as const,
        proposal: updatedProposal,
        project,
        revisionId: revision.id,
      };
    });
  } catch (err) {
    if (
      err &&
      typeof err === "object" &&
      (err as { code?: unknown }).code === "P2002"
    ) {
      return {
        ok: false,
        status: 409,
        error:
          "Another active proposal for this request is already ACCEPTED or a project already exists.",
        code: "DUPLICATE_ACCEPTED_PROPOSAL",
      };
    }
    throw err;
  }
}
