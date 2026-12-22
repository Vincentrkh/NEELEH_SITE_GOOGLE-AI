import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { canTransitionProposalStatus } from "@/lib/domain/production-support";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminProposalVoidSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_PROPOSAL_MANAGE)) {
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

  const parsed = adminProposalVoidSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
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
        if (!existing) return { status: 404 as const, error: "Proposal not found" };
        if (existing.archivedAt) {
          return { status: 409 as const, error: "Archived proposals cannot be voided." };
        }
        const trans = canTransitionProposalStatus(existing.status, "VOIDED");
        if (!trans.ok) {
          return {
            status: 409 as const,
            error: trans.reason || `Proposals in ${existing.status} cannot be voided.`,
          };
        }

        const updated = await tx.productionProposal.update({
          where: { id },
          data: {
            status: "VOIDED",
            voidedAt: now,
            voidReason: parsed.data.reason,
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
            kind: "PROPOSAL_VOIDED",
            fromStatus: existing.status,
            toStatus: "VOIDED",
            message: `Proposal ${existing.proposalNumber} (v${existing.version}) voided. Reason: ${parsed.data.reason}`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.proposal.voided",
          entityType: "ProductionProposal",
          entityId: id,
          before: { status: existing.status },
          after: { status: "VOIDED", voidReason: parsed.data.reason },
        });

        return { status: 200 as const, proposal: updated };
      }),
    );

    if (result.status !== 200) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, proposal: result.proposal });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[production-support/proposals/[id]/void POST]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
