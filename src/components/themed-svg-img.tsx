"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "@/components/theme-provider";

const ADAPTIVE_SVG_PATH = /^\/images\/(?:(?:posts|courses)\/[a-z0-9-]+\.svg|tier-[a-z-]+\.svg)$/;

function subscribeHtmlTheme(callback: () => void) {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getHtmlThemeSnapshot(): "dark" | "light" {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerSnapshot(): null {
  return null;
}

type ThemedSvgImgProps = {
  src: string;
  alt: string;
  className?: string;
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
};

export function ThemedSvgImg({
  src,
  alt,
  className,
  referrerPolicy,
}: ThemedSvgImgProps) {
  const { resolvedTheme } = useTheme();
  const htmlTheme = useSyncExternalStore(
    subscribeHtmlTheme,
    getHtmlThemeSnapshot,
    getServerSnapshot,
  );

  const isAdaptive = ADAPTIVE_SVG_PATH.test(src);
  const activeTheme =
    htmlTheme ?? (resolvedTheme === "dark" ? "dark" : "light");

  const finalSrc =
    htmlTheme !== null && isAdaptive
      ? `/api/themed-svg/?src=${encodeURIComponent(src)}&theme=${activeTheme}`
      : src;

  return (
    <img
      src={finalSrc}
      alt={alt}
      className={className}
      referrerPolicy={referrerPolicy}
    />
  );
}
