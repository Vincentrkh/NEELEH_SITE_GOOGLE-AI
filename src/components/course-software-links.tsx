import { ArrowUpRight } from "lucide-react";
import {
  COURSE_SOFTWARE_MAP,
  SOFTWARE_LOGOS,
  type SoftwareLogoId,
} from "@/lib/illustration/software-logos";

function SoftwareGlyph({ id }: { id: SoftwareLogoId }) {
  switch (id) {
    case "autocad":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#D62828" fillOpacity="0.14" stroke="#D62828" strokeWidth="2.2" />
          <path d="M13 36 L21.5 11 L26.5 11 L35 36 L29.5 36 L27.5 29.5 L20.5 29.5 L18.5 36 Z" fill="#D62828" />
          <path d="M21.8 25 L26.2 25 L24 16.5 Z" fill="var(--background)" />
        </>
      );
    case "revit":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#1D4ED8" fillOpacity="0.14" stroke="#1D4ED8" strokeWidth="2.2" />
          <path d="M14 36 L14 12 L26 12 C31 12 34 14.8 34 19.2 C34 23 31.8 25.4 27.6 26 L35 36 L29 36 L22.6 26.5 L19.2 26.5 L19.2 36 Z" fill="#1D4ED8" />
          <path d="M19.2 16.2 L19.2 22.4 L25.4 22.4 C27.8 22.4 29 21.2 29 19.3 C29 17.4 27.8 16.2 25.4 16.2 Z" fill="var(--background)" />
        </>
      );
    case "revit-structure":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#0F766E" fillOpacity="0.14" stroke="#0F766E" strokeWidth="2.2" />
          <path d="M13 35 L13 13 L23 13 C27 13 29.5 15.2 29.5 18.8 C29.5 21.8 27.5 23.8 24.4 24.4 L30 35 L25 35 L20 25 L17.4 25 L17.4 35 Z" fill="#0F766E" />
          <path d="M31 15 L37 15 M34 15 L34 33 M31 33 L37 33" stroke="#0F766E" strokeWidth="2.6" strokeLinecap="round" />
        </>
      );
    case "dynamo":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#7C3AED" fillOpacity="0.14" stroke="#7C3AED" strokeWidth="2.2" />
          <circle cx="14" cy="17" r="3.4" fill="#7C3AED" />
          <circle cx="14" cy="31" r="3.4" fill="#7C3AED" />
          <circle cx="34" cy="24" r="4" fill="#A855F7" />
          <path d="M17.4 17 C24 17 24 24 30 24 M17.4 31 C24 31 24 24 30 24" fill="none" stroke="#7C3AED" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    case "archicad":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#0284C7" fillOpacity="0.14" stroke="#0284C7" strokeWidth="2.2" />
          <polygon points="24,10 36,17 36,31 24,38 12,31 12,17" fill="none" stroke="#0284C7" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M18 30 L24 15 L30 30 M20 25.5 L28 25.5" fill="none" stroke="#0284C7" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case "ifc":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#0EA5E9" fillOpacity="0.14" stroke="#0EA5E9" strokeWidth="2.2" />
          <polygon points="24,10 35,16 35,28 24,34 13,28 13,16" fill="none" stroke="#0EA5E9" strokeWidth="2" />
          <line x1="24" y1="22" x2="24" y2="34" stroke="#0EA5E9" strokeWidth="1.9" />
          <line x1="13" y1="16" x2="24" y2="22" stroke="#10B981" strokeWidth="1.9" />
          <line x1="35" y1="16" x2="24" y2="22" stroke="#10B981" strokeWidth="1.9" />
          <text x="24" y="42" textAnchor="middle" fontSize="7" fontFamily="monospace" fontWeight="bold" fill="#0EA5E9">IFC</text>
        </>
      );
    case "bonsai":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#059669" fillOpacity="0.14" stroke="#059669" strokeWidth="2.2" />
          <path d="M24 35 L24 22 C24 18 28 16 31 16" fill="none" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24 26 C20 24 17 21 17 17" fill="none" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="32" cy="14" rx="5.5" ry="3.2" fill="#059669" />
          <ellipse cx="16.5" cy="15.5" rx="4.5" ry="2.8" fill="#10B981" />
          <ellipse cx="24" cy="11.5" rx="5" ry="3" fill="#059669" />
          <line x1="15" y1="35" x2="33" y2="35" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case "sketchup":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#E11D48" fillOpacity="0.14" stroke="#E11D48" strokeWidth="2.2" />
          <polygon points="24,10 36,17 36,31 24,38 12,31 12,17" fill="none" stroke="#E11D48" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="24,14 32,18.6 24,23.2 16,18.6" fill="#E11D48" fillOpacity="0.85" />
          <polyline points="16,18.6 16,27 24,31.5 32,27 32,18.6" fill="none" stroke="#E11D48" strokeWidth="1.8" />
        </>
      );
    case "blender":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#EA580C" fillOpacity="0.14" stroke="#EA580C" strokeWidth="2.2" />
          <path d="M16 14 L27 14 M11 21 L23 19 M13 30 L21 24" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
          <circle cx="26.5" cy="25.5" r="9.5" fill="none" stroke="#EA580C" strokeWidth="3.2" />
          <circle cx="26.5" cy="25.5" r="4.2" fill="#2563EB" />
        </>
      );
    case "3dsmax":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#0D9488" fillOpacity="0.14" stroke="#0D9488" strokeWidth="2.2" />
          <path d="M14 14 L30 14 L23 22 L32 27 L16 35 L20 26 L12 20 Z" fill="#0D9488" />
        </>
      );
    case "vray":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#2563EB" fillOpacity="0.14" stroke="#2563EB" strokeWidth="2.2" />
          <circle cx="24" cy="24" r="12" fill="none" stroke="#2563EB" strokeWidth="2.2" />
          <path d="M16 16 L24 33 L32 16" fill="none" stroke="#F97316" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="29" cy="15" r="2.2" fill="#F97316" />
        </>
      );
    case "lumion":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#0284C7" fillOpacity="0.14" stroke="#0284C7" strokeWidth="2.2" />
          <circle cx="24" cy="21" r="9" fill="none" stroke="#0284C7" strokeWidth="2.2" />
          <circle cx="24" cy="21" r="4" fill="#F59E0B" />
          <path d="M13 33 C18 29 30 29 35 33" fill="none" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    case "photoshop":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.2" />
          <text x="24" y="30" textAnchor="middle" fontSize="18" fontFamily="sans-serif" fontWeight="bold" fill="#38BDF8">Ps</text>
        </>
      );
    case "rhino":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#334155" fillOpacity="0.14" stroke="#334155" strokeWidth="2.2" />
          <path d="M11 32 L14 22 L20 17 L28 17 L34 19 L38 14 L35 23 L38 26 L34 30 L26 31 L22 33 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="31,18 38,14 35,23" fill="#D92B2B" fillOpacity="0.85" />
        </>
      );
    case "grasshopper":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#16A34A" fillOpacity="0.14" stroke="#16A34A" strokeWidth="2.2" />
          <rect x="14" y="15" width="20" height="18" rx="4" fill="#16A34A" fillOpacity="0.2" stroke="#16A34A" strokeWidth="2" />
          <path d="M11 20 L14 20 M11 28 L14 28 M34 24 L38 24" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />
          <path d="M18 26 Q24 17 30 26" fill="none" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case "ladybug":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#DC2626" fillOpacity="0.14" stroke="#DC2626" strokeWidth="2.2" />
          <circle cx="24" cy="25" r="10" fill="#DC2626" fillOpacity="0.85" />
          <circle cx="24" cy="14" r="4" fill="#1E293B" />
          <line x1="24" y1="18" x2="24" y2="35" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="19.5" cy="23" r="1.8" fill="#1E293B" />
          <circle cx="28.5" cy="23" r="1.8" fill="#1E293B" />
        </>
      );
    case "honeybee":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#D97706" fillOpacity="0.14" stroke="#D97706" strokeWidth="2.2" />
          <polygon points="24,11 33,16 33,27 24,32 15,27 15,16" fill="#FBBF24" fillOpacity="0.35" stroke="#D97706" strokeWidth="2" />
          <line x1="16" y1="20" x2="32" y2="20" stroke="#92400E" strokeWidth="2" />
          <line x1="16" y1="25" x2="32" y2="25" stroke="#92400E" strokeWidth="2" />
        </>
      );
    case "comfyui":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#0891B2" fillOpacity="0.14" stroke="#0891B2" strokeWidth="2.2" />
          <rect x="9" y="13" width="11" height="8" rx="2" fill="#0891B2" />
          <rect x="9" y="27" width="11" height="8" rx="2" fill="#0891B2" />
          <rect x="27" y="20" width="12" height="9" rx="2" fill="#22D3EE" stroke="#0891B2" strokeWidth="1.5" />
          <path d="M20 17 C24 17 24 24 27 24 M20 31 C24 31 24 25 27 25" fill="none" stroke="#0891B2" strokeWidth="2" />
        </>
      );
    case "enscape":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#EA580C" fillOpacity="0.14" stroke="#EA580C" strokeWidth="2.2" />
          <polygon points="24,10 36,24 24,38 12,24" fill="none" stroke="#EA580C" strokeWidth="2.2" />
          <circle cx="24" cy="24" r="5" fill="#EA580C" />
        </>
      );
    case "excel":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#15803D" fillOpacity="0.14" stroke="#15803D" strokeWidth="2.2" />
          <rect x="11" y="11" width="26" height="26" rx="4" fill="#15803D" />
          <path d="M18 18 L30 30 M30 18 L18 30" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
        </>
      );
    case "python":
      return (
        <>
          <rect x="3" y="3" width="42" height="42" rx="9" fill="#2563EB" fillOpacity="0.14" stroke="#2563EB" strokeWidth="2.2" />
          <path d="M24 11 C19 11 18 13.5 18 16 L18 19 L25 19 L25 20.5 L15 20.5 C12.5 20.5 11 22.5 11 25.5 C11 28.5 12.5 30.5 15 30.5 L18 30.5 L18 27.5 C18 25 20 23.5 22.5 23.5 L27.5 23.5 C29.5 23.5 30.5 22 30.5 20 L30.5 15.5 C30.5 13 28 11 24 11 Z" fill="#2563EB" />
          <path d="M24 37 C29 37 30 34.5 30 32 L30 29 L23 29 L23 27.5 L33 27.5 C35.5 27.5 37 25.5 37 22.5 C37 19.5 35.5 17.5 33 17.5 L30 17.5 L30 20.5 C30 23 28 24.5 25.5 24.5 L20.5 24.5 C18.5 24.5 17.5 26 17.5 28 L17.5 32.5 C17.5 35 20 37 24 37 Z" fill="#EAB308" />
        </>
      );
  }
}

