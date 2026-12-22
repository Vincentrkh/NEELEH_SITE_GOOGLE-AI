import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  classifyCompanyMatch,
  extractCompanyDomain,
  normalizeBusinessEmail,
} from "@/lib/domain/production-support";
import { recordAuditLogTx } from "@/lib/events/dispatcher";
import { PERMISSIONS } from "@/lib/permissions";
import {
  hasProductionAccess,
  validateProductionAssignee,
} from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import { adminLeadCreateSchema } from "@/lib/validation/production-support";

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
  const salesStage = (sp.get("salesStage") ?? "").trim();
  const country = (sp.get("country") ?? "").trim();
  const ownerId = (sp.get("ownerId") ?? "").trim();
  const overdue = sp.get("overdue") === "true";

  const where: Record<string, unknown> = { archivedAt: null };
  if (status) where.status = status;
  if (salesStage) where.salesStage = salesStage;
  if (country) where.companyCountry = country;
  if (ownerId) where.ownerId = ownerId;
  if (overdue) {
    where.nextFollowUpAt = { lt: new Date() };
    where.salesStage = salesStage || { notIn: ["WON", "LOST"] };
  }
  if (q) {
    where.OR = [
      { contactName: { contains: q } },
      { companyName: { contains: q } },
      { businessEmail: { contains: q } },
      { companyCountry: { contains: q } },
    ];
  }

  try {
    const leads = await withProductionSchema(() =>
      db.productionLead.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 250,
        include: {
          owner: { select: { id: true, name: true, nameEn: true } },
          company: { select: { id: true, name: true } },
          _count: { select: { requests: { where: { archivedAt: null } } } },
          requests: {
            where: { archivedAt: null },
            select: {
              id: true,
              referenceCode: true,
              serviceCategory: true,
              workflowStatus: true,
            },
            orderBy: { createdAt: "desc" },
            take: 5,
          },
        },
      }),
    );

    return NextResponse.json({ ok: true, leads });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/leads GET]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (
    !hasProductionAccess(user, [
      PERMISSIONS.PRODUCTION_LEAD_MANAGE,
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

  const parsed = adminLeadCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const now = new Date();
  const normalizedEmail = normalizeBusinessEmail(input.businessEmail);
  const companyDomain = extractCompanyDomain(input.businessEmail, input.companyWebsite);

  try {
    const result = await withProductionSchema(() =>
      db.$transaction(async (tx) => {
        if (input.ownerId) {
          const check = await validateProductionAssignee(tx, input.ownerId);
          if (!check.ok) {
            return { status: 400 as const, error: check.reason, code: check.code };
          }
        }

        let warning: string | null = null;
        let resolvedCompanyId = input.companyId || null;
        if (!resolvedCompanyId) {
          const existingCompanies = await tx.productionCompany.findMany({
            where: { archivedAt: null },
            select: { id: true, name: true, normalizedName: true, companyDomain: true },
          });
          const match = classifyCompanyMatch(
            {
              name: input.companyName,
              businessEmail: input.businessEmail,
              website: input.companyWebsite,
            },
            existingCompanies,
          );
          if (match.matchType === "EXACT_DOMAIN" && match.matchedCompanyId) {
            resolvedCompanyId = match.matchedCompanyId;
          } else {
            warning = match.warning;
          }
        }

        const lead = await tx.productionLead.create({
          data: {
            companyId: resolvedCompanyId,
            contactId: input.contactId || null,
            ownerId: input.ownerId || null,
            contactName: input.contactName,
            companyName: input.companyName,
            businessEmail: input.businessEmail,
            normalizedEmail,
            companyDomain,
            companyCountry: input.companyCountry,
            companyWebsite: input.companyWebsite || null,
            preferredContactMethod: input.preferredContactMethod,
            source: input.source,
            locale: input.locale,
            status: input.status,
            salesStage: input.salesStage,
            leadScore: input.leadScore,
            qualificationStatus: input.qualificationStatus,
            nextFollowUpAt: input.nextFollowUpAt ? new Date(input.nextFollowUpAt) : null,
            notes: input.notes || null,
            consentProcessingAt: now,
            authorizedConfirmedAt: now,
          },
        });

        await tx.productionActivity.create({
          data: {
            leadId: lead.id,
            companyId: lead.companyId,
            contactId: lead.contactId,
            actorId: user.id,
            kind: "LEAD_CREATED",
            toStatus: lead.salesStage,
            message: `Manual lead created for "${lead.companyName}" (${lead.contactName}).`,
          },
        });

        await recordAuditLogTx(tx, {
          actorId: user.id,
          action: "production.lead.created",
          entityType: "ProductionLead",
          entityId: lead.id,
          after: {
            companyName: lead.companyName,
            salesStage: lead.salesStage,
            ownerId: lead.ownerId,
          },
        });

        return { status: 201 as const, lead, warning };
      }),
    );

    if (result.status !== 201) {
      return NextResponse.json(
        { ok: false, error: result.error, code: result.code },
        { status: result.status },
      );
    }
    return NextResponse.json(
      { ok: true, lead: result.lead, warning: result.warning },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return NextResponse.json({ ok: false, error: err.message, code: err.code }, { status: 503 });
    }
    console.error("[dashboard/production-support/leads POST]", err);
    return NextResponse.json({ ok: false, error: "Database error" }, { status: 500 });
  }
}
