"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Calendar } from "lucide-react";
import { SplitText } from "@/components/split-text";
import { useLang } from "@/components/language-provider";
import { CourseGuideDrawer } from "@/components/course-guide-drawer";
import { toFaDigits } from "@/lib/i18n";
import { HeroBlockEntrance } from "@/components/block-reveal";
import { HERO_CATEGORY_KEYWORDS } from "@/lib/domain/academy-rules";
import { scrollPageTo } from "@/hooks/use-lenis";
import { trackClientEvent } from "@/lib/track-client";

type AcademyParticleHeroProps = {
  sceneCount?: number;
  activeScene?: number;
  onSelectScene?: (idx: number) => void;
  courseCount?: number;
};

/**
 * AcademyParticleHero — Opening viewport band over the persistent 3D WebGL stage.
 * Keeps bilingual Estedad / Plus Jakarta Sans focal hierarchy and immediately
 * hands off smoothly into the scrolling sphere journey below.
 */
export function AcademyParticleHero({
  sceneCount = 4,
  activeScene = 0,
  onSelectScene,
  courseCount = 21,
}: AcademyParticleHeroProps) {
  const { lang, t, isRTL } = useLang();
  const fa = lang === "fa";
  const countNum = Math.max(1, courseCount);
  const countStr = String(countNum).padStart(2, "0");

  const heroRef = React.useRef<HTMLElement>(null);
  const copyRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const heroEl = heroRef.current;
    const copyEl = copyRef.current;
    if (!heroEl || !copyEl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      copyEl.style.opacity = "1";
      copyEl.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    let rafId = 0;
    let heroH = Math.max(1, heroEl.offsetHeight);
    let lastOpacity = "";
    let lastTransform = "";

    const measure = () => {
      heroH = Math.max(1, heroEl.offsetHeight);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(heroEl);

    const updateParallax = () => {
      rafId = 0;
      const rect = heroEl.getBoundingClientRect();
      if (rect.bottom < -40) return;
      const p = Math.min(1, Math.max(0, -rect.top / (heroH * 0.75)));
      const opacityStr = (1 - p * 0.78).toFixed(3);
      const transformStr = `translate3d(0, ${(-p * 42).toFixed(1)}px, 0)`;
      if (lastOpacity !== opacityStr) {
        lastOpacity = opacityStr;
        copyEl.style.opacity = opacityStr;
      }
      if (lastTransform !== transformStr) {
        lastTransform = transformStr;
        copyEl.style.transform = transformStr;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const stepCur = String(Math.min(sceneCount, activeScene + 1)).padStart(2, "0");
  const stepMax = String(sceneCount).padStart(2, "0");

  return (
    <section
      id="top"
      data-sphere-chapter="top"
      ref={heroRef}
      className="relative min-h-[100svh] flex flex-col justify-between bg-transparent border-b border-border/50"
    >
      {/* Subtle top readability scrim under navbar */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-28"
        style={{
          background:
            "linear-gradient(to bottom, color-mix(in oklab, var(--background) 62%, transparent), transparent)",
        }}
      />

      <div
        ref={copyRef}
        className="relative z-10 flex flex-1 w-full flex-col justify-between mx-auto max-w-[1800px] px-5 sm:px-8 lg:px-12 pt-24 sm:pt-28 pb-10 sm:pb-14 will-change-transform"
      >
        {/* Top editorial row */}
        <div className="flex items-start justify-between gap-6">
          <div className="flex items-center gap-3.5">
            <div className="text-xs leading-relaxed text-foreground/75">
              <div className="font-medium text-foreground">
                {t.hero.roleA} {t.hero.roleB}
              </div>
              <div>
                {fa
                  ? `دوره‌های تخصصی ${toFaDigits(String(countNum))}‌گانه · ۳ سطح`
                  : `${countNum} Specialized Courses · 3 Tiers`}
              </div>
            </div>
          </div>

          <div className="text-end text-xs leading-relaxed">
            <div className="font-medium text-foreground">{t.hero.basedIn}</div>
            <div className="text-foreground/75 tabular-nums">{t.hero.workingWith}</div>
          </div>
        </div>

        {/* Center primary display focal statement */}
        <div className="my-auto py-8 grid grid-cols-12 gap-6 lg:gap-10 items-end">
          <div className="col-span-12 lg:col-span-8 space-y-3">
            <div className="mask-reveal">
              <SplitText
                as="h1"
                text={`${t.brand.heroLine1} ${t.brand.heroLine2}`}
                mode="chars"
                trigger="mount"
                delay={0.2}
                stagger={0.03}
                duration={0.75}
                className={`font-medium text-foreground text-balance drop-shadow-[0_1px_12px_rgba(0,0,0,0.06)] dark:drop-shadow-[0_2px_16px_rgba(0,0,0,0.55)] ${
                  fa
                    ? "text-[clamp(2.35rem,6.5vw,5.75rem)] leading-[1.15]"
                    : "text-[clamp(2.6rem,6.8vw,6.1rem)] tracking-[-0.04em] leading-[0.95]"
                }`}
              />
            </div>

            <p
              className={`max-w-2xl text-balance ${
                fa
                  ? "text-lg sm:text-2xl font-medium leading-[1.45] text-foreground/90"
                  : "font-serif-display text-2xl sm:text-4xl leading-[1.2] text-foreground/90"
              }`}
            >
              {t.hero.taglineAccent}
            </p>
          </div>

          {/* Right / End focal action */}
          <HeroBlockEntrance delay={0.18} className="col-span-12 lg:col-span-4 space-y-3">
            <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 sm:gap-3 pt-1">
              <Link
                href="/courses"
                onClick={() => trackClientEvent("cta_click", { label: "hero_explore_courses", lang })}
                className="flex-1 sm:flex-initial inline-flex min-h-[44px] sm:min-h-[46px] items-center justify-center gap-1.5 sm:gap-2 rounded-md bg-foreground text-background px-2.5 sm:px-5 py-2.5 text-[11px] sm:text-sm font-medium hover:opacity-90 transition-opacity whitespace-nowrap min-w-0"
              >
                <span className="truncate">
                  {fa ? "مشاهده کاتالوگ دوره‌ها" : "Explore Courses"}
                </span>
                <ArrowUpRight
                  className={`size-3.5 sm:size-4 shrink-0 ${isRTL ? "-scale-x-100" : ""}`}
                  aria-hidden
                />
              </Link>
              <CourseGuideDrawer
                triggerLabel={fa ? "راهنمای انتخاب مسیر" : "Course Path Guide"}
                triggerClassName="flex-1 sm:flex-initial inline-flex min-h-[44px] sm:min-h-[46px] items-center justify-center gap-1.5 sm:gap-2 rounded-md border border-border bg-card/90 px-2.5 sm:px-4 py-2.5 text-[11px] sm:text-sm font-medium text-foreground hover:border-foreground transition-colors whitespace-nowrap min-w-0"
              />
            </div>
            <div className="flex flex-col items-start gap-1.5">
              <Link
                href="/calendar"
                onClick={() => trackClientEvent("cta_click", { label: "hero_calendar", lang })}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <Calendar className="size-3.5 shrink-0" aria-hidden />
                <span>
                  {fa
                    ? "برنامه نوبت‌های باز (شنبه تا چهارشنبه · ۰۸:۳۰ تا ۱۳:۳۰)"
                    : "View open cohorts (Sat–Wed · 08:30–13:30)"}
                </span>
              </Link>
              <Link
                href="/register"
                onClick={() => trackClientEvent("cta_click", { label: "hero_general_register", lang })}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/85 underline underline-offset-4 hover:text-foreground transition-colors"
              >
                <span>
                  {fa
                    ? "ثبت‌نام سریع در آکادمی (بدون نیاز به انتخاب دوره)"
                    : "General Academy Registration (No course required)"}
                </span>
              </Link>
            </div>
          </HeroBlockEntrance>
        </div>

        {/* Bottom discipline strip + interactive formation switcher */}
        <HeroBlockEntrance
          delay={0.28}
          className="pt-4 border-t border-border/75 flex flex-col md:flex-row md:items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-2 text-xs sm:text-sm text-foreground/75">
            {HERO_CATEGORY_KEYWORDS.map((kw, i) => (
              <span key={kw.key} className="inline-flex items-center gap-3 sm:gap-4">
                <Link
                  href={`/courses/?category=${encodeURIComponent(kw.key)}`}
                  className={`transition-colors hover:text-[#D92B2B] hover:underline underline-offset-4 ${
                    i === 0 || i === HERO_CATEGORY_KEYWORDS.length - 1
                      ? "text-foreground font-medium"
                      : ""
                  }`}
                >
                  {fa ? kw.labelFa : kw.labelEn}
                </Link>
                {i < HERO_CATEGORY_KEYWORDS.length - 1 && (
                  <span aria-hidden className="text-border">
                    /
                  </span>
                )}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between md:justify-end gap-5">
            <div className="inline-flex items-center gap-2 text-xs text-foreground/75 tabular-nums">
              <span>
                {fa
                  ? `${toFaDigits(stepCur)} / ${toFaDigits(stepMax)} · ذرات`
                  : `${stepCur} / ${stepMax} · Particles`}
              </span>
              <div
                className="inline-flex items-center gap-1"
                role="group"
                aria-label={fa ? "صحنه‌های گوی ذرات" : "Particle scenes"}
              >
                {Array.from({ length: sceneCount }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSelectScene?.(idx)}
                    aria-label={fa ? `صحنه ${toFaDigits(idx + 1)}` : `Scene ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      activeScene === idx
                        ? "w-5 bg-foreground"
                        : "w-2 bg-foreground/30 hover:bg-foreground/60"
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => scrollPageTo("#work")}
              className="inline-flex items-center gap-2 text-xs font-medium text-foreground/80 hover:text-foreground transition-colors whitespace-nowrap shrink-0"
            >
              <span className="tabular-nums">
                {fa ? `${toFaDigits(countStr)} دوره تخصصی` : `${countStr} courses`}
              </span>
              <ArrowDown className="size-3.5" aria-hidden />
            </button>
          </div>
        </HeroBlockEntrance>
      </div>
    </section>
  );
}
