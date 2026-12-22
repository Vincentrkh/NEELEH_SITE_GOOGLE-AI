import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import { withProductionSchema } from "@/lib/production-support-schema";
import { ProductionCrmNav } from "@/components/dashboard/production-support/production-crm-nav";
import {
  CompaniesManager,
  type CompanyListRow,
} from "@/components/dashboard/production-support/companies-manager";

export const dynamic = "force-dynamic";

export default async function ProductionSupportCompaniesPage() {
  const [user, lang] = await Promise.all([getCurrentUser(), getServerLang()]);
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

  const rows = await withProductionSchema(() =>
    db.productionCompany.findMany({
      where: { archivedAt: null },
      orderBy: { createdAt: "desc" },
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

  const serialized: CompanyListRow[] = rows.map((c) => ({
    id: c.id,
    name: c.name,
    companyDomain: c.companyDomain,
    country: c.country,
    industry: c.industry,
    companySize: c.companySize,
    status: c.status,
    createdAt: c.createdAt.toISOString(),
    contactsCount: c._count.contacts,
    leadsCount: c._count.leads,
    requestsCount: c._count.requests,
    projectsCount: c._count.projects,
  }));

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
          {fa ? "دفتر نیله · حساب‌های B2B" : "NEELEH OFFICE · B2B ACCOUNTS"}
        </p>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
          {fa ? "شرکت‌ها و مخاطبان" : "Companies & Contacts"}
        </h1>
      </div>

      <ProductionCrmNav lang={fa ? "fa" : "en"} />

      <CompaniesManager
        lang={fa ? "fa" : "en"}
        initialCompanies={serialized}
        canManage={canManage}
      />
    </div>
  );
}
