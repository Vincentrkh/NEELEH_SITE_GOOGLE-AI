import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import {
  ProductionSchemaUnavailableError,
  withProductionSchema,
} from "@/lib/production-support-schema";
import {
  ProductionCrmOverview,
  type CrmLeadRow,
  type CrmRequestRow,
} from "@/components/dashboard/production-support/crm-overview";

export const dynamic = "force-dynamic";

export default async function DashboardProductionSupportPage() {
  const [user, lang] = await Promise.all([getCurrentUser(), getServerLang()]);
  const fa = lang === "fa";
  const isAdmin = Boolean(user?.roles.includes("ADMIN"));
  const canView =
    isAdmin || Boolean(user && hasPermission(user.permissions, PERMISSIONS.PRODUCTION_VIEW));
  const canManage =
    isAdmin || Boolean(user && hasPermission(user.permissions, PERMISSIONS.PRODUCTION_MANAGE));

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
  };
  try {
    data = await withProductionSchema(async () => {
      const [requests, leads] = await Promise.all([loadRequests(), loadLeads()]);
      return { requests, leads };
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
          <p className="text-xs leading-relaxed text-muted-foreground">
            {err.code === "CLIENT_STALE"
              ? fa
                ? "نسخه کلاینت Prisma روی سرور قدیمی است. دستور زیر را در ریشه پروژه اجرا کرده و سرویس را ری‌استارت کنید:"
                : "The generated Prisma Client on this server is outdated. Run the command below in the project root and restart the server:"
              : fa
                ? "برای فعال‌سازی جداول جدید بدون آسیب به داده‌های فعلی، دستور زیر را در ریشه پروژه اجرا کرده و سپس صفحه را رفرش کنید:"
                : "To create the new tables without modifying existing data, run this additive command in the project root and reload:"}
          </p>
          <pre
            dir="ltr"
            className="overflow-x-auto rounded-md border border-border bg-card px-3 py-2.5 text-[11px] font-mono text-foreground"
          >
            {`npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261219093000_add_production_support/migration.sql && npx prisma generate`}
          </pre>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/dashboard/production-support/"
              className="rounded-md bg-foreground px-3.5 py-1.5 text-xs font-medium text-background"
            >
              {fa ? "تلاش مجدد" : "Retry"}
            </Link>
            <Link
              href="/dashboard/"
              className="rounded-md border border-border bg-card px-3.5 py-1.5 text-xs font-medium"
            >
              {fa ? "بازگشت به داشبورد" : "Back to Dashboard"}
            </Link>
          </div>
        </div>
      );
    }
    throw err;
  }

  const { requests, leads } = data;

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

  const newCount = requests.filter((r) => r.workflowStatus === "NEW").length;
  const reviewCount = requests.filter((r) =>
    ["AWAITING_INFORMATION", "TECHNICAL_REVIEW", "COMPLIANCE_REVIEW"].includes(
      r.workflowStatus,
    ),
  ).length;
  const activeProductionCount = requests.filter((r) =>
    ["APPROVED", "IN_PRODUCTION", "QUALITY_CONTROL"].includes(r.workflowStatus),
  ).length;
  const proposalSentCount = requests.filter(
    (r) => r.workflowStatus === "PROPOSAL_SENT",
  ).length;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
          {fa ? "دفتر نیله · پشتیبانی تولید B2B" : "NEELEH OFFICE · B2B PRODUCTION SUPPORT"}
        </p>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
          {fa ? "CRM پشتیبانی تولید" : "Production Support CRM"}
        </h1>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {fa
            ? "مدیریت لیدها، درخواست‌های پروژه، گردش‌کار ۱۱ مرحله‌ای، یادداشت‌های داخلی و پروپوزال‌ها (بدون درگاه پرداخت خودکار)."
            : "Manage B2B leads, project requests, 11-stage workflow, internal notes, and offline proposals (no automatic payment collection)."}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <KpiCard label={fa ? "درخواست‌های جدید" : "New Requests"} value={newCount} tone="blue" />
        <KpiCard label={fa ? "در حال بررسی" : "In Review / Info"} value={reviewCount} tone="amber" />
        <KpiCard label={fa ? "پروپوزال ارسال‌شده" : "Proposal Sent"} value={proposalSentCount} />
        <KpiCard label={fa ? "تولید / کنترل کیفیت" : "Active / QC"} value={activeProductionCount} tone="emerald" />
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
  value: number;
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
      _count: { select: { proposals: true, activities: true } },
    },
  });
}

function loadLeads() {
  return db.productionLead.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { requests: true } },
      requests: {
        select: { id: true, referenceCode: true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });
}
