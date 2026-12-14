"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Clock, Search, Users } from "lucide-react";
import { CourseGuideDrawer } from "@/components/course-guide-drawer";
import { CourseSoftwareLinks } from "@/components/course-software-links";
import { ThemedSvgImg } from "@/components/themed-svg-img";
import { resolveCourseCoverUrl } from "@/lib/course-cover";
import { trackClientEvent } from "@/lib/track-client";
import {
  HERO_CATEGORY_KEYWORDS,
  matchesCourseCategoryFilter,
  matchesNormalizedQuery,
  resolveCategoryKeyword,
} from "@/lib/domain/academy-rules";
import { localeNumber, localePrice, regStatusLabel, tierLabel } from "@/lib/format";
import type { Lang } from "@/lib/i18n";

export type CatalogCourseItem = {
  id: string;
  slug: string;
  tier: string;
  title: string;
  description: string;
  category: string;
  categoryEn?: string | null;
  tags: string[];
  tools: string | null;
  durationHrs: number;
  capacity: number;
  takenCount: number;
  confirmedCount: number;
  pendingCount: number;
  remainingSeats: number;
  occupancyPercent: number;
  price: number;
  regStatus: "OPEN" | "FULL" | "CLOSED";
  bannerUrl: string | null;
};

export function CoursesCatalogClient({
  courses,
  lang,
  initialTier,
  initialCategory,
}: {
  courses: CatalogCourseItem[];
  lang: Lang;
  initialTier?: string;
  initialCategory?: string;
}) {
  const fa = lang === "fa";
  const [tier, setTier] = useState<string>(
    initialTier && ["BEGINNER", "INTERMEDIATE", "PRO"].includes(initialTier)
      ? initialTier
      : "ALL"
  );
  const [category, setCategory] = useState<string>(initialCategory ?? "");
  const [query, setQuery] = useState("");

  const tierTabs = [
    {
      key: "ALL",
      label: fa ? "همه دوره‌ها" : "All courses",
      count: courses.length,
    },
    {
      key: "BEGINNER",
      label: fa ? "لایه ۱ · پایه" : "Tier 1 · Foundation",
      count: courses.filter((c) => c.tier === "BEGINNER").length,
    },
    {
      key: "INTERMEDIATE",
      label: fa ? "لایه ۲ · متوسط" : "Tier 2 · Intermediate",
      count: courses.filter((c) => c.tier === "INTERMEDIATE").length,
    },
    {
      key: "PRO",
      label: fa ? "لایه ۳ · پیشرفته" : "Tier 3 · Advanced",
      count: courses.filter((c) => c.tier === "PRO").length,
    },
  ];

  const activeKeyword = resolveCategoryKeyword(category);

  const filtered = courses.filter((c) => {
    if (tier !== "ALL" && c.tier !== tier) return false;
    if (category.trim() && !matchesCourseCategoryFilter(c, category)) return false;
    if (!query.trim()) return true;
    return matchesNormalizedQuery(
      query,
      c.title,
      c.description,
      c.category,
      c.categoryEn,
      c.tools,
      c.tags.join(" ")
    );
  });

  return (
    <div className="space-y-8">
      {/* Interactive filter toolbar + advisor drawer trigger */}
      <div className="space-y-3.5 sm:space-y-4 pb-5 sm:pb-6 border-b border-border">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
          <div
            role="tablist"
            aria-label={fa ? "فیلتر سطح دوره‌ها" : "Filter courses by tier"}
            className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 rounded-xl sm:rounded-lg bg-secondary/50 p-1 max-w-full overflow-x-auto no-scrollbar sm:w-fit"
          >
            {tierTabs.map((tab) => {
              const active = tier === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTier(tab.key)}
                  className={`min-h-[42px] sm:min-h-[36px] px-3.5 py-2 text-xs font-medium rounded-lg sm:rounded-md active:scale-95 transition-all whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label} ({localeNumber(lang, tab.count)})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3">
            <div className="relative flex-1 min-w-[200px] sm:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 size-4 text-muted-foreground"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={fa ? "جستجو (Revit، رندر، نما…)" : "Search (Revit, Rhino, AI…)"}
                aria-label={fa ? "فیلتر نام دوره یا نرم‌افزار" : "Filter courses by title or software"}
                className="w-full min-h-[46px] sm:min-h-[42px] rounded-xl sm:rounded-md border border-border bg-background ps-9 pe-3 text-xs outline-none focus:border-foreground transition-colors"
              />
            </div>
            <CourseGuideDrawer triggerClassName="inline-flex min-h-[46px] sm:min-h-[44px] items-center gap-2 rounded-xl sm:rounded-none border border-border bg-background px-4 py-2 text-xs font-medium hover:border-foreground active:scale-95 transition-all whitespace-nowrap shrink-0" />
          </div>
        </div>

        {/* Category keyword quick filter strip */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 sm:gap-x-4 sm:gap-y-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 sm:pb-0 text-xs">
          <button
            type="button"
            onClick={() => setCategory("")}
            className={`inline-flex min-h-[38px] sm:min-h-0 items-center rounded-xl sm:rounded-none border sm:border-0 px-3 sm:px-0 active:scale-95 transition-all whitespace-nowrap shrink-0 ${
              !category
                ? "border-foreground bg-foreground text-background sm:bg-transparent sm:text-foreground font-medium sm:underline underline-offset-4"
                : "border-border bg-card sm:bg-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {fa ? "همه دسته‌ها" : "All categories"}
          </button>
          {HERO_CATEGORY_KEYWORDS.map((kw) => {
            const isActive =
              activeKeyword?.key === kw.key ||
              category.toLowerCase() === kw.key.toLowerCase();
            return (
              <button
                key={kw.key}
                type="button"
                onClick={() => setCategory(isActive ? "" : kw.key)}
                className={`inline-flex min-h-[38px] sm:min-h-0 items-center rounded-xl sm:rounded-none border sm:border-0 px-3 sm:px-0 active:scale-95 transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? "border-[#D92B2B] bg-[#D92B2B]/10 text-[#D92B2B] sm:bg-transparent font-medium sm:underline underline-offset-4"
                    : "border-border bg-card sm:bg-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {fa ? kw.labelFa : kw.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Course cards grid */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            {fa
              ? "دوره‌ای مطابق با فیلتر یا عبارت جستجوی شما یافت نشد."
              : "No courses matched your active filter or search term."}
          </p>
          <button
            type="button"
            onClick={() => {
              setTier("ALL");
              setCategory("");
              setQuery("");
            }}
            className="inline-flex min-h-[40px] items-center rounded-md border border-border px-4 text-xs font-medium hover:bg-secondary transition-colors whitespace-nowrap"
          >
            {fa ? "پاک کردن فیلترها" : "Reset filters"}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => {
            const effectiveStatus =
              c.regStatus === "CLOSED"
                ? "CLOSED"
                : c.remainingSeats === 0 || c.regStatus === "FULL"
                  ? "FULL"
                  : "OPEN";
            const statusTone =
              effectiveStatus === "OPEN"
                ? "text-emerald-700 dark:text-emerald-400"
                : effectiveStatus === "FULL"
                  ? "text-amber-700 dark:text-amber-400"
                  : "text-muted-foreground";
            return (
              <article
                key={c.id}
                className="group flex flex-col rounded-2xl sm:rounded-lg border border-border bg-card overflow-hidden hover:border-foreground/35 active:scale-[0.99] transition-all"
              >
                <Link
                  href={`/courses/${c.slug}`}
                  onClick={() =>
                    trackClientEvent("course_view", {
                      label: c.slug,
                      path: `/courses/${c.slug}/`,
                      lang,
                    })
                  }
                  className="block aspect-[1200/660] relative border-b border-border bg-[#F6F4EF] dark:bg-[#17191E] overflow-hidden"
                >
                  <ThemedSvgImg
                    src={resolveCourseCoverUrl(c)}
                    alt={c.title}
                    referrerPolicy="no-referrer"
                    className="size-full object-contain"
                  />
                </Link>

                <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-2">
                      <span>{tierLabel(lang, c.tier)}</span>
                      <span aria-hidden>·</span>
                      <span>
                        <bdi>{c.category}</bdi>
                      </span>
                      <span aria-hidden>·</span>
                      <span className={statusTone}>
                        {regStatusLabel(lang, effectiveStatus)}
                      </span>
                    </div>

                    <Link href={`/courses/${c.slug}`} className="block">
                      <h2 className="text-lg font-medium leading-snug mb-2 group-hover:text-foreground transition-colors line-clamp-2">
                        <bdi>{c.title}</bdi>
                      </h2>

                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-4">
                        {c.description}
                      </p>
                    </Link>

                    <CourseSoftwareLinks slug={c.slug} lang={lang} compact className="mb-4" />

                    {c.tags.length > 0 && (
                      <div className="text-xs text-muted-foreground/85 mb-4 truncate">
                        {c.tags.slice(0, 3).map((t) => t.trim()).join(" · ")}
                      </div>
                    )}
                  </div>

                  <Link
                    href={`/courses/${c.slug}`}
                    onClick={() =>
                      trackClientEvent("course_view", {
                        label: c.slug,
                        path: `/courses/${c.slug}/`,
                        lang,
                      })
                    }
                    className="block space-y-3 pt-4 border-t border-border"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
                        <span>
                          {fa
                            ? `${localeNumber(lang, c.takenCount)} ثبت‌نام (${localeNumber(lang, c.confirmedCount)} تایید، ${localeNumber(lang, c.pendingCount)} انتظار)`
                            : `${c.takenCount} enrolled (${c.confirmedCount} confirmed)`}
                        </span>
                        <span>
                          {fa
                            ? `${localeNumber(lang, c.remainingSeats)} صندلی باقیمانده`
                            : `${c.remainingSeats} left`}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            effectiveStatus === "FULL"
                              ? "bg-amber-500"
                              : effectiveStatus === "CLOSED"
                                ? "bg-muted-foreground/40"
                                : "bg-foreground/75"
                          }`}
                          style={{ width: `${c.occupancyPercent}%` }}
                        />
                      </div>
                    </div>

                    <dl className="flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-3 tabular-nums">
                        {c.durationHrs > 0 && (
                          <div className="flex items-center gap-1">
                            <dt className="sr-only">{fa ? "مدت دوره" : "Duration"}</dt>
                            <dd className="flex items-center gap-1">
                              <Clock className="size-3.5" aria-hidden />
                              {localeNumber(lang, c.durationHrs)} {fa ? "ساعت" : "hrs"}
                            </dd>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <dt className="sr-only">{fa ? "ظرفیت و ثبت‌نام" : "Enrolled vs Capacity"}</dt>
                          <dd className="flex items-center gap-1">
                            <Users className="size-3.5" aria-hidden />
                            {localeNumber(lang, c.takenCount)}/{localeNumber(lang, c.capacity)}
                          </dd>
                        </div>
                      </div>
                      <div>
                        <dt className="sr-only">{fa ? "شهریه" : "Tuition"}</dt>
                        <dd className="flex items-center gap-1.5 text-sm font-medium text-foreground tabular-nums">
                          <span>
                            {c.price > 0 ? localePrice(lang, c.price) : fa ? "تماس" : "Contact"}
                          </span>
                          <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                        </dd>
                      </div>
                    </dl>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
