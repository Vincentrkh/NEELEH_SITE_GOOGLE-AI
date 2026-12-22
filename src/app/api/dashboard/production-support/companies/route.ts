import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  classifyCompanyMatch,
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
import { adminCompanyCreateSchema } from "@/lib/validation/production-support";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_VIEW)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") ?? "").trim();
  const status = (sp.get("status") ?? "").trim();
  const country = (sp.get("country") ?? "").trim();
  const includeArchived = sp.get("includeArchived") === "true";

  const where: Record<string, unknown> = {};
  if (!includeArchived) where.archivedAt = null;
  if (status) where.status = status;
  if (country) where.country = country;
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { companyDomain: { contains: q } },
      { country: { contains: q } },
      { industry: { contains: q } },
    ];
  }

  try {
    const companies = await withProductionSchema(() =>
      db.productionCompany.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 250,
        include: {
          _count: {
            select: {
              contacts: { where: { archivedAt: null } },
              leads: { where: { archivedAt: null } },
              requests: { where: { archivedAt: null } },
              projects: { where: { archivedAt: null } },
            },
          },
        },
      }),
    );
    return NextResponse.json({ ok: true, companies });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/companies GET]", err);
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

  const parsed = adminCompanyCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const normalizedName = normalizeCompanyName(input.name);
  const derivedDomain =
    input.companyDomain?.trim().toLowerCase().replace(/^www\./, "") ||
    extractCompanyDomain("", input.website);

  try {
    const result = await withProductionSchema(() =>
      db.$transaction(async (tx) => {
        const existingCandidates = await tx.productionCompany.findMany({
          where: { archivedAt: null },
          select: { id: true, name: true, normalizedName: true, companyDomain: true },
        });

        const match = classifyCompanyMatch(
          {
            name: input.name,
            website: input.website,
          },
          existingCandidates,
        );

        if (derivedDomain) {
          const dupDomain = existingCandidates.find(
            (c) => c.companyDomain && c.companyDomain.toLowerCase() === derivedDomain,
          );
          if (dupDomain) {
            return {
              status: 409 as const,
              error: `A company with domain ${derivedDomain} already exists (${dupDomain.name}).`,
              code: "DUPLICATE_DOMAIN",
              existingCompanyId: dupDomain.id,
            };
          }
        }

        const company = await tx.productionCompany.create({
          data: {
            name: input.name,
            normalizedName,
            companyDomain: derivedDomain || null,
            country: input.country,
            website: input.website || null,
            industry: input.industry || null,
            companySize: input.companySize || null,
            timezone: input.timezone || null,
            status: input.status,
            notes: input.notes || null,
          },
        });

        await tx.productionActivity.create({
          data: {
            companyId: company.id,
            actorId: user.id,
            kind: "COMPANY_CREATED",
            message: `Company "${company.name}" created${match.warning ? " (manual review warning: similar name exists)" : ""}.`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.company.created",
          entityType: "ProductionCompany",
          entityId: company.id,
          after: {
            name: company.name,
            companyDomain: company.companyDomain,
            country: company.country,
            status: company.status,
          },
        });

        return { status: 201 as const, company, warning: match.warning };
      }),
    );

    if (result.status !== 201) {
      return NextResponse.json(
        {
          ok: false,
          error: result.error,
          code: result.code,
          existingCompanyId: result.existingCompanyId,
        },
        { status: result.status },
      );
    }

    return NextResponse.json(
      { ok: true, company: result.company, warning: result.warning },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    if (err && typeof err === "object" && (err as { code?: unknown }).code === "P2002") {
      return NextResponse.json(
        { ok: false, error: "A company with this corporate domain already exists." },
        { status: 409 },
      );
    }
    console.error("[dashboard/production-support/companies POST]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
