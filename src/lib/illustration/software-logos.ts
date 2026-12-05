/**
 * Canonical Software Logo Library for Neeleh Academy.
 * Used by BOTH the static animated `/public/images/courses/*.svg` generator AND
 * interactive React components (`CourseSoftwareArtwork`, `CourseSoftwareLinks`) so
 * every tool emblem renders uniformly with its official vendor/standard link and
 * zero label overflow.
 */

export type SoftwareLogoId =
  | "autocad"
  | "revit"
  | "revit-structure"
  | "dynamo"
  | "archicad"
  | "ifc"
  | "bonsai"
  | "sketchup"
  | "blender"
  | "3dsmax"
  | "vray"
  | "lumion"
  | "photoshop"
  | "rhino"
  | "grasshopper"
  | "ladybug"
  | "honeybee"
  | "comfyui"
  | "enscape"
  | "excel"
  | "python";

export type SoftwareLogoSpec = {
  id: SoftwareLogoId;
  shortLabel: string;
  officialUrl: string;
  officialHost: string;
  brandColor: string;
  accentColor: string;
  /** Paths & primitives inside a normalized 0..48 coordinate box */
  svgInner: string;
};

export const SOFTWARE_LOGOS: Record<SoftwareLogoId, SoftwareLogoSpec> = {
  autocad: {
    id: "autocad",
    shortLabel: "AutoCAD",
    officialUrl: "https://www.autodesk.com/products/autocad/overview",
    officialHost: "autodesk.com",
    brandColor: "#D62828",
    accentColor: "#F97316",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#D62828" fill-opacity="0.14" stroke="#D62828" stroke-width="1.8"/>
      <path d="M13 36 L21.5 11 L26.5 11 L35 36 L29.5 36 L27.5 29.5 L20.5 29.5 L18.5 36 Z" fill="#D62828"/>
      <path d="M21.8 25 L26.2 25 L24 16.5 Z" fill="var(--c-panel, #ffffff)"/>
    `,
  },
  revit: {
    id: "revit",
    shortLabel: "Revit",
    officialUrl: "https://www.autodesk.com/products/revit/overview",
    officialHost: "autodesk.com",
    brandColor: "#1D4ED8",
    accentColor: "#3B82F6",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#1D4ED8" fill-opacity="0.14" stroke="#1D4ED8" stroke-width="1.8"/>
      <path d="M14 36 L14 12 L26 12 C31 12 34 14.8 34 19.2 C34 23 31.8 25.4 27.6 26 L35 36 L29 36 L22.6 26.5 L19.2 26.5 L19.2 36 Z" fill="#1D4ED8"/>
      <path d="M19.2 16.2 L19.2 22.4 L25.4 22.4 C27.8 22.4 29 21.2 29 19.3 C29 17.4 27.8 16.2 25.4 16.2 Z" fill="var(--c-panel, #ffffff)"/>
    `,
  },
  "revit-structure": {
    id: "revit-structure",
    shortLabel: "Revit Struct",
    officialUrl: "https://www.autodesk.com/products/revit/structural-engineering",
    officialHost: "autodesk.com",
    brandColor: "#0F766E",
    accentColor: "#14B8A6",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#0F766E" fill-opacity="0.14" stroke="#0F766E" stroke-width="1.8"/>
      <path d="M13 35 L13 13 L23 13 C27 13 29.5 15.2 29.5 18.8 C29.5 21.8 27.5 23.8 24.4 24.4 L30 35 L25 35 L20 25 L17.4 25 L17.4 35 Z" fill="#0F766E"/>
      <path d="M31 15 L37 15 M34 15 L34 33 M31 33 L37 33" stroke="#0F766E" stroke-width="2.6" stroke-linecap="round"/>
    `,
  },
  dynamo: {
    id: "dynamo",
    shortLabel: "Dynamo",
    officialUrl: "https://dynamobim.org/",
    officialHost: "dynamobim.org",
    brandColor: "#7C3AED",
    accentColor: "#A855F7",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#7C3AED" fill-opacity="0.14" stroke="#7C3AED" stroke-width="1.8"/>
      <circle cx="14" cy="17" r="3.4" fill="#7C3AED"/>
      <circle cx="14" cy="31" r="3.4" fill="#7C3AED"/>
      <circle cx="34" cy="24" r="4" fill="#A855F7"/>
      <path d="M17.4 17 C24 17 24 24 30 24 M17.4 31 C24 31 24 24 30 24" fill="none" stroke="#7C3AED" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
  archicad: {
    id: "archicad",
    shortLabel: "Archicad",
    officialUrl: "https://graphisoft.com/solutions/archicad",
    officialHost: "graphisoft.com",
    brandColor: "#0284C7",
    accentColor: "#38BDF8",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#0284C7" fill-opacity="0.14" stroke="#0284C7" stroke-width="1.8"/>
      <polygon points="24,10 36,17 36,31 24,38 12,31 12,17" fill="none" stroke="#0284C7" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M18 30 L24 15 L30 30 M20 25.5 L28 25.5" fill="none" stroke="#0284C7" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    `,
  },
  ifc: {
    id: "ifc",
    shortLabel: "IFC / OpenBIM",
    officialUrl: "https://www.buildingsmart.org/standards/bsi-standards/industry-foundation-classes/",
    officialHost: "buildingsmart.org",
    brandColor: "#0EA5E9",
    accentColor: "#10B981",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#0EA5E9" fill-opacity="0.14" stroke="#0EA5E9" stroke-width="1.8"/>
      <polygon points="24,10 35,16 35,28 24,34 13,28 13,16" fill="none" stroke="#0EA5E9" stroke-width="1.9"/>
      <line x1="24" y1="22" x2="24" y2="34" stroke="#0EA5E9" stroke-width="1.8"/>
      <line x1="13" y1="16" x2="24" y2="22" stroke="#10B981" stroke-width="1.8"/>
      <line x1="35" y1="16" x2="24" y2="22" stroke="#10B981" stroke-width="1.8"/>
      <text x="24" y="42" text-anchor="middle" font-size="7" font-family="monospace" font-weight="bold" fill="#0EA5E9">IFC</text>
    `,
  },
  bonsai: {
    id: "bonsai",
    shortLabel: "BonsaiBIM",
    officialUrl: "https://bonsaibim.org/",
    officialHost: "bonsaibim.org",
    brandColor: "#059669",
    accentColor: "#34D399",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#059669" fill-opacity="0.14" stroke="#059669" stroke-width="1.8"/>
      <path d="M24 35 L24 22 C24 18 28 16 31 16" fill="none" stroke="#059669" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M24 26 C20 24 17 21 17 17" fill="none" stroke="#059669" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="32" cy="14" rx="5.5" ry="3.2" fill="#059669"/>
      <ellipse cx="16.5" cy="15.5" rx="4.5" ry="2.8" fill="#10B981"/>
      <ellipse cx="24" cy="11.5" rx="5" ry="3" fill="#059669"/>
      <line x1="15" y1="35" x2="33" y2="35" stroke="#059669" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  sketchup: {
    id: "sketchup",
    shortLabel: "SketchUp",
    officialUrl: "https://www.sketchup.com/",
    officialHost: "sketchup.com",
    brandColor: "#E11D48",
    accentColor: "#F43F5E",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#E11D48" fill-opacity="0.14" stroke="#E11D48" stroke-width="1.8"/>
      <polygon points="24,10 36,17 36,31 24,38 12,31 12,17" fill="none" stroke="#E11D48" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="24,14 32,18.6 24,23.2 16,18.6" fill="#E11D48" fill-opacity="0.85"/>
      <polyline points="16,18.6 16,27 24,31.5 32,27 32,18.6" fill="none" stroke="#E11D48" stroke-width="1.8"/>
    `,
  },
  blender: {
    id: "blender",
    shortLabel: "Blender",
    officialUrl: "https://www.blender.org/",
    officialHost: "blender.org",
    brandColor: "#EA580C",
    accentColor: "#2563EB",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#EA580C" fill-opacity="0.14" stroke="#EA580C" stroke-width="1.8"/>
      <path d="M16 14 L27 14 M11 21 L23 19 M13 30 L21 24" stroke="#EA580C" stroke-width="3" stroke-linecap="round"/>
      <circle cx="26.5" cy="25.5" r="9.5" fill="none" stroke="#EA580C" stroke-width="3.2"/>
      <circle cx="26.5" cy="25.5" r="4.2" fill="#2563EB"/>
    `,
  },
  "3dsmax": {
    id: "3dsmax",
    shortLabel: "3ds Max",
    officialUrl: "https://www.autodesk.com/products/3ds-max/overview",
    officialHost: "autodesk.com",
    brandColor: "#0D9488",
    accentColor: "#2DD4BF",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#0D9488" fill-opacity="0.14" stroke="#0D9488" stroke-width="1.8"/>
      <path d="M14 14 L30 14 L23 22 L32 27 L16 35 L20 26 L12 20 Z" fill="#0D9488"/>
      <path d="M23 22 L32 27 L27 33" fill="none" stroke="var(--c-panel, #ffffff)" stroke-width="1.4"/>
    `,
  },
  vray: {
    id: "vray",
    shortLabel: "V-Ray",
    officialUrl: "https://www.chaos.com/vray",
    officialHost: "chaos.com",
    brandColor: "#2563EB",
    accentColor: "#F97316",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#2563EB" fill-opacity="0.14" stroke="#2563EB" stroke-width="1.8"/>
      <circle cx="24" cy="24" r="12" fill="none" stroke="#2563EB" stroke-width="2.2"/>
      <path d="M16 16 L24 33 L32 16" fill="none" stroke="#F97316" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="29" cy="15" r="2.2" fill="#F97316"/>
    `,
  },
  lumion: {
    id: "lumion",
    shortLabel: "Lumion",
    officialUrl: "https://lumion.com/",
    officialHost: "lumion.com",
    brandColor: "#0284C7",
    accentColor: "#F59E0B",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#0284C7" fill-opacity="0.14" stroke="#0284C7" stroke-width="1.8"/>
      <circle cx="24" cy="21" r="9" fill="none" stroke="#0284C7" stroke-width="2.2"/>
      <circle cx="24" cy="21" r="4" fill="#F59E0B"/>
      <path d="M13 33 C18 29 30 29 35 33" fill="none" stroke="#0284C7" stroke-width="2.4" stroke-linecap="round"/>
    `,
  },
  photoshop: {
    id: "photoshop",
    shortLabel: "Photoshop",
    officialUrl: "https://www.adobe.com/products/photoshop.html",
    officialHost: "adobe.com",
    brandColor: "#1D4ED8",
    accentColor: "#38BDF8",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#0F172A" stroke="#38BDF8" stroke-width="1.8"/>
      <text x="24" y="30" text-anchor="middle" font-size="18" font-family="sans-serif" font-weight="bold" fill="#38BDF8">Ps</text>
    `,
  },
  rhino: {
    id: "rhino",
    shortLabel: "Rhino 3D",
    officialUrl: "https://www.rhino3d.com/",
    officialHost: "rhino3d.com",
    brandColor: "#334155",
    accentColor: "#D92B2B",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#334155" fill-opacity="0.14" stroke="#334155" stroke-width="1.8"/>
      <path d="M11 32 L14 22 L20 17 L28 17 L34 19 L38 14 L35 23 L38 26 L34 30 L26 31 L22 33 Z" fill="none" stroke="#334155" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="31,18 38,14 35,23" fill="#D92B2B" fill-opacity="0.8"/>
    `,
  },
  grasshopper: {
    id: "grasshopper",
    shortLabel: "Grasshopper",
    officialUrl: "https://www.grasshopper3d.com/",
    officialHost: "grasshopper3d.com",
    brandColor: "#16A34A",
    accentColor: "#4ADE80",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#16A34A" fill-opacity="0.14" stroke="#16A34A" stroke-width="1.8"/>
      <rect x="14" y="15" width="20" height="18" rx="4" fill="#16A34A" fill-opacity="0.2" stroke="#16A34A" stroke-width="2"/>
      <path d="M11 20 L14 20 M11 28 L14 28 M34 24 L38 24" stroke="#16A34A" stroke-width="2" stroke-linecap="round"/>
      <path d="M18 26 Q24 17 30 26" fill="none" stroke="#16A34A" stroke-width="2.2" stroke-linecap="round"/>
    `,
  },
  ladybug: {
    id: "ladybug",
    shortLabel: "Ladybug",
    officialUrl: "https://www.ladybug.tools/ladybug.html",
    officialHost: "ladybug.tools",
    brandColor: "#DC2626",
    accentColor: "#F59E0B",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#DC2626" fill-opacity="0.14" stroke="#DC2626" stroke-width="1.8"/>
      <circle cx="24" cy="25" r="10" fill="#DC2626" fill-opacity="0.85"/>
      <circle cx="24" cy="14" r="4" fill="#1E293B"/>
      <line x1="24" y1="18" x2="24" y2="35" stroke="#1E293B" stroke-width="1.8"/>
      <circle cx="19.5" cy="23" r="1.8" fill="#1E293B"/>
      <circle cx="28.5" cy="23" r="1.8" fill="#1E293B"/>
      <circle cx="20.5" cy="29" r="1.6" fill="#1E293B"/>
      <circle cx="27.5" cy="29" r="1.6" fill="#1E293B"/>
    `,
  },
  honeybee: {
    id: "honeybee",
    shortLabel: "Honeybee",
    officialUrl: "https://www.ladybug.tools/honeybee.html",
    officialHost: "ladybug.tools",
    brandColor: "#D97706",
    accentColor: "#FBBF24",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#D97706" fill-opacity="0.14" stroke="#D97706" stroke-width="1.8"/>
      <polygon points="24,11 33,16 33,27 24,32 15,27 15,16" fill="#FBBF24" fill-opacity="0.35" stroke="#D97706" stroke-width="2"/>
      <line x1="16" y1="20" x2="32" y2="20" stroke="#92400E" stroke-width="2"/>
      <line x1="16" y1="25" x2="32" y2="25" stroke="#92400E" stroke-width="2"/>
      <circle cx="24" cy="36" r="1.8" fill="#D97706"/>
    `,
  },
  comfyui: {
    id: "comfyui",
    shortLabel: "ComfyUI",
    officialUrl: "https://www.comfy.org/",
    officialHost: "comfy.org",
    brandColor: "#0891B2",
    accentColor: "#22D3EE",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#0891B2" fill-opacity="0.14" stroke="#0891B2" stroke-width="1.8"/>
      <rect x="9" y="13" width="11" height="8" rx="2" fill="#0891B2"/>
      <rect x="9" y="27" width="11" height="8" rx="2" fill="#0891B2"/>
      <rect x="27" y="20" width="12" height="9" rx="2" fill="#22D3EE" stroke="#0891B2" stroke-width="1.5"/>
      <path d="M20 17 C24 17 24 24 27 24 M20 31 C24 31 24 25 27 25" fill="none" stroke="#0891B2" stroke-width="2"/>
    `,
  },
  enscape: {
    id: "enscape",
    shortLabel: "Enscape",
    officialUrl: "https://enscape3d.com/",
    officialHost: "enscape3d.com",
    brandColor: "#EA580C",
    accentColor: "#FB923C",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#EA580C" fill-opacity="0.14" stroke="#EA580C" stroke-width="1.8"/>
      <polygon points="24,10 36,24 24,38 12,24" fill="none" stroke="#EA580C" stroke-width="2.2"/>
      <circle cx="24" cy="24" r="5" fill="#EA580C"/>
    `,
  },
  excel: {
    id: "excel",
    shortLabel: "Excel",
    officialUrl: "https://www.microsoft.com/en-us/microsoft-365/excel",
    officialHost: "microsoft.com",
    brandColor: "#15803D",
    accentColor: "#22C55E",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#15803D" fill-opacity="0.14" stroke="#15803D" stroke-width="1.8"/>
      <rect x="11" y="11" width="26" height="26" rx="4" fill="#15803D"/>
      <path d="M18 18 L30 30 M30 18 L18 30" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>
    `,
  },
  python: {
    id: "python",
    shortLabel: "Python",
    officialUrl: "https://www.python.org/",
    officialHost: "python.org",
    brandColor: "#2563EB",
    accentColor: "#EAB308",
    svgInner: `
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#2563EB" fill-opacity="0.14" stroke="#2563EB" stroke-width="1.8"/>
      <path d="M24 11 C19 11 18 13.5 18 16 L18 19 L25 19 L25 20.5 L15 20.5 C12.5 20.5 11 22.5 11 25.5 C11 28.5 12.5 30.5 15 30.5 L18 30.5 L18 27.5 C18 25 20 23.5 22.5 23.5 L27.5 23.5 C29.5 23.5 30.5 22 30.5 20 L30.5 15.5 C30.5 13 28 11 24 11 Z" fill="#2563EB"/>
      <path d="M24 37 C29 37 30 34.5 30 32 L30 29 L23 29 L23 27.5 L33 27.5 C35.5 27.5 37 25.5 37 22.5 C37 19.5 35.5 17.5 33 17.5 L30 17.5 L30 20.5 C30 23 28 24.5 25.5 24.5 L20.5 24.5 C18.5 24.5 17.5 26 17.5 28 L17.5 32.5 C17.5 35 20 37 24 37 Z" fill="#EAB308"/>
    `,
  },
};

