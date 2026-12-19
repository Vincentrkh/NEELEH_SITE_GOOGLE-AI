import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/events/dispatcher";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import { adminProposalUpdateSchema } from "@/lib/validation/production-support";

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

  const existing = await db.productionProposal.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
  }

  const input = parsed.data;
  const now = new Date();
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

  const updated = await db.$transaction(async (tx) => {
    const row = await tx.productionProposal.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, name: true, nameEn: true } },
      },
    });

    await tx.productionActivity.create({
      data: {
        requestId: existing.requestId,
        actorId: user.id,
        kind: "PROPOSAL_UPDATED",
        message: `Proposal ${existing.proposalNumber} (v${existing.version}) updated (${row.status}).`,
      },
    });

    return row;
  });

  await recordAuditLog({
    actorId: user.id,
    action: "production.proposal.updated",
    entityType: "ProductionProposal",
    entityId: id,
    before: { status: existing.status, proposedPrice: existing.proposedPrice },
    after: data,
  });

  return NextResponse.json({ ok: true, proposal: updated });
}

export async function DELETE(
  _req: NextRequest,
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

  const existing = await db.productionProposal.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
  }

  await db.$transaction(async (tx) => {
    await tx.productionProposal.delete({ where: { id } });
    await tx.productionActivity.create({
      data: {
        requestId: existing.requestId,
        actorId: user.id,
        kind: "PROPOSAL_DELETED",
        message: `Proposal ${existing.proposalNumber} (v${existing.version}) deleted.`,
      },
    });
  });

  await recordAuditLog({
    actorId: user.id,
    action: "production.proposal.deleted",
    entityType: "ProductionProposal",
    entityId: id,
    before: { proposalNumber: existing.proposalNumber, requestId: existing.requestId },
  });

  return NextResponse.json({ ok: true });
}
