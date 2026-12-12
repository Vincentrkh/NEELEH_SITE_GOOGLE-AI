import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerAdminDivision } from "@/lib/admin-division";
import { LeadsTable } from "@/components/leads-table";
import { localeNumber, leadStatusLabel } from "@/lib/format";
import { dict, getServerLang } from "@/lib/i18n";
import { parseLeadDivision } from "@/lib/skin-shared";

export const dynamic = "force-dynamic";

export default async function DashboardLeadsPage() {
  const [user, lang, division] = await Promise.all([
    getCurrentUser(),
    getServerLang(),
    getServerAdminDivision(),
  ]);
  const fa = lang === "fa";
  const isAdmin = user?.roles.includes("ADMIN");
  if (!isAdmin && !user?.permissions.includes("lead.view")) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        {fa ? "دسترسی مجاز نیست" : "Access denied"}
      </div>
    );
  }
  const canUpdate = Boolean(isAdmin || user?.permissions.includes("lead.update"));
  const canDelete = Boolean(isAdmin || user?.permissions.includes("lead.delete"));
  const t = dict[lang].dashboard;
  const isOffice = division === "office";

  const leads = await db.lead.findMany({ orderBy: { createdAt: "desc" } });
  const divisionLeads = leads.filter((l) => parseLeadDivision(l.message) === division);
  const newCount = divisionLeads.filter((l) => l.status === "NEW").length;
  const contactedCount = divisionLeads.filter((l) => l.status === "CONTACTED").length;
  const convertedCount = divisionLeads.filter((l) => l.status === "CONVERTED").length;

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
          {isOffice
            ? fa
              ? "پنل دفتر نیله · عملیات"
              : "NEELEH OFFICE · OPERATIONS"
            : fa
              ? "پنل آکادمی نیله · عملیات"
              : "NEELEH ACADEMY · OPERATIONS"}
        </p>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
          {isOffice
            ? fa
              ? "پروژه‌ها و درخواست‌های دفتر نیله"
              : "Office Leads & Project Inquiries"
            : fa
              ? "لیدها و درخواست‌های مشاوره آکادمی"
              : "Academy Leads & Consultation Requests"}
        </h1>
        <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
          {fa
            ? `${localeNumber(lang, divisionLeads.length)} درخواست در این بخش (${localeNumber(lang, newCount)} جدید) · کل سامانه: ${localeNumber(lang, leads.length)}`
            : `${localeNumber(lang, divisionLeads.length)} requests in this panel (${localeNumber(lang, newCount)} new) · Total across site: ${localeNumber(lang, leads.length)}`}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        <StatBox label={t.commonAll} value={localeNumber(lang, divisionLeads.length)} />
        <StatBox label={leadStatusLabel(lang, "NEW")} value={localeNumber(lang, newCount)} color="amber" />
        <StatBox label={leadStatusLabel(lang, "CONTACTED")} value={localeNumber(lang, contactedCount)} />
        <StatBox label={leadStatusLabel(lang, "CONVERTED")} value={localeNumber(lang, convertedCount)} color="emerald" />
      </div>

      <LeadsTable
        initialLeads={leads.map((l) => ({
          ...l,
          status: l.status as "NEW" | "CONTACTED" | "CONVERTED",
          createdAt: l.createdAt.toISOString(),
        }))}
        initialDivision={division}
        canUpdate={canUpdate}
        canDelete={canDelete}
      />
    </div>
  );
}

function StatBox({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: "amber" | "emerald";
}) {
  const colorClass =
    color === "amber"
      ? "text-amber-700 dark:text-amber-400"
      : color === "emerald"
        ? "text-emerald-700 dark:text-emerald-400"
        : "";
  return (
    <div className="rounded-lg border border-border bg-card p-2.5 sm:p-3">
      <div className={`text-lg sm:text-xl font-medium tabular-nums ${colorClass}`}>{value}</div>
      <div className="mt-0.5 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
