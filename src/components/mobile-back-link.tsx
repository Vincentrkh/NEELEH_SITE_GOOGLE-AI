"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

/**
 * Mobile toolbar back action: navigates back in browser history when coming
 * from another page on the same origin, otherwise falls back cleanly via <Link>.
 */
export function MobileBackLink({
  fallbackHref,
  label,
  className = "",
}: {
  fallbackHref: string;
  label: string;
  className?: string;
}) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    try {
      const hasExternalReferrer =
        Boolean(document.referrer) &&
        new URL(document.referrer).origin !== window.location.origin;

      if (window.history.length > 1 && !hasExternalReferrer) {
        e.preventDefault();
        router.back();
      }
    } catch {
      // Fall through to standard <Link> navigation
    }
  };

  return (
    <Link href={fallbackHref} onClick={handleClick} className={className}>
      <ArrowLeft className="size-[18px] rtl:-scale-x-100" strokeWidth={1.85} aria-hidden />
      <span className="text-[10px] leading-none font-medium whitespace-nowrap">{label}</span>
    </Link>
  );
}
