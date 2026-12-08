"use client";

import { useState } from "react";
import Link from "next/link";
import { Edit3, ExternalLink, Eye, EyeOff, Plus, Users } from "lucide-react";
import { useLang } from "@/components/language-provider";
import { localeNumber, localePriceParts, tierLabel } from "@/lib/format";
import { dict } from "@/lib/i18n";

export type CourseRowItem = {
  id: string;
  slug: string;
  tier: "BEGINNER" | "INTERMEDIATE" | "PRO";
  title: string;
  category: string;
  price: number;
  capacity: number;
  published: boolean;
  metrics: {
    activeCount: number;
    confirmedCount: number;
    pendingCount: number;
    occupancyPercent: number;
    derivedRegStatus: string;
  };
};

const REG_STATUS_KEY: Record<
  string,
  "coursesStatusOpen" | "coursesStatusFull" | "coursesStatusClosed"
> = {
  OPEN: "coursesStatusOpen",
  FULL: "coursesStatusFull",
  CLOSED: "coursesStatusClosed",
};

export function DashboardCoursesTabs({
  courses,
  canCreate,
  canEdit,
}: {
  courses: CourseRowItem[];
  canCreate: boolean;
  canEdit: boolean;
}) {
  const { lang } = useLang();
  const fa = lang === "fa";
  const t = dict[lang].dashboard;
  const [tierFilter, setTierFilter] = useState<"ALL" | "BEGINNER" | "INTERMEDIATE" | "PRO">("ALL");

  const filtered =
    tierFilter === "ALL" ? courses : courses.filter((c) => c.tier === tierFilter);

  const counts = {
    ALL: courses.length,
    BEGINNER: courses.filter((c) => c.tier === "BEGINNER").length,
    INTERMEDIATE: courses.filter((c) => c.tier === "INTERMEDIATE").length,
    PRO: courses.filter((c) => c.tier === "PRO").length,
  };

  if (courses.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-center">
        <p className="text-xs text-muted-foreground">{t.coursesEmpty}</p>
        {canCreate && (
          <Link
            href="/dashboard/courses/new"
            className="inline-flex mt-3 h-7 min-h-0 items-center gap-1.5 bg-foreground text-background rounded-md px-3 text-xs font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="size-3.5" />
            {t.coursesCreateFirst}
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Tier Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-card p-1">
          {(["ALL", "BEGINNER", "INTERMEDIATE", "PRO"] as const).map((tier) => {
            const active = tierFilter === tier;
            const label = tier === "ALL" ? (fa ? "همه سطوح" : "All Tiers") : tierLabel(lang, tier);
            return (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                <span>{label}</span>
                <span className="text-[10.5px] opacity-75 tabular-nums">
                  {localeNumber(lang, counts[tier])}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Unified Compact Table */}
      <div className="overflow-hidden rounded-lg border border-border bg-card overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead className="hidden md:table-header-group">
            <tr className="border-b border-border bg-secondary/40">
              <th className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium text-start px-2.5 py-1.5 w-9">
                {t.coursesColIndex}
              </th>
              <th className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium text-start px-2.5 py-1.5 min-w-[180px]">
                {t.coursesColTitle}
              </th>
              <th className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium text-start px-2.5 py-1.5 w-28">
                {fa ? "سطح / دسته" : "Tier / Cat"}
              </th>
              <th className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium text-center px-2.5 py-1.5 w-32">
                {fa ? "ظرفیت" : "Seats"}
              </th>
              <th className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium text-end px-2.5 py-1.5 w-28">
                {t.coursesColPrice}
              </th>
              <th className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium text-center px-2 py-1.5 w-24">
                {t.coursesColStatus}
              </th>
              <th className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium text-center px-2 py-1.5 w-20">
                {t.coursesColActions}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((c, i) => {
              const price = localePriceParts(lang, c.price);
              const derivedStatus = c.metrics.derivedRegStatus;
              const statusKey = REG_STATUS_KEY[derivedStatus] || "coursesStatusClosed";
              return (
                <tr key={c.id} className="hover:bg-secondary/25 transition-colors align-middle">
                  <td className="text-[11px] text-muted-foreground tabular-nums px-2.5 py-1.5 hidden md:table-cell">
                    {localeNumber(lang, String(i + 1).padStart(2, "0"))}
                  </td>
                  <td className="px-2.5 py-1.5 min-w-0">
                    <Link
                      href={`/dashboard/courses/${c.id}`}
                      className="block text-xs font-medium hover:text-foreground transition-colors"
                      title={c.title}
                    >
                      <span className="block truncate max-w-[300px]">
                        <bdi>{c.title}</bdi>
                      </span>
                    </Link>
                    <div className="md:hidden text-[11px] text-muted-foreground mt-0.5 flex flex-wrap items-center gap-1.5">
                      <span>{tierLabel(lang, c.tier)}</span>
                      <span>·</span>
                      <span className="tabular-nums">
                        {localeNumber(lang, c.metrics.activeCount)}/{localeNumber(lang, c.capacity)}
                      </span>
                      <span>·</span>
                      <span className="tabular-nums">{price.num} {price.unit}</span>
                    </div>
                  </td>
                  <td className="hidden md:table-cell text-[11px] text-muted-foreground px-2.5 py-1.5">
                    <span className="block truncate max-w-[125px]">
                      {tierLabel(lang, c.tier)} · {c.category}
                    </span>
                  </td>
                  <td className="hidden md:table-cell px-2.5 py-1">
                    <Link
                      href={`/dashboard/registrations?courseId=${c.id}`}
                      className="block rounded px-1.5 py-0.5 hover:bg-secondary transition-colors"
                      title={fa ? "ثبت‌نامی‌های این دوره" : "View registrations"}
                    >
                      <div className="flex items-center justify-between text-[11px] tabular-nums">
                        <span className="inline-flex items-center gap-1 font-medium text-foreground">
                          <Users className="size-3 text-muted-foreground" aria-hidden />
                          {localeNumber(lang, c.metrics.activeCount)}/{localeNumber(lang, c.capacity)}
                        </span>
                        <span className="text-[10.5px] text-muted-foreground">
                          {localeNumber(lang, c.metrics.occupancyPercent)}٪
                        </span>
                      </div>
                      <div className="h-1 w-full rounded-full bg-secondary overflow-hidden mt-0.5">
                        <div
                          className={`h-full ${
                            derivedStatus === "FULL" ? "bg-amber-500" : "bg-foreground/75"
                          }`}
                          style={{ width: `${c.metrics.occupancyPercent}%` }}
                        />
                      </div>
                    </Link>
                  </td>
                  <td className="hidden md:table-cell text-xs text-end px-2.5 py-1.5">
                    {price.num ? (
                      <span className="tabular-nums whitespace-nowrap">
                        <span className="font-medium text-foreground">{price.num}</span>{" "}
                        <span className="text-[10.5px] text-muted-foreground">{price.unit}</span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">{price.unit}</span>
                    )}
                  </td>
                  <td className="hidden md:table-cell text-center px-2 py-1.5">
                    <span
                      className={`text-[11px] font-medium ${
                        derivedStatus === "OPEN"
                          ? "text-emerald-700 dark:text-emerald-400"
                          : derivedStatus === "FULL"
                            ? "text-amber-700 dark:text-amber-400"
                            : "text-muted-foreground"
                      }`}
                    >
                      {t[statusKey]}
                    </span>
                  </td>
                  <td className="px-2 py-1.5">
                    <div className="flex items-center justify-center gap-0.5">
                      {canEdit && (
                        <Link
                          href={`/dashboard/courses/${c.id}`}
                          className="flex size-6 items-center justify-center text-muted-foreground hover:text-foreground transition-colors rounded"
                          aria-label={t.coursesActionEdit}
                          title={t.coursesActionEdit}
                        >
                          <Edit3 className="size-3.5" />
                        </Link>
                      )}
                      <Link
                        href={`/courses/${c.slug}`}
                        target="_blank"
                        className="flex size-6 items-center justify-center text-muted-foreground hover:text-foreground transition-colors rounded"
                        aria-label={t.coursesActionView}
                        title={t.coursesActionView}
                      >
                        <ExternalLink className="size-3.5" />
                      </Link>
                      {c.published ? (
                        <Eye className="size-3.5 text-muted-foreground/70" aria-label="published" />
                      ) : (
                        <EyeOff className="size-3.5 text-muted-foreground/70" aria-label="unpublished" />
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
