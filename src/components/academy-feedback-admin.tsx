"use client";

import * as React from "react";
import Link from "next/link";
import { useLang } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import {
  ACADEMY_TEST_CHECKLIST_ITEMS,
  FEEDBACK_STATUS_OPTIONS,
  PREFERRED_PATH_OPTIONS,
  REGISTRATION_FRICTION_OPTIONS,
  TESTER_ROLE_OPTIONS,
  type FeedbackAnalyticsSummary,
} from "@/lib/academy-tour-feedback";
import { localeDateTime, localeNumber } from "@/lib/format";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Search,
  Trash2,
} from "lucide-react";

export type AdminFeedbackItem = {
  id: string;
  testerName: string | null;
  testerRole: string;
  contactInfo: string | null;
  completedChecklist: string[];
  checklistTotal: number;
  checklistCompleted: number;
  easeRating: number;
  registrationClarity: number;
  scheduleSelectionClarity: number;
  tourHelpful: number | null;
  preferredPath: string;
  frictionPoints: string[];
  mostConfusingStep: string | null;
  suggestions: string;
  testedDevice: string;
  lang: string;
  pagePath: string;
  status: string;
  adminNote: string | null;
  createdAt: string;
};

type Props = {
  initialSummary: FeedbackAnalyticsSummary;
  initialItems: AdminFeedbackItem[];
  canUpdate: boolean;
  canDelete: boolean;
};

