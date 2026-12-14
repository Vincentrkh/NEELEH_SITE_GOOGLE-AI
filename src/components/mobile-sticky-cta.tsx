"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  Home,
  Layers,
  LayoutDashboard,
  MessageSquare,
  User,
  UserPlus,
  Wrench,
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { useSkin } from "@/components/skin-provider";
import { trackClientEvent } from "@/lib/track-client";
import type { PortalRole } from "@/lib/auth";

type TabItem = {
  href: string;
  labelFa: string;
  labelEn: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  match: (pathname: string) => boolean;
  trackLabel: string;
  accent?: boolean;
};

/**
 * Native mobile bottom tab bar (`md:hidden`).
 * Single fixed bottom bar (`60px` + safe area, <= 10% viewport height) with 5 thumb-friendly tabs.
 * Automatically adapts between Academy and Office skins, and hides on pages with dedicated sticky action bars or focused forms.
 */
export function MobileStickyCta({
  initialPortalRole,
}: {
  initialPortalRole?: PortalRole;
}) {
  const pathname = usePathname() || "/";
  const { lang } = useLang();
  const { skin } = useSkin();
  const fa = lang === "fa";
  const isOffice = skin === "tresmares";

  const [portalRole, setPortalRole] = React.useState<PortalRole>(initialPortalRole ?? "anon");

  React.useEffect(() => {
    if (initialPortalRole !== undefined) {
      setPortalRole(initialPortalRole);
    }
  }, [initialPortalRole]);

  React.useEffect(() => {
    let dead = false;
    const syncAuth = () => {
      fetch("/api/auth/me/", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (dead) return;
          const roles = (d?.user?.roles as string[] | undefined) ?? [];
          if (roles.includes("ADMIN") || roles.includes("EDITOR")) setPortalRole("staff");
          else if (d?.user) setPortalRole("student");
          else setPortalRole("anon");
        })
        .catch(() => {});
    };
    if (initialPortalRole === undefined) {
      syncAuth();
    }
    window.addEventListener("neeleh-auth-changed", syncAuth);
    return () => {
      dead = true;
      window.removeEventListener("neeleh-auth-changed", syncAuth);
    };
  }, [initialPortalRole]);

  const isCourseDetail = /^\/courses\/[^/]+\/?$/.test(pathname);

  if (
    isCourseDetail ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/panel") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register")
  ) {
    return null;
  }

  const portalHref =
    portalRole === "staff" ? "/dashboard/" : portalRole === "student" ? "/panel/" : "/login/";
  const portalLabelFa =
    portalRole === "staff" ? "مدیریت" : portalRole === "student" ? "پنل من" : "ورود";
  const portalLabelEn =
    portalRole === "staff" ? "Admin" : portalRole === "student" ? "Portal" : "Sign in";

  const tabs: TabItem[] = isOffice
    ? [
        {
          href: "/",
          labelFa: "خانه",
          labelEn: "Home",
          Icon: Home,
          match: (p) => p === "/",
          trackLabel: "mobile_tab_office_home",
        },
        {
          href: "/services/",
          labelFa: "خدمات",
          labelEn: "Services",
          Icon: Compass,
          match: (p) => p.startsWith("/services"),
          trackLabel: "mobile_tab_office_services",
        },
        {
          href: "/portfolio/",
          labelFa: "پرتفولیو",
          labelEn: "Portfolio",
          Icon: Layers,
          match: (p) => p.startsWith("/portfolio"),
          trackLabel: "mobile_tab_office_portfolio",
        },
        {
          href: "/tool-bank/",
          labelFa: "ابزارها",
          labelEn: "Tools",
          Icon: Wrench,
          match: (p) => p.startsWith("/tool-bank"),
          trackLabel: "mobile_tab_office_tools",
        },
        {
          href: "/contact/",
          labelFa: "سفارش",
          labelEn: "Contact",
          Icon: MessageSquare,
          match: (p) => p.startsWith("/contact"),
          trackLabel: "mobile_tab_office_contact",
          accent: true,
        },
      ]
    : [
        {
          href: "/",
          labelFa: "خانه",
          labelEn: "Home",
          Icon: Home,
          match: (p) => p === "/",
          trackLabel: "mobile_tab_home",
        },
        {
          href: "/courses/",
          labelFa: "دوره‌ها",
          labelEn: "Courses",
          Icon: BookOpen,
          match: (p) => p === "/courses" || p === "/courses/" || p.startsWith("/courses/compare"),
          trackLabel: "mobile_tab_courses",
        },
        {
          href: "/register/",
          labelFa: "ثبت‌نام",
          labelEn: "Register",
          Icon: UserPlus,
          match: (p) => p.startsWith("/register"),
          trackLabel: "mobile_tab_register",
          accent: true,
        },
        {
          href: "/contact/",
          labelFa: "مشاوره",
          labelEn: "Advise",
          Icon: MessageSquare,
          match: (p) => p.startsWith("/contact"),
          trackLabel: "mobile_tab_contact",
        },
        {
          href: portalHref,
          labelFa: portalLabelFa,
          labelEn: portalLabelEn,
          Icon: portalRole === "staff" ? LayoutDashboard : User,
          match: (p) => p.startsWith("/panel") || p.startsWith("/dashboard") || p.startsWith("/login"),
          trackLabel: "mobile_tab_portal",
        },
      ];

  return (
    <nav
      className={`md:hidden fixed bottom-0 inset-x-0 z-40 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl transition-colors ${
        isOffice
          ? "border-t border-[var(--tm-hairline)] bg-[var(--tm-white)]/94 text-[var(--tm-darkest)] shadow-[0_-8px_24px_rgba(0,0,0,0.06)]"
          : "border-t border-border/80 bg-background/94 text-foreground shadow-[0_-8px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_-8px_28px_rgba(0,0,0,0.35)]"
      }`}
      aria-label={fa ? "ناوبری پایین اپلیکیشن" : "Mobile app navigation"}
    >
      <div className="mx-auto grid h-[60px] max-w-lg grid-cols-5 items-stretch px-1">
        {tabs.map((tab) => {
          const active = tab.match(pathname);
          const isAccent = tab.accent && !active;
          const Icon = tab.Icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              prefetch={tab.href.includes("login") || tab.href.includes("panel") || tab.href.includes("dashboard") ? false : undefined}
              onClick={() =>
                trackClientEvent("cta_click", {
                  label: tab.trackLabel,
                  lang,
                })
              }
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-center transition-transform active:scale-95 ${
                active
                  ? isOffice
                    ? "text-[#e41613]"
                    : "text-foreground"
                  : isAccent
                    ? isOffice
                      ? "text-[#e41613]/90"
                      : "text-[#D92B2B] dark:text-[#FF5C5C]"
                    : isOffice
                      ? "text-[var(--tm-dark)]/75 hover:text-[var(--tm-darkest)]"
                      : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {active && (
                <span
                  aria-hidden
                  className={`absolute top-1 h-[2.5px] w-6 rounded-full ${
                    isOffice ? "bg-[#e41613]" : "bg-[#D92B2B]"
                  }`}
                />
              )}
              <span
                className={`grid size-7 place-items-center rounded-xl transition-colors ${
                  active
                    ? isOffice
                      ? "bg-[#e41613]/10"
                      : "bg-foreground/10"
                    : isAccent
                      ? isOffice
                        ? "bg-[#e41613]/10"
                        : "bg-[#D92B2B]/10"
                      : ""
                }`}
              >
                <Icon className="size-[19px]" strokeWidth={active ? 2.2 : 1.75} aria-hidden />
              </span>
              <span
                className={`text-[10px] leading-none whitespace-nowrap ${
                  active || isAccent ? "font-semibold" : "font-medium"
                }`}
              >
                {fa ? tab.labelFa : tab.labelEn}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
