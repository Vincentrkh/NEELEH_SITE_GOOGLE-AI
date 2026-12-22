import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeBusinessEmail } from "@/lib/domain/production-support";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminContactUpdateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (
    !hasProductionAccess(user, [
      PERMISSIONS.PRODUCTION_COMPANY_MANAGE,
      PERMISSIONS.PRODUCTION_MANAGE,
    ])
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid contact ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminContactUpdateSchema.safeParse(body);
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
        const existing = await tx.productionContact.findUnique({ where: { id } });
        if (!existing) return { status: 404 as const, error: "Contact not found" };

        const data: Record<string, unknown> = {};
        if (input.fullName !== undefined) data.fullName = input.fullName;
        if (input.businessEmail !== undefined) {
          data.businessEmail = input.businessEmail;
          data.normalizedEmail = normalizeBusinessEmail(input.businessEmail);
        }
        if (input.phone !== undefined) data.phone = input.phone || null;
        if (input.roleTitle !== undefined) data.roleTitle = input.roleTitle || null;
        if (input.preferredContactMethod !== undefined) {
          data.preferredContactMethod = input.preferredContactMethod;
        }
        if (input.locale !== undefined) data.locale = input.locale;
        if (input.isPrimary !== undefined) {
          if (input.isPrimary) {
            await tx.productionContact.updateMany({
              where: { companyId: existing.companyId, isPrimary: true, NOT: { id } },
              data: { isPrimary: false },
            });
          }
          data.isPrimary = input.isPrimary;
        }
        if (input.archived === true) data.archivedAt = now;
        if (input.archived === false) data.archivedAt = null;

        if (Object.keys(data).length === 0) {
          return { status: 200 as const, contact: existing };
        }

        const updated = await tx.productionContact.update({ where: { id }, data });

        await tx.productionActivity.create({
          data: {
            companyId: existing.companyId,
            contactId: id,
            actorId: user.id,
            kind: "CONTACT_UPDATED",
            message: `Contact "${updated.fullName}" updated.`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.contact.updated",
          entityType: "ProductionContact",
          entityId: id,
          before: { fullName: existing.fullName, isPrimary: existing.isPrimary },
          after: { fullName: updated.fullName, isPrimary: updated.isPrimary },
        });

        return { status: 200 as const, contact: updated };
      }),
    );

    if (result.status !== 200) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, contact: result.contact });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    if (err && typeof err === "object" && (err as { code?: unknown }).code === "P2002") {
      return NextResponse.json(
        { ok: false, error: "Another contact already uses this email address." },
        { status: 409 },
      );
    }
    console.error("[dashboard/production-support/contacts/[id] PATCH]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
