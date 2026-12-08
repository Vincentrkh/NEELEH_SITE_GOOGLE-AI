"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  COURSE_ID_TO_SLUG,
  getCourseArtworkKey,
  normalizeSearchText,
  type CourseArtworkKey,
} from "@/lib/domain/academy-rules";
import {
  COURSE_SOFTWARE_MAP,
  SOFTWARE_LOGOS,
  type SoftwareLogoId,
} from "@/lib/illustration/software-logos";
import { useSafeReducedMotion } from "@/hooks/use-safe-reduced-motion";

export type PointerOffset = { x: number; y: number };

type CourseSoftwareArtworkProps = {
  /** DB slug, 01..09 index, or title */
  slugOrKey: string;
  /** Optional external pointer in normalized [-1..1] range (e.g. from row hover stage) */
  externalPointer?: PointerOffset;
  /** Compact variant hides subtle HUD coordinate lines for small cards/badges */
  compact?: boolean;
  /** Disable <a> links around software badges when rendered inside a parent link or button */
  disableLinks?: boolean;
  className?: string;
};

const ARTWORK_KEY_TO_DEFAULT_SLUG: Record<CourseArtworkKey, string> = {
  autocad: "autocad-phase2",
  sketchup: "sketchup-modeling",
  revit: "revit-bim",
  rhino: "rhino-nurbs",
  render: "blender-architecture",
  excel: "excel-smart-takeoff",
  grasshopper: "grasshopper-parametric",
  automation: "b2b-automation",
  "ai-bim": "ai-architecture",
};

function resolveCourseSlug(slugOrKey: string): string {
  const norm = normalizeSearchText(slugOrKey);
  if (COURSE_SOFTWARE_MAP[norm]) return norm;
  if (COURSE_ID_TO_SLUG[norm]) return COURSE_ID_TO_SLUG[norm];
  // Match known slug substring inside title/key if passed
  for (const known of Object.keys(COURSE_SOFTWARE_MAP)) {
    if (norm === known || norm.includes(known)) return known;
  }
  const fallbackKey = getCourseArtworkKey(slugOrKey);
  return ARTWORK_KEY_TO_DEFAULT_SLUG[fallbackKey] ?? "autocad-phase2";
}

