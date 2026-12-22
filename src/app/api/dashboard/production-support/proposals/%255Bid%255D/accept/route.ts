import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  ProposalAcceptanceError,
  acceptProposalAtomically,
} from "@/lib/production-support-acceptance";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminProposalAcceptSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid proposal ID" }, { status: 400 });
  }

  let rawBody: unknown = {};
  try {
    const text = await req.text();
    if (text.trim()) rawBody = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminProposalAcceptSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const result = await withProductionSchema(() =>
      acceptProposalAtomically(db, {
        proposalId: id,
        actor: { id: user.id, roles: user.roles, permissions: user.permissions },
        projectTitle: parsed.data.projectTitle,
        managerId: parsed.data.managerId,
        targetDeliveryAt: parsed.data.targetDeliveryAt
          ? new Date(parsed.data.targetDeliveryAt)
          : null,
        notes: parsed.data.notes,
      }),
    );

    return NextResponse.json({
      ok: true,
      proposal: result.proposal,
      acceptedRevision: result.acceptedRevision,
      project: result.project,
    });
  } catch (err) {
    if (err instanceof ProposalAcceptanceError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: err.httpStatus },
      );
    }
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: 503 },
      );
    }
    console.error("[production-support/proposals/[id]/accept POST]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
