import Link from "next/link";
import { Download } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  formatCurrencyTotals,
  sumAmountsByCurrency,
} from "@/lib/domain/production-support";
import { getServerLang } from "@/lib/i18n";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import {
  ProductionCrmOverview,
  type CrmLeadRow,
  type CrmRequestRow,
} from "@/components/dashboard/production-support/crm-overview";
import { ProductionCrmNav } from "@/components/dashboard/production-support/production-crm-nav";

export const dynamic = "force-dynamic";

export default async function DashboardProductionSupportPage() {
  const [user, lang] = await Promise.all([getCurrentUser(), getServerLang()]);
  const fa = lang === "fa";
  const isAdmin = Boolean(user?.roles.includes("ADMIN"));
  const canView =
    isAdmin || Boolean(user && hasPermission(user.permissions, PERMISSIONS.PRODUCTION_VIEW));
  const canManage =
    isAdmin || Boolean(user && hasPermission(user.permissions, PERMISSIONS.PRODUCTION_MANAGE));
  const canExport = hasProductionAccess(user, PERMISSIONS.PRODUCTION_EXPORT);

  if (!canView) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        {fa ? "دسترسی به بخش پشتیبانی تولید مجاز نیست." : "Access denied to Production Support CRM."}
      </div>
    );
  }

  let data: {
    requests: Awaited<ReturnType<typeof loadRequests>>;
    leads: Awaited<ReturnType<typeof loadLeads>>;
    projects: Awaited<ReturnType<typeof loadProjects>>;
    acceptedProposals: Awaited<ReturnType<typeof loadAcceptedProposals>>;
  };
  try {
    data = await withProductionSchema(async () => {
      const [requests, leads, projects, acceptedProposals] = await Promise.all([
        loadRequests(),
        loadLeads(),
        loadProjects(),
        loadAcceptedProposals(),
      ]);
      return { requests, leads, projects, acceptedProposals };
    });
  } catch (err) {
    if (err instanceof ProductionSchemaUnavailableError) {
      return (
        <div className="mx-auto max-w-2xl rounded-lg border border-amber-500/40 bg-amber-500/5 p-6 space-y-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
            {fa ? "نیازمند تکمیل بروزرسانی دیتابیس" : "DATABASE MIGRATION REQUIRED"}
          </p>
          <h1 className="text-lg font-medium tracking-[-0.02em]">
            {fa
              ? "جداول CRM پشتیبانی تولید هنوز در دیتابیس فعال نشده‌اند"
              : "Production Support CRM tables are not initialized yet"}
          </h1>
          <pre
            dir="ltr"
            className="overflow-x-auto rounded-md border border-border bg-card px-3 py-2.5 text-[11px] font-mono text-foreground"
          >
            {`npx prisma migrate deploy && npx prisma generate`}
          </pre>
          <Link
            href="/dashboard/production-support/"
            className="inline-block rounded-md bg-foreground px-3.5 py-1.5 text-xs font-medium text-background"
          >
            {fa ? "تلاش مجدد" : "Retry"}
          </Link>
        </div>
      );
    }
    throw err;
  }

  const { requests, leads, projects, acceptedProposals } = data;

  const serializedRequests: CrmRequestRow[] = requests.map((r) => ({
    id: r.id,
    referenceCode: r.referenceCode,
    serviceCategory: r.serviceCategory,
    softwareAndVersion: r.softwareAndVersion,
    projectCountry: r.projectCountry,
    projectStatus: r.projectStatus,
    expectedDeadline: r.expectedDeadline ? r.expectedDeadline.toISOString() : null,
    estimatedWorkScope: r.estimatedWorkScope,
    workflowStatus: r.workflowStatus,
    locale: r.locale,
    createdAt: r.createdAt.toISOString(),
    lead: r.lead,
    assignedTo: r.assignedTo,
    proposalCount: r._count.proposals,
    activityCount: r._count.activities,
  }));

  const serializedLeads: CrmLeadRow[] = leads.map((l) => ({
    id: l.id,
    contactName: l.contactName,
    companyName: l.companyName,
    businessEmail: l.businessEmail,
    companyCountry: l.companyCountry,
    preferredContactMethod: l.preferredContactMethod,
    source: l.source,
    locale: l.locale,
    status: l.status,
    notes: l.notes,
    createdAt: l.createdAt.toISOString(),
    requestCount: l._count.requests,
    latestRequestId: l.requests[0]?.id ?? null,
    latestReferenceCode: l.requests[0]?.referenceCode ?? null,
  }));

  // Sales KPIs (strictly separated from Production KPIs, currency-isolated)
  const activeLeadsCount = leads.filter((l) => !["WON", "LOST"].includes(l.salesStage)).length;
  const wonCount = leads.filter((l) => l.salesStage === "WON").length;
  const lostCount = leads.filter((l) => l.salesStage === "LOST").length;
  const winRate =
    wonCount + lostCount > 0 ? Math.round((wonCount / (wonCount + lostCount)) * 100) : null;
  const overdueFollowUps = leads.filter(
    (l) =>
      l.nextFollowUpAt &&
      !["WON", "LOST"].includes(l.salesStage) &&
      l.nextFollowUpAt.getTime() < Date.now(),
  ).length;
  const acceptedTotals = sumAmountsByCurrency(
    acceptedProposals.map((p) => ({ amount: p.proposedPrice, currency: p.currency })),
  );

  // Production KPIs
  const newCount = requests.filter((r) => r.workflowStatus === "NEW").length;
  const reviewCount = requests.filter((r) =>
    ["AWAITING_INFORMATION", "TECHNICAL_REVIEW", "COMPLIANCE_REVIEW"].includes(
      r.workflowStatus,
    ),
  ).length;
  const proposalSentCount = requests.filter(
    (r) => r.workflowStatus === "PROPOSAL_SENT",
  ).length;
  const activeOpsCount = projects.filter((p) =>
    ["APPROVED", "PLANNING", "IN_PRODUCTION", "QUALITY_CONTROL"].includes(p.status),
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
            {fa ? "دفتر نیله · پشتیبانی تولید B2B" : "NEELEH OFFICE · B2B PRODUCTION SUPPORT"}
          </p>
          <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
            {fa ? "CRM پشتیبانی تولید" : "Production Support CRM"}
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {fa
              ? "مدیریت یکپارچه شرکت‌ها، پایپ‌لاین فروش، درخواست‌ها، پروپوزال‌ها، پروژه‌های اجرایی و QC (بدون درگاه پرداخت آنلاین)."
              : "Unified B2B accounts, 8-stage sales pipeline, requests, immutable proposals, operational projects, and QC gates."}
          </p>
        </div>

        {canExport && (
          <div className="flex flex-wrap gap-1.5">
            {(["requests", "leads", "companies", "projects"] as const).map((entity) => (
              <a
                key={entity}
                href={`/api/dashboard/production-support/export?entity=${entity}`}
                className="inline-flex items-center gap-1 rounded border border-border bg-card px-2.5 py-1 text-[11px] hover:bg-muted"
              >
                <Download className="size-3" />
                {entity}.csv
              </a>
            ))}
          </div>
        )}
      </div>

      <ProductionCrmNav lang={fa ? "fa" : "en"} />

      {/* Sales KPIs */}
      <div className="space-y-1.5">
        <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          {fa ? "شاخص‌های فروش (تفکیک‌شده از تولید)" : "Sales KPIs (Currency-Isolated)"}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <KpiCard label={fa ? "لیدهای باز" : "Open Sales Leads"} value={activeLeadsCount} tone="blue" />
          <KpiCard label={fa ? "پیگیری عقب‌افتاده" : "Overdue Follow-ups"} value={overdueFollowUps} tone="amber" />
          <KpiCard
            label={fa ? "نرخ تبدیل (Win Rate)" : "Win Rate (Won / Decided)"}
            value={winRate !== null ? `${winRate}%` : "—"}
          />
          <div className="rounded-lg border border-border bg-card p-3">
            <div className="text-sm font-medium tabular-nums" dir="ltr">
              {formatCurrencyTotals(acceptedTotals)}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {fa ? "ارزش پروپوزال‌های تأییدشده" : "Accepted Proposal Value"}
            </div>
          </div>
        </div>
      </div>

      {/* Production KPIs */}
      <div className="space-y-1.5">
        <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          {fa ? "شاخص‌های عملیات تولید" : "Production KPIs"}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <KpiCard label={fa ? "درخواست‌های جدید" : "New Requests"} value={newCount} tone="blue" />
          <KpiCard label={fa ? "در حال بررسی" : "Under Review"} value={reviewCount} tone="amber" />
          <KpiCard label={fa ? "پروپوزال ارسال‌شده" : "Proposals Sent"} value={proposalSentCount} />
          <KpiCard label={fa ? "پروژه‌های فعال / QC" : "Active Projects / QC"} value={activeOpsCount} tone="emerald" />
        </div>
      </div>

      <ProductionCrmOverview
        lang={fa ? "fa" : "en"}
        initialRequests={serializedRequests}
        initialLeads={serializedLeads}
        canManage={canManage}
      />
    </div>
  );
}

function KpiCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | string;
  tone?: "blue" | "amber" | "emerald";
}) {
  const cls =
    tone === "blue"
      ? "text-blue-700 dark:text-blue-400"
      : tone === "amber"
        ? "text-amber-700 dark:text-amber-400"
        : tone === "emerald"
          ? "text-emerald-700 dark:text-emerald-400"
          : "";
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className={`text-xl font-medium tabular-nums ${cls}`}>{value}</div>
      <div className="mt-0.5 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function loadRequests() {
  return db.productionRequest.findMany({
    where: { archivedAt: null },
    orderBy: { createdAt: "desc" },
    include: {
      lead: {
        select: {
          id: true,
          contactName: true,
          companyName: true,
          businessEmail: true,
          companyCountry: true,
          preferredContactMethod: true,
          source: true,
          status: true,
        },
      },
      assignedTo: { select: { id: true, name: true, nameEn: true } },
      _count: {
        select: {
          proposals: { where: { archivedAt: null } },
          activities: true,
        },
      },
    },
  });
}

function loadLeads() {
  return db.productionLead.findMany({
    where: { archivedAt: null },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { requests: { where: { archivedAt: null } } } },
      requests: {
        where: { archivedAt: null },
        select: { id: true, referenceCode: true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });
}

function loadProjects() {
  return db.productionProject.findMany({
    where: { archivedAt: null },
    select: { id: true, status: true },
  });
}

function loadAcceptedProposals() {
  return db.productionProposal.findMany({
    where: { archivedAt: null, status: "ACCEPTED" },
    select: { proposedPrice: true, currency: true },
  });
}