function SoftwareEmblem({ id }: { id: SoftwareLogoId }) {
  switch (id) {
    case "autocad":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#D62828" fillOpacity="0.14" stroke="#D62828" strokeWidth="1.2" />
          <path d="M7.5 21 L12 7 L16 7 L20.5 21 L17.3 21 L16 17 L12 17 L10.7 21 Z" fill="#D62828" />
          <path d="M12.8 14.5 L15.2 14.5 L14 9.8 Z" fill="var(--background)" />
        </g>
      );
    case "revit":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#1D4ED8" fillOpacity="0.14" stroke="#1D4ED8" strokeWidth="1.2" />
          <path d="M8 21 L8 7 L15 7 C18.2 7 20 8.6 20 11.4 C20 13.8 18.6 15.2 16 15.6 L20.5 21 L17 21 L13.2 15.8 L11 15.8 L11 21 Z" fill="#1D4ED8" />
          <path d="M11 9.6 L11 13.4 L14.8 13.4 C16.3 13.4 17 12.6 17 11.5 C17 10.4 16.3 9.6 14.8 9.6 Z" fill="var(--background)" />
        </g>
      );
    case "revit-structure":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#0F766E" fillOpacity="0.14" stroke="#0F766E" strokeWidth="1.2" />
          <path d="M7.5 20 L7.5 8 L13 8 C15.5 8 17 9.4 17 11.5 C17 13.3 15.8 14.4 14 14.8 L17.5 20 L14.5 20 L11.5 15 L10 15 L10 20 Z" fill="#0F766E" />
          <path d="M18 9 H22 M20 9 V19 M18 19 H22" stroke="#0F766E" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case "dynamo":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#7C3AED" fillOpacity="0.14" stroke="#7C3AED" strokeWidth="1.2" />
          <circle cx="8" cy="10" r="2.1" fill="#7C3AED" />
          <circle cx="8" cy="18" r="2.1" fill="#7C3AED" />
          <circle cx="20" cy="14" r="2.5" fill="#A855F7" />
          <path d="M10.2 10 C14 10 14 14 17.5 14 M10.2 18 C14 18 14 14 17.5 14" stroke="#7C3AED" strokeWidth="1.6" fill="none" />
        </g>
      );
    case "archicad":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#0284C7" fillOpacity="0.14" stroke="#0284C7" strokeWidth="1.2" />
          <polygon points="14,6 21,10 21,18 14,22 7,18 7,10" fill="none" stroke="#0284C7" strokeWidth="1.4" />
          <path d="M10.5 17.5 L14 9 L17.5 17.5 M11.6 15 H16.4" stroke="#0284C7" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </g>
      );
    case "ifc":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#0EA5E9" fillOpacity="0.14" stroke="#0EA5E9" strokeWidth="1.2" />
          <polygon points="14,6 20.5,9.5 20.5,17 14,20.5 7.5,17 7.5,9.5" fill="none" stroke="#0EA5E9" strokeWidth="1.3" />
          <line x1="14" y1="13" x2="14" y2="20.5" stroke="#0EA5E9" strokeWidth="1.2" />
          <line x1="7.5" y1="9.5" x2="14" y2="13" stroke="#10B981" strokeWidth="1.2" />
          <line x1="20.5" y1="9.5" x2="14" y2="13" stroke="#10B981" strokeWidth="1.2" />
        </g>
      );
    case "bonsai":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#059669" fillOpacity="0.14" stroke="#059669" strokeWidth="1.2" />
          <path d="M14 20 V12.5 C14 10.5 16 9.5 18 9.5 M14 15 C11.8 14 10 12 10 10" stroke="#059669" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <ellipse cx="18.5" cy="8.5" rx="3.2" ry="2" fill="#059669" />
          <ellipse cx="9.8" cy="9.5" rx="2.8" ry="1.8" fill="#10B981" />
          <ellipse cx="14" cy="7" rx="3" ry="1.8" fill="#059669" />
        </g>
      );
    case "sketchup":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#E11D48" fillOpacity="0.14" stroke="#E11D48" strokeWidth="1.2" />
          <polygon points="14,6 21,10 21,18 14,22 7,18 7,10" fill="none" stroke="#E11D48" strokeWidth="1.3" />
          <polygon points="14,8.5 18.5,11 14,13.5 9.5,11" fill="#E11D48" fillOpacity="0.85" />
          <polyline points="9.5,11 9.5,16 14,18.5 18.5,16 18.5,11" fill="none" stroke="#E11D48" strokeWidth="1.2" />
        </g>
      );
    case "blender":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#EA580C" fillOpacity="0.14" stroke="#EA580C" strokeWidth="1.2" />
          <path d="M9.5 8.5 H16 M6.5 12.5 L13.5 11.5 M8 17.5 L12.5 14" stroke="#EA580C" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="15.6" cy="15" r="5.5" fill="none" stroke="#EA580C" strokeWidth="2" />
          <circle cx="15.6" cy="15" r="2.4" fill="#2563EB" />
        </g>
      );
    case "3dsmax":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#0D9488" fillOpacity="0.14" stroke="#0D9488" strokeWidth="1.2" />
          <path d="M8 8.5 H18 L13.5 13 L19 16 L9.5 20.5 L12 15.5 L7 12 Z" fill="#0D9488" />
        </g>
      );
    case "vray":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#2563EB" fillOpacity="0.14" stroke="#2563EB" strokeWidth="1.2" />
          <circle cx="14" cy="14" r="7" fill="none" stroke="#2563EB" strokeWidth="1.4" />
          <path d="M9.5 9.5 L14 19.5 L18.5 9.5" stroke="#F97316" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );
    case "lumion":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#0284C7" fillOpacity="0.14" stroke="#0284C7" strokeWidth="1.2" />
          <circle cx="14" cy="12" r="5.2" fill="none" stroke="#0284C7" strokeWidth="1.5" />
          <circle cx="14" cy="12" r="2.4" fill="#F59E0B" />
          <path d="M7.5 19.5 C10.5 17 17.5 17 20.5 19.5" stroke="#0284C7" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </g>
      );
    case "photoshop":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
          <text x="14" y="18" textAnchor="middle" fontSize="11" fontFamily="sans-serif" fontWeight="bold" fill="#38BDF8">Ps</text>
        </g>
      );
    case "rhino":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#334155" fillOpacity="0.14" stroke="#334155" strokeWidth="1.2" />
          <path d="M6.5 19 L8.5 13 L12 10 H16.5 L20 11 L22 8.2 L20.5 13.5 L22 15.2 L19.8 17.5 L15.5 18 L13 19.5 Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <polygon points="18,10.5 22,8.2 20.5,13.5" fill="#D92B2B" />
        </g>
      );
    case "grasshopper":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#16A34A" fillOpacity="0.14" stroke="#16A34A" strokeWidth="1.2" />
          <rect x="8" y="9" width="12" height="10" rx="2.5" fill="#16A34A" fillOpacity="0.2" stroke="#16A34A" strokeWidth="1.3" />
          <path d="M10.5 15 Q14 10 17.5 15" stroke="#16A34A" strokeWidth="1.4" fill="none" />
        </g>
      );
    case "ladybug":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#DC2626" fillOpacity="0.14" stroke="#DC2626" strokeWidth="1.2" />
          <circle cx="14" cy="14.8" r="5.8" fill="#DC2626" fillOpacity="0.85" />
          <circle cx="14" cy="8.2" r="2.4" fill="#1E293B" />
          <line x1="14" y1="10.5" x2="14" y2="20.5" stroke="#1E293B" strokeWidth="1.2" />
        </g>
      );
    case "honeybee":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#D97706" fillOpacity="0.14" stroke="#D97706" strokeWidth="1.2" />
          <polygon points="14,6.5 19.5,9.5 19.5,16 14,19 8.5,16 8.5,9.5" fill="#FBBF24" fillOpacity="0.35" stroke="#D97706" strokeWidth="1.3" />
          <line x1="9" y1="12" x2="19" y2="12" stroke="#92400E" strokeWidth="1.2" />
          <line x1="9" y1="15" x2="19" y2="15" stroke="#92400E" strokeWidth="1.2" />
        </g>
      );
    case "comfyui":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#0891B2" fillOpacity="0.14" stroke="#0891B2" strokeWidth="1.2" />
          <rect x="5.5" y="7.5" width="6.5" height="4.8" rx="1.2" fill="#0891B2" />
          <rect x="5.5" y="15.8" width="6.5" height="4.8" rx="1.2" fill="#0891B2" />
          <rect x="16" y="11.5" width="7" height="5.2" rx="1.2" fill="#22D3EE" stroke="#0891B2" strokeWidth="1" />
          <path d="M12 10 C14 10 14 14 16 14 M12 18 C14 18 14 14.5 16 14.5" stroke="#0891B2" strokeWidth="1.2" fill="none" />
        </g>
      );
    case "enscape":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#EA580C" fillOpacity="0.14" stroke="#EA580C" strokeWidth="1.2" />
          <polygon points="14,6 21,14 14,22 7,14" fill="none" stroke="#EA580C" strokeWidth="1.4" />
          <circle cx="14" cy="14" r="3" fill="#EA580C" />
        </g>
      );
    case "excel":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#15803D" fillOpacity="0.14" stroke="#15803D" strokeWidth="1.2" />
          <rect x="6.5" y="6.5" width="15" height="15" rx="2.5" fill="#15803D" />
          <path d="M10.5 10.5 L17.5 17.5 M17.5 10.5 L10.5 17.5" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case "python":
      return (
        <g>
          <rect x="2" y="2" width="24" height="24" rx="5" fill="#2563EB" fillOpacity="0.14" stroke="#2563EB" strokeWidth="1.2" />
          <circle cx="12" cy="11" r="4" fill="#2563EB" />
          <circle cx="16" cy="17" r="4" fill="#EAB308" />
        </g>
      );
  }
}

