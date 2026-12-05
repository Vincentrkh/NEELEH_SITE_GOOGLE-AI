const POST_ANIMATED_SVG_BY_SLUG: Record<string, string> = {
  "architecture-for-life-workflow": "/images/courses/architecture-for-life-studio.svg",
  "executive-drafting-mistakes": "/images/courses/autocad-phase2.svg",
  "phase2-detailing-construction-qa": "/images/courses/phase2-working-drawings.svg",
  "bim-revit-primer": "/images/courses/revit-bim.svg",
  "openbim-ifc-ids-bcf-workflow": "/images/courses/openbim-qa-control.svg",
  "revit-structure-rebar-coordination": "/images/courses/revit-structure.svg",
  "dynamo-revit-office-automation": "/images/courses/dynamo-revit.svg",
  "archicad-complex-profiles-teamwork": "/images/courses/archicad-bim.svg",
  "interior-architecture-ergonomics-millwork": "/images/courses/interior-design.svg",
  "bioclimatic-passive-comfort-architecture": "/images/courses/climate-comfort-sustainable-design.svg",
  "landscape-green-infrastructure-microclimate": "/images/courses/landscape-outdoor-design.svg",
  "human-scale-urban-public-spaces": "/images/courses/urban-design-public-spaces.svg",
  "heritage-adaptive-reuse-conservation": "/images/courses/heritage-adaptive-reuse.svg",
  "sketchup-fast-workflow": "/images/courses/sketchup-modeling.svg",
  "blender-open-source-architecture-pipeline": "/images/courses/blender-architecture.svg",
  "migrating-3dsmax-vray-to-blender-cycles": "/images/courses/max-vray-to-blender-workshop.svg",
  "ladybug-honeybee-building-performance": "/images/courses/building-performance-simulation.svg",
  "ai-concept-studio-comfyui-control": "/images/courses/ai-concept-studio.svg",
  "lumion-landscape-lighting-storytelling": "/images/courses/lumion-rendering.svg",
  "ai-architectural-cinema-continuity": "/images/courses/ai-architectural-cinema.svg",
  "photoshop-architectural-postproduction-boards": "/images/courses/photoshop-architecture.svg",
  "rhino-nurbs-visualarq-fabrication": "/images/courses/rhino-nurbs.svg",
  "grasshopper-facade-patterns": "/images/courses/grasshopper-parametric.svg",
  "ai-in-architecture-office": "/images/courses/ai-architecture.svg",
  "architecture-studio-scope-risk-delivery": "/images/courses/architecture-office-management.svg",
  "smart-quantity-takeoff-excel": "/images/courses/excel-smart-takeoff.svg",
  "office-b2b-bim-cad-standardization": "/images/courses/b2b-automation.svg",
};

const LEGACY_STATIC_COVERS = new Set([
  "/images/hero.png",
  "/images/tier-beginner.svg",
  "/images/tier-intermediate.svg",
  "/images/tier-pro.svg",
  "/images/tm/office-1.png",
  "/images/tm/office-2.png",
  "/images/tm/office-3.png",
]);

function inferPostSvgFromText(slug: string, title?: string | null): string {
  const haystack = `${slug} ${title ?? ""}`.toLowerCase();
  if (/blender|cycles|eevee|بلندر/.test(haystack)) {
    return "/images/courses/blender-architecture.svg";
  }
  if (/openbim|ifc|ids|bcf/.test(haystack)) {
    return "/images/courses/openbim-qa-control.svg";
  }
  if (/grasshopper|parametric|facade|نما|پارامتریک/.test(haystack)) {
    return "/images/courses/grasshopper-parametric.svg";
  }
  if (/bim|revit|رویت/.test(haystack)) {
    return "/images/courses/revit-bim.svg";
  }
  if (/sketchup|اسکچ|حجم|رندر/.test(haystack)) {
    return "/images/courses/sketchup-modeling.svg";
  }
  if (/excel|takeoff|boq|متره|اکسل|برآورد/.test(haystack)) {
    return "/images/courses/excel-smart-takeoff.svg";
  }
  if (/\bai\b|comfy|هوش مصنوعی|automation|اتوماسیون/.test(haystack)) {
    return "/images/courses/ai-architecture.svg";
  }
  return "/images/posts/executive-drafting-mistakes.svg";
}

/**
 * Resolves the cover artwork URL for an article so every post displays a
 * meaningful, continuously animated SVG illustration matching its topic,
 * while preserving explicitly uploaded custom covers (/uploads/...).
 */
export function resolvePostCoverUrl(post: {
  slug: string;
  title?: string | null;
  coverUrl?: string | null;
}): string {
  const raw = post.coverUrl?.trim() ?? "";
  if (raw && (raw.startsWith("/images/courses/") || raw.startsWith("/images/posts/"))) {
    return raw;
  }
  if (raw && !LEGACY_STATIC_COVERS.has(raw) && !raw.startsWith("/images/tm/")) {
    return raw;
  }
  return POST_ANIMATED_SVG_BY_SLUG[post.slug] ?? inferPostSvgFromText(post.slug, post.title);
}
