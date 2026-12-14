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
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FlaskConical,
  GraduationCap,
  Loader2,
  MessageSquare,
  Play,
  Route,
  Sparkles,
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import {
  ACADEMY_TEST_CHECKLIST_ITEMS,
  ACADEMY_TOUR_STEPS,
  ACADEMY_TOUR_SYNC_EVENT,
  DEFAULT_TOUR_SAMPLE_COURSE_SLUG,
  PREFERRED_PATH_OPTIONS,
  REGISTRATION_FRICTION_OPTIONS,
  TESTER_ROLE_OPTIONS,
} from "@/lib/academy-tour-feedback";
import {
  detectDeviceKind,
  getOrCreateSessionKey,
  readAcademyTourState,
  startAcademyTour,
  toggleAcademyChecklistItem,
  writeAcademyTourState,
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
  const { toast } = useToast();

  const [tourState, setTourState] = React.useState<AcademyTourClientState>(() =>
    readAcademyTourState(),
  );
  const [liveStats, setLiveStats] = React.useState(initialStats);

  // Survey form fields
  const [easeRating, setEaseRating] = React.useState<number>(4);
  const [registrationClarity, setRegistrationClarity] = React.useState<number>(4);
  const [scheduleSelectionClarity, setScheduleSelectionClarity] = React.useState<number>(4);
  const [tourHelpful, setTourHelpful] = React.useState<number | null>(5);
  const [preferredPath, setPreferredPath] = React.useState<string>("COURSE_CATALOG");
  const [frictionPoints, setFrictionPoints] = React.useState<string[]>([]);
  const [mostConfusingStep, setMostConfusingStep] = React.useState("");
  const [suggestions, setSuggestions] = React.useState("");
  const [testerRole, setTesterRole] = React.useState("VISITOR");
  const [testerName, setTesterName] = React.useState("");
  const [contactInfo, setContactInfo] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submittedResult, setSubmittedResult] = React.useState<{
    id: string;
    checklistCompleted: number;
    checklistTotal: number;
  } | null>(null);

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

  function toggleFriction(id: string) {
    setFrictionPoints((prev) => {
      if (id === "no_major_friction") {
        return prev.includes(id) ? [] : ["no_major_friction"];
      }
      const withoutNone = prev.filter((x) => x !== "no_major_friction");
      return withoutNone.includes(id)
        ? withoutNone.filter((x) => x !== id)
        : [...withoutNone, id];
    });
  }

  async function handleSubmitSurvey(e: React.FormEvent) {
    e.preventDefault();
    if (checkedIds.length === 0 && frictionPoints.length === 0 && !suggestions.trim()) {
      toast({
        title: fa ? "تکمیل بخشی از چک‌لیست یا نظر لازم است" : "Checklist or note required",
        description: fa
          ? "لطفاً حداقل یک مورد از چک‌لیست تست را تیک بزنید یا مشاهده/پیشنهاد خود را بنویسید."
          : "Please check at least one test item, select a friction point, or write a suggestion.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/academy-feedback/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionKey: getOrCreateSessionKey(),
          testerName,
          testerRole,
          contactInfo,
          completedChecklist: checkedIds,
          easeRating,
          registrationClarity,
          scheduleSelectionClarity,
          tourHelpful,
          preferredPath,
          frictionPoints,
          mostConfusingStep,
          suggestions,
          testedDevice: detectDeviceKind(),
          lang,
          pagePath: "/tour",
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        id?: string;
        checklistCompleted?: number;
        checklistTotal?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        toast({
          title: fa ? "ثبت نظرسنجی انجام نشد" : "Submission failed",
          description: data.error,
          variant: "destructive",
        });
        return;
      }

      setSubmittedResult({
        id: data.id ?? "",
        checklistCompleted: data.checklistCompleted ?? checkedIds.length,
        checklistTotal: data.checklistTotal ?? totalChecklist,
      });
      setLiveStats((prev) => ({
        ...prev,
        totalCount: prev.totalCount + 1,
      }));
      writeAcademyTourState((prev) => ({ ...prev, active: false }));
      toast({
        title: fa ? "نظرسنجی و چک‌لیست ثبت شد" : "Checklist & feedback saved",
        description: fa
          ? "ممنون از مشارکت شما در بهینه‌سازی مسیرهای ثبت‌نام آکادمی."
          : "Thank you for helping optimize Academy registration paths.",
      });
    } catch {
      toast({
        title: fa ? "خطا در ارتباط" : "Connection error",
        description: fa ? "دوباره تلاش کنید." : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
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
                ? "این صفحه دو کار را هم‌زمان انجام می‌دهد: ابتدا مسیرهای واقعی ثبت‌نام و بخش‌های آکادمی را گام‌به‌گام معرفی می‌کند، و سپس از شما می‌خواهد چک‌لیست تست و موانع مشاهده‌شده را ثبت کنید تا جریان ثبت‌نام را بهینه کنیم."
                : "Walk through every Academy registration pathway step by step, then complete the interactive test checklist and friction survey so we can streamline enrollment."}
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
              <a
                href="#test-survey"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-border bg-background px-4 text-xs sm:text-sm font-medium text-foreground hover:border-foreground transition-colors whitespace-nowrap"
              >
                <ClipboardCheck className="size-4 shrink-0" aria-hidden />
                <span>{fa ? "چک‌لیست و نظرسنجی" : "Go to Checklist"}</span>
              </a>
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
                ? "مواردی را که شخصاً آزمایش کرده‌اید تیک بزنید و تجربه خود را از انتخاب دوره، انتخاب نوبت و تکمیل فرم ثبت‌نام بنویسید. نیازی به ورود به حساب نیست."
                : "Check off the flows you tested and highlight any registration friction points. No sign-in required."}
            </p>
          </div>
          <div className="text-end tabular-nums">
            <div className="text-xs text-muted-foreground">
              {fa ? "پیشرفت چک‌لیست" : "Checklist progress"}
            </div>
            <div className="text-2xl font-medium text-foreground">
              {localeNumber(lang, checkedIds.length)} / {localeNumber(lang, totalChecklist)}
            </div>
          </div>
        </div>

        {submittedResult ? (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-6 sm:p-8 text-center space-y-4">
            <div className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-600 text-white">
              <CheckCircle2 className="size-6" aria-hidden />
            </div>
            <h3 className="text-xl font-medium text-foreground">
              {fa ? "گزارش تست و نظرسنجی شما با موفقیت ثبت شد" : "Test report submitted successfully"}
            </h3>
            <p className="text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
              {fa
                ? `تعداد ${localeNumber(lang, submittedResult.checklistCompleted)} مورد از ${localeNumber(lang, submittedResult.checklistTotal)} مورد چک‌لیست به همراه امتیازها و پیشنهادهای شما در دیتابیس ثبت شد و مستقیماً در پنل بهینه‌سازی مسیرهای ثبت‌نام بررسی می‌شود.`
                : `Recorded ${submittedResult.checklistCompleted} of ${submittedResult.checklistTotal} checklist items along with your registration scores and observations.`}
            </p>
            {submittedResult.id && (
              <div className="font-mono text-xs text-muted-foreground" dir="ltr">
                Ref: {submittedResult.id}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSubmittedResult(null);
                  setSuggestions("");
                  setMostConfusingStep("");
                }}
                className="inline-flex min-h-[42px] items-center rounded-md border border-border bg-background px-4 text-xs font-medium hover:bg-secondary transition-colors"
              >
                {fa ? "ارسال یک گزارش تست دیگر" : "Submit another report"}
              </button>
              <Link
                href="/courses"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md bg-foreground text-background px-4 text-xs font-medium hover:opacity-90 transition-opacity"
              >
                <span>{fa ? "بازگشت به کاتالوگ دوره‌ها" : "Browse courses"}</span>
                <ArrowUpRight className={`size-3.5 ${isRTL ? "-scale-x-100" : ""}`} aria-hidden />
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitSurvey} className="grid lg:grid-cols-[0.95fr_1.05fr] gap-8 lg:gap-10">
            {/* Column 1: Interactive 8-Item Test Checklist */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">
                  {fa ? "۱. چک‌لیست آزمایش بخش‌ها و ثبت‌نام" : "1. Interactive QA Checklist"}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    const allIds = ACADEMY_TEST_CHECKLIST_ITEMS.map((i) => i.id);
                    const allChecked = checkedIds.length === allIds.length;
                    const next = writeAcademyTourState((prev) => ({
                      ...prev,
                      checkedChecklistIds: allChecked ? [] : allIds,
                    }));
                    setTourState(next);
                  }}
                  className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4"
                >
                  {checkedIds.length === totalChecklist
                    ? fa
                      ? "پاک کردن تیک‌ها"
                      : "Uncheck all"
                    : fa
                      ? "تیک زدن همه"
                      : "Check all"}
                </button>
              </div>

              <div className="space-y-2.5">
                {ACADEMY_TEST_CHECKLIST_ITEMS.map((item) => {
                  const checked = checkedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-lg border p-3.5 transition-colors ${
                        checked
                          ? "border-emerald-600/45 bg-emerald-500/5"
                          : "border-border bg-background"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          onClick={() => {
                            const next = toggleAcademyChecklistItem(item.id);
                            setTourState(next);
                          }}
                          className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded border transition-colors ${
                            checked
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-muted-foreground/50 bg-background hover:border-foreground"
                          }`}
                        >
                          {checked && <Check className="size-3.5" aria-hidden />}
                        </button>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              onClick={() => {
                                const next = toggleAcademyChecklistItem(item.id);
                                setTourState(next);
                              }}
                              className="cursor-pointer text-sm font-medium text-foreground"
                            >
                              {fa ? item.titleFa : item.titleEn}
                            </span>
                            <button
                              type="button"
                              onClick={() => launchTourAt(item.tourStepId, item.testRoute)}
                              className="text-[11px] font-medium text-muted-foreground hover:text-foreground underline underline-offset-4 shrink-0"
                            >
                              {fa ? "تست در تور" : "Test in tour"}
                            </button>
                          </div>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {fa ? item.descriptionFa : item.descriptionEn}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Column 2: Registration Optimization Survey Form */}
            <div className="space-y-6">
              <h3 className="text-sm font-semibold text-foreground">
                {fa ? "۲. ارزیابی مسیرهای ثبت‌نام و پیشنهاد اصلاح" : "2. Registration Pathway Evaluation"}
              </h3>

              {/* Ratings */}
              <div className="space-y-4 rounded-lg border border-border bg-background p-4 sm:p-5">
                <RatingRow
                  label={fa ? "سهولت کلی کار با بخش آکادمی" : "Overall ease of navigation"}
                  value={easeRating}
                  onChange={setEaseRating}
                  lang={lang}
                />
                <RatingRow
                  label={fa ? "شفافیت مسیر ثبت‌نام (از دوره تا ارسال فرم)" : "Clarity of registration flow"}
                  value={registrationClarity}
                  onChange={setRegistrationClarity}
                  lang={lang}
                />
                <RatingRow
                  label={
                    fa
                      ? "وضوح انتخاب نوبت کلاسی / اسلات ساعتی استودیو"
                      : "Clarity of cohort & studio time-slot picker"
                  }
                  value={scheduleSelectionClarity}
                  onChange={setScheduleSelectionClarity}
                  lang={lang}
                />
                <RatingRow
                  label={fa ? "مفید بودن تور معرفی (اختیاری)" : "Helpful guided tour (optional)"}
                  value={tourHelpful ?? 0}
                  onChange={(v) => setTourHelpful(v)}
                  lang={lang}
                />
              </div>

              {/* Preferred Registration Pathway */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-foreground">
                  {fa ? "کدام مسیر ثبت‌نام برایتان طبیعی‌تر و سریع‌تر بود؟" : "Which registration path felt most natural?"}
                </label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {PREFERRED_PATH_OPTIONS.map((opt) => {
                    const selected = preferredPath === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPreferredPath(opt.id)}
                        className={`rounded-md border px-3 py-2.5 text-start text-xs leading-relaxed transition-colors ${
                          selected
                            ? "border-foreground bg-foreground text-background font-medium"
                            : "border-border bg-background text-foreground hover:border-foreground/50"
                        }`}
                      >
                        {fa ? opt.labelFa : opt.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Multi-select Friction Points */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-foreground">
                  {fa
                    ? "در تست ثبت‌نام چه موانع یا ابهام‌هایی دیدید؟ (چند انتخاب مجاز)"
                    : "What friction points did you encounter during enrollment?"}
                </label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {REGISTRATION_FRICTION_OPTIONS.map((opt) => {
                    const active = frictionPoints.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleFriction(opt.id)}
                        className={`flex items-start gap-2 rounded-md border px-3 py-2.5 text-start text-xs transition-colors ${
                          active
                            ? "border-foreground bg-secondary font-medium text-foreground"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <span
                          className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded border ${
                            active
                              ? "border-foreground bg-foreground text-background"
                              : "border-muted-foreground/40"
                          }`}
                        >
                          {active && <Check className="size-3" aria-hidden />}
                        </span>
                        <span className="leading-snug">{fa ? opt.labelFa : opt.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Text inputs */}
              <div className="space-y-3">
                <div>
                  <label htmlFor="confusing-step" className="block text-xs font-medium text-foreground mb-1.5">
                    {fa ? "گیج‌کننده‌ترین بخش یا دکمه کجا بود؟ (اختیاری)" : "Most confusing step or UI label? (optional)"}
                  </label>
                  <input
                    id="confusing-step"
                    type="text"
                    maxLength={200}
                    value={mostConfusingStep}
                    onChange={(e) => setMostConfusingStep(e.target.value)}
                    placeholder={
                      fa
                        ? "مثلاً: تفاوت نوبت آماده و اسلات استودیو، پیام خطای پیام‌رسان..."
                        : "e.g., Cohort vs studio time slot tabs, social field rule..."
                    }
                    className="w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-foreground"
                  />
                </div>

                <div>
                  <label htmlFor="qa-suggestions" className="block text-xs font-medium text-foreground mb-1.5">
                    {fa
                      ? "پیشنهاد شما برای بهینه‌سازی مسیر ثبت‌نام و تجربه بازدیدکننده"
                      : "Suggestions to optimize registration flows"}
                  </label>
                  <textarea
                    id="qa-suggestions"
                    rows={4}
                    maxLength={2000}
                    value={suggestions}
                    onChange={(e) => setSuggestions(e.target.value)}
                    placeholder={
                      fa
                        ? "هر نکته‌ای که باعث می‌شود متقاضی سریع‌تر و مطمئن‌تر ثبت‌نام کند را بنویسید..."
                        : "Share any improvements that would make enrolling faster or clearer..."
                    }
                    className="w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-foreground"
                  />
                </div>
              </div>

              {/* Optional tester info */}
              <div className="grid sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label htmlFor="tester-role" className="block text-xs font-medium text-muted-foreground mb-1">
                    {fa ? "نقش شما" : "Your role"}
                  </label>
                  <select
                    id="tester-role"
                    value={testerRole}
                    onChange={(e) => setTesterRole(e.target.value)}
                    className="w-full rounded-md border border-border bg-background px-2.5 py-2 text-xs outline-none focus:border-foreground"
                  >
                    {TESTER_ROLE_OPTIONS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {fa ? r.labelFa : r.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="tester-name" className="block text-xs font-medium text-muted-foreground mb-1">
                    {fa ? "نام (اختیاری)" : "Name (optional)"}
                  </label>
                  <input
                    id="tester-name"
                    type="text"
                    maxLength={120}
                    value={testerName}
                    onChange={(e) => setTesterName(e.target.value)}
                    placeholder={fa ? "ناشناس" : "Anonymous"}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs outline-none focus:border-foreground"
                  />
                </div>

                <div>
                  <label htmlFor="tester-contact" className="block text-xs font-medium text-muted-foreground mb-1">
                    {fa ? "تلگرام / شماره (اختیاری)" : "Contact (optional)"}
                  </label>
                  <input
                    id="tester-contact"
                    type="text"
                    maxLength={120}
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder={fa ? "@handle یا موبایل" : "@handle or email"}
                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs outline-none focus:border-foreground"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-foreground text-background px-6 text-sm font-medium hover:opacity-90 disabled:opacity-60 transition-opacity"
              >
                {submitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
                <span>
                  {fa
                    ? "ثبت چک‌لیست تست و ارسال نظرسنجی"
                    : "Submit Test Checklist & Survey"}
                </span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

function RatingRow({
  label,
  value,
  onChange,
  lang,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
  lang: "fa" | "en";
}) {
  const fa = lang === "fa";
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="text-xs font-medium text-foreground">{label}</span>
      <div className="flex items-center gap-1.5" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((score) => {
          const active = value === score;
          return (
            <button
              key={score}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(score)}
              className={`grid size-8 place-items-center rounded-md border text-xs font-mono tabular-nums transition-colors ${
                active
                  ? "border-foreground bg-foreground text-background font-semibold"
                  : "border-border bg-card text-muted-foreground hover:border-foreground hover:text-foreground"
              }`}
            >
              {fa ? localeNumber(lang, score) : score}
            </button>
          );
        })}
      </div>
    </div>
  );
}
