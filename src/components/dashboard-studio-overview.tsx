"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  ClipboardList,
  Compass,
  FileEdit,
  FileText,
  Inbox,
  ListOrdered,
  Newspaper,
  Users,
  Wrench,
  Check,
  BarChart3,
  Briefcase,
  Building2,
  GraduationCap,
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { CountUp } from "@/components/count-up";
import { RadialStudioWheel } from "@/components/radial-studio-wheel";
import { useStudioWorkspace } from "@/components/studio-pigment-provider";
import {
  filterDashboardNavByRolesAndDivision,
  STUDIO_PIGMENTS,
} from "@/lib/dashboard-nav";
import { ADMIN_DIVISION_META, type AdminDivision } from "@/lib/admin-division-shared";

export type OverviewStat = {
  key:
    | "regs"
    | "leads"
    | "courses"
    | "students"
    | "posts"
    | "files"
    | "quickBank"
    | "pages"
    | "menus"
    | "portfolio";
  label: string;
  valueFormatted: string;
  rawValue: number;
  rawTotal?: number;
  hint: string;
  href: string;
};

export type OverviewRegItem = {
  id: string;
  studentName: string;
  studentPhone: string;
  courseTitle: string;
  createdAtLabel: string;
};

export type OverviewLeadItem = {
  id: string;
  name: string;
  phone: string;
  messagePreview: string;
  createdAtLabel: string;
};

export type OverviewQuickBankItem = {
  id: string;
  title: string;
  category: string;
  section: string;
  sourceName: string;
};

export type OverviewShortcut = {
  key: string;
  href: string;
  label: string;
};

const STAT_ICONS: Record<
  OverviewStat["key"],
  React.ComponentType<{ className?: string }>
> = {
  regs: ClipboardList,
  leads: Inbox,
  courses: BookOpen,
  students: Users,
  posts: Newspaper,
  files: FileText,
  quickBank: Wrench,
  pages: FileEdit,
  menus: ListOrdered,
  portfolio: Briefcase,
};

const SHORTCUT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  courses: BookOpen,
  registrations: ClipboardList,
  leads: Inbox,
  posts: Newspaper,
  analytics: BarChart3,
  quickBank: Wrench,
  menus: ListOrdered,
  pages: FileEdit,
  portfolio: Briefcase,
  theme: FileText,
};