export function CourseSoftwareArtwork({
  slugOrKey,
  externalPointer,
  compact = false,
  disableLinks = false,
  className = "",
}: CourseSoftwareArtworkProps) {
  const resolvedSlug = resolveCourseSlug(slugOrKey);
  const logos = COURSE_SOFTWARE_MAP[resolvedSlug] ?? [];
  const reduced = useSafeReducedMotion();
  const containerRef = React.useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  React.useEffect(() => {
    if (!externalPointer) return;
    rawX.set(Math.max(-1, Math.min(1, externalPointer.x)));
    rawY.set(Math.max(-1, Math.min(1, externalPointer.y)));
  }, [externalPointer, rawX, rawY]);

  const springConfig = { stiffness: 150, damping: 20, mass: 0.6 };
  const px = useSpring(rawX, springConfig);
  const py = useSpring(rawY, springConfig);

  const shiftX = useTransform(px, [-1, 1], [-12, 12]);
  const shiftY = useTransform(py, [-1, 1], [-10, 10]);
  const slowX = useTransform(px, [-1, 1], [-6, 6]);
  const slowY = useTransform(py, [-1, 1], [-5, 5]);
  const rotDeg = useTransform(px, [-1, 1], [-8, 8]);
  const bladeRot = useTransform(px, [-1, 1], [-18, 18]);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduced || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    rawX.set(Math.max(-1, Math.min(1, nx)));
    rawY.set(Math.max(-1, Math.min(1, ny)));
  }

  function handleMouseLeave() {
    if (externalPointer) return;
    rawX.set(0);
    rawY.set(0);
  }

  const primaryStroke = "currentColor";
  const accent = "#D92B2B";
  const cyan = "#0284C7";
  const green = "#059669";
  const amber = "#D97706";

  return (
    <div
      ref={containerRef}
      dir="ltr"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label={resolvedSlug}
      className={`relative select-none overflow-hidden text-foreground ${className}`}
    >
      <motion.svg
        viewBox="0 0 320 224"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full block"
        style={{ direction: "ltr" }}
        animate={reduced ? undefined : { y: [0, -2, 0] }}
        transition={reduced ? undefined : { duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
      >
        {!compact && (
          <g stroke={primaryStroke} strokeOpacity="0.08" strokeWidth="0.75">
            <line x1="20" y1="24" x2="300" y2="24" />
            <line x1="20" y1="172" x2="300" y2="172" />
            <line x1="28" y1="14" x2="28" y2="180" />
            <line x1="292" y1="14" x2="292" y2="180" />
          </g>
        )}

        {/* Unique Interactive Scene Per Course Slug */}
        {resolvedSlug === "architecture-for-life-studio" && (
          <g>
            <path d="M 75 74 A 105 90 0 0 1 245 74" stroke={amber} strokeDasharray="4 3" strokeWidth="1.2" />
            <motion.circle cx="160" cy="40" r="8" stroke={amber} strokeWidth="1.5" fill={amber} fillOpacity="0.2" style={reduced ? undefined : { x: shiftX, y: slowY }} />
            <motion.g style={reduced ? undefined : { x: slowX, y: slowY }} stroke={primaryStroke} strokeWidth="1.5">
              <polygon points="88,125 160,158 232,125 160,92" fill="var(--background)" />
              <polygon points="88,125 124,142 124,98 88,82" />
              <polygon points="232,125 196,142 196,98 232,82" />
              <ellipse cx="160" cy="126" rx="20" ry="9" stroke={cyan} fill={cyan} fillOpacity="0.2" />
            </motion.g>
          </g>
        )}

        {resolvedSlug === "autocad-phase2" && (
          <g>
            <motion.g style={reduced ? undefined : { x: slowX, y: slowY }} stroke={primaryStroke} strokeWidth="1.6">
              <rect x="64" y="42" width="192" height="112" />
              <line x1="158" y1="42" x2="158" y2="112" />
              <motion.line
                x1="158" y1="112" x2="196" y2="112"
                stroke={accent} strokeWidth="2"
                animate={reduced ? undefined : { rotate: [0, 75, 0] }}
                transition={reduced ? undefined : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformOrigin: "158px 112px", transformBox: "view-box" }}
              />
              <path d="M 196 112 A 38 38 0 0 1 158 150" stroke={accent} strokeWidth="1" strokeDasharray="3 2" />
            </motion.g>
            <motion.g style={reduced ? undefined : { x: shiftX, y: shiftY }} stroke={cyan} strokeWidth="0.9" strokeDasharray="3 3">
              <line x1="115" y1="28" x2="115" y2="165" />
              <line x1="48" y1="92" x2="272" y2="92" />
              <rect x="108" y="85" width="14" height="14" strokeDasharray="none" stroke={accent} />
            </motion.g>
          </g>
        )}

        {resolvedSlug === "phase2-working-drawings" && (
          <g>
            <motion.g style={reduced ? undefined : { x: slowX, y: slowY }}>
              <path d="M 85 48 H 126 V 95 H 242 V 125 H 126 V 162 H 85 Z" stroke={primaryStroke} strokeWidth="1.6" />
              <path d="M 134 86 C 142 78, 150 94, 158 86 C 166 78, 174 94, 182 86 C 190 78, 198 94, 206 86 C 214 78, 222 94, 230 86" stroke={amber} strokeWidth="2" />
              <polyline points="126,48 126,40 85,40 85,90" stroke={accent} strokeWidth="2" />
              <rect x="66" y="58" width="10" height="98" stroke={cyan} strokeWidth="1.4" />
            </motion.g>
          </g>
        )}

        {resolvedSlug === "revit-bim" && (
          <g>
            <g stroke={primaryStroke} strokeOpacity="0.35" strokeDasharray="3 3">
              <line x1="56" y1="54" x2="264" y2="54" />
              <line x1="56" y1="104" x2="264" y2="104" />
              <line x1="56" y1="154" x2="264" y2="154" />
            </g>
            <motion.g style={reduced ? undefined : { x: shiftX, y: slowY }}>
              <polygon points="95,148 160,174 225,148 160,122" stroke={primaryStroke} strokeWidth="1.4" fill="var(--background)" />
              <line x1="115" y1="140" x2="115" y2="52" stroke={cyan} strokeWidth="1.8" />
              <line x1="160" y1="160" x2="160" y2="72" stroke={cyan} strokeWidth="1.8" />
              <line x1="205" y1="140" x2="205" y2="52" stroke={cyan} strokeWidth="1.8" />
              <polygon points="160,110 205,92 205,134 160,152" stroke={accent} fill={accent} fillOpacity="0.2" strokeWidth="1.6" />
              <polygon points="95,98 160,124 225,98 160,72" stroke={primaryStroke} strokeWidth="1.4" fill="var(--background)" />
              <path d="M 118 90 L 160 108 L 202 90" stroke={green} strokeWidth="2.2" strokeDasharray="5 3" />
            </motion.g>
          </g>
        )}

        {resolvedSlug === "openbim-qa-control" && (
          <g>
            <motion.g style={reduced ? undefined : { x: slowX, y: slowY }} stroke={primaryStroke} strokeWidth="1.3">
              <rect x="44" y="42" width="76" height="26" rx="4" stroke={cyan} />
              <text x="82" y="59" textAnchor="middle" fill="currentColor" stroke="none" fontSize="9" fontFamily="monospace">IfcProject</text>
              <path d="M 82 68 V 126 H 118 M 82 96 H 118" strokeOpacity="0.5" />
              <rect x="118" y="82" width="144" height="26" rx="4" stroke={green} fill={green} fillOpacity="0.1" />
              <text x="190" y="99" textAnchor="middle" fill={green} stroke="none" fontSize="8.5" fontFamily="monospace">IDS 1.0 · PASS 95%</text>
              <rect x="118" y="114" width="144" height="26" rx="4" stroke={accent} fill={accent} fillOpacity="0.12" />
              <text x="190" y="131" textAnchor="middle" fill={accent} stroke="none" fontSize="8.5" fontFamily="monospace">BCF-104 · CLASH ISSUE</text>
            </motion.g>
          </g>
        )}

        {resolvedSlug === "revit-structure" && (
          <g>
            <motion.g style={reduced ? undefined : { x: slowX, y: slowY }}>
              <rect x="64" y="42" width="68" height="108" rx="4" stroke={primaryStroke} strokeWidth="1.6" />
              <rect x="74" y="52" width="48" height="88" rx="6" stroke={green} strokeWidth="2" />
              <circle cx="80" cy="58" r="3" fill={accent} /><circle cx="116" cy="58" r="3" fill={accent} />
              <circle cx="80" cy="134" r="3.5" fill={accent} /><circle cx="98" cy="134" r="3.5" fill={accent} /><circle cx="116" cy="134" r="3.5" fill={accent} />
              <line x1="158" y1="68" x2="262" y2="68" stroke={primaryStroke} strokeWidth="1.8" />
              <motion.path
                d="M 162 68 Q 210 148 258 68"
                stroke={accent} strokeWidth="2" fill={accent} fillOpacity="0.14"
                animate={reduced ? undefined : { d: ["M 162 68 Q 210 135 258 68", "M 162 68 Q 210 156 258 68", "M 162 68 Q 210 135 258 68"] }}
                transition={reduced ? undefined : { duration: 3.4, repeat: Infinity }}
              />
            </motion.g>
          </g>
        )}

        {resolvedSlug === "dynamo-revit" && (
          <g>
            <motion.g style={reduced ? undefined : { x: slowX, y: slowY }} strokeWidth="1.5">
              <rect x="40" y="48" width="62" height="28" rx="5" stroke={cyan} />
              <rect x="40" y="108" width="62" height="28" rx="5" stroke={accent} />
              <rect x="134" y="76" width="66" height="36" rx="5" stroke={primaryStroke} />
              <rect x="228" y="76" width="56" height="36" rx="5" stroke={green} />
              <motion.path d="M 102 62 C 118 62 118 92 134 92 M 102 122 C 118 122 118 96 134 96 M 200 94 H 228" stroke={cyan} strokeDasharray="4 3" animate={reduced ? undefined : { strokeDashoffset: [0, -14] }} transition={reduced ? undefined : { duration: 1.4, repeat: Infinity, ease: "linear" }} />
            </motion.g>
          </g>
        )}

        {resolvedSlug === "archicad-bim" && (
          <g>
            <motion.g style={reduced ? undefined : { x: shiftX, y: slowY }}>
              <polygon points="86,120 140,88 140,145 86,177" stroke={primaryStroke} strokeWidth="1.5" fill="var(--background)" />
              <polygon points="154,80 185,62 185,119 154,137" stroke={amber} strokeWidth="1.5" fill={amber} fillOpacity="0.2" />
              <polygon points="200,56 226,41 226,98 200,113" stroke={cyan} strokeWidth="1.6" fill={cyan} fillOpacity="0.2" />
              <line x1="140" y1="116" x2="200" y2="85" stroke={accent} strokeDasharray="3 2" strokeWidth="1.5" />
            </motion.g>
          </g>
        )}

        {resolvedSlug === "interior-design" && (
          <g>
            <motion.g style={reduced ? undefined : { x: slowX, y: slowY }}>
              <polygon points="75,134 160,172 245,134 160,96" stroke={primaryStroke} strokeWidth="1.5" />
              <polygon points="75,134 75,62 160,100 160,172" stroke={primaryStroke} strokeWidth="1.5" />
              <polygon points="245,134 245,62 160,100 160,172" stroke={primaryStroke} strokeWidth="1.5" />
              <line x1="160" y1="36" x2="160" y2="68" stroke={primaryStroke} strokeWidth="1.4" />
              <polygon points="160,68 122,145 198,145" fill={amber} fillOpacity="0.16" />
              <circle cx="160" cy="68" r="5" fill={amber} />
            </motion.g>
          </g>
        )}

        {resolvedSlug === "climate-comfort-sustainable-design" && (
          <g>
            <polyline points="82,148 82,78 215,62 244,62 215,72 215,148 82,148" stroke={primaryStroke} strokeWidth="1.6" />
            <line x1="252" y1="36" x2="214" y2="64" stroke={accent} strokeWidth="1.8" strokeDasharray="3 2" />
            <line x1="255" y1="88" x2="128" y2="148" stroke={amber} strokeWidth="1.6" />
            <motion.path d="M 62 132 C 120 132 145 112 162 48" stroke={cyan} strokeWidth="2.2" strokeDasharray="5 3" animate={reduced ? undefined : { strokeDashoffset: [0, -16] }} transition={reduced ? undefined : { duration: 1.6, repeat: Infinity, ease: "linear" }} />
          </g>
        )}

        {resolvedSlug === "landscape-outdoor-design" && (
          <g>
            <g stroke={green} strokeOpacity="0.5" strokeWidth="1.2">
              <path d="M 46 82 Q 125 54 195 96 T 274 78" />
              <path d="M 46 112 Q 125 90 195 124 T 274 110" />
              <path d="M 46 142 Q 125 124 195 152 T 274 142" />
            </g>
            <motion.path d="M 64 156 C 120 120 155 96 248 64" stroke={amber} strokeWidth="2.2" strokeDasharray="6 4" animate={reduced ? undefined : { strokeDashoffset: [0, -20] }} transition={reduced ? undefined : { duration: 2.2, repeat: Infinity, ease: "linear" }} />
            <circle cx="110" cy="84" r="19" stroke={green} fill={green} fillOpacity="0.2" strokeWidth="1.5" />
            <circle cx="215" cy="128" r="22" stroke={green} fill={green} fillOpacity="0.2" strokeWidth="1.5" />
            <circle cx="172" cy="64" r="14" stroke={cyan} fill={cyan} fillOpacity="0.2" strokeWidth="1.5" />
          </g>
        )}

        {resolvedSlug === "urban-design-public-spaces" && (
          <g>
            <g stroke={primaryStroke} strokeWidth="1.3">
              <rect x="46" y="40" width="65" height="46" rx="3" />
              <rect x="209" y="40" width="65" height="46" rx="3" />
              <rect x="46" y="114" width="65" height="46" rx="3" />
              <rect x="209" y="114" width="65" height="46" rx="3" />
            </g>
            <circle cx="160" cy="100" r="32" stroke={cyan} fill={cyan} fillOpacity="0.14" strokeWidth="1.6" />
            <motion.path d="M 38 100 H 282" stroke={accent} strokeWidth="1.8" strokeDasharray="5 4" animate={reduced ? undefined : { strokeDashoffset: [0, -18] }} transition={reduced ? undefined : { duration: 1.8, repeat: Infinity, ease: "linear" }} />
            <motion.path d="M 160 32 V 168" stroke={green} strokeWidth="1.8" strokeDasharray="5 4" animate={reduced ? undefined : { strokeDashoffset: [0, -18] }} transition={reduced ? undefined : { duration: 2.1, repeat: Infinity, ease: "linear" }} />
          </g>
        )}

        {resolvedSlug === "heritage-adaptive-reuse" && (
          <g>
            <path d="M 78 158 V 96 Q 78 52 160 40 Q 242 52 242 96 V 158 H 214 V 100 Q 214 68 160 58 Q 106 68 106 100 V 158 Z" stroke={primaryStroke} fill={amber} fillOpacity="0.16" strokeWidth="1.6" />
            <g stroke={cyan} strokeWidth="2">
              <line x1="112" y1="118" x2="208" y2="118" />
              <line x1="126" y1="118" x2="126" y2="158" />
              <line x1="194" y1="118" x2="194" y2="158" />
            </g>
            <motion.line x1="70" y1="80" x2="250" y2="80" stroke={accent} strokeWidth="1.4" strokeDasharray="4 3" animate={reduced ? undefined : { y1: [44, 152, 44], y2: [44, 152, 44] }} transition={reduced ? undefined : { duration: 4.5, repeat: Infinity }} />
          </g>
        )}

        {resolvedSlug === "sketchup-modeling" && (
          <g>
            <line x1="160" y1="108" x2="245" y2="152" stroke={accent} strokeWidth="1.1" />
            <line x1="160" y1="108" x2="75" y2="152" stroke={green} strokeWidth="1.1" />
            <line x1="160" y1="108" x2="160" y2="28" stroke={cyan} strokeWidth="1.1" />
            <motion.g style={reduced ? undefined : { rotate: rotDeg, x: slowX, y: slowY, transformOrigin: "160px 105px", transformBox: "view-box" }} stroke={primaryStroke} strokeWidth="1.6" strokeLinejoin="round">
              <polygon points="160,38 220,73 220,137 160,172 100,137 100,73" />
              <polyline points="100,73 160,108 220,73" />
              <line x1="160" y1="108" x2="160" y2="172" />
              <polygon points="160,56 196,77 160,98 124,77" stroke={accent} fill={accent} fillOpacity="0.16" />
            </motion.g>
          </g>
        )}

        {resolvedSlug === "blender-architecture" && (
          <g>
            <motion.g style={reduced ? undefined : { x: slowX, y: slowY }}>
              <polygon points="64,132 160,168 256,132 160,96" stroke={primaryStroke} strokeWidth="1.4" fill="var(--background)" />
              <g stroke="#EA580C" strokeWidth="2.2">
                <line x1="100" y1="126" x2="100" y2="62" />
                <line x1="124" y1="134" x2="124" y2="54" />
                <line x1="148" y1="142" x2="148" y2="48" />
                <line x1="172" y1="142" x2="172" y2="52" />
                <line x1="196" y1="134" x2="196" y2="60" />
                <line x1="220" y1="126" x2="220" y2="70" />
              </g>
              <motion.path d="M 92 62 Q 160 28 228 70" stroke={cyan} strokeWidth="2.4" animate={reduced ? undefined : { d: ["M 92 62 Q 160 26 228 70", "M 92 62 Q 160 16 228 70", "M 92 62 Q 160 26 228 70"] }} transition={reduced ? undefined : { duration: 3.8, repeat: Infinity }} />
            </motion.g>
          </g>
        )}

        {resolvedSlug === "max-vray-to-blender-workshop" && (
          <g>
            <circle cx="92" cy="96" r="36" stroke="#0D9488" strokeWidth="1.8" fill="#0D9488" fillOpacity="0.12" />
            <circle cx="228" cy="96" r="36" stroke="#EA580C" strokeWidth="2" fill="#EA580C" fillOpacity="0.16" />
            <motion.line x1="132" y1="96" x2="184" y2="96" stroke="#EA580C" strokeWidth="2.4" strokeDasharray="5 4" animate={reduced ? undefined : { strokeDashoffset: [0, -18] }} transition={reduced ? undefined : { duration: 1.2, repeat: Infinity, ease: "linear" }} />
            <polygon points="180,89 192,96 180,103" fill="#EA580C" />
          </g>
        )}

        {resolvedSlug === "building-performance-simulation" && (
          <g>
            <g transform="translate(64, 42)">
              {[0, 1, 2, 3].map((c) =>
                [0, 1, 2].map((r) => {
                  const fills = ["#DC2626", "#EA580C", "#F59E0B", "#10B981", "#0284C7"];
                  const fill = fills[(c + r) % fills.length];
                  return <rect key={`${c}-${r}`} x={c * 48} y={r * 36} width="44" height="32" rx="3" fill={fill} fillOpacity="0.58" />;
                }),
              )}
              <motion.line x1="0" y1="0" x2="0" y2="108" stroke={primaryStroke} strokeWidth="2" animate={reduced ? undefined : { x1: [0, 188, 0], x2: [0, 188, 0] }} transition={reduced ? undefined : { duration: 4.4, repeat: Infinity }} />
            </g>
          </g>
        )}

        {resolvedSlug === "ai-concept-studio" && (
          <g>
            <rect x="48" y="44" width="90" height="96" rx="6" stroke={cyan} strokeWidth="1.5" />
            <polygon points="62,118 93,66 124,118" stroke={cyan} strokeWidth="1.6" />
            <motion.line x1="142" y1="92" x2="178" y2="92" stroke={accent} strokeWidth="2" strokeDasharray="4 3" animate={reduced ? undefined : { strokeDashoffset: [0, -14] }} transition={reduced ? undefined : { duration: 1.2, repeat: Infinity, ease: "linear" }} />
            <rect x="182" y="44" width="90" height="96" rx="6" stroke={accent} fill={accent} fillOpacity="0.1" strokeWidth="1.6" />
            <polygon points="196,118 227,64 258,118" stroke={accent} fill={accent} fillOpacity="0.24" strokeWidth="1.6" />
          </g>
        )}

        {resolvedSlug === "lumion-rendering" && (
          <g>
            <motion.circle cx="238" cy="52" r="14" stroke={amber} fill={amber} fillOpacity="0.25" strokeWidth="1.6" animate={reduced ? undefined : { scale: [1, 1.15, 1] }} transition={reduced ? undefined : { duration: 3, repeat: Infinity }} style={{ transformOrigin: "238px 52px", transformBox: "view-box" }} />
            <rect x="86" y="76" width="144" height="44" stroke={primaryStroke} strokeWidth="1.6" />
            <rect x="108" y="84" width="76" height="30" fill={cyan} fillOpacity="0.24" stroke={cyan} strokeWidth="1.2" />
            <polygon points="66,124 252,124 276,158 44,158" fill={cyan} fillOpacity="0.16" stroke={cyan} strokeWidth="1.2" />
            <polygon points="56,156 126,90 126,124" fill={accent} fillOpacity="0.16" stroke={accent} strokeDasharray="3 2" />
          </g>
        )}

        {resolvedSlug === "ai-architectural-cinema" && (
          <g>
            {[0, 1, 2].map((idx) => (
              <rect key={idx} x={42 + idx * 82} y="42" width="74" height="58" rx="4" stroke={idx === 1 ? accent : cyan} strokeWidth="1.4" />
            ))}
            <rect x="42" y="114" width="238" height="38" rx="5" stroke={primaryStroke} strokeOpacity="0.35" />
            <rect x="52" y="122" width="66" height="10" rx="2" fill={cyan} fillOpacity="0.45" />
            <rect x="124" y="122" width="72" height="10" rx="2" fill={amber} fillOpacity="0.45" />
            <rect x="202" y="122" width="68" height="10" rx="2" fill={green} fillOpacity="0.45" />
            <motion.line x1="60" y1="110" x2="60" y2="156" stroke={accent} strokeWidth="2" animate={reduced ? undefined : { x1: [52, 265, 52], x2: [52, 265, 52] }} transition={reduced ? undefined : { duration: 5.5, repeat: Infinity }} />
          </g>
        )}

        {resolvedSlug === "photoshop-architecture" && (
          <g>
            <motion.g style={reduced ? undefined : { x: slowX, y: slowY }}>
              <rect x="54" y="48" width="104" height="92" rx="5" stroke={cyan} fill={cyan} fillOpacity="0.1" />
              <rect x="74" y="60" width="104" height="92" rx="5" stroke={primaryStroke} fill="var(--background)" strokeWidth="1.5" />
              <polygon points="92,134 126,88 162,134" stroke={accent} fill={accent} fillOpacity="0.2" strokeWidth="1.4" />
            </motion.g>
            <rect x="194" y="48" width="84" height="66" rx="5" stroke={primaryStroke} strokeOpacity="0.4" />
            <motion.path d="M 194 114 C 222 108 248 56 278 48" stroke={cyan} strokeWidth="2" animate={reduced ? undefined : { d: ["M 194 114 C 222 108 248 56 278 48", "M 194 114 C 232 98 240 68 278 48", "M 194 114 C 222 108 248 56 278 48"] }} transition={reduced ? undefined : { duration: 3.5, repeat: Infinity }} />
          </g>
        )}

        {resolvedSlug === "rhino-nurbs" && (
          <g>
            <motion.g style={reduced ? undefined : { x: shiftX, y: shiftY }}>
              <path d="M 54 134 C 86 58, 152 44, 190 78 C 228 112, 250 74, 272 126 C 216 154, 114 156, 54 134 Z" stroke={primaryStroke} strokeWidth="1.6" fill={cyan} fillOpacity="0.14" />
              <path d="M 78 122 C 122 68, 200 74, 252 120" stroke={cyan} strokeWidth="1.2" />
              <polyline points="54,134 118,48 214,62 272,126" stroke={accent} strokeWidth="1" strokeDasharray="3 3" />
              <circle cx="118" cy="48" r="3" fill={accent} />
              <circle cx="214" cy="62" r="3" fill={accent} />
            </motion.g>
          </g>
        )}

        {resolvedSlug === "grasshopper-parametric" && (
          <g>
            <motion.g style={reduced ? undefined : { x: slowX, y: slowY }}>
              {[0, 1, 2, 3, 4].map((c) =>
                [0, 1, 2].map((r) => (
                  <motion.circle
                    key={`${c}-${r}`}
                    cx={68 + c * 46}
                    cy={58 + r * 38}
                    r={6 + ((c + r) % 3) * 3}
                    stroke={green}
                    fill={green}
                    fillOpacity="0.16"
                    strokeWidth="1.5"
                    animate={reduced ? undefined : { r: [5, 11, 5] }}
                    transition={reduced ? undefined : { duration: 2.5 + c * 0.25, repeat: Infinity }}
                  />
                )),
              )}
              <path d="M 48 134 Q 158 46 270 124" stroke={accent} strokeWidth="1.8" strokeDasharray="4 3" />
            </motion.g>
          </g>
        )}

        {resolvedSlug === "ai-architecture" && (
          <g>
            <motion.circle
              cx="160" cy="96" r="52" stroke={primaryStroke} strokeOpacity="0.25" strokeDasharray="4 4"
              style={reduced ? undefined : { rotate: rotDeg, transformOrigin: "160px 96px", transformBox: "view-box" }}
              animate={reduced ? undefined : { rotate: 360 }}
              transition={reduced ? undefined : { duration: 20, repeat: Infinity, ease: "linear" }}
            />
            <rect x="42" y="76" width="60" height="40" rx="5" stroke={cyan} strokeWidth="1.5" />
            <rect x="130" y="76" width="60" height="40" rx="5" stroke={amber} fill={amber} fillOpacity="0.12" strokeWidth="1.5" />
            <rect x="218" y="76" width="60" height="40" rx="5" stroke={green} strokeWidth="1.5" />
            <motion.line x1="102" y1="96" x2="130" y2="96" stroke={accent} strokeWidth="2" strokeDasharray="3 3" animate={reduced ? undefined : { strokeDashoffset: [0, -12] }} transition={reduced ? undefined : { duration: 1.4, repeat: Infinity, ease: "linear" }} />
            <motion.line x1="190" y1="96" x2="218" y2="96" stroke={accent} strokeWidth="2" strokeDasharray="3 3" animate={reduced ? undefined : { strokeDashoffset: [0, -12] }} transition={reduced ? undefined : { duration: 1.4, repeat: Infinity, ease: "linear" }} />
          </g>
        )}

        {resolvedSlug === "architecture-office-management" && (
          <g>
            <g transform="translate(46, 46)">
              <rect x="0" y="0" width="90" height="14" rx="3" fill={cyan} fillOpacity="0.7" />
              <rect x="46" y="24" width="110" height="14" rx="3" fill={green} fillOpacity="0.7" />
              <rect x="92" y="48" width="116" height="14" rx="3" fill={amber} fillOpacity="0.7" />
              <rect x="128" y="72" width="102" height="14" rx="3" fill={accent} fillOpacity="0.7" />
              <motion.line x1="110" y1="-6" x2="110" y2="96" stroke={accent} strokeWidth="1.8" strokeDasharray="3 2" animate={reduced ? undefined : { x1: [80, 175, 80], x2: [80, 175, 80] }} transition={reduced ? undefined : { duration: 5, repeat: Infinity }} />
            </g>
          </g>
        )}

        {resolvedSlug === "excel-smart-takeoff" && (
          <g>
            <g stroke={primaryStroke} strokeOpacity="0.28" strokeWidth="1">
              <rect x="64" y="42" width="192" height="108" rx="4" />
              <line x1="128" y1="42" x2="128" y2="150" />
              <line x1="192" y1="42" x2="192" y2="150" />
              <line x1="64" y1="78" x2="256" y2="78" />
              <line x1="64" y1="114" x2="256" y2="114" />
            </g>
            <motion.rect
              x="128" y="78" width="64" height="36"
              stroke={green} strokeWidth="2" fill={green} fillOpacity="0.14"
              animate={reduced ? undefined : { x: [0, 64, 64, 0, 0], y: [0, 0, -36, -36, 0] }}
              transition={reduced ? undefined : { duration: 5.2, repeat: Infinity }}
            />
          </g>
        )}

        {resolvedSlug === "b2b-automation" && (
          <g>
            <motion.g style={reduced ? undefined : { rotate: bladeRot, transformOrigin: "120px 96px", transformBox: "view-box" }} stroke={primaryStroke} strokeWidth="1.5">
              <motion.g animate={reduced ? undefined : { rotate: 360 }} transition={reduced ? undefined : { duration: 14, repeat: Infinity, ease: "linear" }} style={{ transformOrigin: "120px 96px", transformBox: "view-box" }}>
                <circle cx="120" cy="96" r="28" />
                <circle cx="120" cy="96" r="11" stroke={accent} />
                {[0, 60, 120, 180, 240, 300].map((a) => (
                  <rect key={a} x="116" y="60" width="8" height="8" rx="1" transform={`rotate(${a} 120 96)`} fill="var(--background)" />
                ))}
              </motion.g>
            </motion.g>
            <rect x="190" y="54" width="74" height="28" rx="4" stroke={cyan} />
            <rect x="190" y="106" width="74" height="28" rx="4" stroke={green} />
            <motion.path d="M 152 96 L 190 68 M 152 96 L 190 120" stroke={accent} strokeWidth="1.6" strokeDasharray="3 3" animate={reduced ? undefined : { strokeDashoffset: [0, -12] }} transition={reduced ? undefined : { duration: 1.5, repeat: Infinity, ease: "linear" }} />
          </g>
        )}

        {/* Canonical Consistent Software Logos Row with Official Reference Links */}
        {logos.length > 0 && (() => {
          const items = logos.slice(0, 4);
          const gap = 6;
          let xCursor = 0;
          const chips = items.map((logoId) => {
            const spec = SOFTWARE_LOGOS[logoId];
            const w = Math.max(70, 31 + Math.ceil(spec.shortLabel.length * 5.0) + 9);
            const chipX = xCursor;
            xCursor += w + gap;
            return { logoId, spec, w, chipX };
          });
          const totalDockW = xCursor - gap;
          const maxDockW = 288;
          const dockScale = totalDockW > maxDockW ? maxDockW / totalDockW : 1;
          return (
            <g transform={`translate(16, 182) scale(${dockScale.toFixed(3)})`}>
              {chips.map(({ logoId, spec, w, chipX }) => {
                const chipGroup = (
                  <g transform={`translate(${chipX}, 0)`}>
                    <rect
                      width={w}
                      height="28"
                      rx="5"
                      fill="var(--background)"
                      stroke={primaryStroke}
                      strokeOpacity="0.22"
                    />
                    <g transform="translate(3, 2.5) scale(0.84)">
                      <SoftwareEmblem id={logoId} />
                    </g>
                    <text
                      x="31"
                      y="17.5"
                      textAnchor="start"
                      direction="ltr"
                      unicodeBidi="embed"
                      style={{ direction: "ltr", unicodeBidi: "embed" }}
                      fill="currentColor"
                      fontSize="7.4"
                      fontFamily="system-ui, -apple-system, sans-serif"
                      fontWeight="600"
                      opacity="0.88"
                    >
                      {spec.shortLabel}
                    </text>
                  </g>
                );

                if (disableLinks) {
                  return <g key={logoId}>{chipGroup}</g>;
                }

                return (
                  <a
                    key={logoId}
                    href={spec.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${spec.shortLabel} (${spec.officialHost})`}
                    className="cursor-pointer group"
                  >
                    {chipGroup}
                  </a>
                );
              })}
            </g>
          );
        })()}
      </motion.svg>
    </div>
  );
}
