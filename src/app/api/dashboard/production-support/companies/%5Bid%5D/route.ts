import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  extractCompanyDomain,
  normalizeCompanyName,
} from "@/lib/domain/production-support";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminCompanyUpdateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_VIEW)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid company ID" }, { status: 400 });
  }

  try {
    const company = await withProductionSchema(() =>
      db.productionCompany.findUnique({
        where: { id },
        include: {
          contacts: { orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }] },
          leads: {
            where: { archivedAt: null },
            orderBy: { createdAt: "desc" },
            include: { owner: { select: { id: true, name: true, nameEn: true } } },
          },
          requests: {
            where: { archivedAt: null },
            orderBy: { createdAt: "desc" },
            include: {
              assignedTo: { select: { id: true, name: true, nameEn: true } },
              proposals: {
                where: { archivedAt: null },
                select: {
                  id: true,
                  proposalNumber: true,
                  status: true,
                  proposedPrice: true,
                  currency: true,
                },
              },
            },
          },
          projects: {
            where: { archivedAt: null },
            orderBy: { createdAt: "desc" },
            include: {
              manager: { select: { id: true, name: true, nameEn: true } },
            },
          },
          comms: {
            orderBy: { createdAt: "desc" },
            take: 50,
            include: { sentBy: { select: { id: true, name: true, nameEn: true } } },
          },
          activities: {
            orderBy: { createdAt: "desc" },
            take: 80,
            include: { actor: { select: { id: true, name: true, nameEn: true } } },
          },
        },
      }),
    );

    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, company });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/companies/[id] GET]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}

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
    return NextResponse.json({ error: "Invalid company ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = adminCompanyUpdateSchema.safeParse(body);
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
        const existing = await tx.productionCompany.findUnique({ where: { id } });
        if (!existing) return { status: 404 as const, error: "Company not found" };

        const data: Record<string, unknown> = {};
        if (input.name !== undefined) {
          data.name = input.name;
          data.normalizedName = normalizeCompanyName(input.name);
        }
        if (input.country !== undefined) data.country = input.country;
        if (input.website !== undefined) data.website = input.website || null;
        if (input.industry !== undefined) data.industry = input.industry || null;
        if (input.companySize !== undefined) data.companySize = input.companySize || null;
        if (input.timezone !== undefined) data.timezone = input.timezone || null;
        if (input.status !== undefined) data.status = input.status;
        if (input.notes !== undefined) data.notes = input.notes || null;
        if (input.companyDomain !== undefined) {
          const dom = input.companyDomain
            ? input.companyDomain.trim().toLowerCase().replace(/^www\./, "")
            : extractCompanyDomain("", input.website ?? existing.website);
          data.companyDomain = dom || null;
        }
        if (input.archived === true) {
          data.archivedAt = now;
          data.status = "ARCHIVED";
        } else if (input.archived === false) {
          data.archivedAt = null;
          if (!input.status && existing.status === "ARCHIVED") {
            data.status = "ACTIVE";
          }
        }

        if (Object.keys(data).length === 0) {
          return { status: 200 as const, company: existing };
        }

        const updated = await tx.productionCompany.update({ where: { id }, data });

        await tx.productionActivity.create({
          data: {
            companyId: id,
            actorId: user.id,
            kind: "COMPANY_UPDATED",
            message: `Company "${updated.name}" updated.`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.company.updated",
          entityType: "ProductionCompany",
          entityId: id,
          before: { name: existing.name, status: existing.status, country: existing.country },
          after: {
            name: updated.name,
            status: updated.status,
            country: updated.country,
            hasNotesChanged: input.notes !== undefined,
          },
        });

        return { status: 200 as const, company: updated };
      }),
    );

    if (result.status !== 200) {
      return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, company: result.company });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    if (err && typeof err === "object" && (err as { code?: unknown }).code === "P2002") {
      return NextResponse.json(
        { ok: false, error: "Another company already uses this corporate domain." },
        { status: 409 },
      );
    }
    console.error("[dashboard/production-support/companies/[id] PATCH]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
