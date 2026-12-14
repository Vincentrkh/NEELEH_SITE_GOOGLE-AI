"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Compass,
  FlaskConical,
  GraduationCap,
  MessageSquare,
  Move,
  Play,
  Route,
  Sparkles,
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { AcademySurveyForm } from "@/components/academy-survey-form";
import {
  ACADEMY_TEST_CHECKLIST_ITEMS,
  ACADEMY_TOUR_STEPS,
  ACADEMY_TOUR_SYNC_EVENT,
  DEFAULT_TOUR_SAMPLE_COURSE_SLUG,
} from "@/lib/academy-tour-feedback";
import {
  openAcademySurvey,
  readAcademyTourState,
  startAcademyTour,
  type AcademyTourClientState,
} from "@/lib/academy-tour-client";
import { localeNumber } from "@/lib/format";
import { trackClientEvent } from "@/lib/track-client";

type Props = {
  initialStats: {
    totalCount: number;
    avgChecklistPercent: number;
    avgRegistrationClarity: number;
  };
};

type PathwayCard = {
  numFa: string;
  numEn: string;
  stepId: string;
  route: string;
  icon: React.ComponentType<{ className?: string }>;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  flowFa: string;
  flowEn: string;
  ctaFa: string;
  ctaEn: string;
};

const PATHWAY_CARDS: PathwayCard[] = [
  {
    numFa: "۰۱",
    numEn: "01",
    stepId: "course-catalog",
    route: "/courses",
    icon: BookOpen,
    titleFa: "مسیر اول: کاتالوگ دوره‌ها و بررسی ظرفیت",
    titleEn: "Path 01: Course Catalog & Live Seats",
    subtitleFa: "انتخاب مستقیم دوره بر اساس سطح (مبتدی تا حرفه‌ای) و نرم‌افزار",
    subtitleEn: "Direct course discovery by skill tier, category, and software stack",
    flowFa: "کاتالوگ دوره‌ها ← صفحه جزئیات و سرفصل ← کارت ثبت‌نام",
    flowEn: "Catalog -> Syllabus & Live Seats -> Enrollment Card",
    ctaFa: "باز کردن کاتالوگ",
    ctaEn: "Open Catalog",
  },
  {
    numFa: "۰۲",
    numEn: "02",
    stepId: "registration-form",
    route: `/register/${DEFAULT_TOUR_SAMPLE_COURSE_SLUG}`,
    icon: CalendarDays,
    titleFa: "مسیر دوم: انتخاب زمان‌بندی استودیو و فرم ثبت‌نام",
    titleEn: "Path 02: Studio Slot Picker & Enrollment Form",
    subtitleFa: "انتخاب نوبت آماده یا اسلات خالی تک‌کلاس (شنبه تا چهارشنبه) + پیام‌رسان",
    subtitleEn: "Conflict-free cohort or Sat–Wed studio slot selection + messenger",
    flowFa: "نوبت / اسلات زمانی ← مشخصات و پیام‌رسان ← صدور کد پیگیری",
    flowEn: "Cohort / Time Slot -> Details & Messenger -> Tracking Code",
    ctaFa: "تست فرم ثبت‌نام",
    ctaEn: "Inspect Form",
  },
  {
    numFa: "۰۳",
    numEn: "03",
    stepId: "paths-and-calendar",
    route: "/paths",
    icon: Route,
    titleFa: "مسیر سوم: نقشه یادگیری و تقویم زنده استودیو",
    titleEn: "Path 03: Learning Paths & Live Calendar",
    subtitleFa: "مرتب‌سازی دوره‌ها از پیش‌نیاز تا تخصصی یا انتخاب بر اساس تاریخ کلاس",
    subtitleEn: "Sequence multi-course tracks or pick by exact Tehran schedule",
    flowFa: "مسیرهای یادگیری (/paths) یا تقویم (/calendar) ← ثبت‌نام دوره هدف",
    flowEn: "Learning Paths or Calendar -> Target Course Registration",
    ctaFa: "مشاهده مسیرها",
    ctaEn: "View Paths",
  },
  {
    numFa: "۰۴",
    numEn: "04",
    stepId: "advising-contact",
    route: "/contact",
    icon: MessageSquare,
    titleFa: "مسیر چهارم: مشاوره رایگان و تعیین سطح",
    titleEn: "Path 04: Free Advising & Placement",
    subtitleFa: "برای متقاضیان مردد بین چند دوره یا آموزش سازمانی دفاتر (B2B)",
    subtitleEn: "For undecided learners or architectural firm B2B cohorts",
    flowFa: "فرم تماس / مشاوره رایگان ← راهنمایی کارشناس ← لینک ثبت‌نام مناسب",
    flowEn: "Advising Request -> Advisor Review -> Tailored Enrollment",
    ctaFa: "صفحه مشاوره",
    ctaEn: "Open Advising",
  },
];

