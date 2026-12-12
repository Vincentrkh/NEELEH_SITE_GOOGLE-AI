export const OFFICE_DISCIPLINES = [
  "ARCHITECTURE",
  "BIM",
  "PARAMETRIC",
  "AI_WORKFLOW",
] as const;

export type OfficeDiscipline = (typeof OFFICE_DISCIPLINES)[number];

export const OFFICE_PROJECT_STATUSES = [
  "COMPLETED",
  "IN_PROGRESS",
  "CONCEPT",
] as const;

export type OfficeProjectStatus = (typeof OFFICE_PROJECT_STATUSES)[number];

export const OFFICE_DISCIPLINE_META: Record<
  OfficeDiscipline,
  { fa: string; en: string; shortFa: string; shortEn: string }
> = {
  ARCHITECTURE: {
    fa: "طراحی معماری و فاز ۲",
    en: "Architecture & Phase-2",
    shortFa: "معماری و فاز ۲",
    shortEn: "Architecture",
  },
  BIM: {
    fa: "مهندسی و هماهنگی BIM",
    en: "BIM Engineering",
    shortFa: "مهندسی BIM",
    shortEn: "BIM",
  },
  PARAMETRIC: {
    fa: "پوسته و فرم پارامتریک",
    en: "Parametric & Facades",
    shortFa: "فرم پارامتریک",
    shortEn: "Parametric",
  },
  AI_WORKFLOW: {
    fa: "اتوماسیون و سیستم‌های AI",
    en: "AI & Studio Systems",
    shortFa: "اتوماسیون AI",
    shortEn: "AI Systems",
  },
};

export const OFFICE_STATUS_META: Record<
  OfficeProjectStatus,
  { fa: string; en: string }
> = {
  COMPLETED: { fa: "تکمیل و تحویل‌شده", en: "Completed" },
  IN_PROGRESS: { fa: "در حال اجرا", en: "In Progress" },
  CONCEPT: { fa: "مطالعه و کانسپت", en: "Concept Study" },
};

export const OFFICE_ARTWORK_KEYS = [
  { key: "revit", label: "Revit / BIM" },
  { key: "autocad", label: "AutoCAD / Phase-2" },
  { key: "grasshopper", label: "Grasshopper / Parametric" },
  { key: "rhino", label: "Rhino 3D / NURBS" },
  { key: "blender", label: "Blender / Visualization" },
  { key: "sketchup", label: "SketchUp / Massing" },
  { key: "ai", label: "AI Pipeline / Automation" },
] as const;

export type OfficeProjectDTO = {
  id: string;
  slug: string;
  titleFa: string;
  titleEn: string;
  discipline: OfficeDiscipline | string;
  status: OfficeProjectStatus | string;
  clientFa: string;
  clientEn: string;
  locationFa: string;
  locationEn: string;
  year: string;
  areaSqm: string;
  lodLevel: string | null;
  softwareStack: string;
  artworkKey: string;
  coverImageUrl: string | null;
  summaryFa: string;
  summaryEn: string;
  challengeFa: string;
  challengeEn: string;
  solutionFa: string;
  solutionEn: string;
  deliverablesFa: string;
  deliverablesEn: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export function normalizeOfficeDiscipline(value: string): OfficeDiscipline {
  return (OFFICE_DISCIPLINES as readonly string[]).includes(value)
    ? (value as OfficeDiscipline)
    : "BIM";
}

export function normalizeOfficeStatus(value: string): OfficeProjectStatus {
  return (OFFICE_PROJECT_STATUSES as readonly string[]).includes(value)
    ? (value as OfficeProjectStatus)
    : "COMPLETED";
}

export function slugifyProjectTitle(input: string): string {
  const ascii = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return ascii || `project-${Date.now().toString(36)}`;
}

export function splitDeliverables(raw: string | null | undefined): string[] {
  return String(raw ?? "")
    .split(/\r?\n|\|/)
    .map((s) => s.trim())
    .filter(Boolean);
}
