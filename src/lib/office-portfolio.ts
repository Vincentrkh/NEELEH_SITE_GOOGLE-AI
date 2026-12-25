import { localeYearFromShamsi, toEnDigits } from "@/lib/format";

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

export const OFFICE_PLATE_CATEGORIES = [
  "EXTERIOR",
  "INTERIOR",
  "PLAN",
  "ELEVATION",
  "DETAIL",
  "STRUCTURAL",
] as const;

export type OfficePlateCategory = (typeof OFFICE_PLATE_CATEGORIES)[number];

export const OFFICE_PLATE_CATEGORY_META: Record<
  OfficePlateCategory,
  { fa: string; en: string }
> = {
  EXTERIOR: { fa: "نمای خارجی و محوطه", en: "Exterior & Envelope" },
  INTERIOR: { fa: "معماری داخلی و پذیرش", en: "Interior Architecture" },
  PLAN: { fa: "پلان‌ها و ایزومتریک", en: "Plans & Axonometric" },
  ELEVATION: { fa: "نماهای معماری", en: "Elevations" },
  DETAIL: { fa: "دیتیل‌های GFRC و اجرا", en: "GFRC & CNC Details" },
  STRUCTURAL: { fa: "آنالیز و شاسی سازه‌ای", en: "Structural FEA" },
};

export type OfficePlate = {
  id: string;
  category: OfficePlateCategory;
  url: string;
  titleFa: string;
  titleEn: string;
  captionFa: string;
  captionEn: string;
  softwareTag?: string;
  surfaceTone?: "photo" | "paper" | "dark-fea";
};

export type OfficeMaterialSpec = {
  nameFa: string;
  nameEn: string;
  roleFa: string;
  roleEn: string;
  specFa: string;
  specEn: string;
};

export type OfficeSoftwareSpec = {
  name: string;
  roleFa: string;
  roleEn: string;
};

export type OfficeProjectSpec = {
  labelFa: string;
  labelEn: string;
  valueFa: string;
  valueEn: string;
};

export type OfficeProjectMonograph = {
  conceptTitleFa?: string;
  conceptTitleEn?: string;
  conceptNarrativeFa?: string;
  conceptNarrativeEn?: string;
  innovationTitleFa?: string;
  innovationTitleEn?: string;
  innovationNarrativeFa?: string;
  innovationNarrativeEn?: string;
  materials: OfficeMaterialSpec[];
  softwareTools: OfficeSoftwareSpec[];
  specs: OfficeProjectSpec[];
  plates: OfficePlate[];
};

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
  galleryJson: string;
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

const OFFICE_AREA_EXACT_EN: Record<string, string> = {
  "۳ طبقه (درمانگاه + مسکونی + پارکینگ)": "3 floors (Clinic + Residential + Parking)",
  "خانه خانوادگی (حیاط + ایوان + زیرزمین)": "Family dwelling (Courtyard + Terrace + Basement)",
  "۳ تراز (زیرزمین + همکف + بالکن)": "3 levels (Basement + Ground + Mezzanine)",
  "۱۲+ پروژه فعال": "12+ active projects",
};

/** Format OfficeProject.year for active locale (converts Shamsi Persian digits to Gregorian in EN). */
export function formatOfficeYear(lang: "en" | "fa", raw: string | null | undefined): string {
  const value = String(raw ?? "").trim();
  if (!value || lang === "fa") return value;
  const ascii = toEnDigits(value);
  return ascii.replace(/\b(1[34]\d{2})\b/g, (m) => {
    const n = Number(m);
    if (!Number.isFinite(n)) return m;
    return String(localeYearFromShamsi("en", n));
  });
}

/** Format OfficeProject.areaSqm for active locale (converts Persian digits and units in EN). */
export function formatOfficeArea(lang: "en" | "fa", raw: string | null | undefined): string {
  const value = String(raw ?? "").trim();
  if (!value || lang === "fa") return value;
  if (OFFICE_AREA_EXACT_EN[value]) return OFFICE_AREA_EXACT_EN[value];
  return toEnDigits(value)
    .replace(/مترمربع|متر مربع/g, "m²")
    .replace(/پروژه فعال/g, "active projects")
    .replace(/درمانگاه/g, "Clinic")
    .replace(/مسکونی/g, "Residential")
    .replace(/پارکینگ/g, "Parking")
    .replace(/اداری/g, "Office")
    .replace(/تجاری/g, "Commercial")
    .replace(/طبقه/g, "floors")
    .replace(/پروژه/g, "projects")
    .replace(/واحد/g, "units")
    .replace(/٬/g, ",");
}

