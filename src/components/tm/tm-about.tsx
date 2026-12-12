"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { useLang } from "@/components/language-provider";
import {
  TmHistoryTimeline,
} from "@/components/tm/tm-motion";
import { TmMaskText, TmWordFill } from "@/components/tm/tm-effects";
import {
  TmArchitecturalPlate,
  TmValueSvg,
} from "@/components/tm/tm-svg-art";
import {
  TmDeliveryPipelineSvg,
  type PipelineNodeId,
} from "@/components/tm/tm-delivery-pipeline-svg";
import { TMX_MILESTONES } from "@/config/tm-theme";

/* ═══════════════════════════════════════════════════════════════════════════
   TmAbout — 1:1 Match of https://www.tresmarescapital.com/en/about/
   (Rec_0004_9ffd2644.mp4 01:06..01:35)
   ═══════════════════════════════════════════════════════════════════════════ */

const VALUES = [
  {
    key: "exactness",
    fa: "دقت",
    en: "Precision",
    faCaption: "«مقیاس و اندازه در نقشه‌کشی یعنی صفر ابهام در کارگاه.»",
    enCaption: "“Dimension and tolerances transform ink on paper into standing structures.”",
    faBody: "هر خط اجرایی دلیلی ساختاری دارد. در دفتر نیله، طراحی از تلورانس واقعی کارگاه و نظام مهندسی شروع می‌شود.",
    enBody: "Every drawing line carries structural intent. Our studio engineers every detail from construction tolerance outward.",
  },
  {
    key: "method",
    fa: "روش",
    en: "Method",
    faCaption: "«ابزار تغییر می‌کند؛ روش تفکر مهندسی دفتر ماندگار است.»",
    enCaption: "“Software updates yearly; disciplined spatial methodology endures across decades.”",
    faBody: "از نرم‌افزار شروع می‌شود، اما در استاندارد یکپارچه دفتر و فرآیندهای قابل اتکای BIM به نتیجه می‌رسد.",
    enBody: "Execution starts with digital tools and matures into repeatable BIM standards and verifiable project workflows.",
  },
  {
    key: "craft",
    fa: "اجرا",
    en: "Practice",
    faCaption: "«تجربه‌های اجرایی گردآمده از ۱۳۷۹ تا امروز، مستقیم در خدمت پروژه.»",
    enCaption: "“Construction experience accumulated since 2000 poured straight into project delivery.”",
    faBody: "تجربه‌های واقعی طراحی و اجرا در پروژه‌های متنوع معماری، پایه‌ی هر بسته فنی و نقشه کارگاهی دفتر نیله است.",
    enBody: "Every commission at Neeleh draws directly from real architectural execution challenges solved on site since 2000.",
  },
  {
    key: "future",
    fa: "آینده",
    en: "Future",
    faCaption: "«هوش مصنوعی دست معمار را بازتر می‌کند، نه حذفش.»",
    enCaption: "“Parametric algorithms and AI expand the architect’s creative reach, never replacing craft.”",
    faBody: "ترکیب گرس‌هاپر، اتوماسیون دفاتر و سیستم‌های AI برای خلق معماری کارآمدتر، سریع‌تر و دقیق‌تر.",
    enBody: "Integrating Grasshopper, studio automation, and AI pipelines to accelerate design ideation and BIM accuracy.",
  },
  {
    key: "growth",
    fa: "هم‌پایی",
    en: "Continuity",
    faCaption: "«هر پروژه مسیر شفاف خود را از کانسپت تا تحویل کارگاه دارد.»",
    enCaption: "“Every commission follows a transparent path from concept brief to field handoff.”",
    faBody: "همراهی فنی مداوم از نخستین جلسه تعریف پروژه تا رفع تداخل کارگاهی و تحویل نهایی به کارفرما و مجری.",
    enBody: "Sustained technical partnership from initial concept kickoff through clash resolution and jobsite handoff.",
  },
] as const;

