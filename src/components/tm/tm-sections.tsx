"use client";

import * as React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, useMotionValueEvent, useScroll, useTransform, useSpring } from "framer-motion";
import { useLang } from "@/components/language-provider";
import { toFaDigits } from "@/lib/i18n";
import { TMX_STATS_FALLBACK } from "@/config/tm-theme";
import { TmWordFill, TmMaskText, TmCounter } from "@/components/tm/tm-effects";
import { FluidReveal, DEFAULT_BRUSH_RADIUS } from "@/components/fluid-reveal";
import { DEFAULT_REVEAL_BG, type RevealBg } from "@/components/brush-settings";
import { OrbitTiles, type OrbitTile } from "@/components/orbit-tiles";
import { TmInstructorPortraitSvg } from "@/components/tm/tm-svg-art";
import { BlockReveal, HeroBlockEntrance } from "@/components/block-reveal";
import type { HeroMediaItem, HeroMediaPools } from "@/lib/hero-media";

const BrushSettings = dynamic(
  () => import("@/components/brush-settings").then((m) => m.BrushSettings),
  { ssr: false },
);

const OFFICE_TILES: OrbitTile[] = [
  { src: "/images/tm/office-1.png", alt: "Neeleh Office — Architectural Systems", href: "#about-intro" },
  { src: "/images/tm/office-2.png", alt: "Neeleh Office — BIM Governance", href: "#about-intro" },
  { src: "/images/tm/office-3.png", alt: "Neeleh Office — Execution Craft", href: "#about-intro" },
  { src: "/images/hero.png", alt: "Neeleh Architecture Office", href: "#top" },
];

