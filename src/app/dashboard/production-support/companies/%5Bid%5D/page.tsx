import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import { withProductionSchema } from "@/lib/production-support-schema";
import {
  CompanyDetailClient,
  type Company360Data,
} from "@/components/dashboard/production-support/company-detail-client";

export const dynamic = "force-dynamic";

export default async function ProductionSupportCompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user, lang] = await Promise.all([
    params,
    getCurrentUser(),
    getServerLang(),
  ]);
  const fa = lang === "fa";

  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_VIEW)) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        {fa ? "دسترسی مجاز نیست." : "Access denied."}
      </div>
    );
  }

  const canManage = hasProductionAccess(user, [
    PERMISSIONS.PRODUCTION_COMPANY_MANAGE,
    PERMISSIONS.PRODUCTION_MANAGE,
  ]);

  const company = await withProductionSchema(() =>
    db.productionCompany.findUnique({
      where: { id },
      include: {
        contacts: {
          where: { archivedAt: null },
          orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
        },
        leads: {
          where: { archivedAt: null },
          orderBy: { createdAt: "desc" },
          include: { owner: { select: { name: true } } },
        },
        requests: {
          where: { archivedAt: null },
          orderBy: { createdAt: "desc" },
        },
        projects: {
          where: { archivedAt: null },
          orderBy: { createdAt: "desc" },
        },
        activities: {
          orderBy: { createdAt: "desc" },
          take: 40,
          include: { actor: { select: { name: true } } },
        },
      },
    }),
  );

  if (!company) notFound();

  const serialized: Company360Data = {
    id: company.id,
    name: company.name,
    companyDomain: company.companyDomain,
    country: company.country,
    website: company.website,
    industry: company.industry,
    companySize: company.companySize,
    timezone: company.timezone,
    status: company.status,
    notes: company.notes,
    contacts: company.contacts.map((c) => ({
      id: c.id,
      fullName: c.fullName,
      businessEmail: c.businessEmail,
      phone: c.phone,
      roleTitle: c.roleTitle,
      preferredContactMethod: c.preferredContactMethod,
      isPrimary: c.isPrimary,
    })),
    leads: company.leads.map((l) => ({
      id: l.id,
      contactName: l.contactName,
      businessEmail: l.businessEmail,
      salesStage: l.salesStage,
      leadScore: l.leadScore,
      ownerName: l.owner?.name ?? null,
      createdAt: l.createdAt.toISOString(),
    })),
    requests: company.requests.map((r) => ({
      id: r.id,
      referenceCode: r.referenceCode,
      serviceCategory: r.serviceCategory,
      workflowStatus: r.workflowStatus,
      createdAt: r.createdAt.toISOString(),
    })),
    projects: company.projects.map((p) => ({
      id: p.id,
      projectCode: p.projectCode,
      title: p.title,
      status: p.status,
      budgetAmount: p.budgetAmount,
      currency: p.currency,
    })),
    activities: company.activities.map((a) => ({
      id: a.id,
      kind: a.kind,
      message: a.message,
      actorName: a.actor?.name ?? null,
      createdAt: a.createdAt.toISOString(),
    })),
  };

  return (
    <CompanyDetailClient
      lang={fa ? "fa" : "en"}
      initialCompany={serialized}
      canManage={canManage}
    />
  );
}
