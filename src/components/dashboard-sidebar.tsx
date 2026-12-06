"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, useRef, useEffect } from "react";
import {
  LogOut,
  ExternalLink,
  Crosshair,
  Compass,
  ChevronDown,
  Palette,
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { BrandLogoGraphic } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  filterDashboardNavByRoles,
  isNavItemActive,
  NAV_GROUP_META,
  type NavGroup,
} from "@/lib/dashboard-nav";
import { RadialStudioWheel } from "@/components/radial-studio-wheel";
import { useStudioWorkspace } from "@/components/studio-pigment-provider";

export type DashboardUser = {
  id: string;
  name: string;
  nameEn?: string | null;
  phone: string;
  email: string | null;
  avatarUrl: string | null;
  roles: string[];
  permissions: string[];
};

export function DashboardSidebar({ user }: { user: DashboardUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang } = useLang();
  const fa = lang === "fa";

  const {
    pigment,
    setPigment,
    wheelOpen,
    wheelSector,
    wheelRingMode,
    openWheel,
    closeWheel,
  } = useStudioWorkspace();

  const [openDropdown, setOpenDropdown] = useState<NavGroup | null>(null);
  const dropdownContainerRef = useRef<HTMLDivElement>(null);

  const visibleNav = useMemo(
    () => filterDashboardNavByRoles(user.roles),
    [user.roles]
  );

  const activeItem = useMemo(
    () => visibleNav.find((n) => isNavItemActive(pathname, n.href)) ?? visibleNav[0],
    [visibleNav, pathname]
  );

  useEffect(() => {
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    if (!openDropdown) return;
    const onDocClick = (e: MouseEvent) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [openDropdown]);

  async function logout() {
    await fetch("/api/auth/logout/", { method: "POST" });
    window.dispatchEvent(new Event("neeleh-auth-changed"));
    router.push("/login/");
    router.refresh();
  }

  const groups: NavGroup[] = ["main", "content", "system"];

  return (
    <>
      {/* ─── Studio Top Command Rail (3-zone architectural header, zero static sidebar) ─── */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/88 backdrop-blur-md">
        <div className="mx-auto max-w-[1400px] h-14 px-4 sm:px-8 lg:px-10 flex items-center justify-between gap-4">
          {/* Zone 1: Brand + Active Route Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
            >
              <BrandLogoGraphic
                maxHeight={26}
                fallback={
                  <span
                    className="grid size-7 place-items-center rounded-md text-white dark:text-zinc-950 text-xs font-bold"
                    style={{ backgroundColor: "var(--studio-accent, var(--foreground))" }}
                  >
                    {fa ? "ن" : "N"}
                  </span>
                }
              />
              <span className="text-sm font-medium tracking-tight text-foreground">
                {fa ? "استودیو نیله" : "Neeleh Studio"}
              </span>
            </Link>

            {activeItem && (
              <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground whitespace-nowrap shrink-0">
                <span aria-hidden>·</span>
                <span className="font-medium text-foreground">
                  {fa ? activeItem.label : activeItem.labelEn}
                </span>
              </div>
            )}
          </div>

          {/* Zone 2: Minimal Sector Popovers + Concepts Radial Wheel Trigger */}
          <div
            ref={dropdownContainerRef}
            className="hidden md:flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {groups.map((g) => {
              const items = visibleNav.filter((n) => n.group === g);
              if (items.length === 0) return null;
              const isGroupActive = activeItem?.group === g;
              const isOpen = openDropdown === g;

              return (
                <div key={g} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(isOpen ? null : g)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isGroupActive || isOpen
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    }`}
                  >
                    {isGroupActive && (
                      <span
                        className="size-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: "var(--studio-accent, var(--foreground))" }}
                      />
                    )}
                    <span>{fa ? NAV_GROUP_META[g].fa : NAV_GROUP_META[g].en}</span>
                    <ChevronDown
                      className={`size-3 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute top-full mt-2 start-0 min-w-[230px] rounded-lg border border-border bg-popover p-1.5 shadow-lg z-50">
                      <div className="px-2.5 py-1.5 text-[10px] text-muted-foreground border-b border-border/70 mb-1 flex items-center justify-between">
                        <span>{fa ? NAV_GROUP_META[g].fa : NAV_GROUP_META[g].en}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenDropdown(null);
                            openWheel({ sector: g, ringMode: "tools" });
                          }}
                          className="text-[10px] hover:underline cursor-pointer"
                          style={{ color: "var(--studio-accent, var(--foreground))" }}
                        >
                          {fa ? "نمایش دایره‌ای" : "Radial view"}
                        </button>
                      </div>
                      <ul className="space-y-0.5">
                        {items.map((item) => {
                          const Icon = item.icon;
                          const itemActive = isNavItemActive(pathname, item.href);
                          return (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                onClick={() => setOpenDropdown(null)}
                                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs transition-colors ${
                                  itemActive
                                    ? "bg-secondary text-foreground font-medium"
                                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                                }`}
                              >
                                <Icon className="size-3.5 shrink-0" aria-hidden />
                                <span className="flex-1 truncate">
                                  {fa ? item.label : item.labelEn}
                                </span>
                                {itemActive && (
                                  <span
                                    className="size-1.5 rounded-full shrink-0"
                                    style={{
                                      backgroundColor:
                                        "var(--studio-accent, var(--foreground))",
                                    }}
                                  />
                                )}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="mx-1 h-4 w-px bg-border" aria-hidden />

            {/* Concepts Radial Wheel Opener */}
            <button
              type="button"
              onClick={() => openWheel({ ringMode: "tools" })}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-card hover:bg-secondary text-xs font-medium text-foreground transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={fa ? "باز کردن چرخ ابزار (Alt+M)" : "Open Radial Wheel (Alt+M)"}
            >
              <Compass
                className="size-3.5 shrink-0"
                style={{ color: "var(--studio-accent, var(--foreground))" }}
              />
              <span>{fa ? "چرخ ابزار" : "Radial Wheel"}</span>
              <kbd className="hidden lg:inline-block text-[10px] font-mono text-muted-foreground">
                Alt+M
              </kbd>
            </button>
          </div>

          {/* Zone 3: COPIC Pigment, Utilities & User Controls */}
          <div className="flex items-center gap-1 whitespace-nowrap shrink-0">
            {/* COPIC Pigment Ring quick button */}
            <button
              type="button"
              onClick={() => openWheel({ ringMode: "pigments" })}
              title={
                fa
                  ? `پالت رنگ استودیو: ${pigment.labelFa} (${pigment.code})`
                  : `Studio Pigment: ${pigment.labelEn} (${pigment.code})`
              }
              aria-label={fa ? "تغییر رنگ استودیو" : "Open COPIC studio pigment wheel"}
              className="flex min-h-[36px] items-center gap-1.5 px-2.5 rounded-md border border-border/80 hover:bg-secondary/60 text-xs transition-colors cursor-pointer"
            >
              <span
                className="size-2.5 rounded-full shrink-0"
                style={{ backgroundColor: "var(--studio-accent, #B85328)" }}
              />
              <span className="hidden sm:inline font-mono text-[11px] text-muted-foreground">
                {pigment.code}
              </span>
              <Palette className="size-3.5 text-muted-foreground sm:hidden" />
            </button>

            <Link
              href="/?inspector=1"
              title={fa ? "بازرس صحنه (زنده)" : "Live Scene Inspector"}
              aria-label={fa ? "بازرس صحنه" : "Live Scene Inspector"}
              className="hidden sm:flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
            >
              <Crosshair className="size-4 text-[#d92b2b]" aria-hidden />
            </Link>

            <Link
              href="/"
              title={fa ? "مشاهده سایت" : "View site"}
              aria-label={fa ? "مشاهده سایت" : "View site"}
              className="hidden sm:flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
            >
              <ExternalLink className="size-4" aria-hidden />
            </Link>

            <ThemeToggle variant="academy" className="min-h-[36px] min-w-[36px]" />

            <button
              type="button"
              onClick={() => setLang(fa ? "en" : "fa")}
              aria-label={fa ? "Switch language to English" : "تغییر زبان به فارسی"}
              className="flex min-h-[36px] px-2 items-center justify-center rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors cursor-pointer"
            >
              {fa ? "EN" : "FA"}
            </button>

            <button
              type="button"
              onClick={logout}
              title={fa ? "خروج" : "Sign out"}
              aria-label={fa ? "خروج" : "Sign out"}
              className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors cursor-pointer"
            >
              <LogOut className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      {/* ─── Floating Concepts Compass Dial (always reachable on mobile & desktop sub-pages) ─── */}
      <button
        type="button"
        onClick={() => openWheel({ ringMode: "tools" })}
        aria-label={fa ? "باز کردن چرخ ابزار مدیریت" : "Open radial studio wheel"}
        title={fa ? "چرخ ابزار معماری (Alt+M)" : "Concepts Studio Wheel (Alt+M)"}
        className="fixed bottom-5 end-5 z-40 group flex size-14 items-center justify-center rounded-full border border-border bg-card/95 backdrop-blur-md shadow-[0_12px_30px_rgba(0,0,0,0.14)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.5)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        {/* Outer architectural segmented ring SVG */}
        <svg
          viewBox="0 0 56 56"
          className="absolute inset-0 size-full -rotate-90 pointer-events-none"
          aria-hidden
        >
          <circle
            cx={28}
            cy={28}
            r={23}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.12}
            strokeWidth={2}
          />
          <circle
            cx={28}
            cy={28}
            r={23}
            fill="none"
            style={{ stroke: "var(--studio-accent, #B85328)" }}
            strokeWidth={2.5}
            strokeDasharray="36 108"
            strokeLinecap="round"
            className="origin-center transition-transform duration-500 group-hover:rotate-45"
          />
        </svg>
        <Compass
          className="size-5 text-foreground transition-transform duration-300 group-hover:rotate-45"
          aria-hidden
        />
      </button>

      {/* ─── Interactive Concepts Radial Wheel Overlay Modal ─── */}
      <RadialStudioWheel
        mode="overlay"
        open={wheelOpen}
        onClose={closeWheel}
        navItems={visibleNav}
        initialSector={wheelSector}
        initialRingMode={wheelRingMode}
        pigment={pigment}
        onSelectPigment={setPigment}
        lang={lang}
        onToggleLang={() => setLang(fa ? "en" : "fa")}
        onLogout={logout}
      />
    </>
  );
}
