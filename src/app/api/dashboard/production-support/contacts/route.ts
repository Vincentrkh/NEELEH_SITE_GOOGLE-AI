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
import { adminContactCreateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_VIEW)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sp = req.nextUrl.searchParams;
  const companyId = (sp.get("companyId") ?? "").trim();
  const q = (sp.get("q") ?? "").trim();

  const where: Record<string, unknown> = { archivedAt: null };
  if (companyId) where.companyId = companyId;
  if (q) {
    where.OR = [
      { fullName: { contains: q } },
      { businessEmail: { contains: q } },
      { roleTitle: { contains: q } },
    ];
  }

  try {
    const contacts = await withProductionSchema(() =>
      db.productionContact.findMany({
        where,
        orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
        take: 250,
        include: {
          company: { select: { id: true, name: true, country: true } },
        },
      }),
    );
    return NextResponse.json({ ok: true, contacts });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/contacts GET]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminContactCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const normalizedEmail = normalizeBusinessEmail(input.businessEmail);

  try {
    const result = await withProductionSchema(() =>
      db.$transaction(async (tx) => {
        const company = await tx.productionCompany.findUnique({
          where: { id: input.companyId },
          select: { id: true, name: true },
        });
        if (!company) {
          return { status: 404 as const, error: "Company not found." };
        }

        const dup = await tx.productionContact.findUnique({
          where: { normalizedEmail },
          select: { id: true, fullName: true, companyId: true },
        });
        if (dup) {
          return {
            status: 409 as const,
            error: `A contact with email ${normalizedEmail} already exists (${dup.fullName}).`,
          };
        }

        if (input.isPrimary) {
          await tx.productionContact.updateMany({
            where: { companyId: input.companyId, isPrimary: true },
            data: { isPrimary: false },
          });
        }

        const contact = await tx.productionContact.create({
          data: {
            companyId: input.companyId,
            fullName: input.fullName,
            businessEmail: input.businessEmail,
            normalizedEmail,
            phone: input.phone || null,
            roleTitle: input.roleTitle || null,
            preferredContactMethod: input.preferredContactMethod,
            locale: input.locale,
            isPrimary: input.isPrimary,
          },
        });

        await tx.productionActivity.create({
          data: {
            companyId: input.companyId,
            contactId: contact.id,
            actorId: user.id,
            kind: "CONTACT_CREATED",
            message: `Contact "${contact.fullName}" added to ${company.name}.`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.contact.created",
          entityType: "ProductionContact",
          entityId: contact.id,
          after: {
            companyId: contact.companyId,
            fullName: contact.fullName,
            isPrimary: contact.isPrimary,
          },
        });

        return { status: 201 as const, contact };
      }),
    );

    if (result.status !== 201) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, contact: result.contact }, { status: 201 });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    if (err && typeof err === "object" && (err as { code?: unknown }).code === "P2002") {
      return NextResponse.json(
        { ok: false, error: "A contact with this email already exists." },
        { status: 409 },
      );
    }
    console.error("[dashboard/production-support/contacts POST]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
