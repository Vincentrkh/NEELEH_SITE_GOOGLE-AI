"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  FileText,
  Home,
  Layers3,
  LayoutDashboard,
  MessageSquare,
  Sparkles,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { SmartSearchTrigger } from "@/components/smart-search";
import { ThemeToggle } from "@/components/theme-toggle";
import { SkinSwitcher } from "@/components/skin-switcher";
import { BrandLogoGraphic, hasCustomBrandLogo, useBrandLogo } from "@/components/brand-logo";
import { hasRtlScript, toFaDigits } from "@/lib/i18n";
import type { PublicMenuItem } from "@/lib/menu-defaults";
import type { PortalRole } from "@/lib/auth";

type MenuItem = {
  num?: string;
  labelKey?: "home" | "work" | "contact" | "experiments";
  labelFa?: string;
  labelEn?: string;
  href: string;
  bgColor: string;
  indicatorFill: boolean;
  isArchive?: boolean;
};

const ITEMS: MenuItem[] = [
  { num: "1", labelKey: "home", href: "#top", bgColor: "#cbcccd", indicatorFill: true },
  { num: "2", labelKey: "work", href: "#work", bgColor: "#d8d9da", indicatorFill: false },
  { num: "3", labelKey: "contact", href: "#contact", bgColor: "#e6e6e6", indicatorFill: false },
  {
    num: "4",
    labelFa: "پشتیبانی تولید",
    labelEn: "Production Support",
    href: "/en/office/production-support/",
    bgColor: "#dfdfe0",
    indicatorFill: false,
  },
  { num: undefined, labelKey: "experiments", href: "/ai-lab", bgColor: "#d8d9da", indicatorFill: false, isArchive: true },
];

const HEIGHT_VARS = [
  "var(--menu-h-1)",
  "var(--menu-h-2)",
  "var(--menu-h-3)",
  "var(--menu-h-4)",
  "var(--menu-h-5)",
  "var(--menu-h-6)",
];
const OPEN_BASE_DELAY = 0.0;
const OPEN_STAGGER = 0.09;
const OPEN_DURATION = 0.78;
const CLOSE_BASE_DELAY = 0.0;
const CLOSE_STAGGER = 0.1;
const CLOSE_DURATION = 0.32;
const EASE = [0.76, 0, 0.24, 1] as const;