export function TmAbout() {
  const { lang } = useLang();
  const fa = lang === "fa";
  const [activeVal, setActiveVal] = React.useState(0);
  const valuesRef = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: valuesRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const idx = Math.min(VALUES.length - 1, Math.max(0, Math.floor(v * VALUES.length)));
    setActiveVal(idx);
  });

  const curVal = VALUES[activeVal];

  return (
    <main className="flex-1">
        <TmPageHero
          eyebrow={fa ? "درباره دفتر نیله" : "About Neeleh Office"}
          lines={fa ? ["مسیر دفتر ما", "تا امروز"] : ["Our practice", "so far"]}
          body={
            fa
              ? "دفتر معماری و سیستم‌های BIM نیله — هم‌افزایی تجربه‌های طراحی و اجرا از سال ۱۳۷۹ تا امروز، از فاز دوم تا طراحی محاسباتی و هوش مصنوعی."
              : "Neeleh Architecture & BIM Practice — uniting architectural execution since 2000 with BIM systems and AI workflows."
          }
          ctaHref="/services"
          ctaLabel={fa ? "خدمات دفتر نیله" : "Explore services"}
        />

        <TmHistoryTimeline milestones={TMX_MILESTONES} />

        {/* Full-Bleed Sticky Interactive Values Stage (matches video 01:23..01:30) */}
        <section
          ref={valuesRef}
          className="tm-values-stage"
          id="values"
          style={{ height: "280vh" }}
        >
          <div className="tm-values-stage__sticky">
            <AnimatePresence mode="wait">
              <motion.div
                key={curVal.key}
                className="tm-values-stage__bg"
                initial={{ opacity: 0.2, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.2 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              >
                <TmValueSvg valueKey={curVal.key} dark />
              </motion.div>
            </AnimatePresence>

            <div className="tm-values-stage__scrim" aria-hidden="true" />

            <div className="tm-values-stage__inner" dir={fa ? "rtl" : "ltr"}>
              <div className="tm-values-stage__left">
                <p className="tm-values-stage__eyebrow">{fa ? "ارزش‌های ما" : "Our values"}</p>
                <ul className="tm-values-stage__list">
                  {VALUES.map((v, i) => (
                    <li key={v.key}>
                      <button
                        type="button"
                        data-active={i === activeVal}
                        onClick={() => setActiveVal(i)}
                      >
                        {fa ? v.fa : v.en}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="tm-values-stage__bottom">
                <p className="tm-values-stage__caption">
                  {fa ? curVal.faCaption : curVal.enCaption}
                </p>
                <p className="tm-values-stage__body">
                  {fa ? curVal.faBody : curVal.enBody}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Closing Editorial Asymmetric Split + Scroll-Fill Quote */}
        <section className="tm-about-split" dir={fa ? "rtl" : "ltr"}>
          <div className="tm-about-split__text">
            <h2>{fa ? "بهترین همراه فنی پروژه‌های شما" : "Your best architectural partner"}</h2>
            <p>
              {fa
                ? "دفتر نیله با تلفیق تجربه اجرایی از سال ۱۳۷۹ و سیستم‌های هوشمند BIM و AI، استاندارد مستندسازی و طراحی پروژه‌های معاصر را ارتقا می‌دهد."
                : "Neeleh Office partners with teams and clients by uniting construction precision, BIM standards, and AI-augmented design workflows."}
            </p>
          </div>
          <div className="tm-about-split__media">
            <TmArchitecturalPlate variant="bim" />
          </div>
        </section>

        <section className="tm-textblock">
          <TmWordFill
            className="tm-textblock__text"
            text={
              fa
                ? "ما در دفتر نیله با ذهنیت مهندسی، دقت اجرایی و تیمی متعهد به کیفیت و آینده‌نگری در کنار شما هستیم."
                : "We operate with a studio-driven mindset, supported by architects guided by precision and engineering rigor."
            }
          />
        </section>
    </main>
  );
}

/* ── قالب هرو صفحات داخلی TM ───────────────────────────────────────────── */

export function TmPageHero({
  eyebrow,
  lines,
  body,
  ctaHref,
  ctaLabel,
}: {
  eyebrow: string;
  lines: string[];
  body: string;
  ctaHref: string;
  ctaLabel: string;
}) {
  return (
    <section className="tm-hero tm-hero--page">
      <p className="tm-hero__eyebrow">{eyebrow}</p>
      <h1 className="tm-hero__title tm-hero__title--sub" dir="auto">
        {lines.map((l, i) => (
          <span key={i} className="tm-hero__line">
            {l}
          </span>
        ))}
      </h1>
      <div className="tm-hero__aside">
        <TmMaskText as="p" className="tm-hero__sub" text={body} />
        <Link href={ctaHref} className="tm-link" style={{ marginTop: 18 }}>
          {ctaLabel}
        </Link>
      </div>
    </section>
  );
}

const PIPELINE_STEPS = [
  {
    numFa: "۰۱",
    numEn: "01",
    shortFa: "ثبت درخواست و بریف",
    shortEn: "Request Intake",
    triggerFa: "ارسال پلان اولیه، برنامه فیزیکی یا فایل ایده از سوی کارفرما",
    triggerEn: "Client submits site brief, CAD/Revit input, or concept scope",
    actionFa: "ثبت هوشمند پرونده، تحلیل هدف پروژه و تعیین مسیر مهندسی مناسب (فاز ۲، BIM یا پارامتریک)",
    actionEn: "Automated project intake triage & workflow assignment across Phase-2, BIM, or Parametric desks",
    outputFa: "پیشنهاد فنی، زمان‌بندی دقیق و نقشه راه پروژه",
    outputEn: "Technical scope matrix, milestones & delivery schedule",
  },
  {
    numFa: "۰۲",
    numEn: "02",
    shortFa: "پایش ضوابط و BEP",
    shortEn: "Code & BEP Audit",
    triggerFa: "تایید ساختار همکاری و انتقال داده‌های مبنای زمین و سازه",
    triggerEn: "Scope sign-off and benchmark datum / code parameter handoff",
    actionFa: "راستی‌آزمایی خودکار با ضوابط نظام مهندسی، تعریف BEP و تنظیم مختصات مشترک",
    actionEn: "Automated building-code verification, BEP authoring & shared coordinates calibration",
    outputFa: "سند BEP تاییدشده و چارچوب استاندارد مدلسازی",
    outputEn: "Signed-off BEP framework & calibrated base template",
  },
  {
    numFa: "۰۳",
    numEn: "03",
    shortFa: "مهندسی BIM و پارامتریک",
    shortEn: "BIM & Parametric Engine",
    triggerFa: "آغاز تولید لایه‌ای مدل‌های سه‌بعدی، هندسه نما و نقشه‌های اجرایی",
    triggerEn: "Multi-layer 3D BIM authoring, facade algorithms & detailing sprint",
    actionFa: "مدلسازی هم‌زمان معماری، سازه و تاسیسات در LOD توافق‌شده همراه با اسکریپت‌های شاپ‌دراوینگ",
    actionEn: "Concurrent multi-discipline modeling at target LOD alongside parametric fabrication scripts",
    outputFa: "مدل فدره زنده، جداول متره 5D و آلترناتیوهای شاپ",
    outputEn: "Live federated BIM twin, 5D takeoffs & shop geometry",
  },
  {
    numFa: "۰۴",
    numEn: "04",
    shortFa: "پایش تداخل و QA با AI",
    shortEn: "Clash QC & AI Audit",
    triggerFa: "تکمیل مدل و ارسال خودکار به چرخه کنترل کیفیت دفتر نیله",
    triggerEn: "Completed discipline models routed into Neeleh QA/QC gate",
    actionFa: "کِلَش‌چک بین‌رشته‌ای، کنترل یکپارچگی شیت‌ها با اسکریپت Dynamo/Python و پایش صفر خطا",
    actionEn: "Navisworks clash sweep + Python/Dynamo sheet audit to guarantee zero field conflicts",
    outputFa: "گزارش تاییدیه صفر تداخل (Zero-Clash Certificate)",
    outputEn: "Zero-Clash QA verification dossier & issue sign-off",
  },
  {
    numFa: "۰۵",
    numEn: "05",
    shortFa: "تحویل کارگاهی و پشتیبانی",
    shortEn: "Handover & Site Ready",
    triggerFa: "تایید نهایی کنترل کیفیت و آماده‌سازی بسته تحویل دیجیتال",
    triggerEn: "Final QA clearance & production package compilation",
    actionFa: "بسته‌بندی منظم فایل‌های بومی (RVT / DWG / IFC / DXF)، شیت‌های اجرایی و راهنمای نصب کارگاه",
    actionEn: "Structured release of native RVT, layered DWG, open IFC, CNC cut sheets & site manuals",
    outputFa: "تحویل رسمی پکیج نهایی + همراهی فنی تا اجرا",
    outputEn: "Final production handoff + field execution support",
  },
] as const;

export function TmEndCta({
  title = "",
  linkHref = "/contact",
  linkLabel = "Contact",
}: {
  title?: string;
  linkHref?: string;
  linkLabel?: string;
}) {
  const { lang } = useLang();
  const fa = lang === "fa";
  const [activeStep, setActiveStep] = React.useState<PipelineNodeId>(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActiveStep((prev) => ((prev + 1) % PIPELINE_STEPS.length) as PipelineNodeId);
    }, 3600);
    return () => window.clearInterval(id);
  }, [paused]);

  const current = PIPELINE_STEPS[activeStep];
  const svgLabels = PIPELINE_STEPS.map((s) => ({
    num: fa ? s.numFa : s.numEn,
    short: fa ? s.shortFa : s.shortEn,
  }));

  return (
    <section
      className="tm-cta"
      dir={fa ? "rtl" : "ltr"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="tm-cta__shell">
        <div className="tm-cta__stage">
          <TmDeliveryPipelineSvg
            activeStep={activeStep}
            onSelectStep={(idx) => {
              setPaused(true);
              setActiveStep(idx);
            }}
            fa={fa}
            labels={svgLabels}
          />
        </div>

        <div className="tm-cta__head">
          <div>
            <span className="tm-drawer-kicker mb-2!">
              {fa
                ? "۰۱ → ۰۵ · اتوماسیون دیجیتال تحویل خدمات دفتر نیله"
                : "01 → 05 · NEELEH DIGITAL SERVICE AUTOMATION PIPELINE"}
            </span>
            <h2 className="tm-cta__heading">
              {fa
                ? "مسیر هوشمند پروژه؛ از لحظه ثبت درخواست تا تحویل نهایی"
                : "Automated Studio Flow — From Request Intake to Final Delivery"}
            </h2>
          </div>
          <Link href={linkHref} className="tm-btn-dark shrink-0">
            {linkLabel}
          </Link>
        </div>

        {/* Interactive 5-Node Step Selector Tabs */}
        <div
          className="tm-cta__tabs"
          role="tablist"
          aria-label={fa ? "مراحل اتوماسیون خدمات" : "Service pipeline stages"}
        >
          {PIPELINE_STEPS.map((st, idx) => {
            const nodeIdx = idx as PipelineNodeId;
            const active = activeStep === nodeIdx;
            return (
              <button
                key={st.numEn}
                type="button"
                role="tab"
                aria-selected={active}
                data-active={active}
                className="tm-cta__tab"
                onClick={() => {
                  setPaused(true);
                  setActiveStep(nodeIdx);
                }}
              >
                <span className="tm-cta__tab-num tabular-nums">
                  {fa ? st.numFa : st.numEn}
                </span>
                <span className="tm-cta__tab-label">
                  {fa ? st.shortFa : st.shortEn}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Stage Telemetry Readout */}
        <div className="tm-cta__spec" aria-live="polite">
          <div>
            <span className="tm-drawer-kicker">
              {fa ? "ورودی مرحله" : "STAGE TRIGGER"}
            </span>
            <p>{fa ? current.triggerFa : current.triggerEn}</p>
          </div>
          <div>
            <span className="tm-drawer-kicker">
              {fa ? "پردازش و کنترل کیفیت در دفتر" : "AUTOMATED STUDIO PROCESS"}
            </span>
            <p>{fa ? current.actionFa : current.actionEn}</p>
          </div>
          <div>
            <span className="tm-drawer-kicker">
              {fa ? "خروجی تاییدشده" : "VERIFIED DELIVERABLE"}
            </span>
            <p>{fa ? current.outputFa : current.outputEn}</p>
          </div>
        </div>
      </div>
      <span className="sr-only">{title}</span>
    </section>
  );
}
