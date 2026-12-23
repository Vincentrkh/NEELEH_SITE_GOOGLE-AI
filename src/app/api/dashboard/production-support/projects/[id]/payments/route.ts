import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminPaymentCreateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

/**
 * Manual offline payment logging only (no online payment gateway, no bank account fabrication).
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (
    !hasProductionAccess(user, [
      PERMISSIONS.PRODUCTION_PROPOSAL_MANAGE,
      PERMISSIONS.PRODUCTION_PROJECT_MANAGE,
      PERMISSIONS.PRODUCTION_MANAGE,
    ])
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id: projectId } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminPaymentCreateSchema.safeParse(body);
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
        const project = await tx.productionProject.findUnique({
          where: { id: projectId },
          select: { id: true, companyId: true, sourceRequestId: true, acceptedProposalId: true },
        });
        if (!project) return { status: 404 as const, error: "Project not found." };

        const payment = await tx.productionPaymentRecord.create({
          data: {
            projectId,
            proposalId: input.proposalId || project.acceptedProposalId,
            amount: input.amount,
            currency: input.currency,
            method: input.method,
            referenceNumber: input.referenceNumber || null,
            status: input.status,
            paidAt: input.paidAt ? new Date(input.paidAt) : input.status === "RECEIVED" ? new Date() : null,
            notes: input.notes || null,
            recordedById: user.id,
          },
          include: { recordedBy: { select: { id: true, name: true, nameEn: true } } },
        });

        await tx.productionActivity.create({
          data: {
            projectId,
            companyId: project.companyId,
            requestId: project.sourceRequestId,
            actorId: user.id,
            kind: "PAYMENT_RECORDED",
            toStatus: payment.status,
            message: `Manual offline payment logged: ${payment.amount} ${payment.currency} (${payment.method}, ${payment.status}).`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.payment.recorded",
          entityType: "ProductionPaymentRecord",
          entityId: payment.id,
          after: {
            projectId,
            amount: payment.amount,
            currency: payment.currency,
            method: payment.method,
            status: payment.status,
          },
        });

        return { status: 201 as const, payment };
      }),
    );

    if (result.status !== 201) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, payment: result.payment }, { status: 201 });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/projects/[id]/payments POST]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