export const COURSE_SOFTWARE_MAP: Record<string, SoftwareLogoId[]> = {
  "architecture-for-life-studio": [],
  "autocad-phase2": ["autocad"],
  "phase2-working-drawings": [],
  "revit-bim": ["revit", "ifc"],
  "openbim-qa-control": ["ifc", "bonsai", "revit", "blender"],
  "revit-structure": ["revit-structure", "ifc"],
  "dynamo-revit": ["dynamo", "revit", "python", "excel"],
  "archicad-bim": ["archicad", "ifc"],
  "interior-design": [],
  "climate-comfort-sustainable-design": [],
  "landscape-outdoor-design": [],
  "urban-design-public-spaces": [],
  "heritage-adaptive-reuse": [],
  "sketchup-modeling": ["sketchup"],
  "blender-architecture": ["blender", "bonsai", "python", "comfyui"],
  "max-vray-to-blender-workshop": ["3dsmax", "vray", "blender"],
  "building-performance-simulation": ["ladybug", "honeybee", "grasshopper"],
  "ai-concept-studio": ["comfyui", "enscape", "blender", "revit"],
  "lumion-rendering": ["lumion", "sketchup", "revit"],
  "ai-architectural-cinema": ["blender", "comfyui"],
  "photoshop-architecture": ["photoshop"],
  "rhino-nurbs": ["rhino", "ifc"],
  "grasshopper-parametric": ["grasshopper", "rhino"],
  "ai-architecture": ["comfyui", "python"],
  "architecture-office-management": [],
  "excel-smart-takeoff": ["excel", "revit"],
  "b2b-automation": ["dynamo", "revit", "autocad", "python"],
};

