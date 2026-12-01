"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowUpRight, ChevronDown, Users } from "lucide-react";
import { SplitText } from "./split-text";
import { useLang } from "./language-provider";
import { localeNumber, regStatusLabel, tierLabel } from "@/lib/format";
import { toFaDigits } from "@/lib/i18n";
import { ThemedSvgImg } from "./themed-svg-img";
import { useSafeReducedMotion } from "@/hooks/use-safe-reduced-motion";
import type { LiveCourseView } from "@/lib/public-courses";

type CourseRow = {
  indexCode: string;
  id: string;
  slug: string;
  tierKey: string;
  title: string;
  description: string;
  discipline: string;
  bannerUrl: string;
  capacity: number;
  activeCount: number;
  remainingSeats: number;
  regStatus: "OPEN" | "FULL" | "CLOSED";
  syllabus: string[];
};

export function AwardsSection({ courses = [] }: { courses?: LiveCourseView[] }) {
  const { t, isRTL, lang } = useLang();

  const rows: CourseRow[] = courses.map((c, idx) => ({
    indexCode: String(idx + 1).padStart(2, "0"),
    id: c.id,
    slug: c.slug,
    tierKey: c.tier,
    title: c.title,
    description: c.description,
    discipline: c.category,
    bannerUrl: c.bannerUrl,
    capacity: c.capacity,
    activeCount: c.activeCount,
    remainingSeats: c.remainingSeats,
    regStatus: c.regStatus,
    syllabus:
      c.sections.length > 0
        ? c.sections.map((s) => s.title)
        : c.outputs.slice(0, 4),
  }));

  return (
    <section
      id="awards"
      className="relative py-20 sm:py-32 border-t border-border overflow-hidden"
    >
      <div className="mx-auto max-w-[1800px] px-5 sm:px-8 lg:px-12">
        {/* Heading */}
        <div className="grid grid-cols-12 gap-6 mb-12 sm:mb-16 items-end">
          <div className="col-span-12 md:col-span-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-mono tabular-nums">
                {lang === "fa" ? "۰۲" : "02"}
              </span>
              <span aria-hidden>·</span>
              <span>{t.awards.label}</span>
            </div>
          </div>
          <div className="col-span-12 md:col-span-9">
            <div className="flex flex-wrap items-end gap-x-3 sm:gap-x-6 gap-y-2">
              {t.awards.heading.map((word, i) => (
                <HeadingWord
                  key={`${word}-${i}`}
                  text={word}
                  delay={i * 0.08}
                  muted={i > 0}
                />
              ))}
            </div>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-muted-foreground max-w-2xl">
              {t.awards.sub}
            </p>
          </div>
        </div>

        {/* Table header row (md+) */}
        <div className="hidden md:grid grid-cols-12 gap-4 border-b border-border pb-3 text-xs text-muted-foreground">
          <div className="col-span-1">{isRTL ? "کد" : "Code"}</div>
          <div className="col-span-5">{isRTL ? "دوره و ابزار" : "Course & Software"}</div>
          <div className="col-span-2">{isRTL ? "سطح و ظرفیت" : "Tier & Seats"}</div>
          <div className="col-span-4">{t.awards.syllabusLabel}</div>
        </div>

        {/* Course rows */}
        <div className="border-t md:border-t-0 border-border divide-y divide-border">
          {rows.map((c, i) => (
            <CourseRowCard key={c.id} course={c} index={i} />
          ))}
        </div>
      </div>

      {/* Running ticker / تابلوی روان */}
      <div
        dir="ltr"
        className="mt-16 sm:mt-24 overflow-hidden border-y border-border py-4 sm:py-6 bg-foreground/[0.03] [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"
      >
        <Marquee isRTL={isRTL}>
          {t.awards.marquee.map((item, i) => (
            <span
              key={i}
              dir={isRTL ? "rtl" : "ltr"}
              className={`inline-flex shrink-0 items-center gap-6 sm:gap-12 text-xl sm:text-4xl whitespace-nowrap px-4 sm:px-8 ${
                isRTL ? "fa-serif" : "font-serif-display italic"
              }`}
            >
              <span>{item}</span>
              <span
                className="inline-block size-2 rounded-full bg-[#D92B2B] shrink-0"
                aria-hidden
              />
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}

function HeadingWord({
  text,
  delay,
  muted,
}: {
  text: string;
  delay: number;
  muted?: boolean;
}) {
  return (
    <div className="mask-reveal">
      <SplitText
        as="h2"
        text={text}
        mode="chars"
        stagger={0.035}
        duration={0.65}
        delay={delay}
        className={`text-3xl sm:text-5xl md:text-6xl font-medium tracking-[-0.03em] leading-[1.05] ${
          muted ? "text-muted-foreground" : "text-foreground"
        }`}
      />
    </div>
  );
}

function CourseRowCard({ course, index }: { course: CourseRow; index: number }) {
  const { lang, isRTL } = useLang();
  const [open, setOpen] = useState(index === 0);
  const reduced = useSafeReducedMotion();
  const fa = lang === "fa";

  const statusTone =
    course.regStatus === "OPEN"
      ? "text-emerald-700 dark:text-emerald-400"
      : course.regStatus === "FULL"
        ? "text-amber-700 dark:text-amber-400"
        : "text-muted-foreground";

  return (
    <motion.div
      initial={reduced ? undefined : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.03, 0.2),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full grid grid-cols-12 gap-4 items-center py-4 sm:py-5 hover:bg-foreground/[0.02] transition-colors text-start min-h-[68px]"
      >
        {/* Index */}
        <div className="col-span-2 md:col-span-1 text-sm font-mono text-muted-foreground tabular-nums">
          {localeNumber(lang, course.indexCode)}
        </div>

        {/* Artwork + Title */}
        <div className="col-span-10 md:col-span-5 flex items-center gap-3.5 min-w-0">
          <div className="hidden sm:block w-20 h-11 shrink-0 overflow-hidden rounded border border-border/70 bg-secondary/20">
            <ThemedSvgImg
              src={course.bannerUrl}
              alt={course.title}
              referrerPolicy="no-referrer"
              className="size-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-base sm:text-lg font-medium tracking-tight leading-snug text-foreground">
              <bdi>{course.title}</bdi>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground md:hidden">
              <span>{tierLabel(lang, course.tierKey)}</span>
              <span aria-hidden>·</span>
              <span className="tabular-nums">
                {localeNumber(lang, course.activeCount)}/{localeNumber(lang, course.capacity)}
              </span>
              <span aria-hidden>·</span>
              <span className={statusTone}>{regStatusLabel(lang, course.regStatus)}</span>
            </div>
          </div>
        </div>

        {/* Tier & live capacity */}
        <div className="hidden md:flex md:col-span-2 flex-col justify-center text-xs text-muted-foreground">
          <span>{tierLabel(lang, course.tierKey)}</span>
          <span className={`tabular-nums mt-0.5 ${statusTone}`}>
            {fa
              ? `${localeNumber(lang, course.activeCount)}/${localeNumber(lang, course.capacity)} · ${regStatusLabel(lang, course.regStatus)}`
              : `${course.activeCount}/${course.capacity} · ${regStatusLabel(lang, course.regStatus)}`}
          </span>
        </div>

        {/* Syllabus summary + toggle chevron */}
        <div className="hidden md:flex md:col-span-4 items-center justify-between gap-4">
          <span className="text-xs text-muted-foreground truncate">
            {course.syllabus[0] ?? course.discipline}
            {course.syllabus.length > 1 &&
              ` (+${localeMoreCount(lang, course.syllabus.length - 1)})`}
          </span>
          <ChevronDown
            className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
              open ? "rotate-180 text-foreground" : ""
            }`}
            aria-hidden
          />
        </div>
      </button>

      {open && (
        <div className="pb-6 pt-1 md:grid md:grid-cols-12 md:gap-4">
          <div className="hidden md:block md:col-span-1" />
          <div className="md:col-span-11 grid lg:grid-cols-[200px_1fr] gap-6 items-start rounded-lg border border-border/80 bg-secondary/20 p-4 sm:p-5">
            <div className="w-full max-w-[220px] aspect-[16/10] overflow-hidden rounded border border-border bg-card">
              <ThemedSvgImg
                src={course.bannerUrl}
                alt={course.title}
                referrerPolicy="no-referrer"
                className="size-full object-cover"
              />
            </div>
            <div>
              <p className="text-sm leading-relaxed text-foreground/85 max-w-2xl mb-4">
                {course.description}
              </p>
              {course.syllabus.length > 0 && (
                <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm leading-relaxed text-muted-foreground mb-5">
                  {course.syllabus.map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 size-1 rounded-full bg-foreground/50 shrink-0" aria-hidden />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-border/70">
                <Link
                  href={`/courses/${course.slug}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-xs font-medium text-background hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  <span>{isRTL ? "مشاهده صفحه دوره و ثبت‌نام" : "View course & syllabus"}</span>
                  <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                  <Users className="size-3.5" aria-hidden />
                  {fa
                    ? `${localeNumber(lang, course.activeCount)} ثبت‌نام از ${localeNumber(lang, course.capacity)} نفر (${localeNumber(lang, course.remainingSeats)} صندلی باقیمانده)`
                    : `${course.activeCount}/${course.capacity} enrolled (${course.remainingSeats} left)`}
                </span>
                <span className={`text-xs font-medium ${statusTone}`}>
                  {regStatusLabel(lang, course.regStatus)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function localeMoreCount(lang: "en" | "fa", count: number): string {
  return lang === "fa" ? `${toFaDigits(count)} سرفصل دیگر` : `${count} more modules`;
}

function Marquee({
  children,
  isRTL,
}: {
  children: React.ReactNode;
  isRTL: boolean;
}) {
  const reduced = useSafeReducedMotion();

  return (
    <motion.div
      className="flex w-max flex-row flex-nowrap items-center shrink-0 will-change-transform"
      animate={
        reduced
          ? undefined
          : { x: isRTL ? ["-50%", "0%"] : ["0%", "-50%"] }
      }
      transition={
        reduced
          ? undefined
          : { duration: 22, ease: "linear", repeat: Infinity }
      }
    >
      <div className="flex flex-row flex-nowrap items-center shrink-0">
        {children}
      </div>
      <div className="flex flex-row flex-nowrap items-center shrink-0" aria-hidden>
        {children}
      </div>
    </motion.div>
  );
}
