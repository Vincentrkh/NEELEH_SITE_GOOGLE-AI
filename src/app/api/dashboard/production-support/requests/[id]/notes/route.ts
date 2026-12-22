import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminNoteCreateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function POST(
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

  const parsed = adminNoteCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid note." },
      { status: 400 },
    );
  }

  try {
    const result = await withProductionSchema(() =>
      db.$transaction(async (tx) => {
        const existing = await tx.productionRequest.findUnique({
          where: { id },
          select: { id: true, leadId: true, companyId: true, contactId: true },
        });
        if (!existing) {
          return { notFound: true as const };
        }

        const note = await tx.productionActivity.create({
          data: {
            requestId: id,
            leadId: existing.leadId,
            companyId: existing.companyId,
            contactId: existing.contactId,
            actorId: user.id,
            kind: "NOTE",
            message: parsed.data.message,
          },
          include: {
            actor: { select: { id: true, name: true, nameEn: true } },
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.note.created",
          entityType: "ProductionActivity",
          entityId: note.id,
          after: { requestId: id, leadId: existing.leadId },
        });

        return { notFound: false as const, note };
      }),
    );

    if (result.notFound) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, note: result.note });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json(
        { ok: false, error: err.message, code: err.code },
        { status: 503 },
      );
    }
    console.error("[dashboard/production-support/requests/[id]/notes POST]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
