/**
 * Seed دوره‌های آکادمی نیله — ۲۷ دوره منتشرشده (کاتالوگ AI-Ready و Blender-first نیله C-01..C-25 + ۲ دوره تخصصی مکمل)
 * جایگزینی دوره‌های ابزارمحور قدیمی طبق برگه ۱۱ برنامه درسی
 * اجرا: bun scripts/seed-courses.ts   (idempotent — بر اساس slug آپسرت می‌کند)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";
import {
  findNextAvailableStudioSlot,
  formatTehranDateHeader,
  formatTehranTimeRange,
  getTehranDateKey,
  toPersianDigits,
  type ScheduledSessionLike,
} from "../src/lib/domain/schedule-conflict";

let cliDb: PrismaClient | null = null;
function getDb(): PrismaClient {
  if (!cliDb) cliDb = new PrismaClient();
  return cliDb;
}

type CatalogRow = {
  code: string;
  pathFa: string;
  pathCode: string;
  title: string;
  role: string;
  audience: string;
  goal: string;
  principle: string;
  prereq: string;
  project: string;
  pack: string;
  priority: string;
  reason: string;
};

type ModuleRow = {
  code: string;
  level: string;
  levelDesc: string;
  order: string;
  title: string;
  topics: string;
  focus: string;
  outcome: string;
  context: string;
  exercise: string;
};

type TriTierRow = {
  course: string;
  area: string;
  level: string;
  order: string;
  title: string;
  topics: string;
  outcome: string;
  prereq: string;
  capstone: string;
};

type CurriculumJson = {
  catalog: CatalogRow[];
  modules: Record<string, ModuleRow[]>;
  tritier: Record<string, TriTierRow[]>;
};

function resolveCurriculumSeedPath(): string {
  const cwdCandidate = path.join(process.cwd(), "scripts", "data", "curriculum-seed.json");
  if (fs.existsSync(cwdCandidate)) return cwdCandidate;
  try {
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const relCandidate = path.join(dir, "data", "curriculum-seed.json");
    if (fs.existsSync(relCandidate)) return relCandidate;
  } catch {
    // fallback if CJS transpile
  }
  return path.resolve(__dirname, "data", "curriculum-seed.json");
}

const rawCurriculum = JSON.parse(
  fs.readFileSync(resolveCurriculumSeedPath(), "utf8"),
) as CurriculumJson;

type CourseMeta = {
  slug: string;
  blogPostSlug: string;
  tier: "BEGINNER" | "INTERMEDIATE" | "PRO";
  tools: string;
  durationHrs: number;
  sessionDurationHrs: number;
  sessionsPerWeek: number;
  price: number;
  capacity: number;
  featured: boolean;
  sortOrder: number;
  tags: string[];
};

const CODE_TO_META: Record<string, CourseMeta> = {
  "C-01": {
    slug: "architecture-for-life-studio",
    blogPostSlug: "architecture-for-life-workflow",
    tier: "BEGINNER",
    tools: "تحلیل سایت و آفتاب · دیاگرام برنامه فضایی · مقیاس انسانی و تجربه زیسته",
    durationHrs: 32,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 5500000,
    capacity: 6,
    featured: true,
    sortOrder: 1,
    tags: ["هویت نیله", "معماری برای زندگی", "P1", "سه سطحی"],
  },
  "C-02": {
    slug: "autocad-phase2",
    blogPostSlug: "executive-drafting-mistakes",
    tier: "BEGINNER",
    tools: "AutoCAD / GstarCAD · Dynamic Blocks · Xref · Sheet Set · CTB/STB · Script",
    durationHrs: 48,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 6500000,
    capacity: 6,
    featured: true,
    sortOrder: 2,
    tags: ["سه سطحی", "فاز دو", "P1", "AutoCAD"],
  },
  "C-03": {
    slug: "phase2-working-drawings",
    blogPostSlug: "phase2-detailing-construction-qa",
    tier: "INTERMEDIATE",
    tools: "استاندارد ترسیم اجرایی · دیتیل پوسته و عایق · جداول نازک‌کاری و هماهنگی",
    durationHrs: 44,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 7800000,
    capacity: 6,
    featured: false,
    sortOrder: 3,
    tags: ["سه سطحی", "فاز دو", "دیتیل اجرایی", "P2"],
  },
  "C-04": {
    slug: "revit-bim",
    blogPostSlug: "bim-revit-primer",
    tier: "BEGINNER",
    tools: "Autodesk Revit Architecture · Family Editor · View Templates · Worksharing · IFC",
    durationHrs: 56,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 8500000,
    capacity: 6,
    featured: true,
    sortOrder: 4,
    tags: ["سه سطحی", "BIM", "P1", "محصول محوری"],
  },
  "C-05": {
    slug: "openbim-qa-control",
    blogPostSlug: "openbim-ifc-ids-bcf-workflow",
    tier: "PRO",
    tools: "IFC 4.3 · buildingSMART IDS 1.0 · BCF · openCDE · Bonsai / IfcOpenShell · Revit",
    durationHrs: 40,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 11200000,
    capacity: 5,
    featured: true,
    sortOrder: 5,
    tags: ["OpenBIM", "IFC & IDS", "BCF", "P2"],
  },
  "C-06": {
    slug: "revit-structure",
    blogPostSlug: "revit-structure-rebar-coordination",
    tier: "PRO",
    tools: "Autodesk Revit Structure · Rebar Sets · Shop Drawings · Copy/Monitor · IFC",
    durationHrs: 44,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 8800000,
    capacity: 5,
    featured: false,
    sortOrder: 6,
    tags: ["سه سطحی", "BIM سازه", "شاپ‌دراوینگ", "P3"],
  },
  "C-07": {
    slug: "dynamo-revit",
    blogPostSlug: "dynamo-revit-office-automation",
    tier: "PRO",
    tools: "Dynamo for Revit · Python Node · Revit API · Excel/CSV Sync · Custom Packages",
    durationHrs: 36,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 9800000,
    capacity: 5,
    featured: false,
    sortOrder: 7,
    tags: ["سه سطحی", "اتوماسیون BIM", "Dynamo", "P3"],
  },
  "C-08": {
    slug: "archicad-bim",
    blogPostSlug: "archicad-complex-profiles-teamwork",
    tier: "INTERMEDIATE",
    tools: "Graphisoft Archicad · Complex Profiles · Interactive Schedules · BIMcloud Teamwork · IFC",
    durationHrs: 44,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 8200000,
    capacity: 6,
    featured: false,
    sortOrder: 8,
    tags: ["سه سطحی", "Archicad", "BIM", "P3"],
  },
  "C-09": {
    slug: "interior-design",
    blogPostSlug: "interior-architecture-ergonomics-millwork",
    tier: "BEGINNER",
    tools: "Moodboard & سبک‌شناسی · ارگونومی و زون‌بندی · دیتیل نجاری و سقف · متره داخلی",
    durationHrs: 44,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 7800000,
    capacity: 6,
    featured: false,
    sortOrder: 9,
    tags: ["سه سطحی", "طراحی داخلی", "P1", "پروژه‌محور"],
  },
  "C-10": {
    slug: "climate-comfort-sustainable-design",
    blogPostSlug: "bioclimatic-passive-comfort-architecture",
    tier: "INTERMEDIATE",
    tools: "نمودار سایکرومتریک · تحلیل مسیر خورشید و سایه · تهویه طبیعی و مصالح کم‌کربن",
    durationHrs: 36,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 6800000,
    capacity: 6,
    featured: false,
    sortOrder: 10,
    tags: ["طراحی پایدار", "اقلیم و آسایش", "P2", "تمایز نیله"],
  },
  "C-11": {
    slug: "landscape-outdoor-design",
    blogPostSlug: "landscape-green-infrastructure-microclimate",
    tier: "INTERMEDIATE",
    tools: "طراحی کاشت و آب‌خیز · مدیریت آب باران و سایه · پلان منظر و جزئیات کفسازی",
    durationHrs: 36,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 6800000,
    capacity: 6,
    featured: false,
    sortOrder: 11,
    tags: ["طراحی منظر", "میکرواقلیم", "P2", "سه سطحی"],
  },
  "C-12": {
    slug: "urban-design-public-spaces",
    blogPostSlug: "human-scale-urban-public-spaces",
    tier: "INTERMEDIATE",
    tools: "برداشت رفتار شهری · دسترس‌پذیری فراگیر · مقطع خیابان و طراحی فضای عمومی",
    durationHrs: 36,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 7200000,
    capacity: 6,
    featured: false,
    sortOrder: 12,
    tags: ["طراحی شهری", "فضای عمومی", "P2", "هویت استودیو"],
  },
  "C-13": {
    slug: "heritage-adaptive-reuse",
    blogPostSlug: "heritage-adaptive-reuse-conservation",
    tier: "PRO",
    tools: "ارزش‌گذاری میراث · آسیب‌شناسی رطوبت و سازه · طراحی مداخله برگشت‌پذیر",
    durationHrs: 40,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 8400000,
    capacity: 5,
    featured: false,
    sortOrder: 13,
    tags: ["مرمت", "بازآفرینی تطبیقی", "P2", "تخصص متمایز"],
  },
  "C-14": {
    slug: "sketchup-modeling",
    blogPostSlug: "sketchup-fast-workflow",
    tier: "BEGINNER",
    tools: "SketchUp Pro · Outliner & Components · Sandbox · LayOut · Proxy",
    durationHrs: 32,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 4500000,
    capacity: 6,
    featured: false,
    sortOrder: 14,
    tags: ["سه سطحی", "مدل‌سازی سه‌بعدی", "P1", "SketchUp"],
  },
  "C-15": {
    slug: "blender-architecture",
    blogPostSlug: "blender-open-source-architecture-pipeline",
    tier: "BEGINNER",
    tools: "Blender 5.2 LTS / 5.3 · Cycles & EEVEE · Geometry Nodes · Compositor · Bonsai (IFC) · Python (bpy) · ComfyUI Bridge",
    durationHrs: 64,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 9200000,
    capacity: 6,
    featured: true,
    sortOrder: 15,
    tags: ["محصول محوری", "Blender-first", "۱۲ ماژول", "P1"],
  },
  "C-16": {
    slug: "max-vray-to-blender-workshop",
    blogPostSlug: "migrating-3dsmax-vray-to-blender-cycles",
    tier: "INTERMEDIATE",
    tools: "3ds Max → FBX/USD/glTF · V-Ray to Blender Cycles / EEVEE · Principled BSDF",
    durationHrs: 12,
    sessionDurationHrs: 3,
    sessionsPerWeek: 1,
    price: 3400000,
    capacity: 6,
    featured: false,
    sortOrder: 16,
    tags: ["کارگاه تکمیلی", "مهاجرت به Blender", "Cycles", "P3"],
  },
  "C-17": {
    slug: "building-performance-simulation",
    blogPostSlug: "ladybug-honeybee-building-performance",
    tier: "PRO",
    tools: "Ladybug Tools · Honeybee (Radiance / OpenStudio / EnergyPlus) · Grasshopper · EPW Weather · Carbon Metrics",
    durationHrs: 44,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 10800000,
    capacity: 5,
    featured: false,
    sortOrder: 17,
    tags: ["تحلیل عملکرد", "Ladybug & Honeybee", "P2", "انرژی و نور روز"],
  },
  "C-18": {
    slug: "ai-concept-studio",
    blogPostSlug: "ai-concept-studio-comfyui-control",
    tier: "INTERMEDIATE",
    tools: "ComfyUI ControlNet · Sketch/Depth Workflows · Enscape (Optional Review) · Blender/Revit/SketchUp Round-Trip",
    durationHrs: 36,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 8900000,
    capacity: 6,
    featured: true,
    sortOrder: 18,
    tags: ["کانسپت معماری", "AI Workflow", "ComfyUI", "P2"],
  },
  "C-19": {
    slug: "lumion-rendering",
    blogPostSlug: "lumion-landscape-lighting-storytelling",
    tier: "INTERMEDIATE",
    tools: "Lumion · LiveSync (SketchUp / Revit / Rhino) · Real Skies · Camera Paths · 360 VR",
    durationHrs: 28,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 6200000,
    capacity: 6,
    featured: false,
    sortOrder: 19,
    tags: ["سه سطحی", "Lumion", "رندر محوطه", "P2"],
  },
  "C-20": {
    slug: "ai-architectural-cinema",
    blogPostSlug: "ai-architectural-cinema-continuity",
    tier: "PRO",
    tools: "Storyboard & Shot List · Blender VSE · ComfyUI Image-to-Video Keyframes · Consistency QA",
    durationHrs: 32,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 9400000,
    capacity: 5,
    featured: false,
    sortOrder: 20,
    tags: ["روایت سینمایی", "ویدئوی AI", "Blender VSE", "P3"],
  },
  "C-21": {
    slug: "photoshop-architecture",
    blogPostSlug: "photoshop-architectural-postproduction-boards",
    tier: "BEGINNER",
    tools: "Adobe Photoshop · Adjustment Layers · Smart Objects · Color Grading · Sheet Boards",
    durationHrs: 24,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 4200000,
    capacity: 6,
    featured: false,
    sortOrder: 21,
    tags: ["سه سطحی", "پست‌پروداکشن", "گرافیک شیت", "P2"],
  },
  "C-22": {
    slug: "rhino-nurbs",
    blogPostSlug: "rhino-nurbs-visualarq-fabrication",
    tier: "INTERMEDIATE",
    tools: "McNeel Rhino 3D · NURBS & SubD · Make2D · VisualARQ BIM/IFC · Unroll & Nesting",
    durationHrs: 44,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 8200000,
    capacity: 6,
    featured: true,
    sortOrder: 22,
    tags: ["سه سطحی", "NURBS", "VisualARQ", "P2"],
  },
  "C-23": {
    slug: "grasshopper-parametric",
    blogPostSlug: "grasshopper-facade-patterns",
    tier: "PRO",
    tools: "Grasshopper · Data Trees · Attractors · WeaverBird & Nesting · Clusters · Galapagos",
    durationHrs: 52,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 11500000,
    capacity: 5,
    featured: true,
    sortOrder: 23,
    tags: ["سه سطحی", "طراحی پارامتریک", "۱۱ ماژول", "P2"],
  },
  "C-24": {
    slug: "ai-architecture",
    blogPostSlug: "ai-in-architecture-office",
    tier: "PRO",
    tools: "Structured Prompting · ComfyUI Workflows · Python API / MCP · Bounded Agents · Human QA",
    durationHrs: 40,
    sessionDurationHrs: 2.5,
    sessionsPerWeek: 2,
    price: 14500000,
    capacity: 5,
    featured: true,
    sortOrder: 24,
    tags: ["AI Workflow", "سواد هوش مصنوعی", "Agent محدود", "P2"],
  },
  "C-25": {
    slug: "architecture-office-management",
    blogPostSlug: "architecture-studio-scope-risk-delivery",
    tier: "PRO",
    tools: "ساختار WBS و زمان‌بندی · مدیریت دامنه و تغییرات (Change Order) · قرارداد و تحویل",
    durationHrs: 36,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 9600000,
    capacity: 5,
    featured: false,
    sortOrder: 25,
    tags: ["مدیریت دفتر", "کسب‌وکار معماری", "P2", "تحویل پروژه"],
  },
};

function groupModulesIntoSections(
  modules: ModuleRow[],
  triRows: TriTierRow[] | undefined,
  fallbackProject: string,
): { title: string; items: string[] }[] {
  const orderedLevels: string[] = [];
  const byLevel = new Map<string, ModuleRow[]>();
  for (const m of modules) {
    const lvl = m.level || "عمومی";
    if (!byLevel.has(lvl)) {
      orderedLevels.push(lvl);
      byLevel.set(lvl, []);
    }
    byLevel.get(lvl)!.push(m);
  }

  return orderedLevels.map((lvl) => {
    const list = byLevel.get(lvl)!;
    const capMatch = triRows?.find((r) => r.level === lvl && r.capstone)?.capstone;
    const headerSuffix = capMatch
      ? ` — پروژه: ${capMatch}`
      : list[0]?.levelDesc
        ? ` — ${list[0].levelDesc}`
        : "";
    const title = `سطح ${lvl}${headerSuffix}`;
    const items = list.map((m) => {
      const topics = m.topics ? `${m.topics}` : "";
      const out = m.outcome ? ` — خروجی: ${m.outcome}` : "";
      return `ماژول ${m.order} · ${m.title}: ${topics}${out}`;
    });
    if (capMatch) {
      items.push(`پروژه نهایی سطح ${lvl}: ${capMatch}`);
    } else if (lvl === orderedLevels[orderedLevels.length - 1] && fallbackProject) {
      items.push(`پروژه یکپارچه دوره: ${fallbackProject}`);
    }
    return { title, items };
  });
}

export const DEPRECATED_SLUGS = [
  "3dsmax-architecture",
  "vray-rendering",
  "corona-renderer",
  "enscape-vray",
  "twinmotion-rendering",
  "navisworks-coordination",
];

export type CourseRecord = {
  slug: string;
  blogPostSlug: string;
  title: string;
  tier: "BEGINNER" | "INTERMEDIATE" | "PRO";
  category: string;
  tags: string;
  description: string;
  about: string;
  outputs: string;
  prereqs: string;
  tools: string;
  audience: string;
  learningOutcomes: string;
  skills: string;
  formats: string;
  assessmentMethod: string;
  aiPolicy: string;
  durationHrs: number;
  sessionDurationHrs: number;
  sessionsPerWeek: number;
  price: number;
  capacity: number;
  regStatus: "OPEN" | "FULL" | "CLOSED";
  featured: boolean;
  published: boolean;
  bannerUrl: string;
  sortOrder: number;
  sections: { title: string; items: string[] }[];
};

export const COMPLEMENTARY_COURSES: CourseRecord[] = [
  {
    slug: "excel-smart-takeoff",
    blogPostSlug: "smart-quantity-takeoff-excel",
    title: "اکسل کاربردی، متره هوشمند و یکپارچه‌سازی با جداول BIM",
    tier: "INTERMEDIATE",
    category: "مدیریت پروژه و تحویل حرفه‌ای",
    tags: ["مکمل BIM", "متره و برآورد", "اکسل", "کاربردی"].join(","),
    description:
      "همسو با جداول Revit و Archicad و خروجی Excel در Dynamo، متره فاز دو و برآورد طراحی داخلی برای تولید BOQ داینامیک و داشبورد مالی دفتر.",
    about:
      "این دوره بر پایه نیازهای برآورد و کنترل هزینه در مسیرهای Revit، Archicad، Dynamo و طراحی داخلی نیله به‌روزرسانی شده است. به‌جای جداول دستی پرخطا، ساختار سه‌لایه متره (داده خام، فرمول و خروجی)، فرمول‌های SUMIFS/XLOOKUP، همگام‌سازی مستقیم با Scheduleهای BIM و AutoCAD Data Extraction، برآورد متریال فاز دو و طراحی داخلی و داشبورد کنترل هزینه دفتر را پیاده‌سازی می‌کنید.",
    outputs: [
      "فایل جامع متره و برآورد با لایه‌های جدا و فرمول‌های خودکار (BOQ داینامیک)",
      "اتصال خروجی Scheduleهای Revit/Archicad و Dynamo به ساختار Excel بدون خطای انسانی",
      "الگوی برآورد متریال و دستمزد برای نقشه‌های اجرایی فاز دو و دکوراسیون داخلی",
      "داشبورد مدیریتی پیشرفت پروژه، صورت‌وضعیت و برآورد حق‌الزحمه طراحی",
    ].join("\n"),
    prereqs: "آشنایی پایه با Excel و درک عمومی نقشه یا جدول مقادیر معماری",
    tools: "Microsoft Excel · Power Query · SUMIFS & XLOOKUP · Revit/Archicad Schedule Sync · Pivot Dashboards",
    audience: "مهندسان دفتر فنی، برآوردگران، طراحان داخلی و مدیران پروژه معماری",
    learningOutcomes: [
      "ساخت فایل متره سه‌لایه بدون Hard-coded Values",
      "اتصال جداول Schedule نرم‌افزارهای BIM به برگه محاسبه مالی",
      "تولید صورت‌وضعیت، تحلیل انحراف هزینه و داشبورد مدیریتی پروژه",
    ].join("\n"),
    skills: "معماری داده BOQ · فرمول‌نویسی پویا · متره فاز دو و داخلی · همگام‌سازی BIM-Excel · داشبورد مالی",
    formats: "IN_PERSON,ONLINE_COHORT",
    assessmentMethod: "ارزیابی تمرین‌های کاربردی و آزمون پایانی آنلاین (حداقل نمره ۷۰ از ۱۰۰)",
    aiPolicy:
      "استفاده از هوش مصنوعی در پژوهش و ساختاردهی فرمول‌ها مجاز است؛ صحت ریاضی، فهرست بها و برآورد نهایی باید با کنترل مهندسی هنرجو تایید شود.",
    durationHrs: 24,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 5200000,
    capacity: 6,
    regStatus: "OPEN",
    featured: false,
    published: true,
    bannerUrl: "/images/courses/excel-smart-takeoff.svg",
    sortOrder: 26,
    sections: [
      {
        title: "بخش اول — ساختار سه‌لایه متره و برآورد بدون خطای دستی",
        items: [
          "ماژول ۱ · معماری فایل متره: تفکیک برگه ورودی داده، برگه محاسبات و برگه خروجی صورت‌وضعیت",
          "ماژول ۲ · فرمول‌نویسی استاندارد برای ابعاد، دهانه‌ها، پرت مصالح و ضرایب اجرا",
          "ماژول ۳ · فرمول‌های SUMIFS، COUNTIF و XLOOKUP برای اتصال خودکار فهرست بها",
        ],
      },
      {
        title: "بخش دوم — اتصال داده‌های AutoCAD، Revit و Dynamo به Excel",
        items: [
          "ماژول ۱ · استانداردسازی و پاک‌سازی Data Extraction و Scheduleهای Revit/Archicad در Power Query",
          "ماژول ۲ · طراحی شیت CSV/Excel سازگار با ورود و خروج دوطرفه در Dynamo",
          "ماژول ۳ · متره تخصصی اقلام نازک‌کاری فاز دو و نجاری طراحی داخلی",
        ],
      },
      {
        title: "بخش سوم — گزارش‌دهی مالی، صورت‌وضعیت و داشبورد مدیریت پروژه",
        items: [
          "ماژول ۱ · ساخت صورت‌وضعیت کارگاهی و برآورد حق‌الزحمه طراحی دفتر",
          "ماژول ۲ · PivotTable و کنترل بودجه بر اساس سناریوهای طراحی",
          "پروژه نهایی: فایل کامل متره هوشمند متصل به Schedule واقعی پروژه",
        ],
      },
    ],
  },
  {
    slug: "b2b-automation",
    blogPostSlug: "office-b2b-bim-cad-standardization",
    title: "اتوماسیون فرآیندها، استانداردسازی BIM/CAD و ابزارهای دفتر معماری (B2B)",
    tier: "PRO",
    category: "مدیریت پروژه و تحویل حرفه‌ای",
    tags: ["حرفه‌ای", "ویژه دفاتر", "استانداردسازی", "B2B"].join(","),
    description:
      "یکپارچه‌سازی استانداردهای AutoCAD، Revit Template، Dynamo QA/QC، بررسی OpenBIM (IFC/IDS) و ابزارهای داخلی AI برای ارتقای بهره‌وری دفاتر معماری.",
    about:
      "دوره اختصاصی B2B آکادمی نیله که بر پایه استانداردهای سازمانی در AutoCAD، Revit، Dynamo، OpenBIM (IFC/IDS/BCF) و AI for Architects طراحی شده است. تیم دفتر معماری می‌آموزد چطور Sheet Set و Scriptهای اتوکد، Template و Shared Parameters رویت، گراف‌های Batch QA/QC در Dynamo، سند BEP و Issue Tracking با استانداردهای باز OpenBIM و کتابخانه ابزارهای داخلی AI را به یک خط تولید استاندارد و قابل پایش در دفتر تبدیل کند.",
    outputs: [
      "سند استاندارد لایه‌بندی، Template، Shared Parameters و Naming Convention اختصاصی دفتر",
      "اسکریپت‌های AutoCAD (Script/Action Macro) و ابزار Batch QA/QC با Dynamo و Python",
      "گردش‌کار هماهنگی OpenBIM (IFC، IDS، BCF) و BEP برای کنترل کیفیت مدل‌های چندرشته‌ای",
      "Prompt Library و ابزار داخلی اتوماسیون مستندسازی و گزارش‌گیری با نظارت انسانی",
    ].join("\n"),
    prereqs: "تجربه کار اجرایی یا مدیریتی در دفتر معماری؛ آشنایی با AutoCAD یا Revit",
    tools: "AutoCAD Scripts & Sheet Sets · Revit Templates · Dynamo QA/QC · OpenBIM IDS/BCF · AI Workflow Templates",
    audience: "مدیران دفاتر معماری، سرپرستان دفتر فنی و BIM Managerها",
    learningOutcomes: [
      "تحلیل گلوگاه‌های مستندسازی و طراحی نقشه استاندارد دفتر (CAD/BIM)",
      "پیاده‌سازی ابزارهای Batch QA/QC و شیت‌بندی خودکار در AutoCAD و Dynamo",
      "تدوین چرخه هماهنگی OpenBIM، BEP و ابزار داخلی AI با کنترل انسانی",
    ].join("\n"),
    skills: "استانداردسازی Template · Sheet Set & Scripts · Batch QA/QC · OpenBIM BEP · AI Workflow",
    formats: "IN_PERSON,ONLINE_COHORT",
    assessmentMethod: "ارزیابی پروژه تحول گردش‌کار دفتر و ممیزی چک‌لیست استانداردسازی",
    aiPolicy:
      "استفاده از هوش مصنوعی در پژوهش و ایده‌پردازی مجاز است؛ صحت هندسی، ضوابط فنی و تحویل نهایی باید با نظارت و بررسی مهندسی دفتر تایید شود.",
    durationHrs: 32,
    sessionDurationHrs: 2,
    sessionsPerWeek: 2,
    price: 9000000,
    capacity: 5,
    regStatus: "OPEN",
    featured: false,
    published: true,
    bannerUrl: "/images/courses/b2b-automation.svg",
    sortOrder: 27,
    sections: [
      {
        title: "سطح اول — ممیزی فرآیند و استانداردسازی پایه CAD/BIM دفتر",
        items: [
          "ماژول ۱ · ممیزی گلوگاه‌های تکراری در ترسیم فاز دو و مدلسازی دفاتر",
          "ماژول ۲ · استانداردسازی لایه‌ها، Dynamic Blocks و Sheet Set Manager در AutoCAD",
          "ماژول ۳ · طراحی Template سازمانی، View Templates و Shared Parameters در Revit",
        ],
      },
      {
        title: "سطح دوم — اتوماسیون تولید مدارک، داده و کنترل کیفیت OpenBIM",
        items: [
          "ماژول ۱ · اتوماسیون ترسیم و شیت‌بندی با AutoCAD Script و Action Macro",
          "ماژول ۲ · ساخت گراف‌های Dynamo برای ساخت خودکار View/Sheet و تبادل Excel",
          "ماژول ۳ · پیاده‌سازی Batch Processing، چک‌لیست IDS و چرخه BCF در محیط CDE",
        ],
      },
      {
        title: "سطح سوم — استقرار تیمی، BEP و ابزارهای داخلی هوش مصنوعی",
        items: [
          "ماژول ۱ · تدوین BIM Execution Plan (BEP)، CDE و چرخه Issue Tracking تیمی",
          "ماژول ۲ · طراحی Prompt Library، گردش‌کار خلاصه‌سازی گزارش و کنترل اسناد با نظارت انسانی",
          "ماژول ۳ · بسته‌بندی ابزارها، مستندسازی، کنترل نسخه و استقرار در تیم معماری",
        ],
      },
    ],
  },
];

export function buildCatalogCourses(): CourseRecord[] {
  return rawCurriculum.catalog.map((row) => {
    const meta = CODE_TO_META[row.code];
    if (!meta) {
      throw new Error(`Missing CourseMeta mapping for catalog code ${row.code}`);
    }
    const modules = rawCurriculum.modules[row.title] ?? [];
    const triRows = rawCurriculum.tritier[row.title];
    const sections = groupModulesIntoSections(modules, triRows, row.project);

    const triOutputs = triRows
      ? Array.from(new Set(triRows.filter((r) => r.capstone).map((r) => `پروژه سطح ${r.level}: ${r.capstone}`)))
      : [];
    const moduleOutcomes = modules.map((m) => m.outcome).filter(Boolean);
    const outputs = [
      `پروژه یکپارچه دوره: ${row.project}`,
      ...triOutputs,
      ...moduleOutcomes.slice(0, 4),
    ];

    const prereqText = triRows
      ? Array.from(
          new Set(triRows.map((r) => `${r.level}: ${r.prereq}`)),
        ).join("\n")
      : row.prereq;

    const skills = modules.map((m) => m.title).join(" · ");
    const learningOutcomes = moduleOutcomes.join("\n");

    return {
      slug: meta.slug,
      blogPostSlug: meta.blogPostSlug,
      title: row.title,
      tier: meta.tier,
      category: row.pathFa,
      tags: meta.tags.join(","),
      description: `${row.goal} — ${row.principle}`,
      about: `${row.role}\n\n${row.principle}\n\nپروژه محوری دوره: ${row.project}${row.pack ? `\n\nبسته تکمیلی و فایل‌ها: ${row.pack}` : ""}`,
      outputs: outputs.join("\n"),
      prereqs: prereqText,
      tools: meta.tools,
      audience: row.audience,
      learningOutcomes,
      skills,
      formats: "IN_PERSON,ONLINE_COHORT",
      assessmentMethod: "ارزیابی پروژه‌های استودیویی، آزمون استاندارد کیفی و پروژه نهایی دوره (حداقل نمره ۷۰ از ۱۰۰)",
      aiPolicy:
        "در برنامه AI-Ready آکادمی نیله، استفاده از هوش مصنوعی در پژوهش، ایده‌پردازی و اتوماسیون مجاز است، اما صحت هندسی، مقیاس انسانی، ضوابط فنی و تایید نهایی بر عهده معمار است.",
      durationHrs: meta.durationHrs,
      sessionDurationHrs: meta.sessionDurationHrs,
      sessionsPerWeek: meta.sessionsPerWeek,
      price: meta.price,
      capacity: meta.capacity,
      regStatus: "OPEN",
      featured: meta.featured,
      published: true,
      bannerUrl: `/images/courses/${meta.slug}.svg`,
      sortOrder: meta.sortOrder,
      sections,
    };
  });
}

async function main() {
  const db = getDb();
  console.log("🌱 شروع seed کاتالوگ ۲۷ دوره AI-Ready آکادمی نیله (تک‌مدرس، تک‌فضا، ظرفیت ۵–۶ نفر، ش–چ ۰۸:۳۰–۱۳:۳۰)...\n");

  const primaryInstructor = await db.user.findFirst({
    where: {
      OR: [
        { userRoles: { some: { role: { name: "ADMIN" } } } },
        { coursesTaught: { some: {} } },
      ],
    },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true },
  });

  if (primaryInstructor) {
    console.log(`👤 مدرس واحد آکادمی: ${primaryInstructor.name} (${primaryInstructor.id})`);
  }

  const allCourses: CourseRecord[] = [...buildCatalogCourses(), ...COMPLEMENTARY_COURSES];
  let created = 0;
  let updated = 0;
  const savedCourses: { id: string; slug: string; title: string; sessionDurationHrs: number; capacity: number }[] = [];

  for (const c of allCourses) {
    const { sections, ...courseData } = c;
    const payload = {
      ...courseData,
      instructorId: primaryInstructor?.id ?? null,
    };
    const existing = await db.course.findUnique({ where: { slug: c.slug } });
    if (existing) {
      await db.course.update({ where: { slug: c.slug }, data: payload });
      await db.courseSection.deleteMany({ where: { courseId: existing.id } });
      await db.courseSection.createMany({
        data: sections.map((s, i) => ({
          courseId: existing.id,
          title: s.title,
          items: s.items.join("\n"),
          order: i,
        })),
      });
      savedCourses.push({
        id: existing.id,
        slug: c.slug,
        title: c.title,
        sessionDurationHrs: c.sessionDurationHrs,
        capacity: c.capacity,
      });
      updated++;
      console.log(`  ↻ آپدیت شد: ${c.slug} (${sections.length} بخش · ظرفیت ${c.capacity} نفر)`);
    } else {
      const course = await db.course.create({
        data: {
          ...payload,
          sections: {
            create: sections.map((s, i) => ({
              title: s.title,
              items: s.items.join("\n"),
              order: i,
            })),
          },
        },
      });
      savedCourses.push({
        id: course.id,
        slug: c.slug,
        title: c.title,
        sessionDurationHrs: c.sessionDurationHrs,
        capacity: c.capacity,
      });
      created++;
      console.log(`  ✓ ساخته شد: ${course.slug} (${sections.length} بخش · ظرفیت ${c.capacity} نفر)`);
    }
  }

  // جایگزینی دوره‌های ابزارمحور قدیمی طبق برگه ۱۱ (عدم انتشار دوره‌های منسوخ)
  const deprecatedRes = await db.course.updateMany({
    where: { slug: { in: DEPRECATED_SLUGS } },
    data: { published: false, featured: false },
  });

  // همگام‌سازی تنظیمات ساعت کلاس و تک‌مدرس بودن آکادمی
  const settingUpdates = [
    { key: "contact.hours", value: "شنبه تا چهارشنبه، ۰۸:۳۰ تا ۱۳:۳۰", label: "ساعات کاری" },
    { key: "contact.hoursEn", value: "Saturday to Wednesday, 08:30 to 13:30", label: "ساعات کاری (انگلیسی)" },
    { key: "stats.courses", value: "۲۷", label: "آمار: تعداد دوره" },
    { key: "stats.instructors", value: "۱", label: "آمار: تعداد مدرس" },
  ];
  for (const s of settingUpdates) {
    await db.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  // پاک‌سازی سانس‌های بدون ثبت‌نام قدیمی و زمان‌بندی یکپارچه بدون تداخل در بازه ش–چ ۰۸:۳۰ تا ۱۳:۳۰
  await db.courseSession.deleteMany({
    where: {
      registrations: { none: {} },
    },
  });

  const preservedSessions = await db.courseSession.findMany({
    where: { status: { notIn: ["CANCELLED", "COMPLETED"] } },
    include: { course: { select: { sessionDurationHrs: true } } },
  });

  const occupied: ScheduledSessionLike[] = preservedSessions.map((s) => ({
    id: s.id,
    courseId: s.courseId,
    title: s.title,
    startAt: s.startAt,
    date: s.date,
    endAt: s.endAt,
    sessionDurationHrs: s.course.sessionDurationHrs,
    status: s.status,
  }));

  const coursesWithPreserved = new Set(preservedSessions.map((s) => s.courseId));
  let sessionsScheduled = 0;

  // شروع برنامه‌ریزی از فردا تا کل سانس‌ها در روزهای کاری شنبه–چهارشنبه پیش رو چیده شوند
  const anchor = new Date(Date.now() + 24 * 3600_000);

  for (const c of savedCourses) {
    if (coursesWithPreserved.has(c.id)) continue;
    const slot = findNextAvailableStudioSlot({
      fromDate: anchor,
      durationHrs: c.sessionDurationHrs,
      occupiedSessions: occupied,
      currentCourseId: c.id,
      maxDaysScan: 60,
    });
    if (!slot) continue;

    const dKey = getTehranDateKey(slot.startAt);
    const title = `نوبت افتتاحیه · ${formatTehranDateHeader(dKey, "fa")} (${formatTehranTimeRange(slot.startAt, slot.endAt, "fa")}) · ظرفیت ${toPersianDigits(c.capacity)} نفر`;

    const createdSess = await db.courseSession.create({
      data: {
        courseId: c.id,
        title,
        date: slot.startAt,
        startAt: slot.startAt,
        endAt: slot.endAt,
        format: "IN_PERSON",
        capacity: c.capacity,
        locationOrPlatform: "کلاس اصلی استودیو نیله (تک‌فضای آموزشی)",
        status: "OPEN",
        order: 0,
      },
    });

    occupied.push({
      id: createdSess.id,
      courseId: c.id,
      title: createdSess.title,
      startAt: createdSess.startAt,
      endAt: createdSess.endAt,
      sessionDurationHrs: c.sessionDurationHrs,
      status: "OPEN",
    });
    sessionsScheduled++;
  }

  const totalPublished = await db.course.count({ where: { published: true } });
  console.log(
    `\n✅ seed دوره‌ها کامل شد: ${created} ساخته، ${updated} آپدیت، ${deprecatedRes.count} دوره قدیمی غیرمنتشر، ${sessionsScheduled} سانس بدون تداخل در بازه ش–چ ۰۸:۳۰–۱۳:۳۰ زمان‌بندی شد (مجموع ${totalPublished} دوره منتشرشده).`,
  );
}

if (path.basename(process.argv[1] || "") === "seed-courses.ts") {
  main()
    .catch((e) => {
      console.error("seed error:", e);
      process.exit(1);
    })
    .finally(async () => {
      await cliDb?.$disconnect();
    });
}
