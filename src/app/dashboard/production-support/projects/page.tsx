import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  OPS_PROJECT_STATUS_LABELS,
  formatCurrencyTotals,
  sumAmountsByCurrency,
  type ProductionOpsProjectStatus,
} from "@/lib/domain/production-support";
import { getServerLang } from "@/lib/i18n";
import { PERMISSIONS } from "@/lib/permissions";
import { hasProductionAccess } from "@/lib/production-support-auth";
import { withProductionSchema } from "@/lib/production-support-schema";
import { ProductionCrmNav } from "@/components/dashboard/production-support/production-crm-nav";

export const dynamic = "force-dynamic";

export default async function ProductionSupportProjectsPage() {
  const [user, lang] = await Promise.all([getCurrentUser(), getServerLang()]);
  const fa = lang === "fa";

  if (!hasProductionAccess(user, PERMISSIONS.PRODUCTION_VIEW)) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        {fa ? "دسترسی مجاز نیست." : "Access denied."}
      </div>
    );
  }

  const projects = await withProductionSchema(() =>
    db.productionProject.findMany({
      where: { archivedAt: null },
      orderBy: { createdAt: "desc" },
      include: {
        company: { select: { id: true, name: true } },
        manager: { select: { id: true, name: true, nameEn: true } },
        acceptedProposal: { select: { id: true, proposalNumber: true } },
        _count: {
          select: {
            tasks: { where: { archivedAt: null } },
            deliverables: { where: { archivedAt: null } },
          },
        },
      },
    }),
  );

  const budgetByCurrency = sumAmountsByCurrency(
    projects.map((p) => ({ amount: p.budgetAmount, currency: p.currency })),
  );
  const inProdCount = projects.filter((p) => p.status === "IN_PRODUCTION").length;
  const qcCount = projects.filter((p) => p.status === "QUALITY_CONTROL").length;
  const deliveredCount = projects.filter((p) =>
    ["DELIVERED", "CLOSED"].includes(p.status),
  ).length;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
          {fa ? "دفتر نیله · عملیات تولید" : "NEELEH OFFICE · PRODUCTION OPERATIONS"}
        </p>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
          {fa ? "پروژه‌های اجرایی و کنترل کیفیت" : "Operational Projects & QC"}
        </h1>
      </div>

      <ProductionCrmNav lang={fa ? "fa" : "en"} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-xl font-medium tabular-nums text-orange-700">{inProdCount}</div>
          <div className="text-xs text-muted-foreground">{fa ? "در حال تولید" : "In Production"}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-xl font-medium tabular-nums text-violet-700">{qcCount}</div>
          <div className="text-xs text-muted-foreground">{fa ? "در حال کنترل کیفیت" : "In QC"}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-xl font-medium tabular-nums text-teal-700">{deliveredCount}</div>
          <div className="text-xs text-muted-foreground">{fa ? "تحویل / بسته شده" : "Delivered / Closed"}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-sm font-medium tabular-nums" dir="ltr">
            {formatCurrencyTotals(budgetByCurrency)}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {fa ? "حجم قرارداد (تفکیک ارزی)" : "Active Budgets (By Currency)"}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-xs">
          <thead className="border-b border-border bg-muted/40 text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5 text-start font-medium">{fa ? "کد" : "Code"}</th>
              <th className="px-3 py-2.5 text-start font-medium">{fa ? "پروژه" : "Project"}</th>
              <th className="px-3 py-2.5 text-start font-medium">{fa ? "شرکت" : "Company"}</th>
              <th className="px-3 py-2.5 text-start font-medium">{fa ? "وضعیت" : "Status"}</th>
              <th className="px-3 py-2.5 text-start font-medium">{fa ? "مدیر پروژه" : "Manager"}</th>
              <th className="px-3 py-2.5 text-center font-medium">{fa ? "تسک / خروجی" : "Tasks / Deliv."}</th>
              <th className="px-3 py-2.5 text-end font-medium">{fa ? "مبلغ" : "Budget"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {projects.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">
                  {fa
                    ? "هنوز پروژه‌ای از تأیید پروپوزال ایجاد نشده است."
                    : "No operational projects yet. Accept a SENT proposal to create one atomically."}
                </td>
              </tr>
            ) : (
              projects.map((p) => {
                const meta = OPS_PROJECT_STATUS_LABELS[p.status as ProductionOpsProjectStatus];
                return (
                  <tr key={p.id} className="hover:bg-muted/20">
                    <td className="px-3 py-2.5 font-mono text-[11px]" dir="ltr">
                      <Link href={`/dashboard/production-support/projects/${p.id}/`} className="hover:underline">
                        {p.projectCode}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 font-medium">
                      <Link href={`/dashboard/production-support/projects/${p.id}/`} className="hover:underline">
                        {p.title}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5">{p.company?.name ?? "—"}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-medium ${meta?.tone ?? ""}`}>
                        {meta ? (fa ? meta.fa : meta.en) : p.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">{p.manager ? (fa ? p.manager.name : p.manager.nameEn || p.manager.name) : "—"}</td>
                    <td className="px-3 py-2.5 text-center tabular-nums">
                      {p._count.tasks} / {p._count.deliverables}
                    </td>
                    <td className="px-3 py-2.5 text-end font-medium tabular-nums" dir="ltr">
                      {p.budgetAmount.toLocaleString()} {p.currency}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
