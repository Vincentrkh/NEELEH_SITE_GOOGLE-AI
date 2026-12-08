"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useLang } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import { localeNumber, localeDateTime } from "@/lib/format";
import type { AnalyticsReport, AnalyticsTimeframe } from "@/lib/analytics";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Clock,
  ExternalLink,
  Globe,
  Monitor,
  RefreshCw,
  Search,
  Smartphone,
  Tablet,
  Trash2,
  Users,
  X,
} from "lucide-react";

type DetailTab = "origins" | "flows" | "pages" | "recent";

function formatHourRange(hour: number, fa: boolean): string {
  const h1 = String(hour).padStart(2, "0");
  const h2 = String((hour + 1) % 24).padStart(2, "0");
  const raw = `${h1}:00–${h2}:00`;
  return fa ? localeNumber("fa", raw) : raw;
}

function formatHourShort(hour: number, fa: boolean): string {
  const h = String(hour).padStart(2, "0");
  return fa ? localeNumber("fa", h) : h;
}

function humanizePath(path: string, fa: boolean): string {
  if (path === "(direct)") return fa ? "ورود مستقیم" : "Direct entry";
  if (path === "/") return fa ? "صفحه اصلی" : "Home";
  if (path === "/courses/") return fa ? "دوره‌ها" : "Courses";
  if (path.startsWith("/courses/")) return fa ? "صفحه دوره" : "Course detail";
  if (path === "/blog/") return fa ? "وبلاگ و مقالات" : "Blog";
  if (path.startsWith("/blog/")) return fa ? "مقاله وبلاگ" : "Blog post";
  if (path === "/quick-bank/") return fa ? "بانک ابزار و مصالح" : "Tool & Quick Bank";
  if (path === "/panel/") return fa ? "پنل هنرجو" : "Student panel";
  if (path === "/login/") return fa ? "ورود و ثبت‌نام" : "Login / Register";
  if (path === "/register/") return fa ? "ثبت‌نام دوره" : "Course registration";
  if (path.startsWith("/p/")) return fa ? "صفحه ساکن" : "Static page";
  return path.includes(".") && !path.startsWith("/")
    ? fa
      ? `ارجاع از ${path}`
      : `From ${path}`
    : fa
    ? "صفحه سایت"
    : "Site page";
}

function deviceLabel(dev: string, fa: boolean): string {
  if (dev === "mobile") return fa ? "موبایل" : "Mobile";
  if (dev === "tablet") return fa ? "تبلت" : "Tablet";
  return fa ? "دسکتاپ" : "Desktop";
}

function DeviceIcon({ deviceType }: { deviceType: string }) {
  if (deviceType === "mobile") return <Smartphone className="size-3 shrink-0" aria-hidden />;
  if (deviceType === "tablet") return <Tablet className="size-3 shrink-0" aria-hidden />;
  return <Monitor className="size-3 shrink-0" aria-hidden />;
}

