/**
 * Pure schema & sanitization helpers for AI-generated / AI-edited courses.
 */

import { clampSessionDurationHrs } from "@/lib/domain/schedule-conflict";

export const VALID_COURSE_TIERS = ["BEGINNER", "INTERMEDIATE", "PRO"] as const;
export type ValidCourseTier = (typeof VALID_COURSE_TIERS)[number];

export const COURSE_SVG_LIBRARY = [
  "/images/courses/architecture-for-life-studio.svg",
  "/images/courses/autocad-phase2.svg",
  "/images/courses/phase2-working-drawings.svg",
  "/images/courses/revit-bim.svg",
  "/images/courses/openbim-qa-control.svg",
  "/images/courses/revit-structure.svg",
  "/images/courses/dynamo-revit.svg",
  "/images/courses/archicad-bim.svg",
  "/images/courses/interior-design.svg",
  "/images/courses/climate-comfort-sustainable-design.svg",
  "/images/courses/landscape-outdoor-design.svg",
  "/images/courses/urban-design-public-spaces.svg",
  "/images/courses/heritage-adaptive-reuse.svg",
  "/images/courses/sketchup-modeling.svg",
  "/images/courses/blender-architecture.svg",
  "/images/courses/max-vray-to-blender-workshop.svg",
  "/images/courses/building-performance-simulation.svg",
  "/images/courses/ai-concept-studio.svg",
  "/images/courses/lumion-rendering.svg",
  "/images/courses/ai-architectural-cinema.svg",
  "/images/courses/photoshop-architecture.svg",
  "/images/courses/rhino-nurbs.svg",
  "/images/courses/grasshopper-parametric.svg",
  "/images/courses/ai-architecture.svg",
  "/images/courses/architecture-office-management.svg",
  "/images/courses/excel-smart-takeoff.svg",
  "/images/courses/b2b-automation.svg",
] as const;

export type AiCourseSectionDraft = {
  title: string;
  items: string[];
};

export type SanitizedAiCourseDraft = {
  title: string;
  titleEn: string;
  tier: ValidCourseTier;
  category: string;
  categoryEn: string;
  description: string;
  descriptionEn: string;
  about: string;
  aboutEn: string;
  tags: string[];
  tagsEn: string[];
  outputs: string[];
  outputsEn: string[];
  prereqs: string;
  prereqsEn: string;
  tools: string;
  durationHrs: number;
  sessionDurationHrs: number;
  sessionsPerWeek: number;
  price: number;
  capacity: number;
  bannerUrl: string;
  sections: AiCourseSectionDraft[];
};

export function pickSafeCourseSvgCover(
  requestedBanner: unknown,
  title: string,
  tools: string,
  category: string,
): string {
  const raw = typeof requestedBanner === "string" ? requestedBanner.trim() : "";
  if (
    raw &&
    (COURSE_SVG_LIBRARY as readonly string[]).includes(raw)
  ) {
    return raw;
  }
  if (raw.startsWith("/uploads/") && !raw.includes("..")) {
    return raw;
  }

  const hay = `${title} ${tools} ${category}`.toLowerCase();
  if (/3ds max|v-ray|انتقال/.test(hay)) return "/images/courses/max-vray-to-blender-workshop.svg";
  if (/blender|بلندر/.test(hay)) return "/images/courses/blender-architecture.svg";
  if (/openbim|ids|bcf|ifc/.test(hay)) return "/images/courses/openbim-qa-control.svg";
  if (/dynamo|داینامو/.test(hay)) return "/images/courses/dynamo-revit.svg";
  if (/grasshopper|parametric|پارامتریک|گرس/.test(hay)) return "/images/courses/grasshopper-parametric.svg";
  if (/b2b|automation|اتوماسیون|workflow/.test(hay)) return "/images/courses/b2b-automation.svg";
  if (/cinema|video|ویدئو|سینمایی/.test(hay)) return "/images/courses/ai-architectural-cinema.svg";
  if (/concept|کانسپت/.test(hay)) return "/images/courses/ai-concept-studio.svg";
  if (/\bai\b|artificial|هوش مصنوعی|llm|agent/.test(hay)) return "/images/courses/ai-architecture.svg";
  if (/archicad|آرشیکد/.test(hay)) return "/images/courses/archicad-bim.svg";
  if (/revit.*struct|سازه/.test(hay)) return "/images/courses/revit-structure.svg";
  if (/revit|bim|رویت/.test(hay)) return "/images/courses/revit-bim.svg";
  if (/rhino|nurbs|راینو/.test(hay)) return "/images/courses/rhino-nurbs.svg";
  if (/lumion|لومیون/.test(hay)) return "/images/courses/lumion-rendering.svg";
  if (/photoshop|فتوشاپ/.test(hay)) return "/images/courses/photoshop-architecture.svg";
  if (/sketchup|اسکچاپ/.test(hay)) return "/images/courses/sketchup-modeling.svg";
  if (/interior|طراحی داخلی/.test(hay)) return "/images/courses/interior-design.svg";
  if (/performance|ladybug|honeybee|عملکرد/.test(hay)) return "/images/courses/building-performance-simulation.svg";
  if (/climate|comfort|اقلیم|آسایش/.test(hay)) return "/images/courses/climate-comfort-sustainable-design.svg";
  if (/landscape|منظر/.test(hay)) return "/images/courses/landscape-outdoor-design.svg";
  if (/urban|شهری/.test(hay)) return "/images/courses/urban-design-public-spaces.svg";
  if (/heritage|مرمت/.test(hay)) return "/images/courses/heritage-adaptive-reuse.svg";
  if (/excel|takeoff|boq|متره|اکسل|برآورد/.test(hay)) return "/images/courses/excel-smart-takeoff.svg";
  return "/images/courses/autocad-phase2.svg";
}

