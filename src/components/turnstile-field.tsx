"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/language-provider";
import { isValidTurnstileKey } from "@/lib/security";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
          language?: string;
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const RAW_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
const SITE_KEY = isValidTurnstileKey(RAW_SITE_KEY) ? RAW_SITE_KEY : "";

/**
 * Renders the Cloudflare Turnstile widget automatically when a valid NEXT_PUBLIC_TURNSTILE_SITE_KEY is configured.
 * Renders nothing in local/preview environments where the key is unset or invalid.
 */
export function TurnstileField({
  onToken,
}: {
  onToken: (token: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [failed, setFailed] = useState(false);
  const { lang } = useLang();

  useEffect(() => {
    if (!SITE_KEY || failed) return;
    let active = true;

    const handleFailure = () => {
      if (!active) return;
      onToken("");
      setFailed(true);
    };

    const mountWidget = () => {
      if (!active || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          /* ignore */
        }
      }
      try {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: SITE_KEY,
          theme: "auto",
          language: lang === "fa" ? "fa" : "en",
          callback: (token) => onToken(token),
          "expired-callback": () => onToken(""),
          "error-callback": handleFailure,
        });
      } catch {
        handleFailure();
      }
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]',
      );
      if (existingScript) {
        existingScript.addEventListener("load", mountWidget, { once: true });
        existingScript.addEventListener("error", handleFailure, { once: true });
      } else {
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.addEventListener("load", mountWidget, { once: true });
        script.addEventListener("error", handleFailure, { once: true });
        document.head.appendChild(script);
      }
    }

    return () => {
      active = false;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          /* ignore */
        }
      }
    };
  }, [failed, lang, onToken]);

  if (!SITE_KEY || failed) return null;

  return (
    <div className="pt-1">
      <div ref={containerRef} className="min-h-[65px]" />
    </div>
  );
}
