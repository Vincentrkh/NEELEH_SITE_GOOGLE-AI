"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Layers3, X } from "lucide-react";
import { useLang } from "@/components/language-provider";
import { CourseSoftwareArtwork } from "@/components/course-software-svg";
import { TmEndCta } from "@/components/tm/tm-about";
import {
  OFFICE_SERVICES,
  OFFICE_SERVICE_SCOPES,
  getOfficeServiceScope,
  type OfficeServiceItem,
  type OfficeServiceScope,
} from "@/config/office-services";

/* ═══════════════════════════════════════════════════════════════════════════
   TmServices — Dedicated Neeleh Office Services Catalog & Technical Spec Drawer
   Visual DNA: Hairline grid, tabular numbers, interactive scope filtering,
   slide-over deliverables sheet (Strictly Office projects — zero Academy courses)
   ═══════════════════════════════════════════════════════════════════════════ */

export function TmServices({
  initialScope,
}: {
  initialScope?: string | null;
}) {
  const { lang } = useLang();
  const router = useRouter();
  const fa = lang === "fa";

  const [scope, setScope] = React.useState<OfficeServiceScope | "all">(() =>
    getOfficeServiceScope(initialScope),
  );
  const [selected, setSelected] = React.useState<OfficeServiceItem | null>(null);

  React.useEffect(() => {
    setScope(getOfficeServiceScope(initialScope));
  }, [initialScope]);

  React.useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [selected]);

  const filtered = React.useMemo(
    () =>
      scope === "all"
        ? OFFICE_SERVICES
        : OFFICE_SERVICES.filter((item) => item.scope === scope),
    [scope],
  );

  const activeScopeMeta = React.useMemo(
    () => OFFICE_SERVICE_SCOPES.find((s) => s.key === scope) ?? null,
    [scope],
  );

  const handleScopeChange = (next: OfficeServiceScope | "all") => {
    setScope(next);
    const url = next === "all" ? "/services" : `/services?scope=${next}`;
    router.replace(url, { scroll: false });
  };

  return (
    <main className="flex-1" dir={fa ? "rtl" : "ltr"}>
      {/* Editorial Top Header */}
      <section className="tm-archive-hero">
        <div className="tm-archive-hero__intro">
          <p>
            {activeScopeMeta
              ? fa
                ? activeScopeMeta.descFa
                : activeScopeMeta.descEn
              : fa
                ? "خدمات تخصصی دفتر نیله از طراحی کانسپت و نقشه‌های اجرایی فاز ۲ تا مهندسی BIM، پوسته‌های پارامتریک و استقرار اتوماسیون AI در پروژه‌های ساختمانی."
                : "Neeleh Office engineering services — spanning schematic design and Phase-2 construction docs to federated BIM, parametric facades, and studio AI automation."}
          </p>
        </div>
        <h1 className="tm-archive-hero__title">
          {fa ? "خدمات دفتر نیله" : "Office Services"}
        </h1>
      </section>

      {/* Filter Bar + Hairline Matrix */}
      <section className="tm-archive">
        <div
          className="tm-archive__filters"
          role="navigation"
          aria-label={fa ? "فیلتر حوزه‌های خدمات" : "Service scope filter"}
        >
          <span className="tm-archive__filter-kicker">
            {fa ? "حوزه خدمات:" : "Scope:"}
          </span>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => handleScopeChange("all")}
              aria-pressed={scope === "all"}
              className="min-h-[38px] border-b-2 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0"
              style={{
                borderColor: scope === "all" ? "var(--tm-main)" : "transparent",
                color: scope === "all" ? "var(--tm-darkest)" : "var(--tm-muted)",
              }}
            >
              {fa ? "همه سرویس‌ها" : "All services"}
            </button>

            {OFFICE_SERVICE_SCOPES.map((s) => {
              const active = scope === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => handleScopeChange(s.key)}
                  aria-pressed={active}
                  className="min-h-[38px] border-b-2 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0"
                  style={{
                    borderColor: active ? "var(--tm-main)" : "transparent",
                    color: active ? "var(--tm-darkest)" : "var(--tm-muted)",
                  }}
                >
                  {fa ? s.labelFa : s.labelEn}
                </button>
              );
            })}
          </div>

          <span className="tm-archive__count tabular-nums">
            {filtered.length}{" "}
            {fa ? "سرویس تخصصی" : filtered.length === 1 ? "service" : "services"}
          </span>
        </div>

        {/* Service Cards Grid */}
        <div className="tm-paths-grid">
          {filtered.map((srv) => {
            const scopeInfo = OFFICE_SERVICE_SCOPES.find((x) => x.key === srv.scope);
            return (
              <div
                key={srv.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelected(srv)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(srv);
                  }
                }}
                className="tm-path-card group"
                aria-label={fa ? `بررسی جزئیات ${srv.titleFa}` : `Inspect ${srv.titleEn}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5 pb-4 border-b border-[var(--tm-hairline)]">
                    <span className="tm-path-card__idx tabular-nums mb-0!">
                      {srv.index} · {fa ? scopeInfo?.labelFa : scopeInfo?.labelEn}
                    </span>
                    <span className="text-[11.5px] font-medium text-[var(--tm-dark)] tabular-nums">
                      {fa ? srv.standardFa : srv.standardEn}
                    </span>
                  </div>

                  <div className="h-32 mb-5 overflow-hidden border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-3">
                    <CourseSoftwareArtwork
                      slugOrKey={srv.artworkKey}
                      compact
                      disableLinks
                      className="w-full h-full"
                    />
                  </div>

                  <div className="tm-path-card__top">
                    <p className="text-[11.5px]! font-semibold! text-[var(--tm-main)]! mb-1.5!">
                      {fa ? srv.creativeTagFa : srv.creativeTagEn}
                    </p>
                    <h3>{fa ? srv.titleFa : srv.titleEn}</h3>
                    <p>{fa ? srv.summaryFa : srv.summaryEn}</p>
                  </div>
                </div>

                <div className="tm-path-card__foot pt-4 border-t border-[var(--tm-hairline)]">
                  <span className="tm-path-card__dur tabular-nums">
                    {fa ? srv.turnaroundFa : srv.turnaroundEn}
                  </span>
                  <span className="tm-path-card__btn" aria-hidden="true">
                    <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Direct Link to Delivery Flow */}
      <section className="tm-archive pt-0!">
        <div className="flex flex-wrap items-center justify-between gap-6 p-7 border border-[var(--tm-hairline)] bg-[var(--tm-lightest)]">
          <div className="max-w-2xl">
            <span className="tm-drawer-kicker mb-2!">
              {fa ? "استاندارد همکاری" : "HOW WE DELIVER"}
            </span>
            <h2 className="text-xl sm:text-2xl font-medium text-[var(--tm-darkest)]">
              {fa
                ? "نحوه فازبندی، کنترل کیفیت و تحویل هر پروژه در دفتر نیله"
                : "Explore how Neeleh Office structures phases, QA/QC gates, and handoffs"}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/portfolio/" className="tm-btn-dark">
              {fa ? "پرتفولیو پروژه‌های دفتر" : "View office portfolio"}
            </Link>
            <Link href="/paths" className="tm-link">
              {fa ? "مشاهده مسیر ارائه پروژه" : "Delivery flow"}
            </Link>
            <Link href="/tool-bank/" className="tm-link">
              {fa ? "بانک ابزار و مصالح دفتر" : "Tool & Material Bank"}
            </Link>
            <Link href="/contact/" className="tm-link">
              {fa ? "ثبت سفارش پروژه" : "Commission a project"}
            </Link>
          </div>
        </div>
      </section>

      {/* Slide-Over Service Specification Drawer */}
      <AnimatePresence>
        {selected && (
          <div className="tm-drawer-root" role="dialog" aria-modal="true" aria-label={fa ? selected.titleFa : selected.titleEn}>
            <motion.div
              className="tm-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
            />
            <motion.aside
              className="tm-drawer-panel"
              dir={fa ? "rtl" : "ltr"}
              initial={{ x: fa ? "-100%" : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: fa ? "-100%" : "100%" }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="tm-drawer-top">
                <span className="text-[12px] font-semibold text-[var(--tm-main)] tabular-nums">
                  {selected.index} ·{" "}
                  {fa
                    ? OFFICE_SERVICE_SCOPES.find((x) => x.key === selected.scope)?.labelFa
                    : OFFICE_SERVICE_SCOPES.find((x) => x.key === selected.scope)?.labelEn}
                </span>
                <button
                  type="button"
                  className="tm-drawer-close"
                  onClick={() => setSelected(null)}
                  aria-label={fa ? "بستن" : "Close"}
                >
                  <X className="size-5" />
                </button>
              </div>

              <h2 className="tm-drawer-title">
                {fa ? selected.titleFa : selected.titleEn}
              </h2>
              <p className="tm-drawer-desc">
                {fa ? selected.summaryFa : selected.summaryEn}
              </p>

              <div className="tm-drawer-meta-row">
                <div>
                  <span className="tm-drawer-kicker">
                    {fa ? "خروجی نهایی" : "FINAL OUTCOME"}
                  </span>
                  <p>{fa ? selected.outcomeFa : selected.outcomeEn}</p>
                </div>
                <div>
                  <span className="tm-drawer-kicker">
                    {fa ? "مناسب برای" : "IDEAL FOR"}
                  </span>
                  <p>{fa ? selected.idealForFa : selected.idealForEn}</p>
                </div>
                <div>
                  <span className="tm-drawer-kicker">
                    {fa ? "بازه تحویل معمول" : "TYPICAL TURNAROUND"}
                  </span>
                  <p className="tabular-nums">
                    {fa ? selected.turnaroundFa : selected.turnaroundEn}
                  </p>
                </div>
                <div>
                  <span className="tm-drawer-kicker">
                    {fa ? "استاندارد و ابزار" : "STANDARD & STACK"}
                  </span>
                  <p dir="ltr" className="text-start">
                    {selected.stack}
                  </p>
                </div>
              </div>

              <div className="mb-8">
                <span className="tm-drawer-kicker mb-3!">
                  {fa ? "موارد قابل تحویل (Deliverables)" : "KEY DELIVERABLES"}
                </span>
                <ul className="space-y-2.5">
                  {(fa ? selected.deliverablesFa : selected.deliverablesEn).map((d, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-[14px] leading-relaxed text-[var(--tm-darkest)]"
                    >
                      <CheckCircle2
                        className="size-4 shrink-0 mt-1 text-[var(--tm-main)]"
                        aria-hidden="true"
                      />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mb-9">
                <span className="tm-drawer-kicker mb-3!">
                  {fa ? "مراحل اجرا در استودیو" : "EXECUTION SEQUENCE"}
                </span>
                <div className="tm-drawer-courses">
                  {(fa ? selected.stagesFa : selected.stagesEn).map((st, i) => (
                    <div key={i} className="tm-drawer-course grid-cols-[44px_1fr]!">
                      <span className="text-xs font-semibold text-[var(--tm-main)] tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="tm-drawer-course__info">
                        <p className="line-clamp-none! text-[13.5px]! text-[var(--tm-darkest)]!">
                          {st}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-5 border-t border-[var(--tm-hairline)]">
                <Link
                  href={`/contact?service=${selected.id}`}
                  className="tm-btn-dark"
                  onClick={() => setSelected(null)}
                >
                  {fa ? "ثبت درخواست و برآورد این سرویس" : "Request proposal for this service"}
                </Link>
                <Link
                  href="/paths"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--tm-darkest)] hover:text-[var(--tm-main)] transition-colors"
                  onClick={() => setSelected(null)}
                >
                  <Layers3 className="size-4" aria-hidden="true" />
                  <span>{fa ? "مشاهده مسیر ارائه پروژه" : "See delivery workflow"}</span>
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <TmEndCta
        title={fa ? "همکاری با دفتر نیله" : "Work with Neeleh Office"}
        linkHref="/contact/"
        linkLabel={fa ? "شروع گفتگو و ثبت سفارش پروژه" : "Start a project brief"}
      />
    </main>
  );
}