function cleanStr(val: unknown, maxLen: number, fallback = ""): string {
  if (typeof val !== "string") return fallback;
  const trimmed = val.trim().replace(/\u0000/g, "");
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function cleanStrArray(val: unknown, maxItems: number, maxItemLen: number, fallback: string[] = []): string[] {
  if (!Array.isArray(val)) return fallback;
  const cleaned = val
    .map((item) => cleanStr(item, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
  return cleaned.length > 0 ? cleaned : fallback;
}

function cleanInt(val: unknown, min: number, max: number, fallback: number): number {
  const num = typeof val === "number" ? val : typeof val === "string" ? Number(val) : NaN;
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function extractJsonObject(rawText: string): Record<string, unknown> | null {
  const trimmed = String(rawText ?? "").trim();
  if (!trimmed) return null;

  const unfenced = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(unfenced) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    const firstBrace = unfenced.indexOf("{");
    const lastBrace = unfenced.lastIndexOf("}");
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      try {
        const sliced = JSON.parse(unfenced.slice(firstBrace, lastBrace + 1)) as unknown;
        if (sliced && typeof sliced === "object" && !Array.isArray(sliced)) {
          return sliced as Record<string, unknown>;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function sanitizeAiCourseDraft(
  raw: Record<string, unknown>,
  fallback?: Partial<SanitizedAiCourseDraft>,
): SanitizedAiCourseDraft {
  const rawTier = typeof raw.tier === "string" ? raw.tier.trim().toUpperCase() : "";
  const tier: ValidCourseTier = (VALID_COURSE_TIERS as readonly string[]).includes(rawTier)
    ? (rawTier as ValidCourseTier)
    : fallback?.tier && (VALID_COURSE_TIERS as readonly string[]).includes(fallback.tier)
      ? fallback.tier
      : "BEGINNER";

  const title = cleanStr(raw.title, 200, fallback?.title || "دوره تخصصی معماری");
  const titleEn = cleanStr(raw.titleEn, 200, fallback?.titleEn || "");
  const category = cleanStr(raw.category, 120, fallback?.category || "معماری و BIM");
  const categoryEn = cleanStr(raw.categoryEn, 120, fallback?.categoryEn || "");
  const tools = cleanStr(raw.tools, 300, fallback?.tools || "");

  const sectionsRaw = Array.isArray(raw.sections) ? raw.sections : [];
  const cleanSections: AiCourseSectionDraft[] = sectionsRaw
    .map((sec) => {
      if (!sec || typeof sec !== "object") return null;
      const obj = sec as Record<string, unknown>;
      const sTitle = cleanStr(obj.title, 200);
      if (!sTitle) return null;
      const sItems = cleanStrArray(obj.items, 20, 300);
      return {
        title: sTitle,
        items: sItems.length > 0 ? sItems : [sTitle],
      };
    })
    .filter((s): s is AiCourseSectionDraft => Boolean(s))
    .slice(0, 20);

  return {
    title,
    titleEn,
    tier,
    category,
    categoryEn,
    description: cleanStr(raw.description, 500, fallback?.description || ""),
    descriptionEn: cleanStr(raw.descriptionEn, 500, fallback?.descriptionEn || ""),
    about: cleanStr(raw.about, 6000, fallback?.about || ""),
    aboutEn: cleanStr(raw.aboutEn, 6000, fallback?.aboutEn || ""),
    tags: cleanStrArray(raw.tags, 12, 60, fallback?.tags ?? []),
    tagsEn: cleanStrArray(raw.tagsEn, 12, 60, fallback?.tagsEn ?? []),
    outputs: cleanStrArray(raw.outputs, 15, 300, fallback?.outputs ?? []),
    outputsEn: cleanStrArray(raw.outputsEn, 15, 300, fallback?.outputsEn ?? []),
    prereqs: cleanStr(raw.prereqs, 3000, fallback?.prereqs || ""),
    prereqsEn: cleanStr(raw.prereqsEn, 3000, fallback?.prereqsEn || ""),
    tools,
    durationHrs: cleanInt(raw.durationHrs, 1, 600, fallback?.durationHrs ?? 24),
    sessionDurationHrs: clampSessionDurationHrs(
      typeof raw.sessionDurationHrs === "number"
        ? raw.sessionDurationHrs
        : fallback?.sessionDurationHrs ?? 2,
    ),
    sessionsPerWeek: cleanInt(raw.sessionsPerWeek, 1, 6, fallback?.sessionsPerWeek ?? 2),
    price: cleanInt(raw.price, 0, 500_000_000, fallback?.price ?? 0),
    capacity: cleanInt(raw.capacity, 1, 500, fallback?.capacity ?? 12),
    bannerUrl: pickSafeCourseSvgCover(raw.bannerUrl ?? fallback?.bannerUrl, title, tools, category),
    sections: cleanSections.length > 0 ? cleanSections : fallback?.sections ?? [],
  };
}
