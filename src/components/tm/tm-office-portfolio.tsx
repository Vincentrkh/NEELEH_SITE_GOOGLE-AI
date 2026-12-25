"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Layers3, MapPin, X } from "lucide-react";
import { useLang } from "@/components/language-provider";
import { CourseSoftwareArtwork } from "@/components/course-software-svg";
import { TmEndCta } from "@/components/tm/tm-about";
import {
  OFFICE_DISCIPLINES,
  OFFICE_DISCIPLINE_META,
  OFFICE_PROJECT_STATUSES,
  OFFICE_STATUS_META,
  formatOfficeArea,
  formatOfficeYear,
  normalizeOfficeDiscipline,
  normalizeOfficeStatus,
  parseProjectMonograph,
  splitDeliverables,
  type OfficeDiscipline,
  type OfficeProjectDTO,
} from "@/lib/office-portfolio";

export function TmOfficePortfolio({
  projects,
  initialDiscipline,
}: {
  projects: OfficeProjectDTO[];
  initialDiscipline?: string | null;
}) {
  const { lang } = useLang();
  const router = useRouter();
  const fa = lang === "fa";

  const [discipline, setDiscipline] = React.useState<OfficeDiscipline | "ALL">(() =>
    initialDiscipline && (OFFICE_DISCIPLINES as readonly string[]).includes(initialDiscipline)
      ? (initialDiscipline as OfficeDiscipline)
      : "ALL",
  );
  const [statusFilter, setStatusFilter] = React.useState<string>("ALL");
  const [selected, setSelected] = React.useState<OfficeProjectDTO | null>(null);

  React.useEffect(() => {
    if (
      initialDiscipline &&
      (OFFICE_DISCIPLINES as readonly string[]).includes(initialDiscipline)
    ) {
      setDiscipline(initialDiscipline as OfficeDiscipline);
    }
  }, [initialDiscipline]);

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
      projects.filter((p) => {
        if (discipline !== "ALL" && p.discipline !== discipline) return false;
        if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
        return true;
      }),
    [projects, discipline, statusFilter],
  );

  const handleDiscipline = (next: OfficeDiscipline | "ALL") => {
    setDiscipline(next);
    const url = next === "ALL" ? "/portfolio" : `/portfolio?discipline=${next}`;
    router.replace(url, { scroll: false });
  };

  return (
    <main className="flex-1" dir={fa ? "rtl" : "ltr"}>
      {/* Editorial Top Header */}
      <section className="tm-archive-hero">
        <div className="tm-archive-hero__intro">
          <p>
            {fa
              ? "پروژه‌های برگزیده طراحی معماری، اسناد اجرایی فاز ۲، هماهنگی BIM، پوسته‌های پارامتریک و سیستم‌های هوشمند در دفتر معماری نیله."
              : "Selected architectural commissions, Phase-2 construction packages, LOD 350 BIM coordination, and computational facade systems engineered by Neeleh Office."}
          </p>
        </div>
        <h1 className="tm-archive-hero__title">
          {fa ? (
            <>
              پرتفولیو و پروژه‌های
              <br />
              دفتر نیله
            </>
          ) : (
            <>
              Neeleh Office
              <br />
              Portfolio
            </>
          )}
        </h1>
      </section>

      {/* Filters & Project Matrix */}
      <section className="tm-archive">
        <div
          className="tm-archive__filters flex-wrap gap-y-3"
          role="navigation"
          aria-label={fa ? "فیلتر تخصص پروژه‌ها" : "Filter portfolio projects"}
        >
          <span className="tm-archive__filter-kicker">
            {fa ? "تخصص:" : "Discipline:"}
          </span>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => handleDiscipline("ALL")}
              aria-pressed={discipline === "ALL"}
              className="min-h-[38px] border-b-2 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0"
              style={{
                borderColor: discipline === "ALL" ? "var(--tm-main)" : "transparent",
                color: discipline === "ALL" ? "var(--tm-darkest)" : "var(--tm-muted)",
              }}
            >
              {fa ? "همه پروژه‌ها" : "All projects"}
            </button>

            {OFFICE_DISCIPLINES.map((disc) => {
              const active = discipline === disc;
              const meta = OFFICE_DISCIPLINE_META[disc];
              return (
                <button
                  key={disc}
                  type="button"
                  onClick={() => handleDiscipline(disc)}
                  aria-pressed={active}
                  className="min-h-[38px] border-b-2 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0"
                  style={{
                    borderColor: active ? "var(--tm-main)" : "transparent",
                    color: active ? "var(--tm-darkest)" : "var(--tm-muted)",
                  }}
                >
                  {fa ? meta.shortFa : meta.shortEn}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 ms-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label={fa ? "وضعیت اجرا" : "Project status"}
              className="border border-[var(--tm-hairline)] bg-transparent px-2.5 py-1 text-[12.5px] text-[var(--tm-dark)] outline-none"
            >
              <option value="ALL">{fa ? "همه وضعیت‌ها" : "All statuses"}</option>
              {OFFICE_PROJECT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {fa ? OFFICE_STATUS_META[st].fa : OFFICE_STATUS_META[st].en}
                </option>
              ))}
            </select>

            <span className="tm-archive__count tabular-nums">
              {filtered.length} {fa ? "پروژه" : filtered.length === 1 ? "project" : "projects"}
            </span>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="tm-archive__empty">
            <p>{fa ? "پروژه‌ای با این فیلتر یافت نشد." : "No projects match these filters."}</p>
            <button
              type="button"
              className="tm-link"
              onClick={() => {
                setDiscipline("ALL");
                setStatusFilter("ALL");
                router.replace("/portfolio", { scroll: false });
              }}
            >
              {fa ? "نمایش همه پروژه‌ها" : "Show all projects"}
            </button>
          </div>
        ) : (
          <div className="tm-paths-grid">
            {filtered.map((proj, idx) => {
              const disc = normalizeOfficeDiscipline(proj.discipline);
              const status = normalizeOfficeStatus(proj.status);
              const discMeta = OFFICE_DISCIPLINE_META[disc];
              const statusMeta = OFFICE_STATUS_META[status];
              const monograph = parseProjectMonograph(proj.galleryJson);
              const plateCount = monograph.plates.length;
              const indexLabel = String(idx + 1).padStart(2, "0");

              return (
                <Link
                  key={proj.id}
                  href={`/portfolio/${proj.slug}`}
                  className="tm-path-card group"
                  aria-label={fa ? `جزئیات پروژه ${proj.titleFa}` : `Inspect ${proj.titleEn}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[var(--tm-hairline)]">
                      <span className="tm-path-card__idx tabular-nums mb-0!">
                        {indexLabel} · {fa ? discMeta.shortFa : discMeta.shortEn}
                      </span>
                      <span className="text-[11.5px] font-medium text-[var(--tm-dark)] tabular-nums">
                        {formatOfficeYear(lang, proj.year)} · {fa ? statusMeta.fa : statusMeta.en}
                      </span>
                    </div>

                    <div className="h-44 mb-4 overflow-hidden border border-[var(--tm-hairline)] bg-[var(--tm-white)]">
                      {proj.coverImageUrl ? (
                        <img
                          src={proj.coverImageUrl}
                          alt={fa ? proj.titleFa : proj.titleEn}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full p-3">
                          <CourseSoftwareArtwork
                            slugOrKey={proj.artworkKey || "revit"}
                            compact
                            disableLinks
                            className="w-full h-full"
                          />
                        </div>
                      )}
                    </div>

                    <div className="tm-path-card__top">
                      <p className="flex items-center gap-1.5 text-[11.5px]! font-semibold! text-[var(--tm-main)]! mb-1.5!">
                        <MapPin className="size-3 shrink-0" aria-hidden />
                        <span>
                          {fa ? proj.locationFa : proj.locationEn}
                          {plateCount > 0
                            ? fa
                              ? ` · ${plateCount} رندر و نقشه`
                              : ` · ${plateCount} plates`
                            : proj.areaSqm
                              ? ` · ${formatOfficeArea(lang, proj.areaSqm)}`
                              : ""}
                        </span>
                      </p>
                      <h3>{fa ? proj.titleFa : proj.titleEn}</h3>
                      <p>{fa ? proj.summaryFa : proj.summaryEn}</p>
                    </div>
                  </div>

                  <div className="tm-path-card__foot pt-4 border-t border-[var(--tm-hairline)]">
                    <span className="tm-path-card__dur tabular-nums truncate">
                      {proj.softwareStack || proj.lodLevel || (fa ? discMeta.fa : discMeta.en)}
                    </span>
                    <span className="tm-path-card__btn" aria-hidden="true">
                      <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom CTA Strip */}
      <section className="tm-archive pt-0!">
        <div className="flex flex-wrap items-center justify-between gap-6 p-7 border border-[var(--tm-hairline)] bg-[var(--tm-lightest)]">
          <div className="max-w-2xl">
            <span className="tm-drawer-kicker mb-2!">
              {fa ? "همکاری در پروژه بعدی" : "COMMISSION NEELEH OFFICE"}
            </span>
            <h2 className="text-xl sm:text-2xl font-medium text-[var(--tm-darkest)]">
              {fa
                ? "پروژه ساختمانی، مدلسازی BIM یا طراحی نما در دست اقدام دارید؟"
                : "Planning an architectural build, BIM coordination, or parametric facade?"}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/contact/" className="tm-btn-dark">
              {fa ? "ثبت سفارش و مشاوره پروژه" : "Start a project brief"}
            </Link>
            <Link href="/services" className="tm-link">
              {fa ? "فهرست خدمات دفتر" : "Explore services"}
            </Link>
          </div>
        </div>
      </section>

      <TmEndCta
        title={fa ? "همکاری با دفتر نیله" : "Work with Neeleh Office"}
        linkHref="/contact/"
        linkLabel={fa ? "شروع گفتگو و ثبت سفارش پروژه" : "Start a project brief"}
      />

      {/* Slide-Over Technical Dossier Drawer */}
      <AnimatePresence>
        {selected && (
          <div
            className="tm-drawer-root"
            role="dialog"
            aria-modal="true"
            aria-label={fa ? selected.titleFa : selected.titleEn}
          >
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
                  {fa
                    ? OFFICE_DISCIPLINE_META[normalizeOfficeDiscipline(selected.discipline)].fa
                    : OFFICE_DISCIPLINE_META[normalizeOfficeDiscipline(selected.discipline)].en}
                  {" · "}
                  {formatOfficeYear(lang, selected.year)}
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

              {selected.coverImageUrl && (
                <div className="mb-5 h-48 overflow-hidden border border-[var(--tm-hairline)]">
                  <img
                    src={selected.coverImageUrl}
                    alt={fa ? selected.titleFa : selected.titleEn}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <h2 className="tm-drawer-title">
                {fa ? selected.titleFa : selected.titleEn}
              </h2>
              <p className="tm-drawer-desc">
                {fa ? selected.summaryFa : selected.summaryEn}
              </p>

              <div className="tm-drawer-meta-row">
                <div>
                  <span className="tm-drawer-kicker">{fa ? "کارفرما" : "CLIENT"}</span>
                  <p>{(fa ? selected.clientFa : selected.clientEn) || "—"}</p>
                </div>
                <div>
                  <span className="tm-drawer-kicker">{fa ? "موقعیت و سال" : "LOCATION"}</span>
                  <p>
                    {(fa ? selected.locationFa : selected.locationEn) || "—"} ({formatOfficeYear(lang, selected.year)})
                  </p>
                </div>
                <div>
                  <span className="tm-drawer-kicker">{fa ? "زیربنا / مقیاس" : "SCALE / LOD"}</span>
                  <p className="tabular-nums">
                    {[formatOfficeArea(lang, selected.areaSqm), selected.lodLevel].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>
                <div>
                  <span className="tm-drawer-kicker">{fa ? "پشته فنی" : "TECH STACK"}</span>
                  <p dir="ltr" className="text-start">
                    {selected.softwareStack || "—"}
                  </p>
                </div>
              </div>

              {(fa ? selected.challengeFa : selected.challengeEn) && (
                <div className="mt-6">
                  <h3 className="tm-drawer-kicker mb-1.5">
                    {fa ? "چالش مهندسی و معماری" : "ARCHITECTURAL & BIM CHALLENGE"}
                  </h3>
                  <p className="text-[13.5px] leading-relaxed text-[var(--tm-dark)]">
                    {fa ? selected.challengeFa : selected.challengeEn}
                  </p>
                </div>
              )}

              {(fa ? selected.solutionFa : selected.solutionEn) && (
                <div className="mt-5">
                  <h3 className="tm-drawer-kicker mb-1.5">
                    {fa ? "راهکار اجرایی دفتر نیله" : "NEELEH OFFICE SOLUTION"}
                  </h3>
                  <p className="text-[13.5px] leading-relaxed text-[var(--tm-dark)]">
                    {fa ? selected.solutionFa : selected.solutionEn}
                  </p>
                </div>
              )}

              {splitDeliverables(fa ? selected.deliverablesFa : selected.deliverablesEn).length >
                0 && (
                <div className="mt-6">
                  <h3 className="tm-drawer-kicker flex items-center gap-1.5 mb-2.5">
                    <Layers3 className="size-3.5 text-[var(--tm-main)]" />
                    <span>{fa ? "خروجی‌ها و مدارک تحویلی" : "KEY DELIVERABLES"}</span>
                  </h3>
                  <ul className="space-y-2 border-t border-[var(--tm-hairline)] pt-3">
                    {splitDeliverables(
                      fa ? selected.deliverablesFa : selected.deliverablesEn,
                    ).map((del, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-[13px] text-[var(--tm-darkest)]"
                      >
                        <CheckCircle2 className="size-3.5 mt-0.5 text-[var(--tm-main)] shrink-0" />
                        <span>{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-8 pt-5 border-t border-[var(--tm-hairline)] flex flex-wrap items-center gap-3">
                <Link
                  href="/contact/"
                  onClick={() => setSelected(null)}
                  className="tm-btn-dark"
                >
                  {fa ? "ثبت سفارش پروژه مشابه" : "Commission a similar project"}
                </Link>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="tm-link"
                >
                  {fa ? "بستن پرونده" : "Close dossier"}
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
