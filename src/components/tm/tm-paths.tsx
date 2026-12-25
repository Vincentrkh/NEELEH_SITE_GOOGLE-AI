"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useLang } from "@/components/language-provider";
import { toFaDigits } from "@/lib/i18n";
import { TmWordFill } from "@/components/tm/tm-effects";
import { CourseSoftwareArtwork } from "@/components/course-software-svg";

/* ═══════════════════════════════════════════════════════════════════════════
   TmPaths — 1:1 Match of https://www.tresmarescapital.com/en/investors/
   (Rec_0004_9ffd2644.mp4 02:13..02:23):
     • Clean centered statement
     • 3x2 grid of crisp gray architectural pathway & cohort cards with [->]
     • Clicking any card slides open a 78vw right-side detail sheet over
       dimmed scrim with [X] close button!
   ═══════════════════════════════════════════════════════════════════════════ */

export type TmDeliveryStage = {
  step: string;
  artworkKey: string;
  title: string;
  method: string;
  phaseLabel: string;
  deliverableFormat: string;
};

export type TmPathCourse = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  durationHrs: number | null;
  price: number;
};

export type TmPathItem = {
  key: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  duration: string;
  outcome: string;
  protocol: string;
  stages: TmDeliveryStage[];
  courses: TmPathCourse[];
};

export function TmPaths({ paths }: { paths: TmPathItem[] }) {
  const { lang } = useLang();
  const fa = lang === "fa";
  const [selected, setSelected] = React.useState<TmPathItem | null>(null);

  React.useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [selected]);

  return (
    <>
      <main className="flex-1">
        <section className="tm-paths-head" dir={fa ? "rtl" : "ltr"}>
          <p className="tm-textblock__label">{fa ? "مسیرهای استودیو و BIM" : "Studio Workflows"}</p>
          <TmWordFill
            className="tm-paths-head__title"
            text={
              fa
                ? "تمامی مسیرهای تخصصی دفتر نیله برای معماری و مهندسی BIM"
                : "Structured BIM & architectural delivery workflows at Neeleh Office"
            }
          />
        </section>

        <section className="tm-paths-grid-wrap" dir={fa ? "rtl" : "ltr"}>
          <div className="tm-paths-grid">
            {paths.map((p, idx) => (
              <button
                type="button"
                key={p.key}
                className="tm-path-card"
                onClick={() => setSelected(p)}
                data-cursor-view={fa ? "باز کردن" : "Open"}
              >
                <div className="tm-path-card__top">
                  <span className="tm-path-card__idx">
                    {fa ? toFaDigits(String(idx + 1).padStart(2, "0")) : String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3>{p.title}</h3>
                  <p>{p.subtitle}</p>
                </div>
                <div className="tm-path-card__foot">
                  <span className="tm-path-card__dur">{p.duration}</span>
                  <span className="tm-path-card__btn" aria-hidden="true">
                    <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.6} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* Slide-Over Project Delivery Sheet */}
      <AnimatePresence>
        {selected && (
          <div className="tm-drawer-root" dir={fa ? "rtl" : "ltr"}>
            <motion.div
              className="tm-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.72 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              onClick={() => setSelected(null)}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label={selected.title}
              className="tm-drawer-panel"
              initial={{ x: fa ? "-100%" : "100%" }}
              animate={{ x: "0%" }}
              exit={{ x: fa ? "-100%" : "100%" }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="tm-drawer-top">
                <span className="tm-textblock__label" style={{ margin: 0 }}>
                  {fa ? `شیوه ارائه پروژه · ${selected.duration}` : `Project Delivery · ${selected.duration}`}
                </span>
                <button
                  type="button"
                  className="tm-drawer-close"
                  onClick={() => setSelected(null)}
                  aria-label={fa ? "بستن" : "Close"}
                >
                  <X className="size-5" strokeWidth={1.5} />
                </button>
              </div>

              <h2 className="tm-drawer-title">{selected.title}</h2>
              <p className="tm-drawer-desc">{selected.description}</p>

              <div className="tm-drawer-meta-row">
                <div>
                  <span className="tm-drawer-kicker">{fa ? "خروجی و تحویل پروژه" : "FINAL DELIVERABLE"}</span>
                  <p>{selected.outcome}</p>
                </div>
                <div>
                  <span className="tm-drawer-kicker">{fa ? "استاندارد ارائه و کنترل کیفیت" : "DELIVERY PROTOCOL"}</span>
                  <p>{selected.protocol}</p>
                </div>
              </div>

              <div className="mb-3 flex items-center justify-between">
                <span className="tm-drawer-kicker" style={{ margin: 0 }}>
                  {fa ? "مراحل ارائه و تحویل پروژه در دفتر نیله" : "PROJECT PRESENTATION & HANDOVER STAGES"}
                </span>
                <span className="text-xs font-mono text-[var(--tm-muted)] tabular-nums">
                  {fa
                    ? `${toFaDigits(String(selected.stages.length))} گام اجرایی`
                    : `${selected.stages.length} Stages`}
                </span>
              </div>

              <div className="tm-drawer-courses">
                {selected.stages.map((stage) => (
                  <div
                    key={stage.step}
                    className="tm-drawer-course cursor-default"
                  >
                    <div className="tm-drawer-course__art">
                      <CourseSoftwareArtwork slugOrKey={stage.artworkKey} compact className="w-full h-full" />
                    </div>
                    <div className="tm-drawer-course__info">
                      <h4>
                        <bdi>
                          {fa ? toFaDigits(stage.step) : stage.step} · {stage.title}
                        </bdi>
                      </h4>
                      <p className="![display:block] !leading-relaxed">{stage.method}</p>
                    </div>
                    <div className="tm-drawer-course__right shrink-0 text-end">
                      <span>{stage.phaseLabel}</span>
                      <strong dir="ltr">{stage.deliverableFormat}</strong>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 pt-5 border-t border-[var(--tm-hairline)] flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[var(--tm-dark)] max-w-md leading-relaxed">
                  {fa
                    ? "تمامی مراحل ارائه با چک‌لیست کنترل کیفیت، جلسات بازبینی کارفرما و فایل‌های باز قابل ویرایش تحویل داده می‌شوند."
                    : "All stages include formal studio QA checks, client review milestones, and editable native deliverables."}
                </p>
                <Link
                  href="/contact/"
                  onClick={() => setSelected(null)}
                  className="tm-btn-dark"
                >
                  {fa ? "درخواست ارائه و مشاوره پروژه" : "Request Project Consultation"}
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