const VALID_CATEGORIES = new Set<string>(OFFICE_PLATE_CATEGORIES);

export function parseProjectMonograph(
  raw: string | null | undefined,
): OfficeProjectMonograph {
  const empty: OfficeProjectMonograph = {
    materials: [],
    softwareTools: [],
    specs: [],
    plates: [],
  };
  if (!raw || !raw.trim()) return empty;

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return {
        ...empty,
        plates: sanitizePlates(parsed),
      };
    }
    if (parsed && typeof parsed === "object") {
      const obj = parsed as Record<string, unknown>;
      return {
        conceptTitleFa: typeof obj.conceptTitleFa === "string" ? obj.conceptTitleFa : undefined,
        conceptTitleEn: typeof obj.conceptTitleEn === "string" ? obj.conceptTitleEn : undefined,
        conceptNarrativeFa:
          typeof obj.conceptNarrativeFa === "string" ? obj.conceptNarrativeFa : undefined,
        conceptNarrativeEn:
          typeof obj.conceptNarrativeEn === "string" ? obj.conceptNarrativeEn : undefined,
        innovationTitleFa:
          typeof obj.innovationTitleFa === "string" ? obj.innovationTitleFa : undefined,
        innovationTitleEn:
          typeof obj.innovationTitleEn === "string" ? obj.innovationTitleEn : undefined,
        innovationNarrativeFa:
          typeof obj.innovationNarrativeFa === "string" ? obj.innovationNarrativeFa : undefined,
        innovationNarrativeEn:
          typeof obj.innovationNarrativeEn === "string" ? obj.innovationNarrativeEn : undefined,
        materials: Array.isArray(obj.materials)
          ? (obj.materials.filter(
              (m): m is OfficeMaterialSpec =>
                Boolean(m && typeof m === "object" && "nameFa" in m),
            ))
          : [],
        softwareTools: Array.isArray(obj.softwareTools)
          ? (obj.softwareTools.filter(
              (s): s is OfficeSoftwareSpec =>
                Boolean(s && typeof s === "object" && "name" in s),
            ))
          : [],
        specs: Array.isArray(obj.specs)
          ? (obj.specs.filter(
              (s): s is OfficeProjectSpec =>
                Boolean(s && typeof s === "object" && "labelFa" in s),
            ))
          : [],
        plates: sanitizePlates(obj.plates),
      };
    }
  } catch {
    return empty;
  }

  return empty;
}

function sanitizePlates(input: unknown): OfficePlate[] {
  if (!Array.isArray(input)) return [];
  const out: OfficePlate[] = [];
  for (let i = 0; i < input.length; i++) {
    const item = input[i];
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    const url = typeof r.url === "string" ? r.url.trim() : "";
    if (!url) continue;
    const rawCat = typeof r.category === "string" ? r.category : "EXTERIOR";
    const category: OfficePlateCategory = VALID_CATEGORIES.has(rawCat)
      ? (rawCat as OfficePlateCategory)
      : "EXTERIOR";
    out.push({
      id: typeof r.id === "string" && r.id ? r.id : `plate-${i + 1}`,
      category,
      url,
      titleFa: typeof r.titleFa === "string" ? r.titleFa : "",
      titleEn: typeof r.titleEn === "string" ? r.titleEn : "",
      captionFa: typeof r.captionFa === "string" ? r.captionFa : "",
      captionEn: typeof r.captionEn === "string" ? r.captionEn : "",
      softwareTag: typeof r.softwareTag === "string" ? r.softwareTag : undefined,
      surfaceTone:
        r.surfaceTone === "paper" || r.surfaceTone === "dark-fea"
          ? r.surfaceTone
          : "photo",
    });
  }
  return out;
}
