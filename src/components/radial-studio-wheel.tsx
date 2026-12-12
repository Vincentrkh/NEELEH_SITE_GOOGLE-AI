"use client";

import { useState, useMemo, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Crosshair,
  ExternalLink,
  Languages,
  LogOut,
  Moon,
  Palette,
  Sun,
  Compass,
  Layers,
  Sliders,
  Activity,
  X,
  Check,
  Building2,
  GraduationCap,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import {
  type DashboardNavItem,
  type NavGroup,
  type StudioPigment,
  STUDIO_PIGMENTS,
  getNavGroupMetaForDivision,
  isNavItemActive,
} from "@/lib/dashboard-nav";
import {
  ADMIN_DIVISION_META,
  adminDivisionToSkin,
  type AdminDivision,
} from "@/lib/admin-division-shared";
import { SKIN_COOKIE } from "@/lib/skin-shared";

export type WheelRingMode = "tools" | "pigments";
export type WheelSectorKey = NavGroup | "utilities";

type WedgeGeometry = {
  path: string;
  labelX: number;
  labelY: number;
  iconX: number;
  iconY: number;
  midAngleDeg: number;
};

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Number((cx + radius * Math.cos(rad)).toFixed(2)),
    y: Number((cy + radius * Math.sin(rad)).toFixed(2)),
  };
}

function buildArcWedge(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number,
  padGapDeg = 2.6
): WedgeGeometry {
  const span = endDeg - startDeg;
  const gap = span > 14 ? padGapDeg : 1.2;
  const a0 = startDeg + gap / 2;
  const a1 = endDeg - gap / 2;
  const largeArc = a1 - a0 > 180 ? 1 : 0;

  const pOuterStart = polarToCartesian(cx, cy, rOuter, a0);
  const pOuterEnd = polarToCartesian(cx, cy, rOuter, a1);
  const pInnerEnd = polarToCartesian(cx, cy, rInner, a1);
  const pInnerStart = polarToCartesian(cx, cy, rInner, a0);

  const path = [
    `M ${pOuterStart.x.toFixed(2)} ${pOuterStart.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${pOuterEnd.x.toFixed(2)} ${pOuterEnd.y.toFixed(2)}`,
    `L ${pInnerEnd.x.toFixed(2)} ${pInnerEnd.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${pInnerStart.x.toFixed(2)} ${pInnerStart.y.toFixed(2)}`,
    "Z",
  ].join(" ");

  const mid = (a0 + a1) / 2;
  const rMid = (rInner + rOuter) / 2;
  const iconPos = polarToCartesian(cx, cy, rMid - 10, mid);
  const labelPos = polarToCartesian(cx, cy, rMid + 14, mid);

  return {
    path,
    iconX: iconPos.x,
    iconY: iconPos.y,
    labelX: labelPos.x,
    labelY: labelPos.y,
    midAngleDeg: mid,
  };
}

type UtilityAction = {
  id: string;
  labelFa: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
};

