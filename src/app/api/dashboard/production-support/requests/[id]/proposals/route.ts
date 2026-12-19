import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateProductionCode } from "@/lib/domain/production-support";
import { recordAuditLog } from "@/lib/events/dispatcher";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import { adminProposalCreateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function POST(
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
    return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminProposalCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  const existing = await db.productionRequest.findUnique({
    where: { id },
    select: { id: true, _count: { select: { proposals: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }

  const maxRow = await db.productionProposal.aggregate({
    where: { requestId: id },
    _max: { version: true },
  });
  const version = (maxRow._max.version ?? 0) + 1;

  let proposalNumber = generateProductionCode("PROP");
  for (let i = 0; i < 5; i++) {
    const dup = await db.productionProposal.findUnique({
      where: { proposalNumber },
      select: { id: true },
    });
    if (!dup) break;
    proposalNumber = generateProductionCode("PROP");
  }

  const input = parsed.data;
  const now = new Date();

  const proposal = await db.$transaction(async (tx) => {
    const row = await tx.productionProposal.create({
      data: {
        proposalNumber,
        requestId: id,
        version,
        estimatedHours: input.estimatedHours,
        proposedPrice: input.proposedPrice,
        currency: input.currency,
        scope: input.scope,
        deliverables: input.deliverables,
        deadline: input.deadline ? new Date(input.deadline) : null,
        status: input.status,
        createdById: user.id,
        sentAt: input.status === "SENT" ? now : null,
        respondedAt:
          input.status === "ACCEPTED" || input.status === "REJECTED" ? now : null,
      },
      include: {
        createdBy: { select: { id: true, name: true, nameEn: true } },
      },
    });

    await tx.productionActivity.create({
      data: {
        requestId: id,
        actorId: user.id,
        kind: "PROPOSAL_CREATED",
        message: `Proposal ${row.proposalNumber} (v${version}) created — ${input.estimatedHours} hrs, ${input.proposedPrice} ${input.currency} (${input.status}).`,
      },
    });

    return row;
  });

  await recordAuditLog({
    actorId: user.id,
    action: "production.proposal.created",
    entityType: "ProductionProposal",
    entityId: proposal.id,
    after: {
      requestId: id,
      proposalNumber: proposal.proposalNumber,
      version,
      estimatedHours: input.estimatedHours,
      proposedPrice: input.proposedPrice,
      currency: input.currency,
      status: input.status,
    },
  });

  return NextResponse.json({ ok: true, proposal });
}
