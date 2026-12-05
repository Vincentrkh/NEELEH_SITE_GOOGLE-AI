const COURSE_ANIMATED_SVG_BY_SLUG: Record<string, string> = {
  "architecture-for-life-studio": "/images/courses/architecture-for-life-studio.svg",
  "autocad-phase2": "/images/courses/autocad-phase2.svg",
  "phase2-working-drawings": "/images/courses/phase2-working-drawings.svg",
  "revit-bim": "/images/courses/revit-bim.svg",
  "openbim-qa-control": "/images/courses/openbim-qa-control.svg",
  "revit-structure": "/images/courses/revit-structure.svg",
  "dynamo-revit": "/images/courses/dynamo-revit.svg",
  "archicad-bim": "/images/courses/archicad-bim.svg",
  "interior-design": "/images/courses/interior-design.svg",
  "climate-comfort-sustainable-design": "/images/courses/climate-comfort-sustainable-design.svg",
  "landscape-outdoor-design": "/images/courses/landscape-outdoor-design.svg",
  "urban-design-public-spaces": "/images/courses/urban-design-public-spaces.svg",
  "heritage-adaptive-reuse": "/images/courses/heritage-adaptive-reuse.svg",
  "sketchup-modeling": "/images/courses/sketchup-modeling.svg",
  "blender-architecture": "/images/courses/blender-architecture.svg",
  "max-vray-to-blender-workshop": "/images/courses/max-vray-to-blender-workshop.svg",
  "building-performance-simulation": "/images/courses/building-performance-simulation.svg",
  "ai-concept-studio": "/images/courses/ai-concept-studio.svg",
  "lumion-rendering": "/images/courses/lumion-rendering.svg",
  "ai-architectural-cinema": "/images/courses/ai-architectural-cinema.svg",
  "photoshop-architecture": "/images/courses/photoshop-architecture.svg",
  "rhino-nurbs": "/images/courses/rhino-nurbs.svg",
  "grasshopper-parametric": "/images/courses/grasshopper-parametric.svg",
  "ai-architecture": "/images/courses/ai-architecture.svg",
  "architecture-office-management": "/images/courses/architecture-office-management.svg",
  "excel-smart-takeoff": "/images/courses/excel-smart-takeoff.svg",
  "b2b-automation": "/images/courses/b2b-automation.svg",
  // Legacy aliases resolved to successor course artwork
  "3dsmax-architecture": "/images/courses/max-vray-to-blender-workshop.svg",
  "vray-rendering": "/images/courses/max-vray-to-blender-workshop.svg",
  "corona-renderer": "/images/courses/building-performance-simulation.svg",
  "enscape-vray": "/images/courses/ai-concept-studio.svg",
  "twinmotion-rendering": "/images/courses/ai-architectural-cinema.svg",
  "navisworks-coordination": "/images/courses/openbim-qa-control.svg",
};

const LEGACY_STATIC_COURSE_BANNERS = new Set([
  "/images/hero.png",
  "/images/tier-beginner.svg",
  "/images/tier-intermediate.svg",
  "/images/tier-pro.svg",
  "/images/tm/office-1.png",
  "/images/tm/office-2.png",
  "/images/tm/office-3.png",
]);

