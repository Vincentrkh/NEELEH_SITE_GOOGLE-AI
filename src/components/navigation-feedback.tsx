"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useLang } from "@/components/language-provider";

type NavPhase = "idle" | "loading" | "finishing";

function isEligibleInternalLink(anchor: HTMLAnchorElement, event: MouseEvent): boolean {
  if (event.defaultPrevented) return false;
  if (event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (anchor.hasAttribute("data-no-nav-loader")) return false;
  if (anchor.hasAttribute("download")) return false;

  const target = anchor.getAttribute("target");
  if (target && target !== "_self") return false;

  const rawHref = anchor.getAttribute("href");
  if (!rawHref || rawHref.startsWith("#")) return false;
  if (/^(mailto:|tel:|javascript:|blob:|data:)/i.test(rawHref)) return false;

  let url: URL;
  try {
    url = new URL(anchor.href, window.location.href);
  } catch {
    return false;
  }

  if (url.origin !== window.location.origin) return false;
  if (url.pathname.startsWith("/api/")) return false;

  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
  const nextPath = url.pathname.replace(/\/+$/, "") || "/";
  if (currentPath === nextPath && url.search === window.location.search) {
    return false;
  }

  return true;
}

export function NavigationFeedback() {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams?.toString() ?? ""}`;
  const { lang } = useLang();
  const fa = lang === "fa";

  const [phase, setPhase] = useState<NavPhase>("idle");
  const [progress, setProgress] = useState(0);

  const pendingAnchorRef = useRef<HTMLAnchorElement | null>(null);
  const trickleTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const prevRouteKeyRef = useRef(routeKey);

  const clearTimers = useCallback(() => {
    if (trickleTimerRef.current !== null) {
      window.clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
  }, []);

  const clearPendingDom = useCallback(() => {
    delete document.documentElement.dataset.navigating;
    if (pendingAnchorRef.current) {
      pendingAnchorRef.current.removeAttribute("data-nav-pending");
      pendingAnchorRef.current.removeAttribute("aria-busy");
      pendingAnchorRef.current = null;
    }
  }, []);

  const completeNavigation = useCallback(() => {
    clearTimers();
    clearPendingDom();
    setPhase((prev) => {
      if (prev === "idle") return "idle";
      setProgress(1);
      finishTimerRef.current = window.setTimeout(() => {
        setPhase("idle");
        setProgress(0);
      }, 220);
      return "finishing";
    });
  }, [clearPendingDom, clearTimers]);

  const startNavigation = useCallback(
    (anchor: HTMLAnchorElement | null) => {
      clearTimers();
      clearPendingDom();

      document.documentElement.dataset.navigating = "true";
      if (anchor) {
        anchor.setAttribute("data-nav-pending", "true");
        anchor.setAttribute("aria-busy", "true");
        pendingAnchorRef.current = anchor;
      }

      setPhase("loading");
      setProgress(0.22);

      trickleTimerRef.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 0.9) return prev;
          const step = prev < 0.5 ? 0.14 : prev < 0.75 ? 0.07 : 0.025;
          return Math.min(0.92, prev + step);
        });
      }, 240);

      // Fail-safe reset in case a navigation gets aborted or stays on page
      safetyTimerRef.current = window.setTimeout(() => {
        completeNavigation();
      }, 12000);
    },
    [clearPendingDom, clearTimers, completeNavigation],
  );

  // Complete navigation whenever Next.js App Router commits the new URL
  useEffect(() => {
    if (prevRouteKeyRef.current !== routeKey) {
      prevRouteKeyRef.current = routeKey;
      const t = window.setTimeout(() => {
        completeNavigation();
      }, 0);
      return () => window.clearTimeout(t);
    }
  }, [routeKey, completeNavigation]);

  // Capture internal link clicks globally across header, cards, menus, and footers
  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (!isEligibleInternalLink(anchor, event)) return;
      startNavigation(anchor);
    };

    const onPopState = () => {
      startNavigation(null);
    };

    const onPageHide = () => {
      clearTimers();
      clearPendingDom();
      setPhase("idle");
      setProgress(0);
    };

    document.addEventListener("click", onDocumentClick, true);
    window.addEventListener("popstate", onPopState);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      document.removeEventListener("click", onDocumentClick, true);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("pagehide", onPageHide);
      clearTimers();
      clearPendingDom();
    };
  }, [clearPendingDom, clearTimers, startNavigation]);

  if (phase === "idle") return null;

  return (
    <>
      {/* Top edge determinate/trickle progress bar */}
      <div
        aria-hidden="true"
        className={`fixed top-0 inset-x-0 z-[9999] h-[3px] pointer-events-none transition-opacity duration-200 ${
          phase === "finishing" ? "opacity-0" : "opacity-100"
        }`}
      >
        <div
          className="h-full w-full origin-left rtl:origin-right bg-[#D92B2B] shadow-[0_0_8px_rgba(217,43,43,0.45)] transition-transform duration-200 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* Subtle top-center pending indicator while target page loads */}
      {phase === "loading" && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[62px] inset-x-0 z-[9998] flex justify-center pointer-events-none px-4"
        >
          <div className="inline-flex items-center gap-2 rounded-md border border-border bg-background/95 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-foreground shadow-md">
            <Loader2 className="size-3.5 animate-spin text-[#D92B2B] shrink-0" aria-hidden="true" />
            <span>{fa ? "در حال باز کردن صفحه..." : "Opening page..."}</span>
          </div>
        </div>
      )}
    </>
  );
}
