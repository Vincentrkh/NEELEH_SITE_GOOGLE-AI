"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  ExternalLink,
  RotateCcw,
  X,
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { useSkin } from "@/components/skin-provider";
import {
  ACADEMY_TEST_CHECKLIST_ITEMS,
  ACADEMY_TOUR_STEPS,
  ACADEMY_TOUR_SYNC_EVENT,
} from "@/lib/academy-tour-feedback";
import {
  isSurveyDismissedInSession,
  openAcademySurvey,
  readAcademyTourState,
  startAcademyTour,
  toggleAcademyChecklistItem,
  writeAcademyTourState,
  type AcademyTourClientState,
} from "@/lib/academy-tour-client";
import { AcademySurveyPopup } from "@/components/academy-survey-popup";
import { localeNumber } from "@/lib/format";
import { trackClientEvent } from "@/lib/track-client";

const EXCLUDED_PREFIXES = [
  "/dashboard",
  "/panel",
  "/portfolio",
  "/tool-bank",
  "/install",
  "/verify",
];

function normalizePath(p: string): string {
  const clean = p.replace(/\/+$/, "");
  return clean || "/";
}

export function AcademyTourWidget() {
  const { skin } = useSkin();
  const { lang, isRTL } = useLang();
  const pathname = usePathname() || "/";
  const router = useRouter();
  const fa = lang === "fa";

  const isExcluded = EXCLUDED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isAcademy = skin === "neeleh";

  const [mounted, setMounted] = React.useState(false);
  const [state, setState] = React.useState<AcademyTourClientState>(() =>
    readAcademyTourState(),
  );

  React.useEffect(() => {
    setMounted(true);
    setState(readAcademyTourState());

    let autoTimer: ReturnType<typeof setTimeout> | undefined;
    if (
      isAcademy &&
      !isExcluded &&
      !pathname.startsWith("/tour") &&
      !isSurveyDismissedInSession()
    ) {
      const delay = pathname === "/" ? 380 : 120;
      autoTimer = setTimeout(() => {
        const current = readAcademyTourState();
        if (!current.surveyOpen && !isSurveyDismissedInSession()) {
          setState(openAcademySurvey());
        }
      }, delay);
    }

    const onSync = (ev: Event) => {
      const detail = (ev as CustomEvent<AcademyTourClientState>).detail;
      if (detail) {
        setState(detail);
      } else {
        setState(readAcademyTourState());
      }
    };
    const onStorage = () => setState(readAcademyTourState());
    window.addEventListener(ACADEMY_TOUR_SYNC_EVENT, onSync);
    window.addEventListener("storage", onStorage);
    return () => {
      if (autoTimer) clearTimeout(autoTimer);
      window.removeEventListener(ACADEMY_TOUR_SYNC_EVENT, onSync);
      window.removeEventListener("storage", onStorage);
    };
  }, [isAcademy, isExcluded, pathname]);

  const currentStep = ACADEMY_TOUR_STEPS[state.stepIndex] ?? ACADEMY_TOUR_STEPS[0];
  const isOnStepRoute = normalizePath(pathname) === normalizePath(currentStep.route);

  // Highlight target section while tour is active and user is on the matching route
  React.useEffect(() => {
    if (!mounted || !isAcademy || isExcluded || !state.active || !isOnStepRoute) {
      return;
    }
    if (!currentStep.anchorSelector) return;

    const el = document.querySelector<HTMLElement>(currentStep.anchorSelector);
    if (!el) return;

    const highlightClasses = [
      "ring-2",
      "ring-foreground/35",
      "ring-offset-4",
      "ring-offset-background",
      "rounded-lg",
      "transition-shadow",
    ];
    el.classList.add(...highlightClasses);

    if (currentStep.route !== "/") {
      const rect = el.getBoundingClientRect();
      if (rect.top < 70 || rect.top > window.innerHeight * 0.65) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    return () => {
      el.classList.remove(...highlightClasses);
    };
  }, [mounted, isAcademy, isExcluded, state.active, isOnStepRoute, currentStep]);

  if (!mounted || !isAcademy || isExcluded) {
    return null;
  }

  const totalSteps = ACADEMY_TOUR_STEPS.length;
  const totalChecklist = ACADEMY_TEST_CHECKLIST_ITEMS.length;
  const checkedCount = state.checkedChecklistIds.length;
  const isChecklistDoneForStep = currentStep.checklistItemId
    ? state.checkedChecklistIds.includes(currentStep.checklistItemId)
    : false;

  const progressPct = Math.round(((state.stepIndex + 1) / totalSteps) * 100);

  function goToStep(nextIndex: number) {
    const clamped = Math.max(0, Math.min(totalSteps - 1, nextIndex));
    const nextStep = ACADEMY_TOUR_STEPS[clamped];
    writeAcademyTourState((prev) => ({
      ...prev,
      active: true,
      stepIndex: clamped,
      completedStepIds: prev.completedStepIds.includes(currentStep.id)
        ? prev.completedStepIds
        : [...prev.completedStepIds, currentStep.id],
    }));
    if (normalizePath(pathname) !== normalizePath(nextStep.route)) {
      router.push(nextStep.route);
    }
  }

  function handleMarkTestedAndContinue() {
    if (currentStep.checklistItemId && !isChecklistDoneForStep) {
      toggleAcademyChecklistItem(currentStep.checklistItemId, true);
    }
    if (state.stepIndex < totalSteps - 1) {
      goToStep(state.stepIndex + 1);
    } else {
      writeAcademyTourState((prev) => ({
        ...prev,
        active: false,
        completedStepIds: prev.completedStepIds.includes(currentStep.id)
          ? prev.completedStepIds
          : [...prev.completedStepIds, currentStep.id],
      }));
      openAcademySurvey();
    }
  }

  // Closed state: compact desktop launcher only (mobile stays uncluttered above MobileStickyCta; mobile users access via /tour links in hero/footer)
  if (!state.active) {
    return (
      <>
        <AcademySurveyPopup state={state} />
        {!state.dismissedLauncher && !pathname.startsWith("/tour") && !state.surveyOpen && (
          <div
            className="hidden md:flex fixed bottom-5 start-5 z-40 items-center rounded-lg border border-border bg-card/95 backdrop-blur-md shadow-lg"
            role="region"
            aria-label={fa ? "تور معرفی و فرم تست آکادمی" : "Academy tour & QA survey"}
          >
            <button
              type="button"
              onClick={() => {
                trackClientEvent("cta_click", { label: "academy_tour_launcher", lang });
                startAcademyTour(state.stepIndex);
                if (normalizePath(pathname) !== normalizePath(currentStep.route)) {
                  router.push(currentStep.route);
                }
              }}
              className="flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-foreground hover:bg-secondary/60 transition-colors rounded-s-lg"
            >
              <Compass className="size-4 shrink-0" aria-hidden />
              <span>{fa ? "تور مسیرهای ثبت‌نام" : "Registration Tour"}</span>
              <span aria-hidden className="text-muted-foreground">·</span>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {localeNumber(lang, checkedCount)}/{localeNumber(lang, totalChecklist)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                trackClientEvent("cta_click", { label: "academy_survey_popup_open", lang });
                openAcademySurvey();
              }}
              className="flex items-center gap-1.5 border-s border-border px-3 py-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
            >
              <ClipboardCheck className="size-3.5 shrink-0" aria-hidden />
              <span>{fa ? "نظرسنجی تست" : "Test Survey"}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                writeAcademyTourState((prev) => ({ ...prev, dismissedLauncher: true }))
              }
              aria-label={fa ? "بستن میانبر تور" : "Dismiss tour shortcut"}
              className="grid size-8 place-items-center border-s border-border text-muted-foreground hover:text-foreground transition-colors rounded-e-lg"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
        )}
      </>
    );
  }

  const PrevIcon = isRTL ? ChevronRight : ChevronLeft;
  const NextIcon = isRTL ? ChevronLeft : ChevronRight;

  return (
    <>
      <AcademySurveyPopup state={state} />
      <aside
        role="dialog"
        aria-modal="false"
        aria-label={fa ? "تور تعاملی معرفی و ثبت‌نام آکادمی" : "Interactive Academy Tour"}
        className="fixed bottom-16 md:bottom-5 start-3 end-3 md:start-5 md:end-auto md:w-[430px] z-40 rounded-lg border border-border bg-card/98 backdrop-blur-md shadow-2xl overflow-hidden"
      >
        {/* Top progress hairline */}
        <div className="h-1 w-full bg-secondary">
          <div
            className="h-full bg-foreground transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="p-4 sm:p-5 space-y-3.5">
          {/* Meta & close row (Zero-pill typography) */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground min-w-0">
              <span className="font-mono font-medium text-foreground tabular-nums">
                {fa
                  ? `گام ${localeNumber(lang, state.stepIndex + 1)} از ${localeNumber(lang, totalSteps)}`
                  : `Step ${state.stepIndex + 1} of ${totalSteps}`}
              </span>
              <span aria-hidden>·</span>
              <span className="truncate">
                {fa ? currentStep.categoryFa : currentStep.categoryEn}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => goToStep(0)}
                title={fa ? "شروع از ابتدا" : "Restart tour"}
                aria-label={fa ? "شروع تور از ابتدا" : "Restart tour"}
                className="grid size-8 place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                <RotateCcw className="size-3.5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() =>
                  writeAcademyTourState((prev) => ({ ...prev, active: false }))
                }
                aria-label={fa ? "بستن تور" : "Close tour"}
                className="grid size-8 place-items-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          </div>

          {/* Title & Summary */}
          <div className="space-y-1.5">
            <h3 className="text-sm sm:text-base font-medium leading-snug text-foreground">
              {fa ? currentStep.titleFa : currentStep.titleEn}
            </h3>
            <p className="text-xs sm:text-[13px] leading-relaxed text-muted-foreground">
              {fa ? currentStep.summaryFa : currentStep.summaryEn}
            </p>
          </div>

          {/* Action hint + route jump if user navigated elsewhere */}
          <div className="rounded-md border border-border/80 bg-secondary/35 px-3 py-2.5 text-xs space-y-2">
            <div className="text-foreground/90 leading-relaxed">
              {fa ? currentStep.actionHintFa : currentStep.actionHintEn}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              {!isOnStepRoute ? (
                <button
                  type="button"
                  onClick={() => router.push(currentStep.route)}
                  className="inline-flex items-center gap-1.5 font-medium text-foreground underline underline-offset-4 hover:opacity-80"
                >
                  <ExternalLink className="size-3" aria-hidden />
                  <span>
                    {fa ? `مشاهده صفحه (${currentStep.route})` : `Open ${currentStep.route}`}
                  </span>
                </button>
              ) : (
                <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                  {fa ? "در صفحه هدف هستید" : "On target page"}
                </span>
              )}

              {currentStep.checklistItemId && (
                <button
                  type="button"
                  onClick={() =>
                    toggleAcademyChecklistItem(currentStep.checklistItemId!)
                  }
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    isChecklistDoneForStep
                      ? "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-border bg-background text-foreground hover:border-foreground"
                  }`}
                >
                  <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
                  <span>
                    {isChecklistDoneForStep
                      ? fa
                        ? "چک‌لیست تیک خورد"
                        : "Tested"
                      : fa
                        ? "تیک زدن چک‌لیست این بخش"
                        : "Mark tested"}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Step selector dots */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1" role="tablist" aria-label={fa ? "مراحل تور" : "Tour steps"}>
              {ACADEMY_TOUR_STEPS.map((step, idx) => {
                const active = idx === state.stepIndex;
                const done =
                  step.checklistItemId &&
                  state.checkedChecklistIds.includes(step.checklistItemId);
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={fa ? `مرحله ${localeNumber(lang, idx + 1)}: ${step.titleFa}` : `Step ${idx + 1}: ${step.titleEn}`}
                    onClick={() => goToStep(idx)}
                    className={`h-2 rounded-full transition-all ${
                      active
                        ? "w-6 bg-foreground"
                        : done
                          ? "w-2 bg-emerald-600/75 hover:bg-emerald-600"
                          : "w-2 bg-border hover:bg-muted-foreground"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                trackClientEvent("cta_click", { label: "academy_tour_open_survey_popup", lang });
                openAcademySurvey();
              }}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <ClipboardCheck className="size-3.5" aria-hidden />
              <span className="tabular-nums">
                {fa
                  ? `پاپ‌آپ نظرسنجی (${localeNumber(lang, checkedCount)}/${localeNumber(lang, totalChecklist)})`
                  : `Survey Popup (${checkedCount}/${totalChecklist})`}
              </span>
            </button>
          </div>

          {/* Navigation actions */}
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-border">
            <button
              type="button"
              disabled={state.stepIndex === 0}
              onClick={() => goToStep(state.stepIndex - 1)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium text-foreground hover:bg-secondary disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <PrevIcon className="size-3.5" aria-hidden />
              <span>{fa ? "قبلی" : "Prev"}</span>
            </button>

            <button
              type="button"
              onClick={handleMarkTestedAndContinue}
              className="flex-1 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-foreground text-background px-4 text-xs font-medium hover:opacity-90 transition-opacity"
            >
              <span>
                {state.stepIndex === totalSteps - 1
                  ? fa
                    ? "تکمیل تور و باز کردن پاپ‌آپ نظرسنجی"
                    : "Finish & Open Survey Popup"
                  : fa
                    ? "مرحله بعد"
                    : "Next step"}
              </span>
              <NextIcon className="size-3.5" aria-hidden />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