export function RadialStudioWheel({
  mode = "embedded",
  open = true,
  onClose,
  navItems,
  division = "academy",
  onChangeDivision,
  initialSector,
  initialRingMode = "tools",
  pigment,
  onSelectPigment,
  lang,
  onToggleLang,
  onLogout,
}: {
  mode?: "embedded" | "overlay";
  open?: boolean;
  onClose?: () => void;
  navItems: DashboardNavItem[];
  division?: AdminDivision;
  onChangeDivision?: (next: AdminDivision) => void;
  initialSector?: WheelSectorKey;
  initialRingMode?: WheelRingMode;
  pigment: StudioPigment;
  onSelectPigment: (p: StudioPigment) => void;
  lang: "fa" | "en";
  onToggleLang: () => void;
  onLogout: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const fa = lang === "fa";

  function syncPreviewSkinCookie(targetDivision: AdminDivision) {
    if (typeof document === "undefined") return;
    const targetSkin = adminDivisionToSkin(targetDivision);
    const isHttps = window.location.protocol === "https:";
    const attrs = isHttps
      ? "path=/; max-age=31536000; SameSite=None; Secure"
      : "path=/; max-age=31536000; SameSite=Lax";
    document.cookie = `${SKIN_COOKIE}=${targetSkin}; ${attrs}`;
  }

  const activeRouteItem = useMemo(
    () => navItems.find((item) => isNavItemActive(pathname, item.href)),
    [navItems, pathname]
  );

  const [sector, setSector] = useState<WheelSectorKey>(
    initialSector ?? activeRouteItem?.group ?? "main"
  );
  const [ringMode, setRingMode] = useState<WheelRingMode>(initialRingMode);
  const [hoveredTitle, setHoveredTitle] = useState<string | null>(null);
  const [hoveredSub, setHoveredSub] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      if (initialSector) setSector(initialSector);
      else if (activeRouteItem?.group) setSector(activeRouteItem.group);
      setRingMode(initialRingMode);
    }
  }, [open, initialSector, initialRingMode, activeRouteItem?.group]);

  useEffect(() => {
    if (mode !== "overlay" || !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, open, onClose]);

  const availableSectors = useMemo(() => {
    const groups: Array<{
      key: WheelSectorKey;
      labelFa: string;
      labelEn: string;
      icon: React.ComponentType<{ className?: string }>;
    }> = [];

    if (navItems.some((i) => i.group === "main")) {
      const meta = getNavGroupMetaForDivision("main", division);
      groups.push({
        key: "main",
        labelFa: meta.fa,
        labelEn: meta.en,
        icon: Activity,
      });
    }
    if (navItems.some((i) => i.group === "content")) {
      const meta = getNavGroupMetaForDivision("content", division);
      groups.push({
        key: "content",
        labelFa: meta.fa,
        labelEn: meta.en,
        icon: Layers,
      });
    }
    if (navItems.some((i) => i.group === "system")) {
      const meta = getNavGroupMetaForDivision("system", division);
      groups.push({
        key: "system",
        labelFa: meta.fa,
        labelEn: meta.en,
        icon: Sliders,
      });
    }
    groups.push({
      key: "utilities",
      labelFa: "ابزار و تم",
      labelEn: "Tools",
      icon: Compass,
    });
    return groups;
  }, [navItems, division]);

  const divisionMeta = ADMIN_DIVISION_META[division];

  const utilities: UtilityAction[] = useMemo(() => {
    const isDarkNow = mounted
      ? document.documentElement.classList.contains("dark")
      : resolvedTheme === "dark";

    return [
      {
        id: "inspector",
        labelFa: divisionMeta.inspectorFa,
        labelEn: divisionMeta.inspectorEn,
        icon: Crosshair,
        onSelect: () => {
          syncPreviewSkinCookie(division);
          onClose?.();
          router.push("/?inspector=1");
        },
      },
      {
        id: "site",
        labelFa: divisionMeta.viewSiteFa,
        labelEn: divisionMeta.viewSiteEn,
        icon: ExternalLink,
        onSelect: () => {
          syncPreviewSkinCookie(division);
          onClose?.();
          router.push("/");
        },
      },
      {
        id: "theme",
        labelFa: isDarkNow ? "حالت روشن" : "حالت تاریک",
        labelEn: isDarkNow ? "Light Mode" : "Dark Mode",
        icon: isDarkNow ? Sun : Moon,
        onSelect: () => {
          setTheme(isDarkNow ? "light" : "dark");
        },
      },
      {
        id: "lang",
        labelFa: "English",
        labelEn: "فارسی",
        icon: Languages,
        onSelect: () => {
          onToggleLang();
        },
      },
      {
        id: "logout",
        labelFa: "خروج",
        labelEn: "Sign out",
        icon: LogOut,
        onSelect: () => {
          onClose?.();
          onLogout();
        },
      },
    ];
  }, [mounted, resolvedTheme, setTheme, onToggleLang, onLogout, onClose, router]);

  const cx = 270;
  const cy = 270;
  const innerR0 = 66;
  const innerR1 = 124;
  const outerR0 = 134;
  const outerR1 = 248;

  // Outer slices count
  const activeSectorItems =
    sector === "utilities"
      ? utilities
      : navItems.filter((item) => item.group === sector);

  const sectorCount = availableSectors.length;
  const sectorStep = 360 / Math.max(sectorCount, 1);
  // Rotate so top sits nicely centered
  const sectorOffset = -sectorStep / 2;

  const outerCount =
    ringMode === "pigments" ? STUDIO_PIGMENTS.length : activeSectorItems.length;
  const outerStep = 360 / Math.max(outerCount, 1);
  const outerOffset = -outerStep / 2;

  // Center readout text
  const activeSectorMeta =
    sector === "utilities" ? null : getNavGroupMetaForDivision(sector, division);
  const centerTitle =
    hoveredTitle ||
    (ringMode === "pigments"
      ? fa
        ? pigment.labelFa
        : pigment.labelEn
      : sector === "utilities"
      ? fa
        ? "ابزار فوری"
        : "Studio Utilities"
      : fa
      ? activeSectorMeta!.fa
      : activeSectorMeta!.en);

  const centerSub =
    hoveredSub ||
    (ringMode === "pigments"
      ? `COPIC · ${pigment.code}`
      : sector === "utilities"
      ? fa
        ? "کنترل محیط"
        : "Workspace"
      : fa
      ? `${activeSectorItems.length} بخش فعال`
      : `${activeSectorItems.length} modules`);

  const svgContent = (
    <div
      className={`relative select-none ${
        mode === "overlay"
          ? "w-[min(92vw,440px)] h-[min(92vw,440px)]"
          : "w-full max-w-[248px] sm:max-w-[264px] aspect-square mx-auto"
      }`}
    >
      <svg
        viewBox="0 0 540 540"
        className="w-full h-full overflow-visible drop-shadow-[0_18px_40px_rgba(0,0,0,0.08)] dark:drop-shadow-[0_22px_50px_rgba(0,0,0,0.45)]"
        role="group"
        aria-label={fa ? "چرخ ابزار مفهومی مدیریت" : "Radial studio tool wheel"}
      >
        {/* Subtle drafting protractor rings & hairline crosshairs */}
        <g className="ds-wheel-protractor">
          <circle
            cx={cx}
            cy={cy}
            r={258}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.09}
            strokeDasharray="3 6"
            strokeWidth={1}
          />
          {/* 12 Precision Degree Ticks */}
          {Array.from({ length: 24 }).map((_, idx) => {
            const deg = idx * 15;
            const major = idx % 6 === 0;
            const p0 = polarToCartesian(cx, cy, major ? 250 : 254, deg);
            const p1 = polarToCartesian(cx, cy, 260, deg);
            return (
              <line
                key={deg}
                x1={p0.x}
                y1={p0.y}
                x2={p1.x}
                y2={p1.y}
                stroke="currentColor"
                strokeOpacity={major ? 0.28 : 0.1}
                strokeWidth={major ? 1.4 : 0.8}
              />
            );
          })}
        </g>
        <circle
          cx={cx}
          cy={cy}
          r={129}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.08}
          strokeWidth={1}
          className="ds-wheel-ring-draw"
        />

        {/* ─── OUTER RING: Either Active Sector Tools OR COPIC Pigment Wedges ─── */}
        <motion.g
          key={`${ringMode}-${ringMode === "pigments" ? "copic" : sector}`}
          initial={{ opacity: 0, scale: 0.72, rotate: -14 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: "270px 270px" }}
        >
        {ringMode === "pigments"
          ? STUDIO_PIGMENTS.map((p, idx) => {
              const startDeg = outerOffset + idx * outerStep;
              const endDeg = startDeg + outerStep;
              const geom = buildArcWedge(cx, cy, outerR0, outerR1, startDeg, endDeg, 3);
              const selected = p.id === pigment.id;
              return (
                <g
                  key={p.id}
                  style={{ animationDelay: `${200 + idx * 75}ms` }}
                  className="ds-wheel-outer-wedge cursor-pointer"
                  onMouseEnter={() => {
                    setHoveredTitle(fa ? p.labelFa : p.labelEn);
                    setHoveredSub(`COPIC · ${p.code}`);
                  }}
                  onMouseLeave={() => {
                    setHoveredTitle(null);
                    setHoveredSub(null);
                  }}
                  onClick={() => onSelectPigment(p)}
                >
                  <path
                    d={geom.path}
                    fill={p.hex}
                    fillOpacity={selected ? 0.96 : 0.84}
                    stroke={selected ? "var(--foreground)" : "var(--background)"}
                    strokeWidth={selected ? 2.5 : 1.5}
                    className="transition-all duration-200 hover:brightness-110"
                  />
                  {/* Readable code tag */}
                  <g
                    transform={`translate(${((geom.iconX + geom.labelX) / 2).toFixed(1)}, ${((geom.iconY + geom.labelY) / 2).toFixed(1)})`}
                    className="pointer-events-none"
                  >
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#ffffff"
                      className="text-[11px] font-mono font-semibold tracking-wider"
                    >
                      {p.code}
                    </text>
                    {selected && (
                      <circle cx={0} cy={16} r={3.5} fill="#ffffff" />
                    )}
                  </g>
                </g>
              );
            })
          : sector === "utilities"
          ? utilities.map((util, idx) => {
              const startDeg = outerOffset + idx * outerStep;
              const endDeg = startDeg + outerStep;
              const geom = buildArcWedge(cx, cy, outerR0, outerR1, startDeg, endDeg, 2.8);
              const Icon = util.icon;
              const label = fa ? util.labelFa : util.labelEn;
              const posX = (geom.iconX + geom.labelX) / 2;
              const posY = (geom.iconY + geom.labelY) / 2;
              return (
                <g
                  key={util.id}
                  role="button"
                  tabIndex={0}
                  aria-label={label}
                  style={{ animationDelay: `${200 + idx * 75}ms` }}
                  className="ds-wheel-outer-wedge group cursor-pointer focus:outline-none"
                  onMouseEnter={() => {
                    setHoveredTitle(label);
                    setHoveredSub(fa ? "اجرای سریع" : "Quick action");
                  }}
                  onMouseLeave={() => {
                    setHoveredTitle(null);
                    setHoveredSub(null);
                  }}
                  onClick={util.onSelect}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      util.onSelect();
                    }
                  }}
                >
                  <path
                    d={geom.path}
                    className="fill-card stroke-border group-hover:fill-secondary transition-colors duration-150"
                    strokeWidth={1.25}
                  />
                  <foreignObject
                    x={Number((posX - 42).toFixed(2))}
                    y={Number((posY - 24).toFixed(2))}
                    width={84}
                    height={48}
                    className="pointer-events-none overflow-visible"
                  >
                    <div className="flex flex-col items-center justify-center text-center h-full px-1">
                      <Icon className="size-4 mb-1 text-foreground/85 shrink-0" />
                      <span className="text-[10.5px] font-medium leading-tight text-foreground truncate max-w-[80px]">
                        {label}
                      </span>
                    </div>
                  </foreignObject>
                </g>
              );
            })
          : (activeSectorItems as DashboardNavItem[]).map((item, idx) => {
              const startDeg = outerOffset + idx * outerStep;
              const endDeg = startDeg + outerStep;
              const geom = buildArcWedge(cx, cy, outerR0, outerR1, startDeg, endDeg, 2.4);
              const Icon = item.icon;
              const active = isNavItemActive(pathname, item.href);
              const fullLabel = fa ? item.label : item.labelEn;
              const shortLabel = fa
                ? item.shortLabel || item.label
                : item.shortLabelEn || item.labelEn;

              const posX = (geom.iconX + geom.labelX) / 2;
              const posY = (geom.iconY + geom.labelY) / 2;

              return (
                <g
                  key={item.href}
                  role="button"
                  tabIndex={0}
                  aria-label={fullLabel}
                  style={{ animationDelay: `${200 + idx * 75}ms` }}
                  className="ds-wheel-outer-wedge group cursor-pointer focus:outline-none"
                  onMouseEnter={() => {
                    setHoveredTitle(fullLabel);
                    setHoveredSub(fa ? "کلیک برای ورود" : "Open module");
                  }}
                  onMouseLeave={() => {
                    setHoveredTitle(null);
                    setHoveredSub(null);
                  }}
                  onClick={() => {
                    onClose?.();
                    router.push(item.href);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onClose?.();
                      router.push(item.href);
                    }
                  }}
                >
                  <path
                    d={geom.path}
                    style={
                      active
                        ? {
                            fill: "var(--studio-accent, var(--foreground))",
                            stroke: "var(--studio-accent, var(--foreground))",
                          }
                        : undefined
                    }
                    className={
                      active
                        ? "transition-all duration-200"
                        : "fill-card stroke-border group-hover:fill-secondary transition-colors duration-150"
                    }
                    strokeWidth={active ? 1.5 : 1.25}
                  />
                  <foreignObject
                    x={Number((posX - 42).toFixed(2))}
                    y={Number((posY - 24).toFixed(2))}
                    width={84}
                    height={48}
                    className="pointer-events-none overflow-visible"
                  >
                    <div className="flex flex-col items-center justify-center text-center h-full px-0.5">
                      <Icon
                        className={`size-4 mb-1 shrink-0 ${
                          active ? "text-white dark:text-zinc-950" : "text-foreground/85"
                        }`}
                      />
                      <span
                        className={`text-[10.5px] font-medium leading-tight truncate max-w-[78px] ${
                          active ? "text-white dark:text-zinc-950" : "text-foreground"
                        }`}
                      >
                        {shortLabel}
                      </span>
                    </div>
                  </foreignObject>
                </g>
              );
            })}
        </motion.g>

        {/* ─── INNER RING: Sector Selector Quadrants ─── */}
        {availableSectors.map((sec, idx) => {
          const startDeg = sectorOffset + idx * sectorStep;
          const endDeg = startDeg + sectorStep;
          const geom = buildArcWedge(cx, cy, innerR0, innerR1, startDeg, endDeg, 3.2);
          const isSelected = ringMode === "tools" && sector === sec.key;
          const Icon = sec.icon;
          const label = fa ? sec.labelFa : sec.labelEn;
          const posX = (geom.iconX + geom.labelX) / 2;
          const posY = (geom.iconY + geom.labelY) / 2;

          return (
            <g
              key={sec.key}
              role="button"
              tabIndex={0}
              aria-label={label}
              style={{ animationDelay: `${80 + idx * 85}ms` }}
              className="ds-wheel-inner-wedge group cursor-pointer focus:outline-none"
              onMouseEnter={() => {
                setHoveredTitle(label);
                setHoveredSub(
                  sec.key === "utilities"
                    ? fa
                      ? "تنظیمات محیطی"
                      : "Quick controls"
                    : fa
                    ? getNavGroupMetaForDivision(sec.key, division).descFa
                    : getNavGroupMetaForDivision(sec.key, division).descEn
                );
              }}
              onMouseLeave={() => {
                setHoveredTitle(null);
                setHoveredSub(null);
              }}
              onClick={() => {
                setRingMode("tools");
                setSector(sec.key);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setRingMode("tools");
                  setSector(sec.key);
                }
              }}
            >
              <path
                d={geom.path}
                style={
                  isSelected
                    ? {
                        stroke: "var(--studio-accent, var(--foreground))",
                      }
                    : undefined
                }
                className={
                  isSelected
                    ? "fill-secondary transition-all duration-150"
                    : "fill-card/95 stroke-border group-hover:fill-secondary/75 transition-colors duration-150"
                }
                strokeWidth={isSelected ? 1.8 : 1.1}
              />
              <foreignObject
                x={Number((posX - 32).toFixed(2))}
                y={Number((posY - 19).toFixed(2))}
                width={64}
                height={38}
                className="pointer-events-none overflow-visible"
              >
                <div className="flex flex-col items-center justify-center text-center h-full">
                  <Icon
                    className={`size-3.5 mb-0.5 shrink-0 ${
                      isSelected ? "text-foreground" : "text-muted-foreground"
                    }`}
                  />
                  <span
                    className={`text-[9.5px] font-medium leading-none truncate max-w-[60px] ${
                      isSelected ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              </foreignObject>
            </g>
          );
        })}

        {/* ─── CENTER HUB: Active Readout + COPIC Wheel Mode Switch ─── */}
        <g className="ds-wheel-hub">
          <circle
            cx={cx}
            cy={cy}
            r={58}
            className="fill-background stroke-border"
            strokeWidth={1.5}
          />
          <circle
            cx={cx}
            cy={cy}
            r={52}
            fill="none"
            style={{ stroke: "var(--studio-accent, var(--foreground))" }}
            strokeOpacity={0.35}
            strokeWidth={1.5}
            strokeDasharray={ringMode === "pigments" ? "none" : "4 4"}
          />

          <foreignObject x={cx - 48} y={cy - 48} width={96} height={96}>
            <div className="w-full h-full flex flex-col items-center justify-center text-center px-1.5">
              <button
                type="button"
                onClick={() =>
                  setRingMode((prev) => (prev === "tools" ? "pigments" : "tools"))
                }
                title={
                  fa
                    ? "تغییر حلقه بین ابزارها و پالت رنگ COPIC"
                    : "Toggle between Tools & COPIC Pigment Ring"
                }
                className="group/hub mb-1 inline-flex items-center gap-1 rounded-md border border-border bg-secondary/70 hover:bg-secondary px-2 py-0.5 text-[9px] font-medium text-foreground transition-colors cursor-pointer"
              >
                <span
                  className="size-2 rounded-full shrink-0"
                  style={{ backgroundColor: "var(--studio-accent, #B85328)" }}
                />
                <span>
                  {ringMode === "pigments"
                    ? fa
                      ? "ابزارها"
                      : "Tools"
                    : "COPIC"}
                </span>
                <Palette className="size-2.5 text-muted-foreground group-hover/hub:text-foreground" />
              </button>
              <div className="text-[11px] font-semibold text-foreground leading-tight line-clamp-2 max-w-[84px]">
                {centerTitle}
              </div>
              <div className="mt-0.5 text-[9px] text-muted-foreground truncate max-w-[84px]">
                {centerSub}
              </div>
            </div>
          </foreignObject>
        </g>
      </svg>
    </div>
  );

  if (mode === "embedded") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.65, rotate: -14 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{
          duration: 1,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative flex flex-col items-center"
      >
        {svgContent}
        {/* Subtle COPIC strip legend directly underneath the embedded wheel */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <button
            type="button"
            onClick={() => setRingMode("tools")}
            className={`px-2 py-1 text-[11px] transition-colors cursor-pointer ${
              ringMode === "tools"
                ? "text-foreground font-medium underline underline-offset-4"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {fa ? "حلقه ابزار" : "Tool Wheel"}
          </button>
          <span aria-hidden>·</span>
          <button
            type="button"
            onClick={() => setRingMode("pigments")}
            className={`px-2 py-1 text-[11px] transition-colors cursor-pointer ${
              ringMode === "pigments"
                ? "text-foreground font-medium underline underline-offset-4"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {fa ? "پالت رنگ COPIC" : "COPIC Pigments"}
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="radial-wheel-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/75 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
          role="dialog"
          aria-modal="true"
          aria-label={fa ? "چرخ ابزار مدیریت نیله" : "Neeleh Radial Studio Wheel"}
        >
          <motion.div
            key="radial-wheel-stage"
            initial={{ opacity: 0, scale: 0.08, rotate: -28 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{
              opacity: 0,
              scale: 0.25,
              rotate: 16,
              transition: { duration: 0.28, ease: "easeIn" },
            }}
            transition={{
              duration: 1,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{ transformOrigin: "center center" }}
            className="relative flex flex-col items-center max-w-full will-change-transform"
          >
            {/* Top contextual bar inside radial modal */}
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2.5 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                {fa ? divisionMeta.panelFa : divisionMeta.panelEn}
              </span>
              {onChangeDivision && (
                <div
                  role="group"
                  aria-label={fa ? "انتخاب پنل آکادمی یا دفتر" : "Switch panel division"}
                  className="inline-flex items-center rounded-md border border-border bg-card p-0.5 gap-0.5"
                >
                  {(["academy", "office"] as const).map((div) => {
                    const active = division === div;
                    const meta = ADMIN_DIVISION_META[div];
                    const DivIcon = div === "office" ? Building2 : GraduationCap;
                    return (
                      <button
                        key={div}
                        type="button"
                        onClick={() => onChangeDivision(div)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1 rounded-[4px] px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label={fa ? "بستن چرخ ابزار" : "Close wheel"}
                className="ms-1 inline-flex size-8 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-secondary transition-colors cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {svgContent}

            {/* Quick bottom pigment dots inside overlay */}
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-card/90 px-3 py-2">
              <span className="text-[11px] text-muted-foreground me-1 whitespace-nowrap">
                {fa ? "رنگ استودیو:" : "Pigment:"}
              </span>
              {STUDIO_PIGMENTS.map((p) => {
                const active = p.id === pigment.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectPigment(p)}
                    title={`${p.code} · ${fa ? p.labelFa : p.labelEn}`}
                    aria-label={`${p.code} ${fa ? p.labelFa : p.labelEn}`}
                    className={`relative size-6 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                      active
                        ? "scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-card"
                        : "hover:scale-105"
                    }`}
                    style={{ backgroundColor: p.hex }}
                  >
                    {active && <Check className="size-3 text-white" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