export function DashboardStudioOverview({
  division,
  userName,
  userRoles,
  eyebrow,
  dateSummary,
  stats,
  recentRegs,
  recentLeads,
  recentQuickBank = [],
  sectionLabels,
  shortcuts,
  canViewRegs,
  canViewLeads,
  canViewQuickBank = false,
}: {
  division: AdminDivision;
  userName: string;
  userRoles: string[];
  eyebrow: string;
  dateSummary: string;
  stats: OverviewStat[];
  recentRegs: OverviewRegItem[];
  recentLeads: OverviewLeadItem[];
  recentQuickBank?: OverviewQuickBankItem[];
  sectionLabels: {
    recentRegs: string;
    recentLeads: string;
    recentQuickBank: string;
    viewAll: string;
    emptyRegs: string;
    emptyLeads: string;
    emptyQuickBank: string;
    shortcuts: string;
  };
  shortcuts: OverviewShortcut[];
  canViewRegs: boolean;
  canViewLeads: boolean;
  canViewQuickBank?: boolean;
}) {
  const router = useRouter();
  const { lang, setLang } = useLang();
  const fa = lang === "fa";
  const {
    division: activeDivision,
    setDivision,
    pigment,
    setPigment,
    openWheel,
  } = useStudioWorkspace();

  const currentDivision = activeDivision ?? division;
  const divisionMeta = ADMIN_DIVISION_META[currentDivision];
  const DivisionIcon = currentDivision === "office" ? Building2 : GraduationCap;

  const visibleNav = useMemo(
    () => filterDashboardNavByRolesAndDivision(userRoles, currentDivision),
    [userRoles, currentDivision],
  );

  async function handleLogout() {
    await fetch("/api/auth/logout/", { method: "POST" });
    window.dispatchEvent(new Event("neeleh-auth-changed"));
    router.push("/login/");
    router.refresh();
  }

  return (
    <div className="space-y-2.5">
      {/* ─── Studio Hero Header + COPIC Marker Pigment Bar ─── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 border-b border-border pb-2">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-muted-foreground mb-0.5 flex items-center gap-1.5">
            <DivisionIcon
              className="size-3 shrink-0"
              style={{ color: "var(--studio-accent, var(--foreground))" }}
              aria-hidden
            />
            <span>{eyebrow.replace(/[[\]]/g, "").trim()}</span>
            <span aria-hidden>·</span>
            <span>{fa ? divisionMeta.panelFa : divisionMeta.panelEn}</span>
          </p>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h1 className="text-base sm:text-lg font-medium tracking-[-0.02em]">
              <bdi>{userName}</bdi>
            </h1>
            <p className="text-[11px] text-muted-foreground">{dateSummary}</p>
          </div>
        </div>

        {/* Interactive COPIC Swatch Strip + Wheel Launcher */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md border border-border bg-card/85 px-2 py-1">
            <span className="text-[10.5px] font-mono text-muted-foreground me-0.5 whitespace-nowrap">
              {pigment.code} · {fa ? pigment.labelFa : pigment.labelEn}
            </span>
            <div className="flex items-center gap-1">
              {STUDIO_PIGMENTS.map((p) => {
                const selected = p.id === pigment.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPigment(p)}
                    title={`${p.code} · ${fa ? p.labelFa : p.labelEn}`}
                    aria-label={`${p.code} ${fa ? p.labelFa : p.labelEn}`}
                    className={`size-3.5 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                      selected
                        ? "scale-110 ring-2 ring-foreground ring-offset-1 ring-offset-card"
                        : "hover:scale-110 opacity-85 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: p.hex }}
                  >
                    {selected && <Check className="size-2 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => openWheel({ ringMode: "tools" })}
            className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Compass
              className="size-3.5"
              style={{ color: "var(--studio-accent, var(--foreground))" }}
            />
            <span>{fa ? "چرخ ابزار کامل" : "Full Radial Wheel"}</span>
          </button>
        </div>
      </div>

      {/* ─── Architectural Split: Focused Division Metrics + Concepts Radial Wheel ─── */}
      <div className="grid lg:grid-cols-12 gap-2.5 items-start">
        {/* Left: Sharp Bento KPI Grid + Division Quick Actions */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="ds-stagger grid grid-cols-2 sm:grid-cols-3 gap-2">
            {stats.map((s) => {
              const Icon = STAT_ICONS[s.key];
              const pct =
                typeof s.rawTotal === "number" && s.rawTotal > 0
                  ? Math.min(100, Math.round((s.rawValue / s.rawTotal) * 100))
                  : null;

              return (
                <Link key={s.key} href={s.href} className="block group">
                  <div className="ds-stat relative h-full rounded-lg border border-border bg-card/95 p-2 sm:p-2.5 transition-colors hover:border-foreground/30">
                    {/* Top hairline studio accent bar */}
                    <div
                      className="absolute top-0 inset-x-2.5 h-[2px] opacity-65 group-hover:opacity-100 transition-opacity"
                      style={{ backgroundColor: "var(--studio-accent, var(--foreground))" }}
                    />
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="grid size-5 place-items-center rounded text-foreground"
                        style={{ backgroundColor: "var(--studio-accent-soft, var(--secondary))" }}
                      >
                        <Icon className="size-3" aria-hidden />
                      </span>
                      <span className="text-base sm:text-lg font-medium tracking-tight tabular-nums leading-none">
                        <CountUp value={s.valueFormatted} lang={lang} />
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1">
                      <div className="text-[11px] font-medium text-foreground truncate">
                        {s.label}
                      </div>
                      <ArrowUpRight className="size-3 text-muted-foreground/60 group-hover:text-foreground rtl:-scale-x-100 transition-colors shrink-0" />
                    </div>
                    <div className="text-[10px] text-muted-foreground tabular-nums truncate">
                      {s.hint}
                    </div>

                    {pct !== null && (
                      <div className="mt-1.5 pt-1 border-t border-border/60">
                        <div className="h-1 w-full rounded-full bg-secondary overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: "var(--studio-accent, var(--foreground))",
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Quick Division Actions Matrix */}
          {shortcuts.length > 0 && (
            <section>
              <h2 className="text-[10px] font-mono uppercase tracking-[0.14em] text-muted-foreground mb-1">
                {sectionLabels.shortcuts}
              </h2>
              <div
                className={`ds-stagger grid grid-cols-2 gap-1.5 ${
                  shortcuts.length >= 5 ? "sm:grid-cols-5" : "sm:grid-cols-4"
                }`}
              >
                {shortcuts.map((sc) => {
                  const Icon = SHORTCUT_ICONS[sc.key] ?? FileText;
                  return (
                    <Link
                      key={`${sc.key}-${sc.href}`}
                      href={sc.href}
                      className="ds-quick group flex h-8 items-center gap-1.5 rounded-md border border-border bg-card/90 px-2 hover:bg-secondary/70"
                    >
                      <Icon
                        className="size-3 text-muted-foreground group-hover:text-foreground shrink-0 transition-colors"
                        aria-hidden
                      />
                      <span className="text-[11px] font-medium truncate">{sc.label}</span>
                      <ArrowUpRight className="size-3 ms-auto text-muted-foreground/70 rtl:-scale-x-100 shrink-0 group-hover:text-foreground transition-colors" />
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right: Embedded Interactive Concepts Radial Studio Wheel */}
        <div className="lg:col-span-5 rounded-lg border border-border bg-card/85 p-2.5">
          <div className="flex items-center justify-between border-b border-border/70 pb-1.5 mb-1.5">
            <div className="min-w-0">
              <h2 className="text-xs font-medium truncate">
                {fa
                  ? `چرخ ابزار · ${divisionMeta.shortFa}`
                  : `${divisionMeta.shortEn} Radial Navigation`}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openWheel({ ringMode: "tools" })}
              className="text-[11px] font-medium hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              style={{ color: "var(--studio-accent, var(--foreground))" }}
            >
              {fa ? "بزرگ‌نمایی" : "Expand"}
            </button>
          </div>

          <RadialStudioWheel
            mode="embedded"
            navItems={visibleNav}
            division={currentDivision}
            onChangeDivision={setDivision}
            pigment={pigment}
            onSelectPigment={setPigment}
            lang={lang}
            onToggleLang={() => setLang(fa ? "en" : "fa")}
            onLogout={handleLogout}
          />
        </div>
      </div>

      {/* ─── Division-Scoped Activity Streams ─── */}
      {division === "academy" && (canViewRegs || canViewLeads) && (
        <div className="grid lg:grid-cols-2 gap-2.5">
          {canViewRegs && (
            <section className="rounded-lg border border-border bg-card/90 p-2.5">
              <div className="flex items-center justify-between border-b border-border pb-1.5 mb-1">
                <h2 className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-foreground">
                  {sectionLabels.recentRegs}
                </h2>
                <Link
                  href="/dashboard/registrations"
                  className="group flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                >
                  {sectionLabels.viewAll}
                  <ArrowUpRight className="size-3 rtl:-scale-x-100 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform" />
                </Link>
              </div>
              {recentRegs.length === 0 ? (
                <p className="py-3 text-center text-xs text-muted-foreground">
                  {sectionLabels.emptyRegs}
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {recentRegs.slice(0, 5).map((r) => (
                    <li key={r.id} className="flex items-center gap-2 py-1 text-xs">
                      <div
                        className="grid size-5 place-items-center rounded text-[9.5px] font-medium shrink-0 uppercase text-foreground"
                        style={{
                          backgroundColor: "var(--studio-accent-soft, var(--secondary))",
                        }}
                      >
                        {r.studentName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1 flex items-center gap-1.5">
                        <span className="font-medium truncate text-[11.5px]">
                          <bdi>{r.studentName}</bdi>
                        </span>
                        <span className="text-muted-foreground/60 shrink-0" aria-hidden>
                          ·
                        </span>
                        <span className="text-[10.5px] text-muted-foreground truncate">
                          <bdi>{r.courseTitle}</bdi>
                        </span>
                      </div>
                      <div
                        dir="ltr"
                        className="text-[10.5px] text-muted-foreground tabular-nums shrink-0"
                      >
                        {r.studentPhone}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {canViewLeads && (
            <LeadsStreamCard
              title={sectionLabels.recentLeads}
              viewAllLabel={sectionLabels.viewAll}
              emptyLabel={sectionLabels.emptyLeads}
              items={recentLeads}
              isOffice={false}
            />
          )}
        </div>
      )}

      {division === "office" && (canViewLeads || canViewQuickBank) && (
        <div className="grid lg:grid-cols-2 gap-2.5">
          {canViewLeads && (
            <LeadsStreamCard
              title={sectionLabels.recentLeads}
              viewAllLabel={sectionLabels.viewAll}
              emptyLabel={sectionLabels.emptyLeads}
              items={recentLeads}
              isOffice={true}
            />
          )}

          {canViewQuickBank && (
            <section className="rounded-lg border border-border bg-card/90 p-2.5">
              <div className="flex items-center justify-between border-b border-border pb-1.5 mb-1">
                <h2 className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-foreground">
                  {sectionLabels.recentQuickBank}
                </h2>
                <div className="flex items-center gap-3">
                  <Link
                    href="/dashboard/portfolio"
                    className="group flex items-center gap-1 text-[11px] font-medium text-foreground hover:opacity-80 transition-opacity"
                  >
                    {fa ? "پرتفولیو دفتر" : "Portfolio"}
                    <ArrowUpRight className="size-3 rtl:-scale-x-100" />
                  </Link>
                  <Link
                    href="/dashboard/quick-bank"
                    className="group flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {sectionLabels.viewAll}
                    <ArrowUpRight className="size-3 rtl:-scale-x-100 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
              {recentQuickBank.length === 0 ? (
                <p className="py-3 text-center text-xs text-muted-foreground">
                  {sectionLabels.emptyQuickBank}
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {recentQuickBank.slice(0, 5).map((item) => (
                    <li key={item.id} className="flex items-center gap-2 py-1 text-xs">
                      <div
                        className="grid size-5 place-items-center rounded shrink-0 text-foreground"
                        style={{
                          backgroundColor: "var(--studio-accent-soft, var(--secondary))",
                        }}
                      >
                        <Wrench className="size-3" aria-hidden />
                      </div>
                      <div className="min-w-0 flex-1 flex items-center gap-1.5">
                        <span className="font-medium truncate text-[11.5px]">
                          <bdi>{item.title}</bdi>
                        </span>
                        <span className="text-muted-foreground/60 shrink-0" aria-hidden>
                          ·
                        </span>
                        <span className="text-[10.5px] text-muted-foreground truncate">
                          {item.category}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground shrink-0 truncate max-w-[90px]">
                        {item.section}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function LeadsStreamCard({
  title,
  viewAllLabel,
  emptyLabel,
  items,
  isOffice,
}: {
  title: string;
  viewAllLabel: string;
  emptyLabel: string;
  items: OverviewLeadItem[];
  isOffice: boolean;
}) {
  return (
    <section className="rounded-lg border border-border bg-card/90 p-2.5">
      <div className="flex items-center justify-between border-b border-border pb-1.5 mb-1">
        <h2 className="text-[10.5px] font-mono uppercase tracking-[0.14em] text-foreground">
          {title}
        </h2>
        <Link
          href="/dashboard/leads"
          className="group flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
        >
          {viewAllLabel}
          <ArrowUpRight className="size-3 rtl:-scale-x-100 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform" />
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="py-3 text-center text-xs text-muted-foreground">{emptyLabel}</p>
      ) : (
        <ul className="divide-y divide-border">
          {items.slice(0, 5).map((l) => (
            <li key={l.id} className="flex items-center gap-2 py-1 text-xs">
              <div
                className={`grid size-5 place-items-center rounded text-[9.5px] font-medium shrink-0 ${
                  isOffice
                    ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                }`}
              >
                {l.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1 flex items-center gap-1.5">
                <span className="font-medium truncate text-[11.5px]">
                  <bdi>{l.name}</bdi>
                </span>
                <span className="text-muted-foreground/60 shrink-0" aria-hidden>
                  ·
                </span>
                <span className="text-[10.5px] text-muted-foreground truncate">
                  {l.messagePreview || "—"}
                </span>
              </div>
              <div
                dir="ltr"
                className="text-[10.5px] text-muted-foreground tabular-nums shrink-0"
              >
                {l.phone}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
