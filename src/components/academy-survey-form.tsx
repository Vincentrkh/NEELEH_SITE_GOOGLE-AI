"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Check, CheckCircle2, Loader2 } from "lucide-react";
import { useLang } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import {
  ACADEMY_TEST_CHECKLIST_ITEMS,
  ACADEMY_TOUR_STEPS,
  ACADEMY_TOUR_SYNC_EVENT,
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
  compact?: boolean;
  onSubmitted?: (info: {
    id: string;
    checklistCompleted: number;
    checklistTotal: number;
  }) => void;
};

export function AcademySurveyForm({ compact = false, onSubmitted }: Props) {
  const { lang, isRTL } = useLang();
  const fa = lang === "fa";
  const router = useRouter();
  const pathname = usePathname() || "/";
  const { toast } = useToast();

  const [tourState, setTourState] = React.useState<AcademyTourClientState>(() =>
    readAcademyTourState(),
  );
  const [compactTab, setCompactTab] = React.useState<"checklist" | "survey">("checklist");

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

  function launchTourAt(stepId: string, targetRoute: string) {
    trackClientEvent("cta_click", { label: `tour_launch_${stepId}`, lang });
    const nextState = startAcademyTour(stepId);
    setTourState(nextState);
    const step = ACADEMY_TOUR_STEPS[nextState.stepIndex];
    router.push(targetRoute || step?.route || "/");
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
          pagePath: pathname,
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

      const result = {
        id: data.id ?? "",
        checklistCompleted: data.checklistCompleted ?? checkedIds.length,
        checklistTotal: data.checklistTotal ?? totalChecklist,
      };
      setSubmittedResult(result);
      writeAcademyTourState((prev) => ({ ...prev, active: false }));
      onSubmitted?.(result);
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

  if (submittedResult) {
    return (
      <div
        className={`rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-center space-y-3.5 ${
          compact ? "p-5" : "p-6 sm:p-8"
        }`}
      >
        <div className="mx-auto grid size-11 place-items-center rounded-full bg-emerald-600 text-white">
          <CheckCircle2 className="size-5" aria-hidden />
        </div>
        <h3 className={compact ? "text-base font-medium" : "text-xl font-medium"}>
          {fa ? "گزارش تست و نظرسنجی شما ثبت شد" : "Test report submitted successfully"}
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
          {fa
            ? `${localeNumber(lang, submittedResult.checklistCompleted)} مورد از ${localeNumber(lang, submittedResult.checklistTotal)} مورد چک‌لیست همراه با امتیازها و پیشنهادهای شما ثبت شد.`
            : `Recorded ${submittedResult.checklistCompleted} of ${submittedResult.checklistTotal} checklist items along with your ratings and observations.`}
        </p>
        {submittedResult.id && (
          <div className="font-mono text-[11px] text-muted-foreground" dir="ltr">
            Ref: {submittedResult.id}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              setSubmittedResult(null);
              setSuggestions("");
              setMostConfusingStep("");
            }}
            className="inline-flex min-h-[38px] items-center rounded-md border border-border bg-background px-3.5 text-xs font-medium hover:bg-secondary transition-colors"
          >
            {fa ? "ارسال گزارش جدید" : "Submit another"}
          </button>
          <Link
            href="/courses"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-foreground text-background px-3.5 text-xs font-medium hover:opacity-90 transition-opacity"
          >
            <span>{fa ? "کاتالوگ دوره‌ها" : "Browse courses"}</span>
            <ArrowUpRight className={`size-3.5 ${isRTL ? "-scale-x-100" : ""}`} aria-hidden />
          </Link>
        </div>
      </div>
    );
  }

  const checklistSection = (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs sm:text-sm font-semibold text-foreground">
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
          className="text-[11px] text-muted-foreground hover:text-foreground underline underline-offset-4"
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

      <div className="space-y-2">
        {ACADEMY_TEST_CHECKLIST_ITEMS.map((item) => {
          const checked = checkedIds.includes(item.id);
          return (
            <div
              key={item.id}
              className={`rounded-lg border transition-colors ${
                compact ? "p-2.5" : "p-3.5"
              } ${
                checked
                  ? "border-emerald-600/45 bg-emerald-500/5"
                  : "border-border bg-background"
              }`}
            >
              <div className="flex items-start gap-2.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => {
                    const next = toggleAcademyChecklistItem(item.id);
                    setTourState(next);
                  }}
                  className={`mt-0.5 grid size-4.5 sm:size-5 shrink-0 place-items-center rounded border transition-colors ${
                    checked
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-muted-foreground/50 bg-background hover:border-foreground"
                  }`}
                >
                  {checked && <Check className="size-3" aria-hidden />}
                </button>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      onClick={() => {
                        const next = toggleAcademyChecklistItem(item.id);
                        setTourState(next);
                      }}
                      className={`cursor-pointer font-medium text-foreground ${
                        compact ? "text-xs" : "text-sm"
                      }`}
                    >
                      {fa ? item.titleFa : item.titleEn}
                    </span>
                    <button
                      type="button"
                      onClick={() => launchTourAt(item.tourStepId, item.testRoute)}
                      className="text-[11px] font-medium text-muted-foreground hover:text-foreground underline underline-offset-4 shrink-0"
                    >
                      {fa ? "تست در تور" : "Test"}
                    </button>
                  </div>
                  {!compact && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {fa ? item.descriptionFa : item.descriptionEn}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {compact && (
        <button
          type="button"
          onClick={() => setCompactTab("survey")}
          className="w-full inline-flex min-h-[40px] items-center justify-center rounded-md bg-foreground text-background px-4 text-xs font-medium hover:opacity-90 transition-opacity"
        >
          {fa ? "ادامه به امتیازدهی و ثبت نهایی" : "Continue to Ratings & Submit"}
        </button>
      )}
    </div>
  );

  const surveyFieldsSection = (
    <div className={compact ? "space-y-4" : "space-y-6"}>
      {!compact && (
        <h3 className="text-sm font-semibold text-foreground">
          {fa ? "۲. ارزیابی مسیرهای ثبت‌نام و پیشنهاد اصلاح" : "2. Registration Pathway Evaluation"}
        </h3>
      )}

      {/* Ratings */}
      <div
        className={`rounded-lg border border-border bg-background ${
          compact ? "space-y-3 p-3.5" : "space-y-4 p-4 sm:p-5"
        }`}
      >
        <RatingRow
          label={fa ? "سهولت کلی کار با آکادمی" : "Overall ease of navigation"}
          value={easeRating}
          onChange={setEaseRating}
          lang={lang}
          compact={compact}
        />
        <RatingRow
          label={fa ? "شفافیت مسیر ثبت‌نام" : "Registration flow clarity"}
          value={registrationClarity}
          onChange={setRegistrationClarity}
          lang={lang}
          compact={compact}
        />
        <RatingRow
          label={fa ? "وضوح انتخاب نوبت / اسلات استودیو" : "Cohort & studio slot clarity"}
          value={scheduleSelectionClarity}
          onChange={setScheduleSelectionClarity}
          lang={lang}
          compact={compact}
        />
        <RatingRow
          label={fa ? "مفید بودن تور معرفی (اختیاری)" : "Helpful tour (optional)"}
          value={tourHelpful ?? 0}
          onChange={(v) => setTourHelpful(v)}
          lang={lang}
          compact={compact}
        />
      </div>

      {/* Preferred Registration Pathway */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-foreground">
          {fa ? "کدام مسیر ثبت‌نام برایتان راحت‌تر بود؟" : "Which registration path felt clearest?"}
        </label>
        <div className={`grid gap-1.5 ${compact ? "grid-cols-1" : "sm:grid-cols-2 gap-2"}`}>
          {PREFERRED_PATH_OPTIONS.map((opt) => {
            const selected = preferredPath === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPreferredPath(opt.id)}
                className={`rounded-md border px-3 py-2 text-start text-xs leading-relaxed transition-colors ${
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
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-foreground">
          {fa
            ? "موانع یا ابهام‌های مسیر ثبت‌نام (چند انتخاب مجاز)"
            : "Observed friction points (multi-select)"}
        </label>
        <div className={`grid gap-1.5 ${compact ? "grid-cols-1" : "sm:grid-cols-2 gap-2"}`}>
          {REGISTRATION_FRICTION_OPTIONS.map((opt) => {
            const active = frictionPoints.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleFriction(opt.id)}
                className={`flex items-start gap-2 rounded-md border px-3 py-2 text-start text-xs transition-colors ${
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
      <div className="space-y-2.5">
        <div>
          <label htmlFor={compact ? "popup-confusing-step" : "confusing-step"} className="block text-xs font-medium text-foreground mb-1">
            {fa ? "بخش دارای ابهام (اختیاری)" : "Most confusing step (optional)"}
          </label>
          <input
            id={compact ? "popup-confusing-step" : "confusing-step"}
            type="text"
            maxLength={200}
            value={mostConfusingStep}
            onChange={(e) => setMostConfusingStep(e.target.value)}
            placeholder={
              fa
                ? "مثلاً: انتخاب اسلات استودیو، پیام خطای پیام‌رسان..."
                : "e.g., Time slot picker, social handle requirement..."
            }
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs sm:text-sm outline-none focus:border-foreground"
          />
        </div>

        <div>
          <label htmlFor={compact ? "popup-qa-suggestions" : "qa-suggestions"} className="block text-xs font-medium text-foreground mb-1">
            {fa ? "پیشنهاد بهینه‌سازی ثبت‌نام" : "Optimization suggestions"}
          </label>
          <textarea
            id={compact ? "popup-qa-suggestions" : "qa-suggestions"}
            rows={compact ? 3 : 4}
            maxLength={2000}
            value={suggestions}
            onChange={(e) => setSuggestions(e.target.value)}
            placeholder={
              fa
                ? "هر نکته‌ای که مسیر ثبت‌نام را ساده‌تر و سریع‌تر می‌کند بنویسید..."
                : "Share any changes that would make enrollment faster or clearer..."
            }
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs sm:text-sm outline-none focus:border-foreground"
          />
        </div>
      </div>

      {/* Optional tester info */}
      <div className={`grid gap-2.5 pt-0.5 ${compact ? "grid-cols-1 sm:grid-cols-3" : "sm:grid-cols-3"}`}>
        <div>
          <label htmlFor={compact ? "popup-tester-role" : "tester-role"} className="block text-[11px] font-medium text-muted-foreground mb-1">
            {fa ? "نقش شما" : "Your role"}
          </label>
          <select
            id={compact ? "popup-tester-role" : "tester-role"}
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
          <label htmlFor={compact ? "popup-tester-name" : "tester-name"} className="block text-[11px] font-medium text-muted-foreground mb-1">
            {fa ? "نام (اختیاری)" : "Name (optional)"}
          </label>
          <input
            id={compact ? "popup-tester-name" : "tester-name"}
            type="text"
            maxLength={120}
            value={testerName}
            onChange={(e) => setTesterName(e.target.value)}
            placeholder={fa ? "ناشناس" : "Anonymous"}
            className="w-full rounded-md border border-border bg-background px-2.5 py-2 text-xs outline-none focus:border-foreground"
          />
        </div>

        <div>
          <label htmlFor={compact ? "popup-tester-contact" : "tester-contact"} className="block text-[11px] font-medium text-muted-foreground mb-1">
            {fa ? "تلگرام / شماره" : "Contact (opt.)"}
          </label>
          <input
            id={compact ? "popup-tester-contact" : "tester-contact"}
            type="text"
            maxLength={120}
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            placeholder={fa ? "@handle یا موبایل" : "@handle or email"}
            className="w-full rounded-md border border-border bg-background px-2.5 py-2 text-xs outline-none focus:border-foreground"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className={`w-full inline-flex items-center justify-center gap-2 rounded-md bg-foreground text-background px-5 font-medium hover:opacity-90 disabled:opacity-60 transition-opacity ${
          compact ? "min-h-[42px] text-xs" : "min-h-[48px] text-sm"
        }`}
      >
        {submitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
        <span>
          {fa ? "ثبت چک‌لیست تست و ارسال نظرسنجی" : "Submit Test Checklist & Survey"}
        </span>
      </button>
    </div>
  );

  if (compact) {
    return (
      <form onSubmit={handleSubmitSurvey} className="space-y-4">
        <div
          className="grid grid-cols-2 gap-1 rounded-md border border-border bg-secondary/40 p-1"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={compactTab === "checklist"}
            onClick={() => setCompactTab("checklist")}
            className={`rounded px-2.5 py-1.5 text-xs font-medium transition-colors tabular-nums ${
              compactTab === "checklist"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {fa
              ? `چک‌لیست (${localeNumber(lang, checkedIds.length)}/${localeNumber(lang, totalChecklist)})`
              : `Checklist (${checkedIds.length}/${totalChecklist})`}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={compactTab === "survey"}
            onClick={() => setCompactTab("survey")}
            className={`rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
              compactTab === "survey"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {fa ? "امتیاز و ارسال" : "Survey & Submit"}
          </button>
        </div>

        {compactTab === "checklist" ? checklistSection : surveyFieldsSection}
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSubmitSurvey}
      className="grid lg:grid-cols-[0.95fr_1.05fr] gap-8 lg:gap-10"
    >
      {checklistSection}
      {surveyFieldsSection}
    </form>
  );
}

function RatingRow({
  label,
  value,
  onChange,
  lang,
  compact = false,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
  lang: "fa" | "en";
  compact?: boolean;
}) {
  const fa = lang === "fa";
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className={`${compact ? "text-[11px]" : "text-xs"} font-medium text-foreground`}>
        {label}
      </span>
      <div className="flex items-center gap-1" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((score) => {
          const active = value === score;
          return (
            <button
              key={score}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(score)}
              className={`grid place-items-center rounded-md border font-mono tabular-nums transition-colors ${
                compact ? "size-7 text-[11px]" : "size-8 text-xs"
              } ${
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
