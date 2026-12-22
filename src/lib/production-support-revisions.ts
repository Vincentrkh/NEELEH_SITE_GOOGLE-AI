import type { Prisma, PrismaClient } from "@prisma/client";
import {
  generateProductionCode,
  type ProductionCurrency,
  type ProductionProposalStatus,
} from "@/lib/domain/production-support";
import { recordAuditLogTx } from "@/lib/events/dispatcher";

export type CreateProposalInput = {
  requestId: string;
  actorId: string;
  estimatedHours: number;
  proposedPrice: number;
  currency: ProductionCurrency;
  scope: string;
  deliverables: string;
  deadline: Date | null;
  status: ProductionProposalStatus;
  changeSummary?: string;
};

function isUniqueConstraintError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  return (err as { code?: unknown }).code === "P2002";
}

/**
 * Concurrency-safe proposal creation:
 *   - Computes next `version` inside the transaction.
 *   - Relies on DB `@@unique([requestId, version])` and retries up to 5 times on P2002.
 *   - Creates immutable revision #1 in `ProductionProposalRevision`.
 *   - Writes `ProductionActivity` and strict transactional `AuditLog`.
 */
export async function createProposalWithRevision(
  prisma: PrismaClient,
  input: CreateProposalInput,
) {
  const maxAttempts = 5;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        const reqExists = await tx.productionRequest.findUnique({
          where: { id: input.requestId },
          select: { id: true, leadId: true, companyId: true, contactId: true },
        });
        if (!reqExists) {
          throw Object.assign(new Error("Request not found"), { code: "NOT_FOUND" });
        }

        const maxRow = await tx.productionProposal.aggregate({
          where: { requestId: input.requestId },
          _max: { version: true },
        });
        const version = (maxRow._max.version ?? 0) + 1;
        const proposalNumber = generateProductionCode("PROP");
        const now = new Date();

        const proposal = await tx.productionProposal.create({
          data: {
            proposalNumber,
            requestId: input.requestId,
            version,
            estimatedHours: input.estimatedHours,
            proposedPrice: input.proposedPrice,
            currency: input.currency,
            scope: input.scope,
            deliverables: input.deliverables,
            deadline: input.deadline,
            status: input.status,
            createdById: input.actorId,
            sentAt: input.status === "SENT" ? now : null,
            respondedAt:
              input.status === "ACCEPTED" || input.status === "REJECTED" ? now : null,
          },
        });

        const revision = await tx.productionProposalRevision.create({
          data: {
            proposalId: proposal.id,
            revisionNumber: 1,
            estimatedHours: input.estimatedHours,
            proposedPrice: input.proposedPrice,
            currency: input.currency,
            scope: input.scope,
            deliverables: input.deliverables,
            deadline: input.deadline,
            statusSnapshot: input.status,
            changeSummary: input.changeSummary?.trim() || "Initial proposal snapshot",
            createdById: input.actorId,
          },
        });

        const updatedProposal = await tx.productionProposal.update({
          where: { id: proposal.id },
          data: { currentRevisionId: revision.id },
          include: {
            createdBy: { select: { id: true, name: true, nameEn: true } },
            revisions: { orderBy: { revisionNumber: "desc" }, take: 1 },
          },
        });

        await tx.productionActivity.create({
          data: {
            requestId: input.requestId,
            leadId: reqExists.leadId,
            companyId: reqExists.companyId,
            contactId: reqExists.contactId,
            proposalId: proposal.id,
            actorId: input.actorId,
            kind: "PROPOSAL_CREATED",
            message: `Proposal ${proposal.proposalNumber} (v${version}) created — ${input.estimatedHours} hrs, ${input.proposedPrice} ${input.currency} (${input.status}).`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: input.actorId,
          action: "production.proposal.created",
          entityType: "ProductionProposal",
          entityId: proposal.id,
          after: {
            requestId: input.requestId,
            proposalNumber: proposal.proposalNumber,
            version,
            revisionId: revision.id,
            revisionNumber: 1,
            estimatedHours: input.estimatedHours,
            proposedPrice: input.proposedPrice,
            currency: input.currency,
            status: input.status,
          },
        });

        return updatedProposal;
      });
    } catch (err) {
      if (isUniqueConstraintError(err) && attempt < maxAttempts) {
        continue;
      }
      throw err;
    }
  }

  throw new Error("Could not allocate a unique proposal version after retries.");
}
