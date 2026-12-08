"use client";

export type ClientTrackEventName =
  | "cta_click"
  | "form_submit"
  | "course_view"
  | "pdf_download"
  | "b2b_lead"
  | "language_switch";

function normalizeEventPath(raw?: string): string {
  if (raw && raw.startsWith("/")) return raw.slice(0, 240);
  if (typeof window !== "undefined") {
    return window.location.pathname || "/";
  }
  return "/";
}

/**
 * Lightweight non-blocking conversion & funnel telemetry emitter backed by /api/analytics/track/.
 * Respects privacy and never blocks user navigation.
 */
export function trackClientEvent(
  eventName: ClientTrackEventName,
  options?: {
    label?: string;
    path?: string;
    lang?: "fa" | "en";
    meta?: Record<string, string | number | boolean>;
  },
): void {
  if (typeof window === "undefined") return;

  let sessionKey: string | null = null;
  try {
    sessionKey = sessionStorage.getItem("neeleh_visit_sid");
  } catch {
    sessionKey = null;
  }

  const w = window.innerWidth;
  const deviceType = w < 768 ? "mobile" : w < 1024 ? "tablet" : "desktop";
  const resolvedLang =
    options?.lang ?? (document.documentElement.lang === "en" ? "en" : "fa");

  const payload = JSON.stringify({
    type: "event",
    eventName,
    label: (options?.label ?? "").slice(0, 120),
    path: normalizeEventPath(options?.path),
    meta: options?.meta ?? undefined,
    sessionKey: sessionKey && /^[a-zA-Z0-9_-]{6,64}$/.test(sessionKey) ? sessionKey : null,
    deviceType,
    lang: resolvedLang,
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/analytics/track/", blob)) return;
    }
  } catch {
    /* fallback */
  }

  fetch("/api/analytics/track/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {});
}