function HeroCoverBackdrop({ covers }: { covers: HeroMediaItem[] }) {
  const [activeIdx, setActiveIdx] = React.useState(0);

  React.useEffect(() => {
    if (covers.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % covers.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [covers.length]);

  if (covers.length === 0) return null;

  const safeIdx = activeIdx % covers.length;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#141517]"
    >
      {covers.map((item, idx) => {
        const isActive = idx === safeIdx;
        return (
          <img
            key={item.src}
            src={item.src}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1200ms] ease-out select-none"
            style={{
              opacity: isActive ? 0.88 : 0,
              transform: isActive ? "scale(1.03)" : "scale(1.08)",
            }}
          />
        );
      })}
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/25 to-black/45" />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   TM Sections — Exact Band 1, Band 2/4, Band 3 (6 KPI Grid), Band 7 (Team)
   Matching https://www.tresmarescapital.com/en/
   ═══════════════════════════════════════════════════════════════════════════ */

export type TmData = {
  stats: { years: string; courses: string; graduates: string };
  address: string;
  phone: string;
  email: string;
  hours: string;
  instructors: { id: string; name: string; field: string | null; avatarUrl: string | null }[];
};

/* ── Band 1: Hero (Brush-Reveal Canvas + Orbit Tiles + Stepped Editorial Copy) ── */

export function TmHero({ heroMedia }: { heroMedia?: HeroMediaPools }) {
  const { lang } = useLang();
  const fa = lang === "fa";

  const [brushRadius, setBrushRadius] = React.useState(DEFAULT_BRUSH_RADIUS);
  const [revealBg, setRevealBg] = React.useState<RevealBg>(DEFAULT_REVEAL_BG);

  const lines = fa ? ["طراحی", "فراتر از", "ابزار."] : ["Design", "beyond", "tools."];

  const coverItems = heroMedia?.backgroundCovers ?? [];
  const floatingTiles: OrbitTile[] = React.useMemo(() => {
    const source = heroMedia?.floatingImages ?? [];
    if (source.length > 0) {
      return source.map((item) => ({
        src: item.src,
        alt: item.alt,
        href: item.href,
      }));
    }
    return OFFICE_TILES;
  }, [heroMedia?.floatingImages]);

  return (
    <div className="relative bg-[var(--tm-white)]">
      <FluidReveal
        maskColor="var(--tm-white)"
        brushRadius={brushRadius}
        revealBackground={revealBg.value}
        revealContent={
          <>
            {revealBg.mode === "none" && coverItems.length > 0 && (
              <HeroCoverBackdrop covers={coverItems} />
            )}
            <OrbitTiles tiles={floatingTiles} />
          </>
        }
      >
        <section className="tm-hero tm-hero--brush" id="top">
          <div className="tm-hero__frame">
            <h1 className="tm-hero__title" dir={fa ? "rtl" : "ltr"}>
              <HeroBlockEntrance delay={0.05}>
                {lines.map((l, i) => (
                  <span key={i} className="tm-hero__line">
                    {l}
                  </span>
                ))}
              </HeroBlockEntrance>
            </h1>

            <HeroBlockEntrance delay={0.14} className="tm-hero__aside">
              <TmMaskText
                as="p"
                className="tm-hero__sub"
                delay={0.12}
                text={
                  fa
                    ? "دفتر تخصصی معماری و سیستم‌های BIM — از اسکیس و فاز دوم تا طراحی پارامتریک و هوش مصنوعی."
                    : "An architecture & BIM systems practice — from Phase-2 drafting and BIM governance to AI workflows."
                }
              />
              <Link href="/paths" className="tm-link tm-hero__cta">
                {fa ? "مسیرها و خدمات دفتر" : "Explore practice"}
              </Link>
            </HeroBlockEntrance>

            <span className="tm-hero__scroll">
              {fa ? "حرکت قلم روی بوم · اسکرول" : "Brush reveal · Scroll"}
            </span>
          </div>
        </section>
      </FluidReveal>

      <BrushSettings
        value={brushRadius}
        onChange={setBrushRadius}
        bg={revealBg}
        onBgChange={setRevealBg}
      />
    </div>
  );
}

/* ── Band 2 & Band 4: Centered Editorial Text Blocks (Scroll-Fill, No CTA) ─ */

export function TmTextBlock({
  id,
  eyebrow,
  text,
  highlight,
}: {
  id?: string;
  eyebrow?: { fa: string; en: string };
  text?: { fa: string; en: string };
  highlight?: { fa?: string; en?: string };
}) {
  const { lang } = useLang();
  const fa = lang === "fa";

  const label = eyebrow
    ? fa
      ? eyebrow.fa
      : eyebrow.en
    : fa
      ? "درباره دفتر معماری نیله"
      : "About Neeleh Office";

  const copy = text
    ? fa
      ? text.fa
      : text.en
    : fa
      ? "دفتر تخصصی معماری و سیستم‌های هوشمند BIM — از طراحی مفهومی و ترسیم فاز دوم تا مدیریت اجرا و معماری افزوده با هوش مصنوعی."
      : "An architecture & BIM systems practice — from conceptual design and Phase-2 drafting to execution governance and AI workflows.";

  const hi = highlight ? (fa ? highlight.fa : highlight.en) : undefined;

  return (
    <section
      className={`tm-textblock ${id === "about-intro" ? "tm-textblock--after-hero" : ""}`}
      id={id}
    >
      <p className="tm-textblock__label">{label}</p>
      <TmWordFill className="tm-textblock__text" text={copy} highlight={hi} />
    </section>
  );
}

/* ── Band 3: Sticky Left Intro + 6 Staggered Tall White KPI Cards ────────── */

function extractDigits(s: string): number {
  const norm = s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const m = norm.match(/\d+/);
  return m ? parseInt(m[0], 10) : 0;
}

type KpiCellDef = {
  id: string;
  raw: string;
  mode: "year" | "plusPrefix" | "range" | "plain";
  label: string;
};

function KpiCard({ cell, fa, delay = 0 }: { cell: KpiCellDef; fa: boolean; delay?: number }) {
  const num = extractDigits(cell.raw);

  return (
    <BlockReveal delay={delay} distance={20}>
      <article className="tm-numcell">
        <div className="tm-numcell__value" dir="ltr">
          {cell.mode === "range" ? (
            <span>{fa ? toFaDigits(cell.raw) : cell.raw}</span>
          ) : (
            <TmCounter
              value={num}
              format={(n) => {
                const str = fa ? toFaDigits(String(n)) : String(n);
                return cell.mode === "plusPrefix" ? `+${str}` : str;
              }}
            />
          )}
        </div>
        <p className="tm-numcell__label">{cell.label}</p>
      </article>
    </BlockReveal>
  );
}

export function TmGridNumbers({ stats }: { stats: TmData["stats"] }) {
  const { lang } = useLang();
  const fa = lang === "fa";

  const leftCol: KpiCellDef[] = [
    {
      id: "founded",
      raw: fa ? TMX_STATS_FALLBACK.foundedShamsi : TMX_STATS_FALLBACK.founded,
      mode: "year",
      label: fa ? "آغاز شکل‌گیری تجربه‌های طراحی و اجرا زیر نام نیله (۱۳۷۹ شمسی)" : "Architectural practice unified under Neeleh (since 2000)",
    },
    {
      id: "projects",
      raw: TMX_STATS_FALLBACK.projects,
      mode: "plusPrefix",
      label: fa ? "پروژه طراحی، مدل‌سازی BIM و مستندسازی اجرایی تکمیل‌شده" : "Design, BIM modeling & Phase-2 documentation deliveries",
    },
    {
      id: "disciplines",
      raw: TMX_STATS_FALLBACK.disciplines,
      mode: "plain",
      label: fa ? "حوزه تخصصی مهندسی دفتر از فاز دوم تا هوش مصنوعی" : "Core studio disciplines from Phase-2 to AI systems",
    },
  ];

  const rightCol: KpiCellDef[] = [
    {
      id: "years",
      raw: stats.years || TMX_STATS_FALLBACK.years,
      mode: "plusPrefix",
      label: fa ? "سال تجربه حرفه‌ای گردآمده در طراحی و اجرا" : "Years of execution & design practice",
    },
    {
      id: "delivery",
      raw: TMX_STATS_FALLBACK.deliveryWindow,
      mode: "range",
      label: fa ? "روز میانگین بازه تحویل فازهای فنی و مدل BIM" : "Days typical turnaround for technical & BIM deliverables",
    },
    {
      id: "paths",
      raw: TMX_STATS_FALLBACK.studioPaths,
      mode: "plain",
      label: fa ? "مسیر یکپارچه تحویل پروژه و همکاری مهندسی با کارفرمایان" : "Structured studio project delivery & B2B workflows",
    },
  ];

  return (
    <section className="tm-numbers" id="numbers">
      <div className="tm-numbers__grid">
        <div className="tm-numbers__intro" dir={fa ? "rtl" : "ltr"}>
          <TmMaskText
            as="p"
            text={
              fa
                ? "از سال ۱۳۷۹ شمسی تا امروز — تجربه‌های گوناگون طراحی و اجرا در نام نیله گرد هم آمده و در قالب خدمات مهندسی، طراحی و مستندسازی BIM به کارفرمایان ارائه می‌شود."
                : "Since 2000 — diverse design and construction experience unified under Neeleh and delivered as engineering, BIM governance, and studio practice."
            }
          />
          <Link href="/why-neeleh" className="tm-link tm-numbers__intro-cta">
            {fa ? "آشنایی با تاریخچه دفتر" : "Discover our practice"}
          </Link>
        </div>

        <div className="tm-numbers__cards" dir={fa ? "rtl" : "ltr"}>
          <div className="tm-numbers__col tm-numbers__col--a">
            {leftCol.map((c, i) => (
              <KpiCard key={c.id} cell={c} fa={fa} delay={i * 0.06} />
            ))}
          </div>
          <div className="tm-numbers__col tm-numbers__col--b">
            {rightCol.map((c, i) => (
              <KpiCard key={c.id} cell={c} fa={fa} delay={0.08 + i * 0.06} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Band 7: Team — Edge-to-Edge Portrait Strip on #F7F7F7 ───────────────── */

const FALLBACK_FACULTY = [
  {
    id: "f1",
    name: "Hamed Faraji",
    nameFa: "حامد فرجی",
    field: "Principal Architect · Phase-2 Lead",
    fieldFa: "معمار ارشد · فاز دوم",
    avatarUrl: null,
  },
  {
    id: "f2",
    name: "Sara Kiani",
    nameFa: "سارا کیانی",
    field: "BIM Director & Revit Systems",
    fieldFa: "مدیر سیستم‌های BIM و Revit",
    avatarUrl: null,
  },
  {
    id: "f3",
    name: "Aria Nabavi",
    nameFa: "آریا نبوی",
    field: "Computational Design & Rhino",
    fieldFa: "طراحی محاسباتی و راینو",
    avatarUrl: null,
  },
  {
    id: "f4",
    name: "Nima Bahrami",
    nameFa: "نیما بهرامی",
    field: "AI Architecture & Automation",
    fieldFa: "هوش مصنوعی در معماری",
    avatarUrl: null,
  },
  {
    id: "f5",
    name: "Mina Rahimi",
    nameFa: "مینا رحیمی",
    field: "Detailing & Studio Fabrication",
    fieldFa: "جزئیات اجرایی و ساخت",
    avatarUrl: null,
  },
];

function formatInstructorField(raw: string | null, fa: boolean): string {
  if (!raw) return fa ? "معمار و متخصص BIM" : "Senior Studio Architect";
  if (fa) return raw;
  const map: Record<string, string> = {
    "طراحی پارامتریک و هوش مصنوعی": "Parametric Design & AI",
    "مدیریت طراحی و سیستم‌های هوشمند معماری": "Principal · Architectural Systems",
    "نقشه‌کشی اجرایی و سیستم‌های BIM": "Execution Drafting & BIM",
    "مدلسازی سه‌بعدی و رندرینگ": "3D Modeling & Visualization",
  };
  if (map[raw]) return map[raw];
  if (/[\u0600-\u06FF]/.test(raw)) return "Senior Studio Architect";
  return raw;
}

export function TmTeam({ instructors }: { instructors: TmData["instructors"] }) {
  const { lang } = useLang();
  const fa = lang === "fa";

  const items = React.useMemo(() => {
    const cleanDb = instructors.filter((u) => !/Admin/i.test(u.name));
    const list: { id: string; name: string; field: string | null; avatarUrl: string | null }[] = [
      ...cleanDb,
    ];
    for (const f of FALLBACK_FACULTY) {
      if (list.length >= 5) break;
      if (!list.some((x) => x.name === f.name)) {
        list.push({
          id: f.id,
          name: fa ? f.nameFa : f.name,
          field: fa ? f.fieldFa : f.field,
          avatarUrl: null,
        });
      }
    }
    return list;
  }, [instructors, fa]);

  return (
    <section className="tm-team" id="team">
      <div className="tm-team__head" dir={fa ? "rtl" : "ltr"}>
        <TmWordFill
          className="tm-team__title"
          text={
            fa
              ? "تیم فنی و طراحی دفتر نیله از معماران طراح و متخصصان BIM تشکیل شده است که پروژه‌ها را از ایده تا اجرا پیش می‌برند."
              : "We are a team of practicing architects and BIM leaders delivering projects from concept to construction."
          }
        />
      </div>

      <BlockReveal className="tm-team__carousel">
        <div className="tm-team__track" dir="ltr">
          {items.map((p, i) => (
            <Link
              key={`${p.id}-${i}`}
              href="/instructors"
              className="tm-teamcard"
              data-cursor-view={fa ? "مشاهده" : "View"}
            >
              <div className="tm-teamcard__photo">
                <TmInstructorPortraitSvg name={p.name} index={i} />
              </div>
              <div className="tm-teamcard__meta" dir={fa ? "rtl" : "ltr"}>
                <div className="tm-teamcard__role">
                  {formatInstructorField(p.field, fa)}
                </div>
                <h3 className="tm-teamcard__name">{p.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </BlockReveal>
    </section>
  );
}

/* ── Top Crimson Hairline Scroll Progress ────────────────────────────────── */

export function TmScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  return (
    <motion.div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: 2,
        background: "#e41613",
        transformOrigin: "0 50%",
        scaleX,
        zIndex: 3100,
      }}
    />
  );
}
