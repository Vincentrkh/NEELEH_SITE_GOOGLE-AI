import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import { withProductionSchema } from "@/lib/production-support-schema";
import { ProductionCrmNav } from "@/components/dashboard/production-support/production-crm-nav";
import {
  SalesPipelineBoard,
  type PipelineLeadCard,
} from "@/components/dashboard/production-support/sales-pipeline-board";

export const dynamic = "force-dynamic";

export default async function ProductionSupportPipelinePage() {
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
    PERMISSIONS.PRODUCTION_LEAD_MANAGE,
    PERMISSIONS.PRODUCTION_MANAGE,
  ]);

  const leads = await withProductionSchema(() =>
    db.productionLead.findMany({
      where: { archivedAt: null },
      orderBy: { createdAt: "desc" },
      include: {
        owner: { select: { name: true } },
        _count: { select: { requests: { where: { archivedAt: null } } } },
      },
    }),
  );

  const cards: PipelineLeadCard[] = leads.map((l) => ({
    id: l.id,
    contactName: l.contactName,
    companyName: l.companyName,
    businessEmail: l.businessEmail,
    companyCountry: l.companyCountry,
    salesStage: l.salesStage,
    leadScore: l.leadScore,
    qualificationStatus: l.qualificationStatus,
    nextFollowUpAt: l.nextFollowUpAt ? l.nextFollowUpAt.toISOString() : null,
    ownerName: l.owner?.name ?? null,
    requestCount: l._count.requests,
    createdAt: l.createdAt.toISOString(),
  }));

  const wonCount = leads.filter((l) => l.salesStage === "WON").length;
  const lostCount = leads.filter((l) => l.salesStage === "LOST").length;
  const winRate = wonCount + lostCount > 0 ? Math.round((wonCount / (wonCount + lostCount)) * 100) : null;
  const convertedWithCycle = leads.filter((l) => l.convertedAt);
  const avgCycleDays =
    convertedWithCycle.length > 0
      ? Math.round(
          convertedWithCycle.reduce(
            (sum, l) => sum + (l.convertedAt!.getTime() - l.createdAt.getTime()) / (1000 * 60 * 60 * 24),
            0,
          ) / convertedWithCycle.length,
        )
      : null;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
          {fa ? "دفتر نیله · پایپ‌لاین فروش B2B" : "NEELEH OFFICE · B2B SALES PIPELINE"}
        </p>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
          {fa ? "پایپ‌لاین فروش (۸ مرحله)" : "Sales Pipeline (8 Stages)"}
        </h1>
      </div>

      <ProductionCrmNav lang={fa ? "fa" : "en"} />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-xl font-medium tabular-nums">{leads.length}</div>
          <div className="text-xs text-muted-foreground">{fa ? "کل لیدهای فعال" : "Active Leads"}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-xl font-medium tabular-nums text-emerald-700">{wonCount}</div>
          <div className="text-xs text-muted-foreground">{fa ? "موفق (Won)" : "Won"}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-xl font-medium tabular-nums">{winRate !== null ? `${winRate}%` : "—"}</div>
          <div className="text-xs text-muted-foreground">{fa ? "نرخ تبدیل (Win Rate)" : "Win Rate"}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-xl font-medium tabular-nums">{avgCycleDays !== null ? `${avgCycleDays}d` : "—"}</div>
          <div className="text-xs text-muted-foreground">{fa ? "میانگین چرخه فروش" : "Avg Sales Cycle"}</div>
        </div>
      </div>

      <SalesPipelineBoard lang={fa ? "fa" : "en"} initialLeads={cards} canManage={canManage} />
    </div>
  );
}
