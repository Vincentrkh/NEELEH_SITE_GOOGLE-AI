"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, MessageSquare } from "lucide-react";
import { useLang } from "@/components/language-provider";
import { trackClientEvent } from "@/lib/track-client";

/**
 * Compact mobile-only bottom conversion bar (52px high — well within <15% sticky height limits).
 * Hidden on registration/login/dashboard pages where dedicated forms are already full-focus.
 */
export function MobileStickyCta() {
  const pathname = usePathname() || "/";
  const { lang, isRTL } = useLang();
  const fa = lang === "fa";

  const isCourseDetail = /^\/courses\/[^/]+\/?$/.test(pathname);
  const isCoursesCatalog = /^\/courses\/?$/.test(pathname);

  if (
    isCourseDetail ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/panel") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register")
  ) {
    return null;
  }

  return (
    <div
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      role="region"
      aria-label={fa ? "دسترسی سریع ثبت‌نام و مشاوره" : "Quick registration bar"}
    >
      <div className="mx-auto flex h-[52px] max-w-lg items-center gap-2 px-3">
        <Link
          href={isCoursesCatalog ? "/register/" : "/courses/"}
          onClick={() =>
            trackClientEvent("cta_click", {
              label: isCoursesCatalog ? "mobile_sticky_general_register" : "mobile_sticky_courses",
              lang,
            })
          }
          className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-foreground text-background px-3 text-xs font-medium whitespace-nowrap hover:opacity-90 transition-opacity"
        >
          <span>
            {isCoursesCatalog
              ? fa
                ? "ثبت‌نام بدون انتخاب دوره"
                : "Register without course"
              : fa
                ? "ثبت‌نام و کاتالوگ دوره‌ها"
                : "Browse & Enroll"}
          </span>
          <ArrowUpRight className={`size-3.5 shrink-0 ${isRTL ? "-scale-x-100" : ""}`} aria-hidden />
        </Link>
        <Link
          href="/contact/"
          onClick={() =>
            trackClientEvent("cta_click", { label: "mobile_sticky_contact", lang })
          }
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-border bg-card px-3.5 text-xs font-medium text-foreground whitespace-nowrap hover:bg-secondary transition-colors"
        >
          <MessageSquare className="size-3.5 shrink-0" aria-hidden />
          <span>{fa ? "مشاوره" : "Advise"}</span>
        </Link>
      </div>
    </div>
  );
}
