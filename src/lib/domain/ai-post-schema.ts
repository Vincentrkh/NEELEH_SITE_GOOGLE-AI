/**
 * Pure schema & sanitization helpers for AI-generated / AI-edited blog posts.
 */

import { extractJsonObject, pickSafeCourseSvgCover } from "@/lib/domain/ai-course-schema";

export type AiPostAction =
  | "draft"
  | "outline"
  | "improve"
  | "translate"
  | "meta_taxonomy";

export type AiPostTone = "studio" | "educational" | "executive";
export type AiPostLength = "short" | "standard" | "comprehensive";

export type AiPostInternalLink = {
  title: string;
  url: string;
  reason: string;
  kind: "course" | "post";
};

export type SanitizedAiPostDraft = {
  title: string;
  titleEn: string;
  excerpt: string;
  excerptEn: string;
  content: string;
  contentEn: string;
  readingMins: number;
  coverUrl: string;
  suggestedCategoryIds: string[];
  suggestedTagIds: string[];
  internalLinks: AiPostInternalLink[];
};

export { extractJsonObject };

function cleanStr(val: unknown, maxLen: number, fallback = ""): string {
  if (typeof val !== "string") return fallback;
  const trimmed = val.replace(/\u0000/g, "").trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function cleanInt(val: unknown, min: number, max: number, fallback: number): number {
  const num = typeof val === "number" ? val : typeof val === "string" ? Number(val) : NaN;
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function estimateReadingMinutes(text: string): number {
  const words = text
    .replace(/[#>*_`[\]()]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  if (words === 0) return 0;
  return Math.max(1, Math.min(45, Math.ceil(words / 180)));
}

function sanitizeSafePostCover(rawCover: unknown, title: string, content: string): string {
  const raw = typeof rawCover === "string" ? rawCover.trim() : "";
  if (raw.startsWith("/uploads/") && !raw.includes("..")) {
    return raw;
  }
  if (raw.startsWith("/images/courses/") && raw.endsWith(".svg") && !raw.includes("..")) {
    return raw;
  }
  if (!raw) {
    return pickSafeCourseSvgCover("", title, content.slice(0, 300), "معماری");
  }
  return pickSafeCourseSvgCover(raw, title, content.slice(0, 300), "معماری");
}

export function sanitizeAiPostDraft(params: {
  raw: Record<string, unknown>;
  fallback?: Partial<SanitizedAiPostDraft>;
  validCategoryIds: Set<string>;
  validTagIds: Set<string>;
  validLinkMap: Map<string, { title: string; kind: "course" | "post" }>;
}): SanitizedAiPostDraft {
  const { raw, fallback, validCategoryIds, validTagIds, validLinkMap } = params;

  const title = cleanStr(raw.title, 220, fallback?.title || "مقاله تخصصی معماری");
  const titleEn = cleanStr(raw.titleEn, 220, fallback?.titleEn || "");
  const excerpt = cleanStr(raw.excerpt, 500, fallback?.excerpt || "");
  const excerptEn = cleanStr(raw.excerptEn, 500, fallback?.excerptEn || "");
  const content = cleanStr(raw.content, 40_000, fallback?.content || "");
  const contentEn = cleanStr(raw.contentEn, 40_000, fallback?.contentEn || "");

  const computedMins = estimateReadingMinutes(content || contentEn);
  const readingMins = cleanInt(
    raw.readingMins,
    1,
    45,
    computedMins || fallback?.readingMins || 4,
  );

  const rawCats = Array.isArray(raw.suggestedCategoryIds) ? raw.suggestedCategoryIds : [];
  const suggestedCategoryIds = Array.from(
    new Set(
      rawCats
        .map((id) => (typeof id === "string" ? id.trim() : ""))
        .filter((id) => validCategoryIds.has(id)),
    ),
  ).slice(0, 5);

  const rawTags = Array.isArray(raw.suggestedTagIds) ? raw.suggestedTagIds : [];
  const suggestedTagIds = Array.from(
    new Set(
      rawTags
        .map((id) => (typeof id === "string" ? id.trim() : ""))
        .filter((id) => validTagIds.has(id)),
    ),
  ).slice(0, 8);

  const rawLinks = Array.isArray(raw.internalLinks) ? raw.internalLinks : [];
  const internalLinks: AiPostInternalLink[] = [];
  const seenUrls = new Set<string>();
  for (const item of rawLinks) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const url = cleanStr(obj.url, 220);
    const meta = validLinkMap.get(url);
    if (!meta || seenUrls.has(url)) continue;
    seenUrls.add(url);
    internalLinks.push({
      title: cleanStr(obj.title, 160, meta.title),
      url,
      reason: cleanStr(obj.reason, 220, ""),
      kind: meta.kind,
    });
    if (internalLinks.length >= 6) break;
  }

  return {
    title,
    titleEn,
    excerpt,
    excerptEn,
    content,
    contentEn,
    readingMins,
    coverUrl: fallback?.coverUrl
      ? sanitizeSafePostCover(fallback.coverUrl, title, content)
      : sanitizeSafePostCover(raw.coverUrl, title, content),
    suggestedCategoryIds:
      suggestedCategoryIds.length > 0
        ? suggestedCategoryIds
        : fallback?.suggestedCategoryIds ?? [],
    suggestedTagIds:
      suggestedTagIds.length > 0 ? suggestedTagIds : fallback?.suggestedTagIds ?? [],
    internalLinks,
  };
}