const SUPPORTING_HUBS = [
  {
    href: "/login",
    stepId: "portal-and-hubs",
    icon: GraduationCap,
    titleFa: "پورتال هنرجو و گواهینامه",
    titleEn: "Student Panel & Certificates",
    descFa: "پیگیری وضعیت تایید، تقویم گانت حضور و غیاب، آزمون نهایی و گواهینامه معتبر.",
    descEn: "Track enrollment status, attendance Gantt, handouts, exams & verified certificates.",
  },
  {
    href: "/calendar",
    stepId: "paths-and-calendar",
    icon: CalendarDays,
    titleFa: "تقویم زنده کلاس‌ها",
    titleEn: "Live Studio Calendar",
    descFa: "مشاهده تمام نوبت‌های باز و دانلود فایل تقویم (.ics) بدون تداخل کلاسی.",
    descEn: "Browse open cohort dates and export .ics schedules with zero conflicts.",
  },
  {
    href: "/sandbox",
    stepId: "portal-and-hubs",
    icon: FlaskConical,
    titleFa: "سندباکس آزمایشی ثبت‌نام",
    titleEn: "Academy Sandbox",
    descFa: "محیط ایزوله برای آزمایش ثبت‌نام و مشاهده کارتابل هنرجو بدون تغییر داده‌های واقعی.",
    descEn: "Isolated dry-run environment to test enrollment and student dashboard flows.",
  },
  {
    href: "/ai-lab",
    stepId: "portal-and-hubs",
    icon: Sparkles,
    titleFa: "آزمایشگاه AI و واژه‌نامه",
    titleEn: "AI Lab & Glossary",
    descFa: "ابزارهای راهنمای هوش مصنوعی، مفاهیم فنی معماری و نقشه دانش دوره‌ها.",
    descEn: "Architectural AI workflows, technical glossary, and reference knowledge base.",
  },
];