export function AcademyFeedbackAdmin({
  initialSummary,
  initialItems,
  canUpdate,
  canDelete,
}: Props) {
  const { lang, isRTL } = useLang();
  const fa = lang === "fa";
  const { toast } = useToast();

  const [summary, setSummary] = React.useState(initialSummary);
  const [items, setItems] = React.useState(initialItems);
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [query, setQuery] = React.useState("");
  const [savingId, setSavingId] = React.useState<string | null>(null);
  const [notesDraft, setNotesDraft] = React.useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const item of initialItems) {
      map[item.id] = item.adminNote ?? "";
    }
    return map;
  });

  const frictionLabelMap = React.useMemo(() => {
    const m = new Map<string, { fa: string; en: string }>();
    for (const f of REGISTRATION_FRICTION_OPTIONS) {
      m.set(f.id, { fa: f.labelFa, en: f.labelEn });
    }
    return m;
  }, []);

  const pathLabelMap = React.useMemo(() => {
    const m = new Map<string, { fa: string; en: string }>();
    for (const p of PREFERRED_PATH_OPTIONS) {
      m.set(p.id, { fa: p.labelFa, en: p.labelEn });
    }
    return m;
  }, []);

  const roleLabelMap = React.useMemo(() => {
    const m = new Map<string, { fa: string; en: string }>();
    for (const r of TESTER_ROLE_OPTIONS) {
      m.set(r.id, { fa: r.labelFa, en: r.labelEn });
    }
    return m;
  }, []);

  const checklistLabelMap = React.useMemo(() => {
    const m = new Map<string, { fa: string; en: string }>();
    for (const c of ACADEMY_TEST_CHECKLIST_ITEMS) {
      m.set(c.id, { fa: c.titleFa, en: c.titleEn });
    }
    return m;
  }, []);

  const visibleItems = React.useMemo(() => {
    return items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (query.trim()) {
        const needle = query.trim().toLowerCase();
        const hay = [
          item.testerName ?? "",
          item.contactInfo ?? "",
          item.mostConfusingStep ?? "",
          item.suggestions ?? "",
          item.adminNote ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [items, statusFilter, query]);

  async function refreshFromApi() {
    try {
      const res = await fetch("/api/dashboard/academy-feedback/", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        summary: FeedbackAnalyticsSummary;
        items: AdminFeedbackItem[];
      };
      setSummary(data.summary);
      setItems(data.items);
    } catch {
      // ignore transient refresh failure
    }
  }

  async function updateFeedback(
    id: string,
    patch: { status?: string; adminNote?: string },
  ) {
    setSavingId(id);
    try {
      const res = await fetch(`/api/dashboard/academy-feedback/${id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        toast({
          title: fa ? "ذخیره انجام نشد" : "Failed to save",
          variant: "destructive",
        });
        return;
      }
      await refreshFromApi();
      toast({
        title: fa ? "به‌روزرسانی شد" : "Updated",
      });
    } finally {
      setSavingId(null);
    }
  }

  async function deleteFeedback(id: string) {
    setSavingId(id);
    try {
      const res = await fetch(`/api/dashboard/academy-feedback/${id}/`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast({
          title: fa ? "حذف انجام نشد" : "Delete failed",
          variant: "destructive",
        });
        return;
      }
      await refreshFromApi();
      toast({ title: fa ? "گزارش تست حذف شد" : "Test report removed" });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="text-xs font-mono text-muted-foreground mb-1">
            {fa ? "بهینه‌سازی ثبت‌نام · دوره تست آکادمی" : "ACADEMY BETA QA & FUNNEL INSIGHTS"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight">
            {fa
              ? "گزارش چک‌لیست تست و نظرسنجی مسیرهای ثبت‌نام"
              : "Test-Period Checklist & Registration Feedback"}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {fa
              ? "پایش گلوگاه‌های ثبت‌نام، نرخ تکمیل چک‌لیست بازدیدکنندگان و امتیاز شفافیت نوبت‌دهی."
              : "Monitor visitor test completion, registration bottlenecks, and scheduling clarity scores."}
          </p>
        </div>

        <Link
          href="/tour"
          target="_blank"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-border bg-card px-4 text-xs font-medium hover:bg-secondary transition-colors"
        >
          <ExternalLink className="size-3.5" aria-hidden />
          <span>{fa ? "مشاهده صفحه تور و نظرسنجی عمومی" : "Open Public Tour & Survey"}</span>
          <ArrowUpRight className={`size-3.5 ${isRTL ? "-scale-x-100" : ""}`} aria-hidden />
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label={fa ? "کل گزارش‌های تست" : "Total Test Reports"}
          value={localeNumber(lang, summary.totalCount)}
          sub={
            fa
              ? `${localeNumber(lang, summary.newCount)} جدید · ${localeNumber(lang, summary.resolvedCount)} اصلاح‌شده`
              : `${summary.newCount} new · ${summary.resolvedCount} resolved`
          }
        />
        <KpiCard
          label={fa ? "میانگین تکمیل چک‌لیست" : "Avg Checklist Completion"}
          value={`${localeNumber(lang, summary.avgChecklistPercent)}٪`}
          sub={fa ? "از ۸ گام استاندارد آکادمی" : "Across 8 verification steps"}
        />
        <KpiCard
          label={fa ? "وضوح مسیرهای ثبت‌نام" : "Registration Clarity"}
          value={`${localeNumber(lang, summary.avgRegistrationClarity)} / ${localeNumber(lang, 5)}`}
          sub={
            fa
              ? `سهولت کلی: ${localeNumber(lang, summary.avgEaseRating)} از ۵`
              : `Overall ease: ${summary.avgEaseRating} / 5`
          }
        />
        <KpiCard
          label={fa ? "وضوح انتخاب نوبت / استودیو" : "Schedule Picker Clarity"}
          value={`${localeNumber(lang, summary.avgScheduleClarity)} / ${localeNumber(lang, 5)}`}
          sub={
            summary.avgTourHelpful !== null
              ? fa
                ? `امتیاز تور راهنما: ${localeNumber(lang, summary.avgTourHelpful)} از ۵`
                : `Guided tour: ${summary.avgTourHelpful} / 5`
              : fa
                ? "بر اساس انتخاب اسلات استودیو"
                : "Studio & cohort time slots"
          }
        />
      </div>

      {/* Bottlenecks & Checklist Insights */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Registration Friction Points */}
        <section className="rounded-lg border border-border bg-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-600" aria-hidden />
              <span>
                {fa
                  ? "موانع و گلوگاه‌های ثبت‌نام (بر اساس فراوانی)"
                  : "Top Registration Friction Points"}
              </span>
            </h2>
            <span className="text-xs text-muted-foreground tabular-nums">
              {fa ? `${localeNumber(lang, summary.totalCount)} نمونه` : `n=${summary.totalCount}`}
            </span>
          </div>

          <div className="space-y-3">
            {summary.frictionStats.map((f) => (
              <div key={f.id} className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-foreground">{fa ? f.labelFa : f.labelEn}</span>
                  <span className="font-mono text-muted-foreground tabular-nums shrink-0">
                    {localeNumber(lang, f.count)} ({localeNumber(lang, f.percent)}٪)
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      f.id === "no_major_friction" ? "bg-emerald-600" : "bg-foreground"
                    }`}
                    style={{ width: `${f.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Checklist Item Completion Breakdown + Preferred Paths */}
        <section className="rounded-lg border border-border bg-card p-5 space-y-5">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <ClipboardCheck className="size-4 text-foreground" aria-hidden />
              <span>{fa ? "نرخ تست هر بخش از چک‌لیست" : "Checklist Coverage by Step"}</span>
            </h2>
            <div className="space-y-2.5">
              {summary.checklistStats.map((c) => (
                <div key={c.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-foreground truncate">{fa ? c.titleFa : c.titleEn}</span>
                    <span className="font-mono text-muted-foreground tabular-nums shrink-0">
                      {localeNumber(lang, c.percent)}٪
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 transition-all"
                      style={{ width: `${c.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-border space-y-2.5">
            <h3 className="text-xs font-semibold text-muted-foreground">
              {fa ? "مسیر ثبت‌نام ترجیحی بازدیدکنندگان" : "Preferred Registration Pathways"}
            </h3>
            <div className="grid sm:grid-cols-2 gap-2 text-xs">
              {summary.pathStats.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border/80 bg-secondary/25 px-3 py-2"
                >
                  <span className="truncate text-foreground">{fa ? p.labelFa : p.labelEn}</span>
                  <span className="font-mono text-muted-foreground tabular-nums shrink-0">
                    {localeNumber(lang, p.count)} ({localeNumber(lang, p.percent)}٪)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Filter & Submissions Inbox */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "NEW", "REVIEWED", "RESOLVED"] as const).map((st) => {
              const active = statusFilter === st;
              const label =
                st === "ALL"
                  ? fa
                    ? "همه"
                    : "All"
                  : fa
                    ? FEEDBACK_STATUS_OPTIONS.find((o) => o.id === st)?.labelFa ?? st
                    : FEEDBACK_STATUS_OPTIONS.find((o) => o.id === st)?.labelEn ?? st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="size-3.5 text-muted-foreground absolute top-1/2 -translate-y-1/2 start-3" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={fa ? "جستجو در نظرها، نام یا یادداشت..." : "Search feedback or notes..."}
              className="w-full rounded-md border border-border bg-card ps-9 pe-3 py-2 text-xs outline-none focus:border-foreground"
            />
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
            {fa
              ? "هنوز بازخوردی مطابق این فیلتر ثبت نشده است."
              : "No test feedback reports match the selected filters."}
          </div>
        ) : (
          <div className="space-y-4">
            {visibleItems.map((item) => {
              const roleMeta = roleLabelMap.get(item.testerRole);
              const pathMeta = pathLabelMap.get(item.preferredPath);
              const isSaving = savingId === item.id;
              return (
                <article
                  key={item.id}
                  className="rounded-lg border border-border bg-card p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">
                          {item.testerName || (fa ? "بازدیدکننده ناشناس" : "Anonymous Tester")}
                        </span>
                        <span aria-hidden>·</span>
                        <span>{roleMeta ? (fa ? roleMeta.fa : roleMeta.en) : item.testerRole}</span>
                        {item.contactInfo && (
                          <>
                            <span aria-hidden>·</span>
                            <span dir="ltr" className="font-mono">
                              {item.contactInfo}
                            </span>
                          </>
                        )}
                        <span aria-hidden>·</span>
                        <span>{item.testedDevice}</span>
                        <span aria-hidden>·</span>
                        <span className="tabular-nums">{localeDateTime(lang, item.createdAt)}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
                        <span>
                          {fa
                            ? `چک‌لیست: ${localeNumber(lang, item.checklistCompleted)}/${localeNumber(lang, item.checklistTotal)}`
                            : `Checklist: ${item.checklistCompleted}/${item.checklistTotal}`}
                        </span>
                        <span aria-hidden>·</span>
                        <span>
                          {fa
                            ? `سهولت: ${localeNumber(lang, item.easeRating)}/۵`
                            : `Ease: ${item.easeRating}/5`}
                        </span>
                        <span aria-hidden>·</span>
                        <span>
                          {fa
                            ? `وضوح ثبت‌نام: ${localeNumber(lang, item.registrationClarity)}/۵`
                            : `Reg clarity: ${item.registrationClarity}/5`}
                        </span>
                        <span aria-hidden>·</span>
                        <span>
                          {fa
                            ? `زمان‌بندی استودیو: ${localeNumber(lang, item.scheduleSelectionClarity)}/۵`
                            : `Slots: ${item.scheduleSelectionClarity}/5`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        disabled={!canUpdate || isSaving}
                        value={item.status}
                        onChange={(e) => updateFeedback(item.id, { status: e.target.value })}
                        className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium outline-none focus:border-foreground"
                      >
                        {FEEDBACK_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {fa ? opt.labelFa : opt.labelEn}
                          </option>
                        ))}
                      </select>
                      {canDelete && (
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => deleteFeedback(item.id)}
                          aria-label={fa ? "حذف گزارش" : "Delete feedback"}
                          className="grid size-8 place-items-center rounded-md border border-border text-muted-foreground hover:text-destructive hover:border-destructive transition-colors"
                        >
                          <Trash2 className="size-3.5" aria-hidden />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Preferred path & Friction observations */}
                  <div className="grid md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-md border border-border/80 bg-secondary/20 p-3 space-y-1">
                      <div className="text-muted-foreground">
                        {fa ? "مسیر ترجیحی ثبت‌نام" : "Preferred path"}
                      </div>
                      <div className="font-medium text-foreground">
                        {pathMeta ? (fa ? pathMeta.fa : pathMeta.en) : item.preferredPath}
                      </div>
                    </div>

                    <div className="rounded-md border border-border/80 bg-secondary/20 p-3 space-y-1">
                      <div className="text-muted-foreground">
                        {fa ? "موانع گزارش‌شده" : "Reported friction"}
                      </div>
                      <div className="font-medium text-foreground">
                        {item.frictionPoints.length > 0
                          ? item.frictionPoints
                              .map((fid) => {
                                const m = frictionLabelMap.get(fid);
                                return m ? (fa ? m.fa : m.en) : fid;
                              })
                              .join(" · ")
                          : fa
                            ? "موردی انتخاب نشده"
                            : "None selected"}
                      </div>
                    </div>
                  </div>

                  {(item.mostConfusingStep || item.suggestions) && (
                    <div className="space-y-1.5 text-sm">
                      {item.mostConfusingStep && (
                        <div className="text-xs text-muted-foreground">
                          <strong className="text-foreground">
                            {fa ? "بخش دارای ابهام: " : "Confusing step: "}
                          </strong>
                          {item.mostConfusingStep}
                        </div>
                      )}
                      {item.suggestions && (
                        <p className="rounded-md border border-border/70 bg-background px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed text-foreground">
                          {item.suggestions}
                        </p>
                      )}
                    </div>
                  )}

                  {item.completedChecklist.length > 0 && (
                    <div className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1">
                      <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" aria-hidden />
                      <span>
                        {item.completedChecklist
                          .map((cid) => {
                            const cm = checklistLabelMap.get(cid);
                            return cm ? (fa ? cm.fa : cm.en) : cid;
                          })
                          .join(" · ")}
                      </span>
                    </div>
                  )}

                  {/* Admin note */}
                  {canUpdate && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
                      <input
                        type="text"
                        value={notesDraft[item.id] ?? ""}
                        onChange={(e) =>
                          setNotesDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder={fa ? "یادداشت پیگیری تیم محصول..." : "Internal optimization note..."}
                        className="flex-1 min-w-[200px] rounded-md border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-foreground"
                      />
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() =>
                          updateFeedback(item.id, {
                            adminNote: notesDraft[item.id] ?? "",
                          })
                        }
                        className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-secondary transition-colors"
                      >
                        {fa ? "ذخیره یادداشت" : "Save note"}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function KpiCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-1">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-2xl font-medium tabular-nums text-foreground">{value}</div>
      <div className="text-[11px] text-muted-foreground tabular-nums">{sub}</div>
    </div>
  );
}
