"use client";

import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useLang } from "@/components/language-provider";
import type { SphereChapterId, SphereChapterSpec } from "@/lib/domain/sphere-scroll";
import { toFaDigits } from "@/lib/i18n";

type SphereChapterNavProps = {
  chapters: SphereChapterSpec[];
  activeId: SphereChapterId;
  progress: number;
  visible: boolean;
  onNavigate: (id: SphereChapterId) => void;
};

/**
 * Compact BlueYard-inspired floating chapter stepper & quick-jump rail.
 * Lets users inspect active section progression (01 / 09) and glide
 * smoothly between homepage chapters while the 3D crystal sphere travels.
 */
export function SphereChapterNav({
  chapters,
  activeId,
  progress,
  visible,
  onNavigate,
}: SphereChapterNavProps) {
  const { lang } = useLang();
  const fa = lang === "fa";

  const activeIdx = Math.max(
    0,
    chapters.findIndex((c) => c.id === activeId),
  );
  const current = chapters[activeIdx] ?? chapters[0];
  if (!current || chapters.length <= 1) return null;

  const curNum = String(activeIdx + 1).padStart(2, "0");
  const totalNum = String(chapters.length).padStart(2, "0");
  const prevChapter = chapters[Math.max(0, activeIdx - 1)];
  const nextChapter = chapters[Math.min(chapters.length - 1, activeIdx + 1)];

  return (
    <nav
      data-chapter-nav="true"
      aria-label={fa ? "ناوبری بخش‌های صفحه" : "Page section navigation"}
      className={`fixed bottom-4 sm:bottom-6 start-4 sm:start-6 z-30 transition-all duration-300 ${
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-3 pointer-events-none"
      }`}
    >
      <div className="flex items-center gap-2 rounded-full border border-border bg-card/95 px-3 py-1.5 shadow-md">
        <button
          type="button"
          onClick={() => onNavigate(prevChapter.id)}
          disabled={activeIdx === 0}
          aria-label={fa ? "بخش قبلی" : "Previous section"}
          className="grid size-7 place-items-center rounded-full text-foreground/80 hover:bg-secondary disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          <ChevronUp className="size-3.5" aria-hidden />
        </button>

        <div className="flex items-center gap-2 px-0.5 text-xs">
          <span className="font-mono font-medium tabular-nums text-foreground">
            {fa ? `${toFaDigits(curNum)} / ${toFaDigits(totalNum)}` : `${curNum} / ${totalNum}`}
          </span>
          <span className="hidden sm:inline text-muted-foreground">·</span>
          <span className="hidden sm:inline font-medium text-foreground/90 whitespace-nowrap">
            {fa ? current.labelFa : current.labelEn}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate(nextChapter.id)}
          disabled={activeIdx === chapters.length - 1}
          aria-label={fa ? "بخش بعدی" : "Next section"}
          className="grid size-7 place-items-center rounded-full text-foreground/80 hover:bg-secondary disabled:opacity-30 disabled:pointer-events-none transition-colors"
        >
          <ChevronDown className="size-3.5" aria-hidden />
        </button>

        <div
          className="hidden md:flex items-center gap-1 border-s border-border ps-2.5 ms-0.5"
          role="group"
          aria-label={fa ? "پرش مستقیم به بخش" : "Jump to section"}
        >
          {chapters.map((ch, idx) => {
            const isActive = ch.id === current.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onNavigate(ch.id)}
                title={fa ? ch.labelFa : ch.labelEn}
                aria-label={fa ? ch.labelFa : ch.labelEn}
                aria-current={isActive ? "true" : undefined}
                className={`h-1.5 rounded-full transition-all ${
                  isActive
                    ? "w-5 bg-foreground"
                    : idx < activeIdx
                      ? "w-1.5 bg-foreground/55 hover:bg-foreground/80"
                      : "w-1.5 bg-foreground/25 hover:bg-foreground/60"
                }`}
              />
            );
          })}
        </div>

        {/* Hairline progress meter */}
        <span
          aria-hidden
          className="hidden sm:block h-3.5 w-[2px] rounded-full bg-border overflow-hidden ms-1"
        >
          <span
            className="block w-full bg-foreground transition-all duration-150"
            style={{ height: `${Math.round(progress * 100)}%` }}
          />
        </span>
      </div>
    </nav>
  );
}