export function SiteHeader({
  menu,
  initialPortalRole,
}: {
  menu?: PublicMenuItem[];
  initialPortalRole?: PortalRole;
}) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [portalRole, setPortalRole] = useState<PortalRole>(initialPortalRole ?? "anon");
  const { lang, t } = useLang();
  const brandLogo = useBrandLogo();
  const hasCustomLogo = hasCustomBrandLogo(brandLogo);
  const fa = lang === "fa";

  useEffect(() => {
    if (initialPortalRole !== undefined) {
      setPortalRole(initialPortalRole);
    }
  }, [initialPortalRole]);

  useEffect(() => {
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

  const resolveHref = (href: string) => {
    if (href.startsWith("#") && pathname !== "/") return `/${href}`;
    if (/^\/(?:en|fa)\/office\/(?:production-support|start-project)\/?$/.test(href)) {
      const normalized = href.replace(/^\/(?:en|fa)\//, `/${lang}/`);
      return normalized.endsWith("/") ? normalized : `${normalized}/`;
    }
    return href;
  };

  const resolvedItems: MenuItem[] =
    menu && menu.length > 0
      ? (() => {
          let blockNum = 0;
          return menu.map((m) => {
            const isArchive = m.kind === "archive";
            if (!isArchive) blockNum += 1;
            const safeHref = resolveHref(m.href === "#experiments" ? "/ai-lab" : m.href);
            return {
              num: isArchive ? undefined : String(blockNum),
              labelFa: m.labelFa,
              labelEn: m.labelEn,
              href: safeHref,
              bgColor: m.bgColor || "#cbcccd",
              indicatorFill: m.fillIndicator,
              isArchive,
            };
          });
        })()
      : ITEMS.map((item) => ({ ...item, href: resolveHref(item.href) }));

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.3,
  });

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      document.body.dataset.menuOpen = "true";
    } else {
      delete document.body.dataset.menuOpen;
    }
    return () => {
      document.body.style.overflow = "";
      delete document.body.dataset.menuOpen;
    };
  }, [open]);

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 right-0 z-[60] h-[2px] origin-left rtl:origin-right bg-foreground"
        style={{ scaleX: progress }}
      />

      <header className="fixed top-0 left-0 right-0 z-[90] border-b border-border/50 bg-background/85 backdrop-blur-md">
        <div className="mx-auto max-w-[1800px] px-3 sm:px-8 lg:px-12 h-14 flex items-center justify-between gap-2 sm:gap-8">
          {/* Zone 1: Brand wordmark & optional uploaded logo */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm sm:text-base font-medium tracking-tight text-foreground whitespace-nowrap shrink-0"
            aria-label={fa ? "آکادمی نیله" : "Neeleh Academy"}
          >
            <BrandLogoGraphic config={brandLogo} maxHeight={34} />
            {(!hasCustomLogo || brandLogo.showText) && (
              <>
                <span className="sm:hidden">{fa ? "نیله" : "Neeleh"}</span>
                <span className="hidden sm:inline">{fa ? "آکادمی نیله" : "Neeleh Academy"}</span>
              </>
            )}
          </Link>

          {/* Zone 2: Clean single-line text nav links driven by Academy header menu */}
          <nav
            aria-label={fa ? "ناوبری اصلی" : "Primary navigation"}
            className="hidden lg:flex items-center gap-6 text-xs font-medium text-muted-foreground"
          >
            {resolvedItems.slice(0, 6).map((item, idx) => {
              const label = item.labelKey
                ? t.menu[item.labelKey]
                : fa
                  ? item.labelFa || item.labelEn || ""
                  : item.labelEn || item.labelFa || "";
              const isHash = item.href.startsWith("#") || item.href.startsWith("/#");
              if (isHash) {
                return (
                  <a
                    key={`${item.href}-${idx}`}
                    href={item.href}
                    className="hover:text-foreground transition-colors whitespace-nowrap shrink-0 link-underline py-1"
                  >
                    {label}
                  </a>
                );
              }
              return (
                <Link
                  key={`${item.href}-${idx}`}
                  href={item.href}
                  className="hover:text-foreground transition-colors whitespace-nowrap shrink-0 link-underline py-1"
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Mobile Academy/Office switcher + Account / Theme / Lang / Search / Menu controls */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            <SkinSwitcher variant="header" className="md:hidden me-1" />
            <SmartSearchTrigger variant="icon" />
            <ThemeToggle variant="academy" />
            <Link
              href={portalRole === "staff" ? "/dashboard/" : portalRole === "student" ? "/panel/" : "/login/"}
              prefetch={false}
              className="hidden sm:flex min-h-[40px] items-center px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap shrink-0"
            >
              {portalRole === "staff"
                ? fa
                  ? "پنل مدیریت"
                  : "Admin"
                : portalRole === "student"
                  ? fa
                    ? "پنل هنرجو"
                    : "Student Portal"
                  : fa
                    ? "ورود / پورتال"
                    : "Portal"}
            </Link>
            <LangToggle />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? t.a11y.closeMenu : t.a11y.openMenu}
              className="flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 px-2.5 sm:px-3 text-xs font-medium text-foreground border border-border rounded-xl sm:rounded-md hover:bg-secondary/60 active:scale-95 transition-all whitespace-nowrap shrink-0"
            >
              <span>{open ? t.menu.close : t.menu.button}</span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <MenuOverlay
            items={resolvedItems}
            portalRole={portalRole}
            onClose={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function LangToggle() {
  const { lang, t, setLang } = useLang();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "en" ? "fa" : "en")}
      aria-label={t.langSwitch.aria}
      className="flex min-h-[40px] min-w-[40px] items-center justify-center px-2 text-xs font-medium text-foreground hover:opacity-70 active:scale-95 transition-all whitespace-nowrap shrink-0"
    >
      {t.langSwitch.to}
    </button>
  );
}

function MenuOverlay({
  items,
  portalRole,
  onClose,
}: {
  items: MenuItem[];
  portalRole: PortalRole;
  onClose: () => void;
}) {
  const { lang, isRTL, t } = useLang();
  const fa = lang === "fa";
  const pathname = usePathname() || "/";

  const quickAppLinks = [
    { href: "/", label: fa ? "صفحه اصلی آکادمی" : "Academy Home", Icon: Home },
    { href: "/courses/", label: fa ? "کاتالوگ دوره‌ها" : "Courses Catalog", Icon: BookOpen },
    { href: "/calendar/", label: fa ? "تقویم نوبت‌های باز" : "Cohort Calendar", Icon: Calendar },
    {
      href: fa ? "/fa/office/production-support/" : "/en/office/production-support/",
      label: fa ? "پشتیبانی تولید (B2B)" : "Production Support",
      Icon: Layers3,
    },
    { href: "/ai-lab/", label: fa ? "آزمایشگاه هوش مصنوعی" : "AI Studio Lab", Icon: Sparkles },
    { href: "/blog/", label: fa ? "مجله معماری" : "Journal & Notes", Icon: FileText },
    { href: "/contact/", label: fa ? "مشاوره و تماس" : "Advising & Contact", Icon: MessageSquare },
  ];

  const portalHref =
    portalRole === "staff" ? "/dashboard/" : portalRole === "student" ? "/panel/" : "/login/";
  const portalTitle =
    portalRole === "staff"
      ? fa
        ? "ورود به پنل مدیریت"
        : "Open Admin Panel"
      : portalRole === "student"
        ? fa
          ? "پنل هنرجویی من"
          : "My Student Portal"
        : fa
          ? "ورود به حساب کاربری"
          : "Sign in to Portal";

  const Chevron = isRTL ? ArrowLeft : ArrowRight;

  return (
    <motion.div
      className="fixed inset-0 z-[95]"
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <button
        aria-label={fa ? "بستن منو" : "Close menu"}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/40 lg:bg-black/15 backdrop-blur-[2px] lg:backdrop-blur-none"
        tabIndex={-1}
      />

      {/* Native Mobile Bottom Sheet (< lg) */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={fa ? "منوی اپلیکیشن آکادمی" : "Academy app menu"}
        initial={{ y: "100%" }}
        animate={{ y: 0, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } }}
        exit={{ y: "100%", transition: { duration: 0.24, ease: [0.32, 0, 0.67, 0] } }}
        className="lg:hidden absolute inset-x-0 bottom-0 flex max-h-[86svh] flex-col rounded-t-3xl border-t border-border bg-background pb-[env(safe-area-inset-bottom)] shadow-2xl"
      >
        <div className="mx-auto mt-2.5 mb-1 h-1.5 w-10 shrink-0 rounded-full bg-muted-foreground/30" aria-hidden />

        <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
          <div>
            <div className="text-sm font-semibold text-foreground">
              {fa ? "دسترسی سریع آکادمی" : "Academy Navigation"}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {fa ? "آکادمی معماری نیله" : "Neeleh Architecture Academy"}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={fa ? "بستن منو" : "Close menu"}
            className="grid size-10 place-items-center rounded-full border border-border bg-secondary/40 text-foreground active:scale-95 transition-transform"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* Primary action buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/register/"
              onClick={onClose}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-foreground px-3 text-xs font-medium text-background active:scale-[0.98] transition-transform"
            >
              <UserPlus className="size-4 shrink-0" aria-hidden />
              <span>{fa ? "ثبت‌نام سریع" : "Quick Register"}</span>
            </Link>
            <Link
              href={portalHref}
              prefetch={false}
              onClick={onClose}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground active:scale-[0.98] transition-transform"
            >
              {portalRole === "staff" ? (
                <LayoutDashboard className="size-4 shrink-0" aria-hidden />
              ) : (
                <User className="size-4 shrink-0" aria-hidden />
              )}
              <span className="truncate">{portalTitle}</span>
            </Link>
          </div>

          {/* Native tap list */}
          <nav aria-label={fa ? "بخش‌های آکادمی" : "Academy sections"} className="space-y-1.5">
            {quickAppLinks.map((link) => {
              const Icon = link.Icon;
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href.replace(/\/$/, ""));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className={`flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-sm font-medium active:scale-[0.99] transition-all ${
                    active
                      ? "border-foreground/25 bg-secondary/70 text-foreground"
                      : "border-border/70 bg-card/60 text-foreground/90 hover:bg-secondary/40"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-xl bg-secondary text-foreground/80">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span>{link.label}</span>
                  </span>
                  <Chevron className="size-4 text-muted-foreground" aria-hidden />
                </Link>
              );
            })}
          </nav>

          {/* Extra admin-configured links if any differ */}
          {items.length > 0 && (
            <div className="pt-2 border-t border-border/60">
              <div className="px-1 mb-2 text-[11px] font-medium text-muted-foreground">
                {fa ? "میانبرهای بخش‌ها" : "Section Shortcuts"}
              </div>
              <div className="flex flex-wrap gap-2">
                {items.map((item, idx) => {
                  const label = item.labelKey
                    ? t.menu[item.labelKey]
                    : fa
                      ? item.labelFa || item.labelEn || ""
                      : item.labelEn || item.labelFa || "";
                  return (
                    <a
                      key={`${item.href}-${idx}`}
                      href={item.href}
                      onClick={onClose}
                      className="inline-flex min-h-[40px] items-center rounded-xl border border-border bg-secondary/40 px-3.5 text-xs font-medium text-foreground active:scale-95 transition-transform"
                    >
                      {label}
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Desktop staircase overlay (>= lg) */}
      {(() => {
        const blockCount = items.filter((it) => !it.isArchive).length;
        let blockIdx = 0;
        return (
          <div
            data-cols={blockCount > 3 ? blockCount : undefined}
            className="menu-blocks hidden lg:block absolute top-0 end-0 h-full w-full lg:w-1/2"
          >
            {items.map((item, i) => {
              const slotIndex = item.isArchive ? 0 : blockIdx++;
              return (
                <MenuBlock
                  key={`${item.href}-${i}`}
                  item={item}
                  index={i}
                  slotIndex={slotIndex}
                  total={items.length}
                  onClose={onClose}
                />
              );
            })}
          </div>
        );
      })()}
    </motion.div>
  );
}

function MenuBlock({
  item,
  index,
  slotIndex,
  total,
  onClose,
}: {
  item: MenuItem;
  index: number;
  slotIndex: number;
  total: number;
  onClose: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const { lang, t } = useLang();

  const openOrder = total - 1 - index;
  const openDelay = OPEN_BASE_DELAY + openOrder * OPEN_STAGGER;
  const closeDelay = CLOSE_BASE_DELAY + index * CLOSE_STAGGER;

  return (
    <motion.a
      href={item.href}
      onClick={onClose}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        position: item.isArchive ? "fixed" : "absolute",
        top: item.isArchive ? "auto" : "var(--menu-top)",
        insetInlineStart: item.isArchive
          ? "var(--menu-archive-x)"
          : `calc(${slotIndex} * var(--menu-w))`,
        bottom: item.isArchive ? 0 : "auto",
        width: "var(--menu-w)",
        height: item.isArchive ? "var(--menu-h-arch)" : (HEIGHT_VARS[slotIndex] ?? "var(--menu-h-4)"),
        backgroundColor: item.bgColor,
      }}
      className="group block overflow-hidden text-black"
      variants={{
        hidden: { clipPath: "inset(0% 0% 100%)" },
        show: {
          clipPath: "inset(0% 0% 0%)",
          transition: { duration: OPEN_DURATION, delay: openDelay, ease: EASE },
        },
        exit: {
          clipPath: "inset(0% 0% 100%)",
          transition: { duration: CLOSE_DURATION, delay: closeDelay, ease: EASE },
        },
      }}
    >
      {item.num && (
        <div
          className="absolute z-10 flex items-center justify-center text-[14px] font-medium tabular-nums"
          style={{
            top: 16,
            insetInlineStart: 16,
            width: 23,
            height: 23,
            backgroundColor: item.indicatorFill ? "#000000" : "transparent",
            color: item.indicatorFill ? "#ffffff" : "#000000",
          }}
        >
          {lang === "fa" ? toFaDigits(item.num!) : item.num}
        </div>
      )}

      <div
        className="absolute"
        style={{
          insetInlineStart: 16,
          bottom: item.isArchive ? 8 : 24,
          insetInlineEnd: 16,
        }}
      >
        <MenuLabel
          text={
            item.labelKey
              ? t.menu[item.labelKey]
              : lang === "fa"
                ? item.labelFa || item.labelEn || ""
                : item.labelEn || item.labelFa || ""
          }
          hovered={hovered}
        />
      </div>
    </motion.a>
  );
}

function MenuLabel({ text, hovered }: { text: string; hovered: boolean }) {
  const isRTL = hasRtlScript(text);
  const units = isRTL ? [text] : text.split("");
  return (
    <div className="menu-label relative font-medium leading-[1]">
      <div className="flex">
        {units.map((c, i) => (
          <span
            key={`v-${i}`}
            className="inline-block overflow-hidden"
            style={{ width: c === " " ? "0.3em" : "auto" }}
          >
            <span
              className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)]"
              style={{
                transform: hovered ? "translateY(-110%)" : "translateY(0%)",
                transitionDelay: `${i * (isRTL ? 0 : 0.02)}s`,
              }}
            >
              {c === " " ? "\u00A0" : c}
            </span>
          </span>
        ))}
      </div>
      <div className="absolute inset-0 flex">
        {units.map((c, i) => (
          <span
            key={`s-${i}`}
            className="inline-block overflow-hidden"
            style={{ width: c === " " ? "0.3em" : "auto" }}
          >
            <span
              className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)]"
              style={{
                transform: hovered ? "translateY(0%)" : "translateY(110%)",
                transitionDelay: `${i * (isRTL ? 0 : 0.02)}s`,
              }}
            >
              {c === " " ? "\u00A0" : c}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