function inferCourseSvgFromText(slug: string, title?: string | null): string {
  const haystack = `${slug} ${title ?? ""}`.toLowerCase();
  if (/max-vray|3dsmax|vray|انتقال/.test(haystack)) {
    return "/images/courses/max-vray-to-blender-workshop.svg";
  }
  if (/blender|بلندر/.test(haystack)) {
    return "/images/courses/blender-architecture.svg";
  }
  if (/openbim|ids|bcf|ifc/.test(haystack)) {
    return "/images/courses/openbim-qa-control.svg";
  }
  if (/dynamo|داینامو/.test(haystack)) {
    return "/images/courses/dynamo-revit.svg";
  }
  if (/revit.*struct|سازه/.test(haystack)) {
    return "/images/courses/revit-structure.svg";
  }
  if (/archicad|آرشیکد/.test(haystack)) {
    return "/images/courses/archicad-bim.svg";
  }
  if (/performance|simulation|ladybug|honeybee|تحلیل عملکرد/.test(haystack)) {
    return "/images/courses/building-performance-simulation.svg";
  }
  if (/climate|comfort|sustainable|اقلیم|آسایش|پایدار/.test(haystack)) {
    return "/images/courses/climate-comfort-sustainable-design.svg";
  }
  if (/landscape|outdoor|منظر|فضای باز/.test(haystack)) {
    return "/images/courses/landscape-outdoor-design.svg";
  }
  if (/urban|public|شهری|فضاهای عمومی/.test(haystack)) {
    return "/images/courses/urban-design-public-spaces.svg";
  }
  if (/heritage|restoration|adaptive|مرمت|بازآفرینی/.test(haystack)) {
    return "/images/courses/heritage-adaptive-reuse.svg";
  }
  if (/cinema|video|ویدئو|سینمایی/.test(haystack)) {
    return "/images/courses/ai-architectural-cinema.svg";
  }
  if (/concept|کانسپت/.test(haystack)) {
    return "/images/courses/ai-concept-studio.svg";
  }
  if (/lumion|لومیون/.test(haystack)) {
    return "/images/courses/lumion-rendering.svg";
  }
  if (/photoshop|فتوشاپ/.test(haystack)) {
    return "/images/courses/photoshop-architecture.svg";
  }
  if (/office-management|practice|مدیریت حرفه‌ای دفتر/.test(haystack)) {
    return "/images/courses/architecture-office-management.svg";
  }
  if (/for-life|زندگی/.test(haystack)) {
    return "/images/courses/architecture-for-life-studio.svg";
  }
  if (/phase2|working-drawings|فاز دو/.test(haystack) && !/autocad/.test(haystack)) {
    return "/images/courses/phase2-working-drawings.svg";
  }
  if (/grasshopper|parametric|پارامتریک|گرس/.test(haystack)) {
    return "/images/courses/grasshopper-parametric.svg";
  }
  if (/b2b|automation|اتوماسیون|سازمان/.test(haystack)) {
    return "/images/courses/b2b-automation.svg";
  }
  if (/\bai\b|ai-architecture|artificial|هوش مصنوعی/.test(haystack)) {
    return "/images/courses/ai-architecture.svg";
  }
  if (/revit|bim|رویت/.test(haystack)) {
    return "/images/courses/revit-bim.svg";
  }
  if (/rhino|nurbs|راینو/.test(haystack)) {
    return "/images/courses/rhino-nurbs.svg";
  }
  if (/interior|طراحی داخلی/.test(haystack)) {
    return "/images/courses/interior-design.svg";
  }
  if (/sketchup|اسکچاپ/.test(haystack)) {
    return "/images/courses/sketchup-modeling.svg";
  }
  if (/excel|takeoff|boq|متره|اکسل|برآورد/.test(haystack)) {
    return "/images/courses/excel-smart-takeoff.svg";
  }
  return "/images/courses/autocad-phase2.svg";
}

/**
 * Resolves the dedicated animated SVG artwork URL for each course so every
 * course displays a unique architectural illustration with recognizable
 * software logos, while preserving custom uploads (/uploads/...).
 */
export function resolveCourseCoverUrl(course: {
  slug: string;
  title?: string | null;
  bannerUrl?: string | null;
}): string {
  const mapped = COURSE_ANIMATED_SVG_BY_SLUG[course.slug];
  const raw = course.bannerUrl?.trim() ?? "";
  if (raw && raw.startsWith("/uploads/")) {
    return raw;
  }
  if (mapped) {
    return mapped;
  }
  if (raw && raw.startsWith("/images/courses/") && !LEGACY_STATIC_COURSE_BANNERS.has(raw)) {
    return raw;
  }
  if (raw && !LEGACY_STATIC_COURSE_BANNERS.has(raw) && !raw.startsWith("/images/tm/")) {
    return raw;
  }
  return inferCourseSvgFromText(course.slug, course.title);
}
