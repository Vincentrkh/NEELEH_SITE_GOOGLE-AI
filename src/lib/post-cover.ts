const POST_ANIMATED_SVG_BY_SLUG: Record<string, string> = {
  "executive-drafting-mistakes": "/images/posts/executive-drafting-mistakes.svg",
  "bim-revit-primer": "/images/posts/bim-revit-primer.svg",
  "sketchup-fast-workflow": "/images/posts/sketchup-fast-workflow.svg",
  "grasshopper-facade-patterns": "/images/posts/grasshopper-facade-patterns.svg",
  "ai-in-architecture-office": "/images/posts/ai-in-architecture-office.svg",
  "smart-quantity-takeoff-excel": "/images/posts/smart-quantity-takeoff-excel.svg",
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
  if (/grasshopper|parametric|facade|نما|پارامتریک/.test(haystack)) {
    return "/images/posts/grasshopper-facade-patterns.svg";
  }
  if (/bim|revit|رویت/.test(haystack)) {
    return "/images/posts/bim-revit-primer.svg";
  }
  if (/sketchup|اسکچ|حجم|رندر/.test(haystack)) {
    return "/images/posts/sketchup-fast-workflow.svg";
  }
  if (/excel|takeoff|boq|متره|اکسل|برآورد/.test(haystack)) {
    return "/images/posts/smart-quantity-takeoff-excel.svg";
  }
  if (/\bai\b|هوش مصنوعی|automation|اتوماسیون/.test(haystack)) {
    return "/images/posts/ai-in-architecture-office.svg";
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
  if (raw && raw.startsWith("/images/posts/")) {
    return raw;
  }
  if (raw && !LEGACY_STATIC_COVERS.has(raw) && !raw.startsWith("/images/tm/")) {
    return raw;
  }
  return POST_ANIMATED_SVG_BY_SLUG[post.slug] ?? inferPostSvgFromText(post.slug, post.title);
}
