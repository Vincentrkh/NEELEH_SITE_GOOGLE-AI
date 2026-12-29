"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { CourseSoftwareArtwork } from "@/components/course-software-svg";
import { TmEndCta } from "@/components/tm/tm-about";
import {
  OFFICE_DISCIPLINE_META,
  OFFICE_PLATE_CATEGORY_META,
  OFFICE_STATUS_META,
  formatOfficeArea,
  formatOfficeYear,
  normalizeOfficeDiscipline,
  normalizeOfficeStatus,
  parseProjectMonograph,
  splitDeliverables,
  type OfficePlate,
  type OfficePlateCategory,
  type OfficeProjectDTO,
} from "@/lib/office-portfolio";

type FilterKey = "ALL" | "RENDERS" | "BUILT" | OfficePlateCategory;

function ShamsaConceptBoard({
  url,
  alt,
  fa,
  loading = "eager",
  className = "",
}: {
  url: string;
  alt: string;
  fa: boolean;
  loading?: "eager" | "lazy";
  className?: string;
}) {
  return (
    <div
      dir={fa ? "rtl" : "ltr"}
      className={`relative aspect-[1600/1131] w-full max-h-full max-w-full bg-white select-none ${className}`}
      style={{ containerType: "inline-size" }}
    >
      <img
        src={url}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        className="block h-full w-full object-contain pointer-events-none"
      />

      {/* Top-Left Concept Narrative */}
      <div
        className="absolute flex flex-col justify-center overflow-hidden bg-[#e2e2e0] px-[1.4cqw] py-[0.8cqw] text-start"
        style={{ left: "2.88%", top: "8.13%", width: "40.50%", height: "15.21%" }}
      >
        <p
          className="font-semibold leading-[1.25] text-[#9b3f36]"
          style={{ fontSize: "1.48cqw" }}
        >
          {fa
            ? "تجلی سایه؛ بازخوانی هویت در تلاقی نور و هندسه"
            : "Manifestation of Shadow — Light & Geometry"}
        </p>
        <p
          className="font-medium leading-[1.25] text-[#222426] mt-[0.25cqw]"
          style={{ fontSize: "1.02cqw" }}
        >
          {fa
            ? "روایت کانسپت (برای بخش اصلی دیاگرام)"
            : "Concept Narrative"}
        </p>
        <p
          className="leading-[1.42] text-[#242628] mt-[0.35cqw]"
          style={{ fontSize: "0.78cqw" }}
        >
          {fa
            ? "طراحی این سایه‌بان، تلاشی است برای بازآفرینی خاطره جمعی از خنکای «باغ ایرانی». کانسپت طرح بر اساس هم‌زیستی میان هندسه صلب و فرم‌های سیال طبیعت بنا شده است؛ در اینجا «برگ چنار» نه به‌عنوان فرمی تحمیلی، بلکه به‌مثابه یک «اثر نوری» تعریف می‌شود تا خورشید بر بوم زمین نقش چنار را ترسیم کند."
            : "Reimagining the collective memory of cool shade inside an Iranian garden. Balancing taut tensile geometry with fluid nature, the Chinar leaf is treated not as a literal imposed shape, but as a luminous imprint cast by the sun onto the terrace."}
        </p>
      </div>

      {/* Top-Right Vertical Shadow Dance Box */}
      <div
        className="absolute flex flex-col justify-center overflow-hidden bg-[#e2e2e0] px-[0.7cqw] py-[0.7cqw] text-center"
        style={{ left: "43.88%", top: "8.84%", width: "9.25%", height: "31.30%" }}
      >
        <p
          className="font-semibold leading-[1.3] text-[#9b3f36]"
          style={{ fontSize: "0.92cqw" }}
        >
          {fa ? "رقص سایه روی سطح" : "Shadow Dance"}
        </p>
        <p
          className="leading-[1.42] text-[#242628] mt-[0.45cqw]"
          style={{ fontSize: "0.72cqw" }}
        >
          {fa
            ? "استفاده از فضای منفی برای خلق فرم؛ ۸ قطعه مجزا در هماهنگی کامل سایه‌ای یکپارچه به شمایل برگ چنار پدید می‌آورند تا حضور طبیعت در زیر سازه‌ای مدرن حس شود."
            : "Negative space shapes form: eight radial tensile lobes align to cast a unified Chinar-leaf shadow across the raised deck."}
        </p>
      </div>

      {/* Middle-Left Biomorphic Leaf Box */}
      <div
        className="absolute flex flex-col justify-center overflow-hidden bg-[#e2e2e0] px-[0.9cqw] py-[0.55cqw] text-start"
        style={{ left: "2.69%", top: "73.39%", width: "16.19%", height: "11.23%" }}
      >
        <p
          className="font-semibold leading-[1.28] text-[#9b3f36]"
          style={{ fontSize: "0.86cqw" }}
        >
          {fa ? "ریخت‌شناسی طبیعت" : "Biomorphic Reference"}
        </p>
        <p
          className="leading-[1.38] text-[#242628] mt-[0.25cqw]"
          style={{ fontSize: "0.7cqw" }}
        >
          {fa
            ? "الگوبرداری از تناسبات برگ چنار به‌عنوان نماد ایستایی و پایداری در معماری منظر ایران."
            : "Abstracted from Chinar leaf proportions—a symbol of resilience in Iranian garden design."}
        </p>
      </div>

      {/* Bottom-Left Parallel Diagram Box */}
      <div
        className="absolute flex flex-col justify-center overflow-hidden bg-[#e2e2e0] px-[1.05cqw] py-[0.45cqw] text-start"
        style={{ left: "2.81%", top: "88.51%", width: "27.13%", height: "8.40%" }}
      >
        <p
          className="font-semibold leading-[1.25] text-[#9b3f36]"
          style={{ fontSize: "0.88cqw" }}
        >
          {fa
            ? "دیاگرام کلی (اسکیس پارالل)"
            : "Overall Radial Diagram"}
        </p>
        <p
          className="leading-[1.35] text-[#242628] mt-[0.2cqw]"
          style={{ fontSize: "0.72cqw" }}
        >
          {fa
            ? "انتزاع ۸ وجهی؛ تبدیل نیروهای کششی کابل‌ها به تعادلی بصری که چتر آسایش را بر فراز فضا می‌گسترد."
            : "Eight-way abstraction converting tensile cable forces into a balanced canopy of comfort."}
        </p>
      </div>

      {/* Bottom-Right Vertical Shamsa Star Box */}
      <div
        className="absolute flex flex-col justify-center overflow-hidden bg-[#e2e2e0] px-[0.7cqw] py-[0.7cqw] text-center"
        style={{ left: "63.06%", top: "58.62%", width: "9.25%", height: "31.12%" }}
      >
        <p
          className="font-semibold leading-[1.3] text-[#9b3f36]"
          style={{ fontSize: "0.9cqw" }}
        >
          {fa ? "بخش مرکزی (ستاره ۸ پر)" : "Central Shamsa Star"}
        </p>
        <p
          className="leading-[1.42] text-[#242628] mt-[0.45cqw]"
          style={{ fontSize: "0.72cqw" }}
        >
          {fa
            ? "شمسه؛ قلب تپنده سازه، جایی که هندسه مقدس ایرانی نور را پالایش کرده و در مرکز ثقل طرح پیوندی میان آسمان و زمین برقرار می‌سازد."
            : "The heart of the structure, where sacred Persian geometry filters daylight and unites sky and earth at the oculus."}
        </p>
      </div>
    </div>
  );
}

