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
  Building2,
  GraduationCap,
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { BrandLogoGraphic } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  filterDashboardNavByRolesAndDivision,
  getNavGroupMetaForDivision,
  getRouteDivisionOwner,
  isNavItemActive,
  type NavGroup,
} from "@/lib/dashboard-nav";
import {
  ADMIN_DIVISION_META,
  adminDivisionToSkin,
  type AdminDivision,
} from "@/lib/admin-division-shared";
import { SKIN_COOKIE } from "@/lib/skin-shared";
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
    division,
    setDivision,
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
    () => filterDashboardNavByRolesAndDivision(user.roles, division),
    [user.roles, division],
  );

  const activeItem = useMemo(
    () => visibleNav.find((n) => isNavItemActive(pathname, n.href)) ?? null,
    [visibleNav, pathname],
  );

  const routeOwner = useMemo(() => getRouteDivisionOwner(pathname), [pathname]);
  const mismatchOwner =
    routeOwner !== "shared" && routeOwner !== division ? routeOwner : null;
  const divisionMeta = ADMIN_DIVISION_META[division];

  useEffect(() => {
    setOpenDropdown(null);
  }, [pathname, division]);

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

  function syncPreviewSkinCookie(targetDivision: AdminDivision) {
    if (typeof document === "undefined") return;
    const targetSkin = adminDivisionToSkin(targetDivision);
    const isHttps = window.location.protocol === "https:";
    const attrs = isHttps
      ? "path=/; max-age=31536000; SameSite=None; Secure"
      : "path=/; max-age=31536000; SameSite=Lax";
    document.cookie = `${SKIN_COOKIE}=${targetSkin}; ${attrs}`;
  }

  async function logout() {
    await fetch("/api/auth/logout/", { method: "POST" });
    window.dispatchEvent(new Event("neeleh-auth-changed"));
    router.push("/login/");
    router.refresh();
  }

  const groups: NavGroup[] = ["main", "content", "system"];

  return (
    <>
      {/* ─── Studio Top Command Rail (3-zone architectural header) ─── */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1220px] h-11 px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-3">
          {/* Zone 1: Brand + Division Switcher + Active Route */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <BrandLogoGraphic
                maxHeight={22}
                fallback={
                  <span
                    className="grid size-7 place-items-center rounded-md text-white dark:text-zinc-950 text-xs font-bold"
                    style={{ backgroundColor: "var(--studio-accent, var(--foreground))" }}
                  >
                    {fa ? "ن" : "N"}
                  </span>
                }
              />
              <span className="hidden sm:inline text-sm font-medium tracking-tight text-foreground">
                {fa ? divisionMeta.panelFa : divisionMeta.panelEn}
              </span>
            </Link>

            {/* Academy / Office Segmented Workspace Switcher */}
            <div
              role="group"
              aria-label={fa ? "تفکیک پنل آکادمی و دفتر" : "Switch Academy and Office panels"}
              className="inline-flex items-center rounded-md border border-border bg-secondary/45 p-0.5 gap-0.5 shrink-0"
            >
              {(["academy", "office"] as const).map((div) => {
                const active = division === div;
                const meta = ADMIN_DIVISION_META[div];
                const DivIcon = div === "office" ? Building2 : GraduationCap;
                return (
                  <button
                    key={div}
                    type="button"
                    onClick={() => {
                      if (division !== div) setDivision(div);
                    }}
                    aria-pressed={active}
                    className={`inline-flex h-6 items-center gap-1 rounded-[4px] px-2 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <DivIcon className="size-3 shrink-0" aria-hidden />
                    <span>{fa ? meta.shortFa : meta.shortEn}</span>
                  </button>
                );
              })}
            </div>

            {activeItem && (
              <div className="hidden xl:flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap shrink-0">
                <span aria-hidden>·</span>
                <span className="font-medium text-foreground">
                  {fa ? activeItem.label : activeItem.labelEn}
                </span>
              </div>
            )}
          </div>

          {/* Zone 2: Division-Scoped Sector Popovers + Concepts Radial Wheel Trigger */}
          <div
            ref={dropdownContainerRef}
            className="hidden md:flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            {groups.map((g) => {
              const items = visibleNav.filter((n) => n.group === g);
              if (items.length === 0) return null;
              const isGroupActive = activeItem?.group === g;
              const isOpen = openDropdown === g;
              const groupMeta = getNavGroupMetaForDivision(g, division);

              return (
                <div key={g} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(isOpen ? null : g)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isGroupActive || isOpen
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    }`}
                  >
                    <span>{fa ? groupMeta.fa : groupMeta.en}</span>
                    <ChevronDown
                      className={`size-3 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute top-full mt-1.5 start-0 min-w-[215px] rounded-lg border border-border bg-popover p-1 shadow-lg z-50">
                      <div className="px-2 py-1 text-[10px] text-muted-foreground border-b border-border/70 mb-0.5 flex items-center justify-between gap-2">
                        <span>{fa ? groupMeta.fa : groupMeta.en}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenDropdown(null);
                            openWheel({ sector: g, ringMode: "tools" });
                          }}
                          className="text-[10px] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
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
                                className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors ${
                                  itemActive
                                    ? "bg-secondary text-foreground font-medium"
                                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                                }`}
                              >
                                <span
                                  className="inline-flex shrink-0"
                                  style={
                                    itemActive
                                      ? { color: "var(--studio-accent, var(--foreground))" }
                                      : undefined
                                  }
                                >
                                  <Icon className="size-3.5 shrink-0" aria-hidden />
                                </span>
                                <span className="flex-1 truncate">
                                  {fa ? item.label : item.labelEn}
                                </span>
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
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-card hover:bg-secondary text-xs font-medium text-foreground transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
          <div className="flex items-center gap-0.5 whitespace-nowrap shrink-0">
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
              className="flex h-8 items-center gap-1.5 px-2 rounded-md border border-border/80 hover:bg-secondary/60 text-xs transition-colors cursor-pointer"
            >
              <span
                className="size-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: "var(--studio-accent, #B85328)" }}
              />
              <span className="hidden sm:inline font-mono text-[11px] text-muted-foreground">
                {pigment.code}
              </span>
              <Palette className="size-3.5 text-muted-foreground sm:hidden" />
            </button>

            <Link
              href="/?inspector=1"
              onClick={() => syncPreviewSkinCookie(division)}
              title={fa ? divisionMeta.inspectorFa : divisionMeta.inspectorEn}
              aria-label={fa ? divisionMeta.inspectorFa : divisionMeta.inspectorEn}
              className="hidden sm:flex size-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
            >
              <Crosshair className="size-3.5 text-[#d92b2b]" aria-hidden />
            </Link>

            <Link
              href="/"
              onClick={() => syncPreviewSkinCookie(division)}
              title={fa ? divisionMeta.viewSiteFa : divisionMeta.viewSiteEn}
              aria-label={fa ? divisionMeta.viewSiteFa : divisionMeta.viewSiteEn}
              className="hidden sm:flex size-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
            >
              <ExternalLink className="size-3.5" aria-hidden />
            </Link>

            <ThemeToggle variant="academy" className="size-8 min-h-0 min-w-0" />

            <button
              type="button"
              onClick={() => setLang(fa ? "en" : "fa")}
              aria-label={fa ? "Switch language to English" : "تغییر زبان به فارسی"}
              className="flex h-8 px-1.5 items-center justify-center rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors cursor-pointer"
            >
              {fa ? "EN" : "FA"}
            </button>

            <button
              type="button"
              onClick={logout}
              title={fa ? "خروج" : "Sign out"}
              aria-label={fa ? "خروج" : "Sign out"}
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors cursor-pointer"
            >
              <LogOut className="size-3.5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      {/* Contextual notice strip when directly visiting a page belonging to the other division */}
      {mismatchOwner && (
        <div className="border-b border-border bg-secondary/45">
          <div className="mx-auto max-w-[1220px] px-3 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-muted-foreground">
              {fa
                ? `این ماژول متعلق به ${ADMIN_DIVISION_META[mismatchOwner].panelFa} است، در حالی که پنل فعال شما ${divisionMeta.panelFa} است.`
                : `This module belongs to ${ADMIN_DIVISION_META[mismatchOwner].panelEn}, while your active workspace is ${divisionMeta.panelEn}.`}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDivision(mismatchOwner)}
                className="inline-flex h-6 items-center rounded-md border border-border bg-background px-2 text-[11px] font-medium text-foreground hover:bg-secondary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {fa
                  ? `تغییر به ${ADMIN_DIVISION_META[mismatchOwner].shortFa}`
                  : `Switch to ${ADMIN_DIVISION_META[mismatchOwner].shortEn}`}
              </button>
              <Link
                href="/dashboard"
                className="inline-flex h-6 items-center rounded-md bg-foreground text-background px-2 text-[11px] font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                {fa ? `نمای کل ${divisionMeta.shortFa}` : `${divisionMeta.shortEn} Overview`}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ─── Floating Concepts Compass Dial (always reachable on mobile & desktop sub-pages) ─── */}
      <button
        type="button"
        onClick={() => openWheel({ ringMode: "tools" })}
        aria-label={fa ? "باز کردن چرخ ابزار مدیریت" : "Open radial studio wheel"}
        title={fa ? "چرخ ابزار معماری (Alt+M)" : "Concepts Studio Wheel (Alt+M)"}
        className="fixed bottom-3.5 end-3.5 z-40 group flex size-10 items-center justify-center rounded-full border border-border bg-card/95 backdrop-blur-md shadow-[0_8px_20px_rgba(0,0,0,0.12)] dark:shadow-[0_10px_24px_rgba(0,0,0,0.45)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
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
          className="size-4 text-foreground transition-transform duration-300 group-hover:rotate-45"
          aria-hidden
        />
      </button>

      {/* ─── Interactive Concepts Radial Wheel Overlay Modal ─── */}
      <RadialStudioWheel
        mode="overlay"
        open={wheelOpen}
        onClose={closeWheel}
        navItems={visibleNav}
        division={division}
        onChangeDivision={setDivision}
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