export function CourseSoftwareLinks({
  slug,
  lang,
  compact = false,
  className = "",
}: {
  slug: string;
  lang: "fa" | "en";
  compact?: boolean;
  className?: string;
}) {
  const logoIds = COURSE_SOFTWARE_MAP[slug] ?? [];
  if (logoIds.length === 0) return null;
  const fa = lang === "fa";

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${className}`}
      aria-label={fa ? "لینک سایت رسمی نرم‌افزارهای دوره" : "Official course software websites"}
    >
      {logoIds.map((id) => {
        const spec = SOFTWARE_LOGOS[id];
        return (
          <a
            key={id}
            href={spec.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={
              fa
                ? `سایت رسمی ${spec.shortLabel} (${spec.officialHost})`
                : `Official ${spec.shortLabel} website (${spec.officialHost})`
            }
            dir="ltr"
            className={`group/tool inline-flex items-center gap-2 rounded-md border border-border bg-background/95 hover:border-foreground/45 hover:bg-secondary/40 transition-colors shrink-0 ${
              compact ? "px-2 py-1 text-[11px]" : "min-h-[40px] px-3 py-1.5 text-xs"
            }`}
          >
            <svg
              viewBox="0 0 48 48"
              className={compact ? "size-5 shrink-0" : "size-6 shrink-0"}
              aria-hidden
            >
              <SoftwareGlyph id={id} />
            </svg>
            <span className="flex flex-col leading-tight text-start">
              <span className="font-medium text-foreground whitespace-nowrap">
                {spec.shortLabel}
              </span>
              {!compact && (
                <span className="text-[10px] font-mono text-muted-foreground whitespace-nowrap">
                  {spec.officialHost}
                </span>
              )}
            </span>
            <ArrowUpRight
              className="size-3 text-muted-foreground group-hover/tool:text-foreground transition-colors shrink-0"
              aria-hidden
            />
          </a>
        );
      })}
    </div>
  );
}
