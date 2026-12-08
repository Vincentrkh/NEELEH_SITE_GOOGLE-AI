"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useLang } from "@/components/language-provider";

const SID_STORAGE_KEY = "neeleh_visit_sid";
const PREV_PATH_STORAGE_KEY = "neeleh_prev_path";

let lastTrackedPath = "";
let lastTrackedAt = 0;

function getOrCreateSessionKey(): string {
  try {
    const existing = sessionStorage.getItem(SID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,64}$/.test(existing)) return existing;
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    const id = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    sessionStorage.setItem(SID_STORAGE_KEY, id);
    return id;
  } catch {
    return `v_${Date.now().toString(36)}`;
  }
}

function detectDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

function normalizeClientPath(raw: string): string {
  const clean = raw.split(/[?#]/)[0] || "/";
  if (clean.length > 1 && !clean.endsWith("/")) return `${clean}/`;
  return clean;
}

export function VisitTracker() {
  const pathname = usePathname();
  const { lang } = useLang();
  const initialMountRef = useRef(true);

  useEffect(() => {
    if (!pathname) return;
    const normalized = normalizeClientPath(pathname);

    if (
      normalized === "/dashboard/" ||
      normalized.startsWith("/dashboard/") ||
      normalized.startsWith("/api/") ||
      normalized.startsWith("/_next/")
    ) {
      return;
    }

    const now = Date.now();
    if (lastTrackedPath === normalized && now - lastTrackedAt < 1800) {
      return;
    }
    lastTrackedPath = normalized;
    lastTrackedAt = now;

    let fromPath: string | null = null;
    try {
      const storedPrev = sessionStorage.getItem(PREV_PATH_STORAGE_KEY);
      if (storedPrev && storedPrev !== normalized) {
        fromPath = storedPrev;
      }
      sessionStorage.setItem(PREV_PATH_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage access restrictions
    }

    const referrerUrl =
      initialMountRef.current && typeof document !== "undefined" && document.referrer
        ? document.referrer
        : null;
    initialMountRef.current = false;

    const payload = JSON.stringify({
      path: normalized,
      fromPath,
      referrerUrl,
      sessionKey: getOrCreateSessionKey(),
      deviceType: detectDeviceType(),
      lang: lang === "en" ? "en" : "fa",
    });

    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        const ok = navigator.sendBeacon("/api/analytics/track/", blob);
        if (ok) return;
      }
    } catch {
      // Fallback to fetch below
    }

    fetch("/api/analytics/track/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }, [pathname, lang]);

  return null;
}
