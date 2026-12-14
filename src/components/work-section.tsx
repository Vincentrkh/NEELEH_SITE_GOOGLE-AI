"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Users } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { SplitText } from "./split-text";
import { useLang } from "@/components/language-provider";
import { localeNumber, localePrice, regStatusLabel, tierLabel } from "@/lib/format";
import { BlockReveal } from "@/components/block-reveal";
import type { LiveCourseView } from "@/lib/public-courses";
import {
  CourseSoftwareArtwork,
  type PointerOffset,
} from "@/components/course-software-svg";

type Project = {
  indexCode: string;
  id: string;
  slug: string;
  tier: 1 | 2 | 3;
  tierKey: string;
  title: string;
  description: string;
  discipline: string;
  durationHrs: number;
  price: number;
  capacity: number;
  activeCount: number;
  remainingSeats: number;
  regStatus: "OPEN" | "FULL" | "CLOSED";
};

export function WorkSection({ courses = [] }: { courses?: LiveCourseView[] }) {
  const { lang, t, isRTL } = useLang();
  const fa = lang === "fa";

  const allProjects: Project[] = courses.map((c, idx) => ({
    indexCode: String(idx + 1).padStart(2, "0"),
    id: c.id,
    slug: c.slug,
    tier: c.tierNumber,
    tierKey: c.tier,
    title: c.title,
    description: c.description,
    discipline: c.category,
    durationHrs: c.durationHrs,
    price: c.price,
    capacity: c.capacity,
    activeCount: c.activeCount,
    remainingSeats: c.remainingSeats,
    regStatus: c.regStatus,
  }));

  const [tierFilter, setTierFilter] = useState<0 | 1 | 2 | 3>(0);
  const [activeId, setActiveId] = useState<string>(allProjects[0]?.id ?? "");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pointer, setPointer] = useState<PointerOffset>({ x: 0, y: 0 });

  const pointerRafRef = useRef(0);
  const pendingPointerRef = useRef<PointerOffset>({ x: 0, y: 0 });
  const sectionRectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    return () => {
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
    };
  }, []);

  const projects =
    tierFilter === 0
      ? allProjects
      : allProjects.filter((p) => p.tier === tierFilter);

  const previewProject =
    projects.find((p) => p.id === (hoveredId ?? activeId)) ??
    projects[0] ??
    allProjects[0];

  function handleSectionMouseEnter(e: MouseEvent<HTMLElement>) {
    sectionRectRef.current = e.currentTarget.getBoundingClientRect();
  }

  function handleSectionMouseMove(e: MouseEvent<HTMLElement>) {
    const rect =
      sectionRectRef.current ??
      (sectionRectRef.current = e.currentTarget.getBoundingClientRect());
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    pendingPointerRef.current = { x: nx, y: ny };
    if (!pointerRafRef.current) {
      pointerRafRef.current = requestAnimationFrame(() => {
        pointerRafRef.current = 0;
        setPointer(pendingPointerRef.current);
      });
    }
  }

  return (
    <section
      id="work"
      data-sphere-chapter="work"
      onMouseEnter={handleSectionMouseEnter}
      onMouseMove={handleSectionMouseMove}
      className="relative py-12 sm:py-28 border-t border-border/60 bg-transparent"
    >
      <div className="mx-auto max-w-[1800px] px-4 sm:px-8 lg:px-12">
        {/* Clean editorial heading */}
        <BlockReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-14">
          <div className="space-y-2.5 sm:space-y-3">
            <div className="text-xs font-medium text-muted-foreground tabular-nums">
              {t.work.selectedWork}
            </div>
            <div className="mask-reveal">
              <SplitText
                as="h2"
                text={`${t.work.years[0]} · ${t.work.word} · ${t.work.years[1]}`}
                mode="words"
                stagger={0.05}
                duration={0.7}
                className={`font-medium ${
                  fa
                    ? "text-2xl sm:text-5xl lg:text-6xl leading-[1.28]"
                    : "text-3xl sm:text-6xl lg:text-7xl tracking-[-0.04em] leading-[1.04]"
                }`}
              />
            </div>
          </div>

          {/* Interactive tier filter controls — horizontally swipeable on mobile */}
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 p-1 bg-white/75 dark:bg-zinc-900/70 backdrop-blur-md rounded-xl border border-black/[0.08] dark:border-white/[0.12] max-w-full overflow-x-auto no-scrollbar sm:w-fit shadow-xs">
            {[
              { val: 0 as const, label: fa ? "همه دوره‌ها" : "All Courses" },
              { val: 1 as const, label: t.awards.titles.tier1 },
              { val: 2 as const, label: t.awards.titles.tier2 },
              { val: 3 as const, label: t.awards.titles.tier3 },
            ].map((tab) => {
              const active = tierFilter === tab.val;
              return (
                <button
                  key={tab.val}
                  type="button"
                  onClick={() => {
                    setTierFilter(tab.val);
                    const nextList =
                      tab.val === 0
                        ? allProjects
                        : allProjects.filter((p) => p.tier === tab.val);
                    if (nextList[0]) setActiveId(nextList[0].id);
                  }}
                  className={`min-h-[42px] sm:min-h-[36px] px-3.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg sm:rounded-md active:scale-95 transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-background text-foreground shadow-sm"
                      : "text-foreground/70 hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </BlockReveal>

        {/* Two-column layout: Scannable course rows + Sticky Creative Software SVG Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Course title rows — crisp white frosted glass in normal state for effortless legibility */}
          <ul className="lg:col-span-7 space-y-2.5">
            {projects.map((p) => {
              const isSelected = previewProject?.id === p.id;
              const statusColor =
                p.regStatus === "OPEN"
                  ? "text-emerald-700 dark:text-emerald-400"
                  : p.regStatus === "FULL"
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-foreground/65";
              return (
                <li
                  key={p.id}
                  onMouseEnter={() => {
                    setHoveredId(p.id);
                    setActiveId(p.id);
                  }}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <Link
                    href={`/courses/${p.slug}`}
                    onFocus={() => setActiveId(p.id)}
                    className={`group grid grid-cols-12 gap-3 sm:gap-4 items-center px-4 sm:px-5 py-4 sm:py-5 rounded-2xl border backdrop-blur-md active:scale-[0.99] transition-all duration-200 ${
                      isSelected
                        ? "border-white/90 dark:border-white/[0.22] bg-white/88 dark:bg-zinc-900/78 shadow-[0_12px_34px_-10px_rgba(15,23,42,0.14)] dark:shadow-[0_14px_38px_-10px_rgba(0,0,0,0.5)]"
                        : "border-white/75 dark:border-white/[0.11] bg-white/68 dark:bg-zinc-900/56 hover:bg-white/82 dark:hover:bg-zinc-900/72 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.07)] dark:shadow-[0_6px_24px_-6px_rgba(0,0,0,0.34)]"
                    }`}
                  >
                    {/* Index */}
                    <div className="col-span-2 sm:col-span-1 text-xs font-mono text-foreground/65 tabular-nums">
                      {localeNumber(lang, p.indexCode)}
                    </div>

                    {/* Title + live registration metadata */}
                    <div className="col-span-8 sm:col-span-8 min-w-0">
                      <h3
                        className={`font-medium transition-colors ${
                          fa
                            ? "text-base sm:text-xl leading-[1.45]"
                            : "text-lg sm:text-2xl tracking-tight leading-[1.2]"
                        } ${isSelected ? "text-foreground" : "text-foreground/90 group-hover:text-foreground"}`}
                      >
                        <bdi>{p.title}</bdi>
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-foreground/72">
                        <span>{tierLabel(lang, p.tierKey)}</span>
                        <span aria-hidden>·</span>
                        <span><bdi>{p.discipline}</bdi></span>
                        <span aria-hidden>·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Users className="size-3" aria-hidden />
                          {fa
                            ? `${localeNumber(lang, p.activeCount)}/${localeNumber(lang, p.capacity)} ثبت‌نام`
                            : `${p.activeCount}/${p.capacity} enrolled`}
                        </span>
                        <span aria-hidden>·</span>
                        <span className={statusColor}>{regStatusLabel(lang, p.regStatus)}</span>
                      </div>
                      <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-foreground/75 line-clamp-2">
                        {p.description}
                      </p>

                      {/* Mobile inline software preview on active selection */}
                      {isSelected && (
                        <div className="mt-3.5 lg:hidden rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-white/75 dark:bg-zinc-900/65 p-3">
                          <div className="h-32 w-full">
                            <CourseSoftwareArtwork
                              slugOrKey={p.slug}
                              externalPointer={pointer}
                              disableLinks
                              className="h-full w-full"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Mobile compact tap action */}
                    <div className="col-span-2 sm:hidden flex justify-end">
                      <span className="grid size-9 place-items-center rounded-full bg-secondary/80 text-foreground">
                        <ArrowUpRight
                          className={`size-4 ${isRTL ? "-scale-x-100" : ""}`}
                          aria-hidden
                        />
                      </span>
                    </div>

                    {/* Direct course link arrow */}
                    <div className="hidden sm:flex sm:col-span-3 items-center justify-end gap-2 text-xs font-medium text-foreground/70 group-hover:text-foreground">
                      <span className="whitespace-nowrap">
                        {fa ? "مشاهده دوره" : "View course"}
                      </span>
                      <ArrowUpRight
                        className={`size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                          isRTL ? "-scale-x-100 group-hover:-translate-x-0.5" : ""
                        }`}
                        aria-hidden
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Desktop sticky creative hover reveal stage */}
          {previewProject && (
            <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-white/80 dark:border-white/[0.14] bg-white/82 dark:bg-zinc-900/74 backdrop-blur-md shadow-[0_12px_36px_-12px_rgba(15,23,42,0.12)] dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.48)] overflow-hidden">
                <div className="flex items-center justify-between border-b border-border px-5 py-3.5 text-xs text-muted-foreground">
                  <span className="font-mono tabular-nums">
                    {localeNumber(lang, previewProject.indexCode)} / <bdi>{previewProject.discipline}</bdi>
                  </span>
                  <span
                    className={
                      previewProject.regStatus === "OPEN"
                        ? "text-emerald-700 dark:text-emerald-400 font-medium"
                        : previewProject.regStatus === "FULL"
                          ? "text-amber-700 dark:text-amber-400 font-medium"
                          : "text-muted-foreground font-medium"
                    }
                  >
                    {regStatusLabel(lang, previewProject.regStatus)}
                  </span>
                </div>

                {/* Animated Mouse-Reactive Software Line-Art Viewport */}
                <div className="relative h-64 sm:h-72 bg-secondary/25 px-6 py-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={previewProject.slug}
                      initial={{ opacity: 0, scale: 0.96, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, y: -8 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full h-full"
                    >
                      <CourseSoftwareArtwork
                        slugOrKey={previewProject.slug}
                        externalPointer={pointer}
                        className="w-full h-full"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="p-5 border-t border-border space-y-3">
                  <div className="text-base font-medium leading-snug">
                    <bdi>{previewProject.title}</bdi>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {previewProject.description}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 tabular-nums">
                    <span>
                      {fa
                        ? `${localeNumber(lang, previewProject.activeCount)} ثبت‌نام از ${localeNumber(lang, previewProject.capacity)} ظرفیت (${localeNumber(lang, previewProject.remainingSeats)} خالی)`
                        : `${previewProject.activeCount}/${previewProject.capacity} enrolled (${previewProject.remainingSeats} left)`}
                    </span>
                    <span className="font-medium text-foreground">
                      {previewProject.price > 0
                        ? localePrice(lang, previewProject.price)
                        : fa
                          ? "تماس بگیرید"
                          : "Contact"}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-border flex items-center justify-between">
                    <Link
                      href={`/courses/${previewProject.slug}`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-foreground link-underline"
                    >
                      <span>{fa ? "صفحه کامل و ثبت‌نام" : "Syllabus & registration"}</span>
                      <ArrowUpRight className={`size-3.5 ${isRTL ? "-scale-x-100" : ""}`} aria-hidden />
                    </Link>
                    <Link
                      href="/courses"
                      className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {t.work.allWorks}
                    </Link>
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
