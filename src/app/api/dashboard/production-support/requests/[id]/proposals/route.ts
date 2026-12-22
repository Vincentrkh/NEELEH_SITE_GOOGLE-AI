import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import { createProposalWithRevision } from "@/lib/production-support-revisions";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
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

  const input = parsed.data;
  if (input.status === "ACCEPTED") {
    return NextResponse.json(
      { error: "Proposals cannot be created directly in ACCEPTED status." },
      { status: 409 },
    );
  }

  try {
    const proposal = await withProductionSchema(() =>
      createProposalWithRevision(db, {
        requestId: id,
        actorId: user.id,
        estimatedHours: input.estimatedHours,
        proposedPrice: input.proposedPrice,
        currency: input.currency,
        scope: input.scope,
        deliverables: input.deliverables,
        deadline: input.deadline ? new Date(input.deadline) : null,
        status: input.status,
        changeSummary: input.changeSummary,
      }),
    );

    return NextResponse.json({ ok: true, proposal });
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
      (err as { code?: unknown }).code === "NOT_FOUND"
    ) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }
    console.error("[dashboard/production-support/requests/[id]/proposals POST]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
