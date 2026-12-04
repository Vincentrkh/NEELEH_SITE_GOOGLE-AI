const COURSE_ANIMATED_SVG_BY_SLUG: Record<string, string> = {
  "autocad-phase2": "/images/courses/autocad-phase2.svg",
  "phase2-working-drawings": "/images/courses/autocad-phase2.svg",
  "sketchup-modeling": "/images/courses/sketchup-modeling.svg",
  "3dsmax-architecture": "/images/courses/sketchup-modeling.svg",
  "interior-design": "/images/courses/sketchup-modeling.svg",
  "revit-bim": "/images/courses/revit-bim.svg",
  "revit-structure": "/images/courses/revit-bim.svg",
  "archicad-bim": "/images/courses/revit-bim.svg",
  "navisworks-coordination": "/images/courses/revit-bim.svg",
  "rhino-nurbs": "/images/courses/rhino-nurbs.svg",
  "enscape-vray": "/images/courses/enscape-vray.svg",
  "vray-rendering": "/images/courses/enscape-vray.svg",
  "corona-renderer": "/images/courses/enscape-vray.svg",
  "lumion-rendering": "/images/courses/enscape-vray.svg",
  "twinmotion-rendering": "/images/courses/enscape-vray.svg",
  "photoshop-architecture": "/images/courses/enscape-vray.svg",
  "excel-smart-takeoff": "/images/courses/excel-smart-takeoff.svg",
  "grasshopper-parametric": "/images/courses/grasshopper-parametric.svg",
  "b2b-automation": "/images/courses/b2b-automation.svg",
  "dynamo-revit": "/images/courses/b2b-automation.svg",
  "ai-architecture": "/images/courses/ai-architecture.svg",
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
  if (/grasshopper|parametric|پارامتریک|گرس/.test(haystack)) {
    return "/images/courses/grasshopper-parametric.svg";
  }
  if (/dynamo|b2b|automation|اتوماسیون|سازمان/.test(haystack)) {
    return "/images/courses/b2b-automation.svg";
  }
  if (/\bai\b|ai-architecture|artificial|هوش مصنوعی/.test(haystack)) {
    return "/images/courses/ai-architecture.svg";
  }
  if (/revit|archicad|navisworks|bim|رویت/.test(haystack)) {
    return "/images/courses/revit-bim.svg";
  }
  if (/rhino|nurbs|راینو/.test(haystack)) {
    return "/images/courses/rhino-nurbs.svg";
  }
  if (/enscape|d5|vray|v-ray|corona|lumion|twinmotion|photoshop|render|رندر|ان اسکیپ|وی‌ری/.test(haystack)) {
    return "/images/courses/enscape-vray.svg";
  }
  if (/sketchup|3dsmax|3ds max|interior|طراحی داخلی|اسکچاپ|حجم/.test(haystack)) {
    return "/images/courses/sketchup-modeling.svg";
  }
  if (/excel|takeoff|boq|متره|اکسل|برآورد/.test(haystack)) {
    return "/images/courses/excel-smart-takeoff.svg";
  }
  return "/images/courses/autocad-phase2.svg";
}

/**
 * Resolves the featured SVG artwork URL for a course so every course renders
 * a meaningful, continuously animated dual-theme SVG matching its discipline,
 * while preserving explicitly uploaded custom banners (/uploads/...).
 */
export function resolveCourseCoverUrl(course: {
  slug: string;
  title?: string | null;
  bannerUrl?: string | null;
}): string {
  const raw = course.bannerUrl?.trim() ?? "";
  if (raw && raw.startsWith("/images/courses/")) {
    return raw;
  }
  if (raw && !LEGACY_STATIC_COURSE_BANNERS.has(raw) && !raw.startsWith("/images/tm/")) {
    return raw;
  }
  return (
    COURSE_ANIMATED_SVG_BY_SLUG[course.slug] ??
    inferCourseSvgFromText(course.slug, course.title)
  );
}