export function AcademyTourSurveyPage({ initialStats }: Props) {
  const { lang, isRTL } = useLang();
  const fa = lang === "fa";
  const router = useRouter();

  const [tourState, setTourState] = React.useState<AcademyTourClientState>(() =>
    readAcademyTourState(),
  );
  const [liveStats, setLiveStats] = React.useState(initialStats);

  React.useEffect(() => {
    setTourState(readAcademyTourState());
    const onSync = (ev: Event) => {
      const detail = (ev as CustomEvent<AcademyTourClientState>).detail;
      setTourState(detail ?? readAcademyTourState());
    };
    window.addEventListener(ACADEMY_TOUR_SYNC_EVENT, onSync);
    return () => window.removeEventListener(ACADEMY_TOUR_SYNC_EVENT, onSync);
  }, []);

  const checkedIds = tourState.checkedChecklistIds;
  const totalChecklist = ACADEMY_TEST_CHECKLIST_ITEMS.length;
  const checklistPct = Math.round((checkedIds.length / totalChecklist) * 100);

  function launchTourAt(stepIdOrIndex: string | number, targetRoute?: string) {
    trackClientEvent("cta_click", {
      label: `tour_launch_${String(stepIdOrIndex)}`,
      lang,
    });
    const nextState = startAcademyTour(stepIdOrIndex);
    setTourState(nextState);
    const step = ACADEMY_TOUR_STEPS[nextState.stepIndex];
    const dest = targetRoute ?? step?.route ?? "/";
    router.push(dest);
  }

  function handleOpenDraggablePopup() {
    trackClientEvent("cta_click", { label: "tour_page_open_survey_popup", lang });
    const next = openAcademySurvey();
    setTourState(next);
  }

  const DirArrow = isRTL ? ArrowLeft : ArrowRight;

  return (
    <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-16">
      {/* Header & Interactive Tour Hero */}
      <section className="border-b border-border pb-12">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-4">
          <span className="font-mono tabular-nums">{fa ? "۰۱" : "01"}</span>
          <span aria-hidden>·</span>
          <span>{fa ? "تور معرفی و ارزیابی دوره تست آکادمی" : "Academy Walkthrough & Beta QA"}</span>
          <span aria-hidden>·</span>
          <span className="tabular-nums">
            {fa
              ? `${localeNumber(lang, liveStats.totalCount)} بازخورد ثبت‌شده`
              : `${liveStats.totalCount} test reports logged`}
          </span>
        </div>

        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 lg:gap-12 items-end">
          <div>
            <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.1] text-balance">
              {fa
                ? "تور راهنمای مسیرهای ثبت‌نام و چک‌لیست دوره تست آکادمی"
                : "Academy Registration Tour & Test-Period Checklist"}
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-muted-foreground max-w-2xl">
              {fa
                ? "این صفحه مسیرهای واقعی ثبت‌نام و بخش‌های آکادمی را گام‌به‌گام معرفی می‌کند. می‌توانید هم در همین صفحه و هم با پنجره پاپ‌آپ شناور و قابل جابجایی، هنگام تست صفحات دیگر چک‌لیست و نظرسنجی را تکمیل کنید."
                : "Explore every Academy registration pathway step by step, then complete the checklist and optimization survey either inline below or in the draggable floating popup while browsing."}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{fa ? "وضعیت چک‌لیست تست شما" : "Your test checklist progress"}</span>
              <span className="font-mono font-medium text-foreground tabular-nums">
                {localeNumber(lang, checkedIds.length)} / {localeNumber(lang, totalChecklist)}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full bg-foreground transition-all duration-300"
                style={{ width: `${checklistPct}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => launchTourAt(0, "/")}
                className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-foreground text-background px-4 text-xs sm:text-sm font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <Play className="size-3.5 shrink-0" aria-hidden />
                <span>{fa ? "شروع تور تعاملی (۸ گام)" : "Start Interactive Tour (8 Steps)"}</span>
              </button>
              <button
                type="button"
                onClick={handleOpenDraggablePopup}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-border bg-background px-4 text-xs sm:text-sm font-medium text-foreground hover:border-foreground transition-colors whitespace-nowrap"
              >
                <Move className="size-3.5 shrink-0" aria-hidden />
                <span>{fa ? "پاپ‌آپ نظرسنجی قابل جابجایی" : "Open Draggable Survey"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Registration Pathways Visual Architecture */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-muted-foreground mb-1">
              {fa ? "مسیرهای ثبت‌نام آکادمی" : "REGISTRATION PATHWAYS"}
            </div>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight">
              {fa ? "۴ مسیر اصلی برای رسیدن به ثبت‌نام" : "4 Main Pathways to Enroll"}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md">
            {fa
              ? "روی «شروع تور از این بخش» کلیک کنید تا پنل راهنمای گام‌به‌گام روی همان صفحه برایتان باز شود."
              : "Launch the interactive guide directly on any pathway to test it step by step."}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {PATHWAY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.numEn}
                className="rounded-lg border border-border bg-card p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                      <span className="font-mono font-medium text-foreground tabular-nums">
                        {fa ? card.numFa : card.numEn}
                      </span>
                      <span aria-hidden>·</span>
                      <Icon className="size-4 text-foreground" aria-hidden />
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground" dir="ltr">
                      {card.route}
                    </span>
                  </div>

                  <h3 className="text-lg font-medium text-foreground">
                    {fa ? card.titleFa : card.titleEn}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {fa ? card.subtitleFa : card.subtitleEn}
                  </p>
                  <div className="rounded-md border border-border/70 bg-secondary/35 px-3 py-2 text-xs text-foreground/90">
                    {fa ? card.flowFa : card.flowEn}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-border">
                  <button
                    type="button"
                    onClick={() => launchTourAt(card.stepId, card.route)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-foreground text-background px-3.5 text-xs font-medium hover:opacity-90 transition-opacity"
                  >
                    <Compass className="size-3.5 shrink-0" aria-hidden />
                    <span>{fa ? "شروع تور از این بخش" : "Tour this path"}</span>
                  </button>
                  <Link
                    href={card.route}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-border px-3.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
                  >
                    <span>{fa ? card.ctaFa : card.ctaEn}</span>
                    <ArrowUpRight className={`size-3.5 ${isRTL ? "-scale-x-100" : ""}`} aria-hidden />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Supporting Academy Sections */}
      <section className="space-y-5">
        <div>
          <div className="text-xs font-mono text-muted-foreground mb-1">
            {fa ? "سایر بخش‌های آکادمی" : "SUPPORTING HUBS"}
          </div>
          <h2 className="text-xl sm:text-2xl font-medium tracking-tight">
            {fa ? "بخش‌های آموزشی، کارتابل و ابزارهای کمکی" : "Portals, Sandbox & Knowledge Hubs"}
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SUPPORTING_HUBS.map((hub) => {
            const Icon = hub.icon;
            return (
              <div
                key={hub.href}
                className="rounded-lg border border-border bg-card p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Icon className="size-4 text-foreground" aria-hidden />
                    <span className="font-mono text-[11px] text-muted-foreground" dir="ltr">
                      {hub.href}
                    </span>
                  </div>
                  <h3 className="text-sm font-medium text-foreground">
                    {fa ? hub.titleFa : hub.titleEn}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {fa ? hub.descFa : hub.descEn}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border text-xs">
                  <Link
                    href={hub.href}
                    className="inline-flex items-center gap-1 font-medium text-foreground hover:underline underline-offset-4"
                  >
                    <span>{fa ? "مشاهده بخش" : "Visit"}</span>
                    <DirArrow className="size-3.5" aria-hidden />
                  </Link>
                  <button
                    type="button"
                    onClick={() => launchTourAt(hub.stepId, hub.href)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {fa ? "معرفی در تور" : "Open in tour"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Test-Period Checklist & Registration Optimization Survey */}
      <section
        id="test-survey"
        className="scroll-mt-24 rounded-xl border border-border bg-card/60 p-5 sm:p-8 lg:p-10 space-y-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div className="space-y-2">
            <div className="text-xs font-mono text-muted-foreground">
              {fa ? "فرم ارزیابی دوره تست · بهینه‌سازی ثبت‌نام" : "BETA QA CHECKLIST & OPTIMIZATION SURVEY"}
            </div>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight">
              {fa
                ? "چک‌لیست تست و نظرسنجی بهینه‌سازی مسیرهای ثبت‌نام"
                : "Visitor Test Checklist & Enrollment Feedback"}
            </h2>
            <p className="text-sm text-muted-foreground max-w-2xl">
              {fa
                ? "مواردی را که شخصاً آزمایش کرده‌اید تیک بزنید و تجربه خود را بنویسید، یا نسخه پاپ‌آپ شناور را باز کنید تا هنگام حرکت در صفحات سایت همراهتان بماند."
                : "Check off the flows you tested and submit inline below, or open the draggable floating popup to keep it handy across pages."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleOpenDraggablePopup}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-border bg-background px-3.5 text-xs font-medium text-foreground hover:border-foreground transition-colors"
            >
              <ClipboardCheck className="size-3.5" aria-hidden />
              <span>{fa ? "باز کردن پاپ‌آپ شناور" : "Pop out floating window"}</span>
            </button>

            <div className="text-end tabular-nums">
              <div className="text-xs text-muted-foreground">
                {fa ? "پیشرفت چک‌لیست" : "Checklist progress"}
              </div>
              <div className="text-2xl font-medium text-foreground">
                {localeNumber(lang, checkedIds.length)} / {localeNumber(lang, totalChecklist)}
              </div>
            </div>
          </div>
        </div>

        <AcademySurveyForm
          onSubmitted={() =>
            setLiveStats((prev) => ({
              ...prev,
              totalCount: prev.totalCount + 1,
            }))
          }
        />
      </section>
    </div>
  );
}
