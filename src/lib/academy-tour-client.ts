"use client";

import {
  ACADEMY_TOUR_STEPS,
  ACADEMY_TOUR_STORAGE_KEY,
  ACADEMY_TOUR_SYNC_EVENT,
} from "@/lib/academy-tour-feedback";

export type AcademyTourClientState = {
  active: boolean;
  stepIndex: number;
  completedStepIds: string[];
  checkedChecklistIds: string[];
  dismissedLauncher: boolean;
};

const DEFAULT_STATE: AcademyTourClientState = {
  active: false,
  stepIndex: 0,
  completedStepIds: [],
  checkedChecklistIds: [],
  dismissedLauncher: false,
};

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
