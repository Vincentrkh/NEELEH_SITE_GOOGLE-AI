"use client";

import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { useLang } from "@/components/language-provider";
import { CourseSoftwareArtwork } from "@/components/course-software-svg";
import {
  OFFICE_DISCIPLINE_META,
  formatOfficeArea,
  formatOfficeYear,
  normalizeOfficeDiscipline,
  parseProjectMonograph,
  type OfficeProjectDTO,
} from "@/lib/office-portfolio";

export function TmFeaturedPortfolio({
  projects,
}: {
  projects: OfficeProjectDTO[];
}) {
  const { lang } = useLang();
  const fa = lang === "fa";

  if (projects.length === 0) return null;

  return (
    <section
      id="office-portfolio"
      className="border-t border-[var(--tm-hairline)] bg-[var(--tm-white)] py-14 sm:py-20"
      dir={fa ? "rtl" : "ltr"}
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 pb-5 border-b border-[var(--tm-hairline)]">
          <div>
            <span className="tm-drawer-kicker mb-2!">
              {fa ? "نمونه‌کارهای منتخب دفتر" : "SELECTED OFFICE PORTFOLIO"}
            </span>
            <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--tm-darkest)]">
              {fa ? "پروژه‌های معماری، BIM و پوسته پارامتریک" : "Architectural, BIM & Parametric Commissions"}
            </h2>
          </div>
          <Link href="/portfolio/" className="tm-btn-dark inline-flex items-center gap-2">
            <span>{fa ? "مشاهده کامل پرتفولیو" : "Explore full portfolio"}</span>
            <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.slice(0, 3).map((proj, idx) => {
            const disc = normalizeOfficeDiscipline(proj.discipline);
            const discMeta = OFFICE_DISCIPLINE_META[disc];
            const plateCount = parseProjectMonograph(proj.galleryJson).plates.length;
            return (
              <Link
                key={proj.id}
                href={`/portfolio/${proj.slug}`}
                className="group flex flex-col justify-between border border-[var(--tm-hairline)] bg-[var(--tm-lightest)] p-5 transition-colors hover:border-[var(--tm-darkest)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[var(--tm-hairline)] text-[11.5px]">
                    <span className="font-semibold text-[var(--tm-main)] tabular-nums">
                      {String(idx + 1).padStart(2, "0")} · {fa ? discMeta.shortFa : discMeta.shortEn}
                    </span>
                    <span className="text-[var(--tm-muted)] tabular-nums">
                      {formatOfficeYear(lang, proj.year)}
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

                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--tm-main)] mb-1.5">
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
                  </div>
                  <h3 className="text-lg font-medium text-[var(--tm-darkest)] leading-snug mb-2">
                    {fa ? proj.titleFa : proj.titleEn}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[var(--tm-muted)] line-clamp-2">
                    {fa ? proj.summaryFa : proj.summaryEn}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[var(--tm-hairline)] flex items-center justify-between gap-2 text-[12px]">
                  <span className="text-[var(--tm-dark)] font-mono truncate">
                    {proj.softwareStack || proj.lodLevel || "—"}
                  </span>
                  <ArrowUpRight className="size-4 text-[var(--tm-darkest)] rtl:-scale-x-100 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
