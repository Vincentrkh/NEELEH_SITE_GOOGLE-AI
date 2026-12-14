"use client";

import {
  ACADEMY_TOUR_STEPS,
  ACADEMY_TOUR_STORAGE_KEY,
  ACADEMY_TOUR_SYNC_EVENT,
} from "@/lib/academy-tour-feedback";

export type PopupPosition = {
  x: number;
  y: number;
};

export type AcademyTourClientState = {
  active: boolean;
  stepIndex: number;
  completedStepIds: string[];
  checkedChecklistIds: string[];
  dismissedLauncher: boolean;
  surveyOpen: boolean;
  surveyMinimized: boolean;
  surveyPos: PopupPosition | null;
};

const DEFAULT_STATE: AcademyTourClientState = {
  active: false,
  stepIndex: 0,
  completedStepIds: [],
  checkedChecklistIds: [],
  dismissedLauncher: false,
  surveyOpen: false,
  surveyMinimized: false,
  surveyPos: null,
};

function parsePosition(raw: unknown): PopupPosition | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.x !== "number" || typeof obj.y !== "number") return null;
  if (!Number.isFinite(obj.x) || !Number.isFinite(obj.y)) return null;
  return { x: obj.x, y: obj.y };
}

export function readAcademyTourState(): AcademyTourClientState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(ACADEMY_TOUR_STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AcademyTourClientState>;
    const maxStep = Math.max(0, ACADEMY_TOUR_STEPS.length - 1);
    const stepIndex =
      typeof parsed.stepIndex === "number" &&
      Number.isInteger(parsed.stepIndex) &&
      parsed.stepIndex >= 0 &&
      parsed.stepIndex <= maxStep
        ? parsed.stepIndex
        : 0;
    return {
      active: Boolean(parsed.active),
      stepIndex,
      completedStepIds: Array.isArray(parsed.completedStepIds)
        ? parsed.completedStepIds.filter((x): x is string => typeof x === "string")
        : [],
      checkedChecklistIds: Array.isArray(parsed.checkedChecklistIds)
        ? parsed.checkedChecklistIds.filter((x): x is string => typeof x === "string")
        : [],
      dismissedLauncher: Boolean(parsed.dismissedLauncher),
      surveyOpen: Boolean(parsed.surveyOpen),
      surveyMinimized: Boolean(parsed.surveyMinimized),
      surveyPos: parsePosition(parsed.surveyPos),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function writeAcademyTourState(
  updater:
    | AcademyTourClientState
    | ((prev: AcademyTourClientState) => AcademyTourClientState),
): AcademyTourClientState {
  const prev = readAcademyTourState();
  const next = typeof updater === "function" ? updater(prev) : updater;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ACADEMY_TOUR_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(ACADEMY_TOUR_SYNC_EVENT, { detail: next }));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

const SURVEY_SESSION_DISMISS_KEY = "neeleh-academy-survey-session-dismissed";

export function isSurveyDismissedInSession(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(SURVEY_SESSION_DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

export function startAcademyTour(stepIdOrIndex?: string | number): AcademyTourClientState {
  let targetIndex = 0;
  if (typeof stepIdOrIndex === "number") {
    targetIndex = Math.max(0, Math.min(ACADEMY_TOUR_STEPS.length - 1, stepIdOrIndex));
  } else if (typeof stepIdOrIndex === "string") {
    const found = ACADEMY_TOUR_STEPS.findIndex((s) => s.id === stepIdOrIndex);
    targetIndex = found >= 0 ? found : 0;
  }

  return writeAcademyTourState((prev) => ({
    ...prev,
    active: true,
    dismissedLauncher: false,
    stepIndex: targetIndex,
  }));
}

export function openAcademySurvey(): AcademyTourClientState {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(SURVEY_SESSION_DISMISS_KEY);
    } catch {
      // ignore storage errors
    }
  }
  return writeAcademyTourState((prev) => ({
    ...prev,
    surveyOpen: true,
    surveyMinimized: false,
    dismissedLauncher: false,
  }));
}

export function closeAcademySurvey(): AcademyTourClientState {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(SURVEY_SESSION_DISMISS_KEY, "1");
    } catch {
      // ignore storage errors
    }
  }
  return writeAcademyTourState((prev) => ({
    ...prev,
    surveyOpen: false,
  }));
}

export function setAcademySurveyMinimized(minimized: boolean): AcademyTourClientState {
  return writeAcademyTourState((prev) => ({
    ...prev,
    surveyMinimized: minimized,
  }));
}

export function setAcademySurveyPosition(pos: PopupPosition | null): AcademyTourClientState {
  return writeAcademyTourState((prev) => ({
    ...prev,
    surveyPos: pos,
  }));
}

export function toggleAcademyChecklistItem(
  itemId: string,
  forceChecked?: boolean,
): AcademyTourClientState {
  return writeAcademyTourState((prev) => {
    const exists = prev.checkedChecklistIds.includes(itemId);
    const shouldCheck = forceChecked !== undefined ? forceChecked : !exists;
    const nextIds = shouldCheck
      ? exists
        ? prev.checkedChecklistIds
        : [...prev.checkedChecklistIds, itemId]
      : prev.checkedChecklistIds.filter((x) => x !== itemId);
    return {
      ...prev,
      checkedChecklistIds: nextIds,
    };
  });
}

export function getOrCreateSessionKey(): string {
  if (typeof window === "undefined") return "ssr";
  const key = "neeleh-session-key";
  try {
    let existing = window.localStorage.getItem(key);
    if (!existing) {
      existing =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(key, existing);
    }
    return existing;
  } catch {
    return "anon";
  }
}

export function detectDeviceKind(): "desktop" | "mobile" | "tablet" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}