export function TmOfficeProjectMonograph({
  project,
  relatedProjects,
}: {
  project: OfficeProjectDTO;
  relatedProjects: OfficeProjectDTO[];
}) {
  const { lang } = useLang();
  const fa = lang === "fa";

  const monograph = React.useMemo(
    () => parseProjectMonograph(project.galleryJson),
    [project.galleryJson],
  );
  const disc = normalizeOfficeDiscipline(project.discipline);
  const status = normalizeOfficeStatus(project.status);
  const discMeta = OFFICE_DISCIPLINE_META[disc];
  const statusMeta = OFFICE_STATUS_META[status];
  const deliverables = splitDeliverables(
    fa ? project.deliverablesFa : project.deliverablesEn,
  );

  const [activeFilter, setActiveFilter] = React.useState<FilterKey>("ALL");
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);
  const [zoomed, setZoomed] = React.useState(false);

  const isIbnSina = project.slug === "ibn-sina-clinic-damghan";
  const isNorouzi = project.slug === "norouzi-commercial-building";
  const isLemonCafe = project.slug === "lemon-cafe-iranian-garden";
  const hasBuiltPhotos = monograph.plates.some((p) => p.id.startsWith("photo-"));
  const hasRenders = monograph.plates.some(
    (p) =>
      (p.category === "EXTERIOR" || p.category === "INTERIOR") &&
      !p.id.startsWith("photo-"),
  );
  const hasPlans = monograph.plates.some((p) => p.category === "PLAN");
  const hasElevations = monograph.plates.some((p) => p.category === "ELEVATION");
  const hasDetails = monograph.plates.some((p) => p.category === "DETAIL");
  const hasStructural = monograph.plates.some((p) => p.category === "STRUCTURAL");

  const getPlateCategoryLabel = React.useCallback(
    (category: OfficePlateCategory, plateId?: string): string => {
      if (isNorouzi) {
        if (plateId?.startsWith("photo-")) {
          return category === "INTERIOR"
            ? fa
              ? "عکس واقعی داخل"
              : "Built Interior Photo"
            : fa
              ? "عکس واقعی اجرا"
              : "Built Site Photo";
        }
        if (plateId === "plan-00-location") {
          return fa ? "موقعیت سایت" : "Site Location";
        }
        if (category === "INTERIOR") return fa ? "رندر داخلی واقع‌گرایانه" : "Photoreal Interior Render";
        if (category === "PLAN") return fa ? "پلان‌ها و آکسونومتری" : "Plans & Axonometric";
        if (category === "ELEVATION") return fa ? "نماها و برش‌ها" : "Elevations & Sections";
        if (category === "DETAIL") return fa ? "دیتیل‌های اجرایی" : "Construction Details";
        return fa
          ? OFFICE_PLATE_CATEGORY_META[category].fa
          : OFFICE_PLATE_CATEGORY_META[category].en;
      }
      if (isIbnSina) {
        if (plateId?.startsWith("photo-")) {
          return category === "INTERIOR"
            ? fa
              ? "عکس واقعی داخل"
              : "Built Interior Photo"
            : fa
              ? "عکس واقعی اجرا"
              : "Built Site Photo";
        }
        return fa
          ? OFFICE_PLATE_CATEGORY_META[category].fa
          : OFFICE_PLATE_CATEGORY_META[category].en;
      }
      if (isLemonCafe) {
        if (plateId === "draw-00-watercolor") return fa ? "کاور آبرنگی ارائه" : "Watercolor Sheet";
        if (plateId === "draw-01-concept-shamsa") return fa ? "دیاگرام کانسپت شمسه" : "Concept Diagram";
        if (category === "INTERIOR") return fa ? "نشیمن و زیرسقف" : "Terrace & Oculus";
        if (category === "PLAN") return fa ? "پلان‌ها و آکسونومتری" : "Plans & Axonometric";
        if (category === "ELEVATION") return fa ? "نماها و برش‌ها" : "Elevations & Sections";
        if (category === "DETAIL") return fa ? "شاپ‌دراوینگ مبلمان و چادر" : "Furniture & Pattern Details";
        return fa
          ? OFFICE_PLATE_CATEGORY_META[category].fa
          : OFFICE_PLATE_CATEGORY_META[category].en;
      }
      if (category === "INTERIOR") return fa ? "ایوان و فضای نیمه‌باز" : "Terrace & Interior";
      if (category === "PLAN") return fa ? "تحلیل سایت و پلان" : "Site Analysis & Plan";
      if (category === "DETAIL") return fa ? "دیتیل‌های اجرایی" : "Construction Detail";
      return fa
        ? OFFICE_PLATE_CATEGORY_META[category].fa
        : OFFICE_PLATE_CATEGORY_META[category].en;
    },
    [fa, isIbnSina, isNorouzi, isLemonCafe],
  );

  const filterTabs = React.useMemo(() => {
    const tabs: { key: FilterKey; labelFa: string; labelEn: string; count: number }[] = [
      {
        key: "ALL",
        labelFa: "همه مدارک و رندرها",
        labelEn: "All Plates",
        count: monograph.plates.length,
      },
    ];
    if (hasRenders) {
      tabs.push({
        key: "RENDERS",
        labelFa: isNorouzi || isIbnSina || isLemonCafe ? "رندرهای سه‌بعدی" : "رندرهای معماری",
        labelEn: isNorouzi || isIbnSina || isLemonCafe ? "3D Renders" : "Photoreal Renders",
        count: monograph.plates.filter(
          (p) =>
            (p.category === "EXTERIOR" || p.category === "INTERIOR") &&
            !p.id.startsWith("photo-"),
        ).length,
      });
    }
    if (hasBuiltPhotos) {
      tabs.push({
        key: "BUILT",
        labelFa: "عکس‌های واقعی اجرا",
        labelEn: "Built Photos",
        count: monograph.plates.filter((p) => p.id.startsWith("photo-")).length,
      });
    }
    if (hasPlans) {
      tabs.push({
        key: "PLAN",
        labelFa:
          isIbnSina || isNorouzi || isLemonCafe
            ? "پلان‌ها و آکسونومتری"
            : "تحلیل سایت و پلان‌ها",
        labelEn:
          isIbnSina || isNorouzi || isLemonCafe
            ? "Plans & Diagrams"
            : "Site Analysis & Plans",
        count: monograph.plates.filter((p) => p.category === "PLAN").length,
      });
    }
    if (hasElevations) {
      tabs.push({
        key: "ELEVATION",
        labelFa: isNorouzi || isLemonCafe ? "نماها و برش‌ها" : "نماهای معماری",
        labelEn: isNorouzi || isLemonCafe ? "Elevations & Sections" : "Elevations",
        count: monograph.plates.filter((p) => p.category === "ELEVATION").length,
      });
    }
    if (hasDetails) {
      tabs.push({
        key: "DETAIL",
        labelFa: isIbnSina
          ? "دیتیل‌های GFRC و اجرا"
          : isLemonCafe
            ? "مبلمان و پترن چادر"
            : "دیتیل‌های اجرایی",
        labelEn: isIbnSina
          ? "GFRC & CNC Details"
          : isLemonCafe
            ? "Furniture & Pattern Details"
            : "Construction Details",
        count: monograph.plates.filter((p) => p.category === "DETAIL").length,
      });
    }
    if (hasStructural) {
      tabs.push({
        key: "STRUCTURAL",
        labelFa: "آنالیز سازه‌ای شاسی",
        labelEn: "Structural FEA",
        count: monograph.plates.filter((p) => p.category === "STRUCTURAL").length,
      });
    }
    return tabs;
  }, [
    isIbnSina,
    isNorouzi,
    isLemonCafe,
    monograph.plates,
    hasRenders,
    hasBuiltPhotos,
    hasPlans,
    hasElevations,
    hasDetails,
    hasStructural,
  ]);

  const visiblePlates = React.useMemo(() => {
    if (activeFilter === "ALL") return monograph.plates;
    if (activeFilter === "RENDERS") {
      return monograph.plates.filter(
        (p) =>
          (p.category === "EXTERIOR" || p.category === "INTERIOR") &&
          !p.id.startsWith("photo-"),
      );
    }
    if (activeFilter === "BUILT") {
      return monograph.plates.filter((p) => p.id.startsWith("photo-"));
    }
    return monograph.plates.filter((p) => p.category === activeFilter);
  }, [monograph.plates, activeFilter]);

  const activePlate: OfficePlate | null =
    lightboxIndex !== null && visiblePlates[lightboxIndex]
      ? visiblePlates[lightboxIndex]
      : null;

  React.useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
        setZoomed(false);
      } else if (e.key === "ArrowRight") {
        setZoomed(false);
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : fa
              ? (prev - 1 + visiblePlates.length) % visiblePlates.length
              : (prev + 1) % visiblePlates.length,
        );
      } else if (e.key === "ArrowLeft") {
        setZoomed(false);
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : fa
              ? (prev + 1) % visiblePlates.length
              : (prev - 1 + visiblePlates.length) % visiblePlates.length,
        );
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [lightboxIndex, visiblePlates.length, fa]);

  const coverUrl =
    project.coverImageUrl ||
    monograph.plates.find((p) => p.surfaceTone === "photo")?.url ||
    monograph.plates[0]?.url ||
    null;

  return (
    <main className="flex-1 bg-[var(--tm-white)] text-[var(--tm-darkest)]" dir={fa ? "rtl" : "ltr"}>
      {/* ── Architectural Breadcrumb & Monograph Hero Split ── */}
      <section className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 pt-28 pb-12 sm:pt-32 sm:pb-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--tm-hairline)] pb-4 text-[12.5px] text-[var(--tm-muted)]">
          <div className="flex items-center gap-2">
            <Link
              href="/portfolio/"
              className="inline-flex items-center gap-1.5 font-medium text-[var(--tm-darkest)] hover:text-[var(--tm-main)] transition-colors whitespace-nowrap"
            >
              {fa ? (
                <ArrowRight className="size-3.5" aria-hidden />
              ) : (
                <ArrowLeft className="size-3.5" aria-hidden />
              )}
              <span>{fa ? "بازگشت به پرتفولیو دفتر" : "Back to Office Portfolio"}</span>
            </Link>
            <span aria-hidden="true">·</span>
            <span>{fa ? discMeta.shortFa : discMeta.shortEn}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatOfficeYear(lang, project.year)}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 tabular-nums">
            <span>{fa ? project.locationFa : project.locationEn}</span>
            {isNorouzi && (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href="https://www.google.com/maps?q=36.1663103,54.3429274"
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="font-mono text-[11.5px] text-[var(--tm-main)] hover:underline whitespace-nowrap"
                >
                  36.1663103, 54.3429274
                </a>
              </>
            )}
            {isIbnSina && (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href="https://www.google.com/maps?q=36.1659162,54.3407856"
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="font-mono text-[11.5px] text-[var(--tm-main)] hover:underline whitespace-nowrap"
                >
                  36.1659162, 54.3407856
                </a>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="text-[var(--tm-darkest)] font-medium">
              {fa ? statusMeta.fa : statusMeta.en}
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-1">
            <div>
              <p className="text-[12px] font-semibold text-[var(--tm-main)] mb-3">
                {fa ? discMeta.fa : discMeta.en}
              </p>
              <h1
                className="text-3xl sm:text-4xl lg:text-[2.65rem] font-medium tracking-[-0.03em] leading-[1.18] text-[var(--tm-darkest)] mb-5"
                style={{ textWrap: "balance" }}
              >
                {fa ? project.titleFa : project.titleEn}
              </h1>
              <p className="text-[15.5px] leading-[1.8] text-[var(--tm-dark)] mb-8">
                {fa ? project.summaryFa : project.summaryEn}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-[var(--tm-hairline)]">
              {monograph.plates.length > 0 && (
                <a
                  href="#project-plates"
                  className="tm-btn-dark inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>
                    {fa
                      ? `مشاهده ${monograph.plates.length} رندر و نقشه فنی`
                      : `Explore ${monograph.plates.length} Plates & Drawings`}
                  </span>
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
                </a>
              )}
              <Link href="/contact/" className="tm-link whitespace-nowrap">
                {fa ? "مشاوره پروژه مشابه" : "Commission Similar Work"}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="h-full min-h-[300px] sm:min-h-[420px] overflow-hidden border border-[var(--tm-hairline)] bg-[var(--tm-lightest)]">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt={fa ? project.titleFa : project.titleEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full p-8 flex items-center justify-center">
                  <CourseSoftwareArtwork
                    slugOrKey={project.artworkKey || "rhino"}
                    disableLinks
                    className="w-full h-full max-h-[380px]"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quantitative Strip Below Hero Split */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-[var(--tm-hairline)] divide-y sm:divide-y-0 sm:divide-x sm:rtl:divide-x-reverse divide-[var(--tm-hairline)]">
          <div className="py-5 sm:pe-6">
            <div className="text-[11.5px] font-medium text-[var(--tm-muted)] mb-1">
              {fa ? "کارفرما" : "Client"}
            </div>
            <div className="text-[15px] font-medium text-[var(--tm-darkest)]">
              {(fa ? project.clientFa : project.clientEn) || "—"}
            </div>
          </div>

          <div className="py-5 sm:px-6">
            <div className="text-[11.5px] font-medium text-[var(--tm-muted)] mb-1">
              {fa ? "مقیاس و سازمان فضایی" : "Scale & Program"}
            </div>
            <div className="text-[15px] font-medium text-[var(--tm-darkest)] tabular-nums">
              {formatOfficeArea(lang, project.areaSqm) || "—"}
            </div>
          </div>

          <div className="py-5 sm:px-6">
            <div className="text-[11.5px] font-medium text-[var(--tm-muted)] mb-1">
              {fa ? "سطح مهندسی و اجرا" : "Engineering Spec"}
            </div>
            <div className="text-[14.5px] font-medium text-[var(--tm-darkest)] tabular-nums">
              {project.lodLevel || (fa ? discMeta.shortFa : discMeta.shortEn)}
            </div>
          </div>

          <div className="py-5 sm:ps-6">
            <div className="text-[11.5px] font-medium text-[var(--tm-muted)] mb-1">
              {fa ? "پشته نرم‌افزاری" : "Software Workflow"}
            </div>
            <div className="text-[13.5px] font-mono text-[var(--tm-darkest)]" dir="ltr">
              {project.softwareStack || "—"}
            </div>
          </div>
        </div>
      </section>

      {/* ── Chapter 01: Architectural Concept & Material Innovation ── */}
      {(monograph.conceptNarrativeFa ||
        monograph.materials.length > 0 ||
        monograph.softwareTools.length > 0) && (
        <section className="border-t border-[var(--tm-hairline)] bg-[var(--tm-lightest)] py-14 sm:py-20">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 space-y-14">
            {/* Narrative Dual-Column: Concept + Material Innovation */}
            {(monograph.conceptNarrativeFa || monograph.innovationNarrativeFa) && (
              <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 pb-12 border-b border-[var(--tm-hairline)]">
                {monograph.conceptNarrativeFa && (
                  <div>
                    <p className="text-[12px] font-semibold text-[var(--tm-main)] mb-2 tabular-nums">
                      01 · {fa ? "کانسپت معماری" : "Architectural Concept"}
                    </p>
                    <h2
                      className="text-2xl sm:text-[1.75rem] font-medium tracking-[-0.025em] text-[var(--tm-darkest)] mb-4"
                      style={{ textWrap: "balance" }}
                    >
                      {fa ? monograph.conceptTitleFa : monograph.conceptTitleEn}
                    </h2>
                    <p className="text-[15px] leading-[1.85] text-[var(--tm-dark)]">
                      {fa ? monograph.conceptNarrativeFa : monograph.conceptNarrativeEn}
                    </p>
                  </div>
                )}

                {monograph.innovationNarrativeFa && (
                  <div>
                    <p className="text-[12px] font-semibold text-[var(--tm-main)] mb-2 tabular-nums">
                      02 · {fa ? "نوآوری در مصالح و اجرا" : "Material Innovation"}
                    </p>
                    <h2
                      className="text-2xl sm:text-[1.75rem] font-medium tracking-[-0.025em] text-[var(--tm-darkest)] mb-4"
                      style={{ textWrap: "balance" }}
                    >
                      {fa ? monograph.innovationTitleFa : monograph.innovationTitleEn}
                    </h2>
                    <p className="text-[15px] leading-[1.85] text-[var(--tm-dark)]">
                      {fa ? monograph.innovationNarrativeFa : monograph.innovationNarrativeEn}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Material System Matrix (Zero Pills, Crisp Hairline Grid) */}
            {monograph.materials.length > 0 && (
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
                  <h3 className="text-xl sm:text-2xl font-medium tracking-[-0.02em] text-[var(--tm-darkest)]">
                    {fa
                      ? "سیستم مصالح نوین و مهندسی پوسته"
                      : "Material Systems & Envelope Engineering"}
                  </h3>
                  <span className="text-[12.5px] text-[var(--tm-muted)] tabular-nums">
                    {monograph.materials.length}{" "}
                    {fa ? "لایه متریال اصلی" : "core material assemblies"}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 border border-[var(--tm-hairline)] bg-[var(--tm-white)] divide-y sm:divide-y-0 sm:divide-x sm:rtl:divide-x-reverse divide-[var(--tm-hairline)]">
                  {monograph.materials.map((mat, i) => (
                    <div key={i} className="p-6 flex flex-col justify-between gap-4">
                      <div>
                        <span className="text-[11.5px] font-mono text-[var(--tm-main)] tabular-nums block mb-2">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <h4 className="text-[16px] font-medium text-[var(--tm-darkest)] mb-1.5">
                          {fa ? mat.nameFa : mat.nameEn}
                        </h4>
                        <p className="text-[12.5px] font-medium text-[var(--tm-muted)] mb-3">
                          {fa ? mat.roleFa : mat.roleEn}
                        </p>
                      </div>
                      <p className="text-[13px] leading-relaxed text-[var(--tm-dark)] pt-3 border-t border-[var(--tm-hairline)]">
                        {fa ? mat.specFa : mat.specEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Software Workflow Pipeline (All 6 Tools) */}
            {monograph.softwareTools.length > 0 && (
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
                  <h3 className="text-xl sm:text-2xl font-medium tracking-[-0.02em] text-[var(--tm-darkest)]">
                    {fa
                      ? "جریان کار نرم‌افزاری، BIM و تصویرسازی"
                      : "Multi-Software Design, BIM & Visualization Pipeline"}
                  </h3>
                  <span className="text-[12.5px] text-[var(--tm-muted)] tabular-nums">
                    {monograph.softwareTools.length}{" "}
                    {fa ? "نرم‌افزار تخصصی هم‌افزا" : "integrated tools"}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {monograph.softwareTools.map((tool) => (
                    <div
                      key={tool.name}
                      className="border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-5"
                    >
                      <div
                        className="text-[15px] font-mono font-semibold text-[var(--tm-darkest)] mb-1.5"
                        dir="ltr"
                      >
                        {tool.name}
                      </div>
                      <p className="text-[13px] leading-relaxed text-[var(--tm-dark)]">
                        {fa ? tool.roleFa : tool.roleEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Chapter 02: Curated Photorealistic Renders & Borderless Technical Plates ── */}
      {monograph.plates.length > 0 && (
        <section
          id="project-plates"
          className="border-t border-[var(--tm-hairline)] bg-[var(--tm-white)] py-14 sm:py-20"
        >
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-[12px] font-semibold text-[var(--tm-main)] mb-2 tabular-nums">
                  03 · {fa ? "گالری و اسناد فنی بدون کادر" : "Visual Plates & Borderless Technical Dossier"}
                </p>
                <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[var(--tm-darkest)]">
                  {isIbnSina
                    ? fa
                      ? "رندرهای معماری، عکس‌های واقعی اجرا، پلان‌ها، نماها و دیتیل‌های GFRC"
                      : "Photorealistic Renders, Built Site Photos, Plans & GFRC Details"
                    : isNorouzi
                      ? fa
                        ? "رندرهای سه‌بعدی، عکس‌های واقعی اجرا، نقشه‌ها و دیتیل‌ها"
                        : "3D Renders, Built Site Photos, Drawings & Construction Details"
                      : isLemonCafe
                        ? fa
                          ? "رندرهای بازسازی‌شده، کانسپت شمسه، پلان‌ها، شاپ‌دراوینگ مبلمان و پترن چادر"
                          : "Photoreal CGI Renders, Shamsa Concept, Plans, Furniture & Tensile Patterns"
                        : fa
                          ? "رندرهای معماری، تحلیل سایت، نماها و دیتیل‌های اجرایی"
                          : "Photorealistic Renders, Site Analysis, Elevations & Construction Details"}
                </h2>
              </div>
              <span className="text-[13px] text-[var(--tm-muted)] tabular-nums">
                {visiblePlates.length} {fa ? "شیت و تصویر" : "plates shown"}
              </span>
            </div>

            {/* Interactive Category Filter Tabs */}
            <div
              className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[var(--tm-hairline)] pb-1 mb-10"
              role="tablist"
              aria-label={fa ? "دسته‌بندی مدارک پروژه" : "Filter project plates"}
            >
              {filterTabs.map((tab) => {
                const active = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveFilter(tab.key);
                      setLightboxIndex(null);
                    }}
                    className="min-h-[42px] border-b-2 px-1 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    style={{
                      borderColor: active ? "var(--tm-main)" : "transparent",
                      color: active ? "var(--tm-darkest)" : "var(--tm-muted)",
                    }}
                  >
                    {fa ? tab.labelFa : tab.labelEn}{" "}
                    <span className="text-[12px] opacity-75 tabular-nums">({tab.count})</span>
                  </button>
                );
              })}
            </div>

            {/* Plates Masonry/Editorial Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {visiblePlates.map((plate, idx) => {
                const isLead =
                  activeFilter === "ALL" &&
                  (idx === 0 ||
                    plate.id === "plan-iso-3d" ||
                    plate.id === "plan-00-location" ||
                    plate.id === "photo-01-exterior-corner" ||
                    plate.id === "photo-01-gfrc-corner" ||
                    plate.id === "draw-00-watercolor" ||
                    plate.id === "draw-01-concept-shamsa");
                const isPaper = plate.surfaceTone === "paper";
                const isDarkFea = plate.surfaceTone === "dark-fea";

                return (
                  <article
                    key={plate.id}
                    className={`group flex flex-col border border-[var(--tm-hairline)] bg-[var(--tm-lightest)] ${
                      isLead ? "md:col-span-2" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setZoomed(false);
                        setLightboxIndex(idx);
                      }}
                      aria-label={fa ? `بزرگ‌نمایی ${plate.titleFa}` : `Inspect ${plate.titleEn}`}
                      className={`relative w-full overflow-hidden text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--tm-main)] ${
                        isLead ? "aspect-[16/9] max-h-[620px]" : "aspect-[16/10]"
                      } ${
                        isPaper
                          ? "bg-white p-4 sm:p-6"
                          : isDarkFea
                            ? "bg-[#06080b] p-3"
                            : "bg-[var(--tm-plate-bg)]"
                      }`}
                    >
                      {plate.id === "draw-01-concept-shamsa" ? (
                        <ShamsaConceptBoard
                          url={plate.url}
                          alt={fa ? plate.titleFa : plate.titleEn}
                          fa={fa}
                          loading={idx < 4 ? "eager" : "lazy"}
                          className="mx-auto transition-transform duration-500 group-hover:scale-[1.012]"
                        />
                      ) : (
                        <img
                          src={plate.url}
                          alt={fa ? plate.titleFa : plate.titleEn}
                          loading={idx < 4 ? "eager" : "lazy"}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.018] ${
                            isPaper || isDarkFea ? "object-contain" : "object-cover"
                          }`}
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className="absolute bottom-3 end-3 inline-flex size-9 items-center justify-center border border-[var(--tm-hairline)] bg-[var(--tm-white)]/92 text-[var(--tm-darkest)] opacity-90 group-hover:opacity-100 transition-opacity"
                      >
                        <Maximize2 className="size-4" />
                      </span>
                    </button>

                    <div className="p-5 sm:p-6 flex flex-col justify-between gap-3 border-t border-[var(--tm-hairline)] flex-1">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--tm-muted)] mb-2 tabular-nums">
                          <span className="font-semibold text-[var(--tm-main)]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{getPlateCategoryLabel(plate.category, plate.id)}</span>
                          {plate.softwareTag && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span dir="ltr" className="font-mono text-[11.5px]">
                                {plate.softwareTag}
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="text-[16.5px] font-medium text-[var(--tm-darkest)] leading-snug mb-1.5">
                          {fa ? plate.titleFa : plate.titleEn}
                        </h3>
                        <p className="text-[13.5px] leading-relaxed text-[var(--tm-dark)]">
                          {fa ? plate.captionFa : plate.captionEn}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── Chapter 03: Spatial Program, Challenge/Solution & Deliverables ── */}
      <section className="border-t border-[var(--tm-hairline)] bg-[var(--tm-lightest)] py-14 sm:py-20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 space-y-12">
          {monograph.specs.length > 0 && (
            <div>
              <p className="text-[12px] font-semibold text-[var(--tm-main)] mb-2 tabular-nums">
                04 · {fa ? "ریزفضاها و داده‌های فنی" : "Spatial Program & Technical Specs"}
              </p>
              <h2 className="text-2xl font-medium tracking-[-0.025em] text-[var(--tm-darkest)] mb-6">
                {fa ? "برنامه فیزیکی و شاخص‌های مهندسی پروژه" : "Program Schedule & Engineering Parameters"}
              </h2>

              <div className="grid md:grid-cols-2 border border-[var(--tm-hairline)] bg-[var(--tm-white)] divide-y md:divide-y-0 md:divide-x md:rtl:divide-x-reverse divide-[var(--tm-hairline)]">
                {monograph.specs.map((sp, i) => (
                  <div
                    key={i}
                    className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      i >= 2 ? "border-t border-[var(--tm-hairline)]" : ""
                    }`}
                  >
                    <span className="text-[13.5px] font-medium text-[var(--tm-dark)]">
                      {fa ? sp.labelFa : sp.labelEn}
                    </span>
                    <span className="text-[13.5px] font-mono font-medium text-[var(--tm-darkest)] tabular-nums">
                      {fa ? sp.valueFa : sp.valueEn}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 pt-4">
            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-8">
              {(fa ? project.challengeFa : project.challengeEn) && (
                <div>
                  <h3 className="text-[12px] font-semibold text-[var(--tm-main)] mb-2.5">
                    {fa ? "چالش معماری و اجرایی" : "Architectural & Structural Challenge"}
                  </h3>
                  <p className="text-[14.5px] leading-[1.85] text-[var(--tm-dark)]">
                    {fa ? project.challengeFa : project.challengeEn}
                  </p>
                </div>
              )}

              {(fa ? project.solutionFa : project.solutionEn) && (
                <div>
                  <h3 className="text-[12px] font-semibold text-[var(--tm-main)] mb-2.5">
                    {fa ? "راهکار دفتر معماری نیله" : "Neeleh Office Execution Solution"}
                  </h3>
                  <p className="text-[14.5px] leading-[1.85] text-[var(--tm-dark)]">
                    {fa ? project.solutionFa : project.solutionEn}
                  </p>
                </div>
              )}
            </div>

            {deliverables.length > 0 && (
              <div className="lg:col-span-5 border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-6">
                <h3 className="text-[13px] font-semibold text-[var(--tm-darkest)] mb-4 pb-3 border-b border-[var(--tm-hairline)]">
                  {fa ? "بسته تحویلی و مدارک پروژه" : "Commission Deliverables"}
                </h3>
                <ul className="space-y-2.5">
                  {deliverables.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-[var(--tm-dark)]"
                    >
                      <CheckCircle2 className="size-4 mt-0.5 text-[var(--tm-main)] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Related Commissions ── */}
      {relatedProjects.length > 0 && (
        <section className="border-t border-[var(--tm-hairline)] bg-[var(--tm-white)] py-14 sm:py-16">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
              <h2 className="text-xl sm:text-2xl font-medium tracking-[-0.02em] text-[var(--tm-darkest)]">
                {fa ? "سایر پروژه‌های دفتر نیله" : "More Office Commissions"}
              </h2>
              <Link href="/portfolio/" className="tm-link whitespace-nowrap">
                {fa ? "آرشیو کامل پرتفولیو" : "All projects"}
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {relatedProjects.slice(0, 3).map((rel) => {
                const rDisc = normalizeOfficeDiscipline(rel.discipline);
                const rMeta = OFFICE_DISCIPLINE_META[rDisc];
                return (
                  <Link
                    key={rel.id}
                    href={`/portfolio/${rel.slug}`}
                    className="group border border-[var(--tm-hairline)] bg-[var(--tm-lightest)] p-5 flex flex-col justify-between transition-colors hover:border-[var(--tm-darkest)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11.5px] text-[var(--tm-muted)] mb-3 pb-2.5 border-b border-[var(--tm-hairline)] tabular-nums">
                        <span className="font-semibold text-[var(--tm-main)]">
                          {fa ? rMeta.shortFa : rMeta.shortEn}
                        </span>
                        <span>{formatOfficeYear(lang, rel.year)}</span>
                      </div>
                      <h3 className="text-[16px] font-medium text-[var(--tm-darkest)] leading-snug mb-2 group-hover:text-[var(--tm-main)] transition-colors">
                        {fa ? rel.titleFa : rel.titleEn}
                      </h3>
                      <p className="text-[13px] text-[var(--tm-dark)] line-clamp-2 leading-relaxed">
                        {fa ? rel.summaryFa : rel.summaryEn}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[var(--tm-hairline)] flex items-center justify-between text-[12px] text-[var(--tm-dark)]">
                      <span className="font-mono truncate" dir="ltr">
                        {rel.softwareStack}
                      </span>
                      <ArrowUpRight className="size-4 rtl:-scale-x-100 shrink-0" aria-hidden />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <TmEndCta
        title={fa ? "همکاری در طراحی و مهندسی پروژه بعدی" : "Commission Neeleh Office"}
        linkHref="/contact/"
        linkLabel={fa ? "درخواست مشاوره و طراحی پروژه" : "Start a project brief"}
      />

      {/* ── Unobstructed Fullscreen Plate & Drawing Lightbox ── */}
      {activePlate && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#0b0c0e]/96 text-white"
          role="dialog"
          aria-modal="true"
          aria-label={fa ? activePlate.titleFa : activePlate.titleEn}
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/15 px-5 py-3.5">
            <div className="min-w-0 flex items-center gap-3 text-[13px]">
              <span className="font-mono tabular-nums text-white/70 shrink-0">
                {String((lightboxIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                {String(visiblePlates.length).padStart(2, "0")}
              </span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="font-medium truncate">
                {fa ? activePlate.titleFa : activePlate.titleEn}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? (fa ? "کوچک‌نمایی" : "Zoom out") : fa ? "بزرگ‌نمایی" : "Zoom in"}
                className="inline-flex h-9 items-center gap-1.5 border border-white/20 px-3 text-[12px] text-white/90 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                {zoomed ? <ZoomOut className="size-4" /> : <ZoomIn className="size-4" />}
                <span>{zoomed ? (fa ? "نمای کامل" : "Fit") : fa ? "بزرگ‌نمایی" : "Zoom"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setLightboxIndex(null);
                  setZoomed(false);
                }}
                aria-label={fa ? "بستن" : "Close"}
                className="inline-flex size-9 items-center justify-center border border-white/20 text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>
          </div>

          <div
            className={`relative flex-1 overflow-auto flex items-center justify-center p-4 sm:p-8 ${
              activePlate.surfaceTone === "paper" ? "bg-[#f3f3f1]" : "bg-[#06080b]"
            }`}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setLightboxIndex(null);
                setZoomed(false);
              }
            }}
          >
            {activePlate.id === "draw-01-concept-shamsa" ? (
              <div
                onClick={() => setZoomed((z) => !z)}
                className={`transition-transform duration-300 ${
                  zoomed
                    ? "max-w-none w-[140%] sm:w-[125%] cursor-zoom-out"
                    : "w-full max-w-[min(100%,calc(82vh*1600/1131))] cursor-zoom-in"
                }`}
              >
                <ShamsaConceptBoard
                  url={activePlate.url}
                  alt={fa ? activePlate.titleFa : activePlate.titleEn}
                  fa={fa}
                  loading="eager"
                />
              </div>
            ) : (
              <img
                src={activePlate.url}
                alt={fa ? activePlate.titleFa : activePlate.titleEn}
                referrerPolicy="no-referrer"
                className={`transition-transform duration-300 ${
                  zoomed
                    ? "max-w-none w-[140%] sm:w-[125%] h-auto cursor-zoom-out"
                    : "max-h-full max-w-full object-contain cursor-zoom-in"
                }`}
                onClick={() => setZoomed((z) => !z)}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 px-5 py-3 bg-[#0b0c0e]">
            <p className="text-[13px] text-white/80 max-w-3xl">
              {fa ? activePlate.captionFa : activePlate.captionEn}
            </p>

            {visiblePlates.length > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setZoomed(false);
                    setLightboxIndex((prev) =>
                      prev === null
                        ? 0
                        : (prev - 1 + visiblePlates.length) % visiblePlates.length,
                    );
                  }}
                  aria-label={fa ? "تصویر قبلی" : "Previous plate"}
                  className="inline-flex h-9 items-center gap-1 border border-white/20 px-3 text-[12px] text-white hover:bg-white/10 cursor-pointer whitespace-nowrap"
                >
                  {fa ? <ArrowRight className="size-3.5" /> : <ArrowLeft className="size-3.5" />}
                  <span>{fa ? "قبلی" : "Prev"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomed(false);
                    setLightboxIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % visiblePlates.length,
                    );
                  }}
                  aria-label={fa ? "تصویر بعدی" : "Next plate"}
                  className="inline-flex h-9 items-center gap-1 border border-white/20 px-3 text-[12px] text-white hover:bg-white/10 cursor-pointer whitespace-nowrap"
                >
                  <span>{fa ? "بعدی" : "Next"}</span>
                  {fa ? <ArrowLeft className="size-3.5" /> : <ArrowRight className="size-3.5" />}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