export function AnalyticsDashboardClient({
  initialReport,
  isAdmin,
}: {
  initialReport: AnalyticsReport;
  isAdmin: boolean;
}) {
  const { lang } = useLang();
  const fa = lang === "fa";
  const { toast } = useToast();

  const [report, setReport] = useState<AnalyticsReport>(initialReport);
  const [timeframe, setTimeframe] = useState<AnalyticsTimeframe>(initialReport.timeframe);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilterPath, setActiveFilterPath] = useState("");
  const [activeTab, setActiveTab] = useState<DetailTab>("origins");
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [pruning, setPruning] = useState(false);

  async function fetchReport(
    nextDays: AnalyticsTimeframe = timeframe,
    pathFilter: string = activeFilterPath
  ) {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ days: String(nextDays) });
      if (pathFilter.trim()) qs.set("path", pathFilter.trim());
      const res = await fetch(`/api/dashboard/analytics/?${qs.toString()}`);
      if (!res.ok) {
        toast({
          title: fa ? "خطا در بارگذاری آمار" : "Failed to load analytics",
          variant: "destructive",
        });
        return;
      }
      const data = (await res.json()) as AnalyticsReport;
      setReport(data);
    } finally {
      setLoading(false);
    }
  }

  async function handleTimeframeChange(nextDays: AnalyticsTimeframe) {
    setTimeframe(nextDays);
    setSelectedHour(null);
    await fetchReport(nextDays, activeFilterPath);
  }

  async function applyPathFilter(path: string) {
    const clean = path === "(direct)" ? "" : path;
    setActiveFilterPath(clean);
    await fetchReport(timeframe, clean);
  }

  async function handlePruneOld() {
    if (!isAdmin) return;
    setPruning(true);
    try {
      const res = await fetch("/api/dashboard/analytics/?scope=older30", {
        method: "DELETE",
      });
      if (!res.ok) {
        toast({
          title: fa ? "پاکسازی انجام نشد" : "Prune failed",
          variant: "destructive",
        });
        return;
      }
      const data = (await res.json()) as { deletedCount?: number };
      toast({
        title: fa
          ? `${localeNumber("fa", data.deletedCount ?? 0)} رکورد قدیمی‌تر از ۳۰ روز پاک شد`
          : `Removed ${data.deletedCount ?? 0} records older than 30 days`,
      });
      await fetchReport(timeframe, activeFilterPath);
    } finally {
      setPruning(false);
    }
  }

  const maxHourCount = useMemo(
    () => Math.max(1, ...report.hourly.map((h) => h.count)),
    [report.hourly]
  );

  const inspectedHour = useMemo(() => {
    const target = selectedHour ?? report.summary.peakHour.hour;
    return report.hourly[target] ?? { hour: 0, count: 0, uniqueSessions: 0 };
  }, [report.hourly, report.summary.peakHour.hour, selectedHour]);

  const query = searchQuery.trim().toLowerCase();

  const filteredOrigins = useMemo(() => {
    if (!query) return report.byOrigin;
    return report.byOrigin.filter(
      (o) =>
        o.fromPath.toLowerCase().includes(query) ||
        o.referrerHost.toLowerCase().includes(query) ||
        humanizePath(o.fromPath, fa).toLowerCase().includes(query)
    );
  }, [report.byOrigin, query, fa]);

  const filteredFlows = useMemo(() => {
    if (!query) return report.transitions;
    return report.transitions.filter(
      (t) =>
        t.fromPath.toLowerCase().includes(query) ||
        t.toPath.toLowerCase().includes(query) ||
        humanizePath(t.fromPath, fa).toLowerCase().includes(query) ||
        humanizePath(t.toPath, fa).toLowerCase().includes(query)
    );
  }, [report.transitions, query, fa]);

  const filteredPages = useMemo(() => {
    if (!query) return report.byPage;
    return report.byPage.filter(
      (p) =>
        p.path.toLowerCase().includes(query) ||
        humanizePath(p.path, fa).toLowerCase().includes(query)
    );
  }, [report.byPage, query, fa]);

  const filteredRecent = useMemo(() => {
    return report.recent.filter((r) => {
      if (selectedHour !== null && r.hourOfDay !== selectedHour) return false;
      if (!query) return true;
      return (
        r.path.toLowerCase().includes(query) ||
        r.fromPath.toLowerCase().includes(query) ||
        humanizePath(r.path, fa).toLowerCase().includes(query) ||
        humanizePath(r.fromPath, fa).toLowerCase().includes(query)
      );
    });
  }, [report.recent, selectedHour, query, fa]);

  const maxPageCount = useMemo(
    () => Math.max(1, ...report.byPage.map((p) => p.count)),
    [report.byPage]
  );

  const maxOriginCount = useMemo(
    () => Math.max(1, ...report.byOrigin.map((o) => o.count)),
    [report.byOrigin]
  );

  const totalVisitsInRange = Math.max(1, report.summary.totalVisits);

  const timeBandLabels: Record<
    AnalyticsReport["timeBands"][number]["key"],
    { label: string; range: string }
  > = {
    night: {
      label: fa ? "بامداد" : "Night",
      range: fa ? "۰۰–۰۶" : "00–06",
    },
    morning: {
      label: fa ? "صبح" : "Morning",
      range: fa ? "۰۶–۱۲" : "06–12",
    },
    afternoon: {
      label: fa ? "بعدازظهر" : "Afternoon",
      range: fa ? "۱۲–۱۸" : "12–18",
    },
    evening: {
      label: fa ? "شب" : "Evening",
      range: fa ? "۱۸–۲۴" : "18–24",
    },
  };

  const timeframeOptions: { value: AnalyticsTimeframe; label: string }[] = [
    { value: 1, label: fa ? "۲۴ ساعت" : "24h" },
    { value: 7, label: fa ? "۷ روز" : "7d" },
    { value: 30, label: fa ? "۳۰ روز" : "30d" },
    { value: 0, label: fa ? "همه" : "All" },
  ];

  const FlowArrow = fa ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-2.5">
      {/* ─── Header & Unified Filter Bar ─── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 border-b border-border pb-2">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
            {fa ? "ترافیک و رفتار بازدیدکنندگان" : "Traffic & Visitor Telemetry"}
          </p>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h1 className="text-base sm:text-lg font-medium tracking-[-0.02em]">
              {fa ? "آمار بازدید صفحات" : "Page Visit Analytics"}
            </h1>
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {fa ? "زمان مبنا: تهران" : "Timezone: Asia/Tehran"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Timeframe segmented switch */}
          <div className="inline-flex items-center rounded-md border border-border bg-secondary/40 p-0.5">
            {timeframeOptions.map((opt) => {
              const active = timeframe === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleTimeframeChange(opt.value)}
                  className={`h-6 px-2 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Search box */}
          <div className="relative w-40 sm:w-48">
            <Search className="size-3.5 absolute top-1/2 -translate-y-1/2 start-2 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={fa ? "فیلتر مسیر یا مبدأ..." : "Filter path or origin..."}
              className="w-full h-7 bg-card border border-border rounded-md ps-7 pe-2 text-[11px] outline-none focus:border-foreground transition-colors"
            />
          </div>

          <button
            type="button"
            onClick={() => fetchReport(timeframe, activeFilterPath)}
            disabled={loading}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2.5 text-[11px] font-medium hover:bg-secondary transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`size-3 ${loading ? "animate-spin" : ""}`} />
            <span>{fa ? "بروزرسانی" : "Refresh"}</span>
          </button>

          {isAdmin && report.summary.allTimeVisits > 0 && (
            <button
              type="button"
              onClick={handlePruneOld}
              disabled={pruning}
              title={fa ? "حذف بازدیدهای قدیمی‌تر از ۳۰ روز" : "Prune visits older than 30 days"}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Trash2 className="size-3" />
              <span className="hidden sm:inline">{fa ? "پاکسازی قدیمی" : "Prune 30d+"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Active path filter notice if selected */}
      {activeFilterPath && (
        <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-secondary/40 px-2.5 py-1 text-[11px]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-muted-foreground">{fa ? "فیلتر فعال صفحه:" : "Filtered page:"}</span>
            <span dir="ltr" className="font-mono text-foreground truncate">
              {activeFilterPath}
            </span>
          </div>
          <button
            type="button"
            onClick={() => applyPathFilter("")}
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
          >
            <X className="size-3" />
            <span>{fa ? "حذف فیلتر" : "Clear"}</span>
          </button>
        </div>
      )}

      {/* ─── 4-Column Compact KPI Strip ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <div className="relative rounded-lg border border-border bg-card/95 p-2.5">
          <div
            className="absolute top-0 inset-x-2.5 h-[2px] opacity-80"
            style={{ backgroundColor: "var(--studio-accent, var(--foreground))" }}
          />
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-muted-foreground">
              {fa ? "تعداد کل بازدید" : "Total Visits"}
            </span>
            <Activity className="size-3.5 text-muted-foreground" aria-hidden />
          </div>
          <div className="text-lg sm:text-xl font-semibold tabular-nums leading-tight">
            {localeNumber(lang, report.summary.totalVisits)}
          </div>
          <div className="mt-0.5 text-[10.5px] text-muted-foreground tabular-nums truncate">
            {fa
              ? `امروز: ${localeNumber("fa", report.summary.todayVisits)} · کل ثبت‌شده: ${localeNumber("fa", report.summary.allTimeVisits)}`
              : `Today: ${report.summary.todayVisits} · All-time: ${report.summary.allTimeVisits}`}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card/95 p-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-muted-foreground">
              {fa ? "بازدیدکنندگان یکتا" : "Unique Sessions"}
            </span>
            <Users className="size-3.5 text-muted-foreground" aria-hidden />
          </div>
          <div className="text-lg sm:text-xl font-semibold tabular-nums leading-tight">
            {localeNumber(lang, report.summary.uniqueSessions)}
          </div>
          <div className="mt-0.5 text-[10.5px] text-muted-foreground tabular-nums truncate">
            {fa
              ? `${localeNumber("fa", report.summary.activePagesCount)} صفحه فعال`
              : `${report.summary.activePagesCount} active pages`}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card/95 p-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-muted-foreground">
              {fa ? "ساعت اوج بازدید" : "Peak Hour"}
            </span>
            <Clock className="size-3.5 text-muted-foreground" aria-hidden />
          </div>
          <div dir="ltr" className="text-lg sm:text-xl font-semibold tabular-nums leading-tight text-start">
            {report.summary.totalVisits > 0
              ? formatHourRange(report.summary.peakHour.hour, fa)
              : "—"}
          </div>
          <div className="mt-0.5 text-[10.5px] text-muted-foreground tabular-nums truncate">
            {report.summary.totalVisits > 0
              ? fa
                ? `${localeNumber("fa", report.summary.peakHour.count)} بازدید در این ساعت`
                : `${report.summary.peakHour.count} visits in peak hour`
              : fa
              ? "در انتظار اولین بازدید"
              : "Awaiting first visit"}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card/95 p-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-muted-foreground">
              {fa ? "مبدأ و صفحه برتر" : "Top Origin & Page"}
            </span>
            <Globe className="size-3.5 text-muted-foreground" aria-hidden />
          </div>
          <div className="text-xs sm:text-sm font-semibold truncate leading-tight">
            {report.summary.topPage ? (
              <span className="flex items-center gap-1.5">
                <span className="truncate">
                  {humanizePath(report.summary.topPage.path, fa)}
                </span>
                <span dir="ltr" className="text-[10.5px] font-mono text-muted-foreground truncate">
                  {report.summary.topPage.path}
                </span>
              </span>
            ) : (
              "—"
            )}
          </div>
          <div className="mt-1 text-[10.5px] text-muted-foreground truncate tabular-nums">
            {report.summary.topOrigin
              ? fa
                ? `مبدأ اول: ${humanizePath(report.summary.topOrigin.fromPath, fa)} (${localeNumber("fa", report.summary.topOrigin.count)})`
                : `Top origin: ${humanizePath(report.summary.topOrigin.fromPath, fa)} (${report.summary.topOrigin.count})`
              : fa
              ? "بدون مبدأ ثبت‌شده"
              : "No origins recorded"}
          </div>
        </div>
      </div>

      {/* ─── Compact Conversion Funnel Strip ─── */}
      {report.funnel && (
        <div className="rounded-lg border border-border bg-card/85 px-3 py-2">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-[11px]">
            <span className="font-medium text-foreground">
              {fa ? "قیف تبدیل و رویدادها" : "Conversion Funnel"}
            </span>
            <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums text-muted-foreground">
              <div className="flex items-center gap-1">
                <dt>{fa ? "بازدید دوره:" : "Course views:"}</dt>
                <dd className="font-semibold text-foreground">{localeNumber(lang, report.funnel.courseViews)}</dd>
              </div>
              <div className="flex items-center gap-1">
                <dt>{fa ? "کلیک CTA:" : "CTA clicks:"}</dt>
                <dd className="font-semibold text-foreground">{localeNumber(lang, report.funnel.ctaClicks)}</dd>
              </div>
              <div className="flex items-center gap-1">
                <dt>{fa ? "دانلود راهنما:" : "PDF downloads:"}</dt>
                <dd className="font-semibold text-foreground">{localeNumber(lang, report.funnel.pdfDownloads)}</dd>
              </div>
              <div className="flex items-center gap-1">
                <dt>{fa ? "لید مشاوره / B2B:" : "Leads / B2B:"}</dt>
                <dd className="font-semibold text-foreground">
                  {localeNumber(lang, report.funnel.totalLeads)} ({localeNumber(lang, report.funnel.b2bLeads)} B2B)
                </dd>
              </div>
              <div className="flex items-center gap-1">
                <dt>{fa ? "ثبت‌نام دوره:" : "Registrations:"}</dt>
                <dd className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {localeNumber(lang, report.funnel.totalRegistrations)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* ─── Empty State Banner if zero records ─── */}
      {report.summary.totalVisits === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-card/60 p-6 text-center space-y-2">
          <BarChart3 className="size-6 mx-auto text-muted-foreground" />
          <div className="text-sm font-medium">
            {fa ? "هنوز بازدیدی در این بازه زمانی ثبت نشده است" : "No page visits recorded in this period"}
          </div>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            {fa
              ? "با مشاهده صفحات عمومی سایت توسط بازدیدکنندگان، تعداد بازدید، صفحه مبدأ و ساعت دقیق هر بازدید به‌صورت خودکار ثبت می‌شود."
              : "Visits, origin pages, and hourly traffic are recorded automatically as visitors browse the site."}
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <Link
              href="/"
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium hover:bg-secondary transition-colors"
            >
              <ExternalLink className="size-3.5" />
              <span>{fa ? "مشاهده صفحه اصلی" : "Visit Homepage"}</span>
            </Link>
            {timeframe !== 0 && (
              <button
                type="button"
                onClick={() => handleTimeframeChange(0)}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-secondary px-3 text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
              >
                {fa ? "نمایش همه زمان‌ها" : "Show All Time"}
              </button>
            )}
          </div>
        </div>
      ) : (
        /* ─── Main Single-Viewport Two-Column Workspace ─── */
        <div className="grid lg:grid-cols-12 gap-2.5 items-stretch">
          {/* Left Column (7 cols): 24-Hour Distribution + Daypart & Devices */}
          <section className="lg:col-span-7 rounded-lg border border-border bg-card/95 p-3 flex flex-col justify-between gap-2.5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2 mb-2.5">
                <div>
                  <h2 className="text-xs font-semibold">
                    {fa ? "توزیع بازدید بر اساس ساعت شبانه‌روز" : "Visits by Hour of Day"}
                  </h2>
                  <p className="text-[10.5px] text-muted-foreground">
                    {fa
                      ? "روی هر ستون ساعت کلیک کنید تا جزئیات و بازدیدهای همان ساعت نمایش داده شود"
                      : "Click any hour bar to inspect and filter visits for that hour"}
                  </p>
                </div>

                {/* Live selected/peak hour readout */}
                <div className="flex items-center gap-2 text-[11px] tabular-nums">
                  <span dir="ltr" className="font-mono font-medium text-foreground">
                    {formatHourRange(inspectedHour.hour, fa)}
                  </span>
                  <span className="text-muted-foreground" aria-hidden>·</span>
                  <span className="font-medium">
                    {localeNumber(lang, inspectedHour.count)}{" "}
                    <span className="text-muted-foreground font-normal">
                      {fa ? "بازدید" : "visits"}
                    </span>
                  </span>
                  <span className="text-muted-foreground" aria-hidden>/</span>
                  <span className="text-muted-foreground">
                    {localeNumber(lang, inspectedHour.uniqueSessions)}{" "}
                    {fa ? "یکتا" : "unique"}
                  </span>
                  {selectedHour !== null && (
                    <button
                      type="button"
                      onClick={() => setSelectedHour(null)}
                      className="text-[10.5px] text-muted-foreground hover:text-foreground underline cursor-pointer"
                    >
                      {fa ? "همه ساعات" : "Reset"}
                    </button>
                  )}
                </div>
              </div>

              {/* 24-hour Bar Chart (00 -> 23 left-to-right for chronological readability) */}
              <div dir="ltr" className="pt-1">
                <div className="h-36 flex items-end gap-1 sm:gap-1.5 border-b border-border pb-1">
                  {report.hourly.map((h) => {
                    const heightPct =
                      h.count === 0 ? 4 : Math.max(10, Math.round((h.count / maxHourCount) * 100));
                    const isPeak =
                      h.hour === report.summary.peakHour.hour && h.count > 0;
                    const isSelected = selectedHour === h.hour;
                    const activeHighlight = isSelected || (selectedHour === null && isPeak);
                    return (
                      <button
                        key={h.hour}
                        type="button"
                        onClick={() =>
                          setSelectedHour((prev) => (prev === h.hour ? null : h.hour))
                        }
                        title={`${formatHourRange(h.hour, fa)} — ${h.count}`}
                        className="group relative flex-1 h-full flex flex-col justify-end items-center cursor-pointer focus:outline-none"
                      >
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[9px] font-mono tabular-nums text-foreground mb-0.5 leading-none">
                          {h.count > 0 ? localeNumber(lang, h.count) : ""}
                        </span>
                        <div
                          className={`w-full rounded-t-xs transition-all duration-150 ${
                            activeHighlight
                              ? "opacity-100"
                              : h.count > 0
                              ? "bg-foreground/25 group-hover:bg-foreground/55"
                              : "bg-secondary/70 group-hover:bg-secondary"
                          }`}
                          style={{
                            height: `${heightPct}%`,
                            ...(activeHighlight
                              ? { backgroundColor: "var(--studio-accent, var(--foreground))" }
                              : undefined),
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between pt-1 text-[9.5px] font-mono text-muted-foreground tabular-nums">
                  {[0, 3, 6, 9, 12, 15, 18, 21, 23].map((hr) => (
                    <span key={hr}>{formatHourShort(hr, fa)}:00</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Strip inside Chart Module: 4 Time Bands + Devices (Hairline separated, no nested cards) */}
            <div className="border-t border-border/70 pt-2 grid sm:grid-cols-12 gap-2.5 items-center">
              <div className="sm:col-span-8 grid grid-cols-4 gap-2">
                {report.timeBands.map((band) => {
                  const pct = Math.round((band.count / totalVisitsInRange) * 100);
                  const meta = timeBandLabels[band.key];
                  return (
                    <div key={band.key} className="min-w-0">
                      <div className="flex items-baseline justify-between gap-1 text-[10.5px]">
                        <span className="font-medium truncate">{meta.label}</span>
                        <span className="text-[9.5px] text-muted-foreground tabular-nums shrink-0">
                          {meta.range}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-baseline gap-1 text-xs font-semibold tabular-nums">
                        <span>{localeNumber(lang, band.count)}</span>
                        <span className="text-[10px] font-normal text-muted-foreground">
                          ({localeNumber(lang, pct)}٪)
                        </span>
                      </div>
                      <div className="mt-1 h-1 rounded-full bg-secondary overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: "var(--studio-accent, var(--foreground))",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="sm:col-span-4 sm:border-s sm:border-border/70 sm:ps-2.5 flex flex-wrap sm:flex-col gap-x-3 gap-y-1 text-[11px]">
                {report.devices.map((d) => {
                  const pct = Math.round((d.count / totalVisitsInRange) * 100);
                  return (
                    <div
                      key={d.deviceType}
                      className="flex items-center justify-between gap-2 tabular-nums"
                    >
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <DeviceIcon deviceType={d.deviceType} />
                        <span>{deviceLabel(d.deviceType, fa)}</span>
                      </span>
                      <span className="font-medium">
                        {localeNumber(lang, d.count)}{" "}
                        <span className="text-[10px] text-muted-foreground">
                          ({localeNumber(lang, pct)}%)
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Right Column (5 cols): Origin Pages, Page Flows, Top Pages, Recent Log */}
          <section className="lg:col-span-5 rounded-lg border border-border bg-card/95 p-3 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-border/70 pb-2 mb-1.5">
              <div className="inline-flex items-center rounded-md border border-border bg-secondary/40 p-0.5">
                {(
                  [
                    { id: "origins", label: fa ? "از چه صفحه‌ای" : "Origins" },
                    { id: "flows", label: fa ? "مسیر حرکت" : "Flows" },
                    { id: "pages", label: fa ? "صفحات" : "Pages" },
                    { id: "recent", label: fa ? "اخیر" : "Recent" },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`h-6 px-2 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? "bg-card text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <span className="text-[10.5px] text-muted-foreground tabular-nums">
                {activeTab === "origins" &&
                  (fa
                    ? `${localeNumber("fa", filteredOrigins.length)} مبدأ`
                    : `${filteredOrigins.length} origins`)}
                {activeTab === "flows" &&
                  (fa
                    ? `${localeNumber("fa", filteredFlows.length)} مسیر`
                    : `${filteredFlows.length} flows`)}
                {activeTab === "pages" &&
                  (fa
                    ? `${localeNumber("fa", filteredPages.length)} صفحه`
                    : `${filteredPages.length} pages`)}
                {activeTab === "recent" &&
                  (fa
                    ? `${localeNumber("fa", filteredRecent.length)} بازدید`
                    : `${filteredRecent.length} events`)}
              </span>
            </div>

            <div className="flex-1 min-h-[240px] max-h-[300px] overflow-y-auto divide-y divide-border/70 pe-0.5">
              {activeTab === "origins" && (
                filteredOrigins.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    {fa ? "موردی مطابق فیلتر یافت نشد." : "No matching origins."}
                  </p>
                ) : (
                  filteredOrigins.map((o) => {
                    const widthPct = Math.max(4, Math.round((o.count / maxOriginCount) * 100));
                    const sharePct = Math.round((o.count / totalVisitsInRange) * 100);
                    return (
                      <div key={`${o.fromPath}-${o.referrerHost}`} className="py-1.5 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() =>
                              o.fromPath.startsWith("/") ? applyPathFilter(o.fromPath) : undefined
                            }
                            className={`min-w-0 flex-1 text-start ${
                              o.fromPath.startsWith("/") ? "hover:underline cursor-pointer" : ""
                            }`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="font-medium truncate">
                                {humanizePath(o.fromPath, fa)}
                              </span>
                              <span className="text-muted-foreground/50 shrink-0" aria-hidden>·</span>
                              <span dir="ltr" className="text-[10.5px] font-mono text-muted-foreground truncate">
                                {o.fromPath}
                              </span>
                            </div>
                          </button>
                          <div className="shrink-0 tabular-nums text-[11px] font-medium">
                            {localeNumber(lang, o.count)}{" "}
                            <span className="text-[10px] font-normal text-muted-foreground">
                              ({localeNumber(lang, sharePct)}%)
                            </span>
                          </div>
                        </div>
                        <div className="h-1 w-full rounded-full bg-secondary overflow-hidden">
                          <div
                            className="h-full rounded-full opacity-80"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: "var(--studio-accent, var(--foreground))",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                )
              )}

              {activeTab === "flows" && (
                filteredFlows.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    {fa ? "مسیری ثبت نشده است." : "No navigation flows recorded."}
                  </p>
                ) : (
                  filteredFlows.map((f) => (
                    <div
                      key={`${f.fromPath}=>${f.toPath}`}
                      className="py-1.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex-1 flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] text-muted-foreground truncate max-w-[125px]" title={f.fromPath}>
                          {humanizePath(f.fromPath, fa)}
                        </span>
                        <FlowArrow className="size-3 text-muted-foreground shrink-0" aria-hidden />
                        <button
                          type="button"
                          onClick={() => applyPathFilter(f.toPath)}
                          className="font-medium truncate max-w-[140px] hover:underline cursor-pointer"
                          title={f.toPath}
                        >
                          {humanizePath(f.toPath, fa)}
                        </button>
                        <span dir="ltr" className="text-[10px] font-mono text-muted-foreground truncate">
                          {f.toPath}
                        </span>
                      </div>
                      <span className="shrink-0 text-[11px] font-semibold tabular-nums">
                        {localeNumber(lang, f.count)}
                      </span>
                    </div>
                  ))
                )
              )}

              {activeTab === "pages" && (
                filteredPages.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    {fa ? "صفحه‌ای یافت نشد." : "No matching pages."}
                  </p>
                ) : (
                  filteredPages.map((p) => {
                    const widthPct = Math.max(4, Math.round((p.count / maxPageCount) * 100));
                    return (
                      <div key={p.path} className="py-1.5 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => applyPathFilter(p.path)}
                            className="min-w-0 flex-1 text-start hover:underline cursor-pointer"
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="font-medium truncate">
                                {humanizePath(p.path, fa)}
                              </span>
                              <span dir="ltr" className="text-[10.5px] font-mono text-muted-foreground truncate">
                                {p.path}
                              </span>
                            </div>
                          </button>
                          <div className="shrink-0 text-[11px] tabular-nums">
                            <span className="font-semibold">{localeNumber(lang, p.count)}</span>
                            <span className="text-muted-foreground mx-1" aria-hidden>·</span>
                            <span className="text-[10px] text-muted-foreground">
                              {localeNumber(lang, p.uniqueSessions)} {fa ? "یکتا" : "uniq"}
                            </span>
                          </div>
                        </div>
                        <div className="h-1 w-full rounded-full bg-secondary overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: "var(--studio-accent, var(--foreground))",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                )
              )}

              {activeTab === "recent" && (
                filteredRecent.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    {fa ? "بازدیدی در این فیلتر ثبت نشده است." : "No recent visits match this filter."}
                  </p>
                ) : (
                  filteredRecent.map((r) => (
                    <div
                      key={r.id}
                      className="py-1.5 flex items-center justify-between gap-2 text-[11px]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="text-muted-foreground truncate max-w-[100px]" title={r.fromPath}>
                            {humanizePath(r.fromPath, fa)}
                          </span>
                          <FlowArrow className="size-2.5 text-muted-foreground shrink-0" aria-hidden />
                          <span className="font-medium truncate" title={r.path}>
                            {humanizePath(r.path, fa)}
                          </span>
                          <span dir="ltr" className="text-[10px] font-mono text-muted-foreground truncate">
                            {r.path}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5 text-[10px] text-muted-foreground tabular-nums">
                        <DeviceIcon deviceType={r.deviceType} />
                        <span>{localeDateTime(lang, r.createdAt)}</span>
                      </div>
                    </div>
                  ))
                )
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
