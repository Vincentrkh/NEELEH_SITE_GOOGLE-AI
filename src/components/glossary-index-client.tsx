"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import {
  GLOSSARY_CATEGORY_LABELS,
  type GlossaryCategory,
} from "@/lib/glossary";
import { matchesNormalizedQuery } from "@/lib/domain/academy-rules";
import { localeNumber } from "@/lib/format";
import type { Lang } from "@/lib/i18n";

export type GlossaryCardItem = {
  slug: string;
  category: GlossaryCategory;
  termFa: string;
  termEn: string;
  shortFa: string;
  shortEn: string;
  courseCount: number;
  postCount: number;
};

const CATEGORIES: GlossaryCategory[] = [
  "studio",
  "cad",
  "bim",
  "rendering",
  "computational",
  "practice",
];

export function GlossaryIndexClient({
  items,
  lang,
}: {
  items: GlossaryCardItem[];
  lang: Lang;
}) {
  const fa = lang === "fa";
  const [activeCategory, setActiveCategory] = useState<GlossaryCategory | "all">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) {
        return false;
      }
      if (!query.trim()) return true;
      return matchesNormalizedQuery(
        `${item.termFa} ${item.termEn} ${item.shortFa} ${item.shortEn}`,
        query,
      );
    });
  }, [items, activeCategory, query]);

  return (
    <div>
      {/* Search + Category Filter Controls */}
      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              fa
                ? "جستجوی اصطلاح تخصصی (مثلاً بریف، IFC، Cycles، NURBS)..."
                : "Search architecture terms (e.g., Brief, IFC, Cycles, NURBS)..."
            }
            aria-label={fa ? "جستجو در واژه‌نامه معماری" : "Search architecture glossary"}
            className="w-full min-h-[44px] rounded-md border border-border bg-card ps-10 pe-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label={fa ? "دسته‌بندی اصطلاحات" : "Term categories"}>
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeCategory === "all"
                ? "bg-foreground text-background"
                : "border border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {fa ? `همه (${localeNumber(lang, items.length)})` : `All (${items.length})`}
          </button>
          {CATEGORIES.map((cat) => {
            const count = items.filter((i) => i.category === cat).length;
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-foreground text-background"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {fa ? GLOSSARY_CATEGORY_LABELS[cat].fa : GLOSSARY_CATEGORY_LABELS[cat].en}{" "}
                <span className="opacity-65 tabular-nums">({localeNumber(lang, count)})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Terms Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-10 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            {fa
              ? "اصطلاحی مطابق با عبارت جستجو یافت نشد."
              : "No glossary terms matched your search query."}
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setQuery("");
            }}
            className="inline-flex min-h-[40px] items-center rounded-md border border-border px-4 text-xs font-medium hover:bg-secondary transition-colors"
          >
            {fa ? "نمایش همه اصطلاحات" : "Show all terms"}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const title = fa ? item.termFa : item.termEn;
            const summary = fa ? item.shortFa : item.shortEn;
            const catLabel = fa
              ? GLOSSARY_CATEGORY_LABELS[item.category].fa
              : GLOSSARY_CATEGORY_LABELS[item.category].en;
            return (
              <Link
                key={item.slug}
                href={`/glossary/${item.slug}`}
                className="group flex flex-col justify-between rounded-lg border border-border bg-card p-5 hover:border-foreground/40 transition-colors"
              >
                <div>
                  <div className="text-xs text-muted-foreground mb-2">
                    {catLabel}
                  </div>
                  <h2 className="text-lg font-medium leading-snug text-foreground group-hover:underline underline-offset-4 mb-2">
                    <bdi>{title}</bdi>
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                    {summary}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                  <span>
                    {fa
                      ? `${localeNumber(lang, item.courseCount)} دوره · ${localeNumber(lang, item.postCount)} مقاله`
                      : `${item.courseCount} courses · ${item.postCount} articles`}
                  </span>
                  <ArrowUpRight className="size-3.5 rtl:-scale-x-100 text-muted-foreground group-hover:text-foreground transition-colors" aria-hidden />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