/**
 * Computes generous per-tool chip width so software names & official domains
 * never touch or overflow their container borders.
 */
function measureChipWidth(spec: SoftwareLogoSpec): number {
  const titleEst = Math.ceil(spec.shortLabel.length * 7.6);
  const hostEst = Math.ceil(spec.officialHost.length * 5.8);
  return Math.max(146, 56 + Math.max(titleEst, hostEst) + 20);
}

/**
 * Generates an SVG <g> dock displaying canonical software logos with official vendor links
 * and dynamically sized boxes so labels never overflow.
 */
export function renderCourseLogoDockSvg(
  logos: SoftwareLogoId[],
  x = 42,
  y = 570,
): string {
  if (!logos.length) return "";
  const gap = 10;
  const padX = 12;

  let cursorX = padX;
  const placed = logos.map((id) => {
    const spec = SOFTWARE_LOGOS[id];
    const width = measureChipWidth(spec);
    const chipX = cursorX;
    cursorX += width + gap;
    return { id, spec, width, chipX };
  });

  const totalW = cursorX - gap + padX;
  const items = placed
    .map(({ spec, width, chipX }) => {
      return `
      <a href="${spec.officialUrl}" target="_blank" rel="noopener noreferrer">
        <g transform="translate(${chipX}, 8)">
          <rect width="${width}" height="52" rx="9" fill="var(--c-panel)" fill-opacity="0.96" stroke="var(--c-border)" stroke-width="1.2"/>
          <g transform="translate(7, 5) scale(0.86)">${spec.svgInner}</g>
          <text x="54" y="25" fill="var(--c-ink)" font-family="system-ui, -apple-system, sans-serif" font-size="11" font-weight="700">${spec.shortLabel}</text>
          <text x="54" y="40" fill="var(--c-muted)" font-family="monospace" font-size="8.6">${spec.officialHost}</text>
        </g>
      </a>`;
    })
    .join("");

  return `
  <g transform="translate(${x}, ${y})">
    <rect width="${totalW}" height="68" rx="12" fill="var(--c-panel2)" fill-opacity="0.9" stroke="var(--c-border)" stroke-width="1.2"/>
    ${items}
  </g>`;
}
