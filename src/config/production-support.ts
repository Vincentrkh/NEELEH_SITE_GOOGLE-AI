import type { ProductionServiceCategory } from "@/lib/domain/production-support";

export type ProductionLocale = "en" | "fa";

export type ProductionServiceCard = {
  key: ProductionServiceCategory;
  querySlug: string;
  index: string;
  titleEn: string;
  titleFa: string;
  subtitleEn: string;
  subtitleFa: string;
  descriptionEn: string;
  descriptionFa: string;
  scopePointsEn: string[];
  scopePointsFa: string[];
  typicalUseEn: string;
  typicalUseFa: string;
};

export const PRODUCTION_SUPPORT_SERVICES: readonly ProductionServiceCard[] = [
  {
    key: "PROJECT_RECOVERY",
    querySlug: "recovery",
    index: "01",
    titleEn: "Project Recovery",
    titleFa: "احیا و جبران عقب‌ماندگی پروژه",
    subtitleEn: "Stabilize delayed schedules and unfinished packages",
    subtitleFa: "ساماندهی برنامه‌های دارای تأخیر و مدارک ناتمام",
    descriptionEn:
      "Structured technical take-over for delayed or partially completed architectural and BIM packages. We audit inherited models, resolve drafting inconsistencies, and rebuild delivery momentum.",
    descriptionFa:
      "تحویل‌گیری فنی و ساختارمند پروژه‌های معماری و BIM دارای تأخیر یا نیمه‌کاره؛ بررسی مدل‌ها و نقشه‌های موجود، رفع ناسازگاری‌های ترسیمی و بازگرداندن پروژه به مسیر تحویل.",
    scopePointsEn: [
      "Audit of existing CAD / BIM files and sheet inventories",
      "Completion of missing plans, sections, elevations, and details",
      "Clean-up of layers, families, annotations, and schedules",
    ],
    scopePointsFa: [
      "بررسی وضعیت فایل‌های موجود CAD / BIM و فهرست شیت‌ها",
      "تکمیل پلان‌ها، مقاطع، نماها و دیتیل‌های جامانده",
      "اصلاح لایه‌بندی، فمیلی‌ها، تگ‌گذاری و جدول‌های نقشه",
    ],
    typicalUseEn: "Late deadlines, team transitions, or partial handoffs",
    typicalUseFa: "نزدیک بودن ددلاین، تغییر تیم اجرایی یا تحویل نیمه‌کاره",
  },
  {
    key: "BIM_CAD_DOCS",
    querySlug: "bim-cad",
    index: "02",
    titleEn: "BIM & CAD Documentation",
    titleFa: "مستندسازی و نقشه‌کشی BIM و CAD",
    subtitleEn: "Production-grade models and drawing sets",
    subtitleFa: "مدل‌سازی دقیق و مجموعه‌نقشه‌های آماده اجرا",
    descriptionEn:
      "Dedicated architectural modeling and construction documentation prepared against your studio templates, naming conventions, and agreed LOD requirements.",
    descriptionFa:
      "مدل‌سازی معماری و تهیه مستندات اجرایی منطبق با تمپلیت، استاندارد نام‌گذاری و سطح جزئیات (LOD) مورد توافق دفتر شما.",
    scopePointsEn: [
      "BIM modeling and sheet production (Revit, Archicad)",
      "2D technical drafting and detailing (AutoCAD)",
      "Model coordination checks and drawing-list alignment",
    ],
    scopePointsFa: [
      "مدل‌سازی BIM و شیت‌بندی (Revit، Archicad)",
      "ترسیم فنی دوبعدی و دیتیل‌های اجرایی (AutoCAD)",
      "کنترل هماهنگی مدل و تطبیق فهرست نقشه‌ها",
    ],
    typicalUseEn: "Schematic-to-construction sets and studio standards",
    typicalUseFa: "تبدیل فاز ۱ به فاز ۲ و تولید نقشه‌های استاندارد",
  },
  {
    key: "PRODUCTION_OVERFLOW",
    querySlug: "overflow",
    index: "03",
    titleEn: "Production Overflow",
    titleFa: "پشتیبانی ظرفیت تولید در اوج کار",
    subtitleEn: "Flexible burst capacity without permanent hiring",
    subtitleFa: "افزایش انعطاف‌پذیر ظرفیت تولید بدون استخدام دائمی",
    descriptionEn:
      "Short-term technical production capacity when deadlines cluster, tender submissions overlap, or internal architects need to focus on design and client reviews.",
    descriptionFa:
      "تأمین ظرفیت فنی موقت برای زمان‌هایی که ددلاین‌ها هم‌زمان می‌شوند، مناقصه‌ها فشرده است یا تیم اصلی باید روی طراحی و کارفرما متمرکز بماند.",
    scopePointsEn: [
      "Milestone-based support for tender and permit packages",
      "Parallel drafting, annotation, and sheet formatting",
      "Clear handoff notes aligned with your internal managers",
    ],
    scopePointsFa: [
      "پشتیبانی مبتنی بر مایلستون برای بسته‌های مناقصه و ارائه",
      "ترسیم، تگ‌گذاری و صفحه‌آرایی موازی شیت‌ها",
      "تحویل مستند با یادداشت‌های فنی شفاف برای مدیر پروژه",
    ],
    typicalUseEn: "Peak workload windows, tenders, and milestone pushes",
    typicalUseFa: "بازه اوج کاری، مناقصه‌ها و جمع‌بندی فازها",
  },
  {
    key: "MONTHLY_SUPPORT",
    querySlug: "monthly",
    index: "04",
    titleEn: "Monthly Studio Support",
    titleFa: "پشتیبانی ماهانه استودیو",
    subtitleEn: "Ongoing technical continuity on agreed scope",
    subtitleFa: "همراهی فنی مستمر در چارچوب محدوده توافق‌شده",
    descriptionEn:
      "Recurring monthly production hours for practices with steady documentation queues, model updates, template maintenance, and technical drafting revisions.",
    descriptionFa:
      "تخصیص ساعات فنی ماهانه برای دفاتری که به‌طور مستمر نیاز به به‌روزرسانی مدل، اصلاح نقشه‌ها، نگهداری تمپلیت‌ها و تولید اسناد فنی دارند.",
    scopePointsEn: [
      "Defined monthly hour allocation agreed in writing",
      "Template, family, and CAD standard upkeep",
      "Structured revision tracking and periodic check-ins",
    ],
    scopePointsFa: [
      "سقف ساعات ماهانه مشخص و مکتوب در قرارداد فنی",
      "نگهداری تمپلیت، فمیلی‌ها و استانداردهای CAD",
      "پیگیری منظم اصلاحات و هماهنگی دوره‌ای",
    ],
    typicalUseEn: "Studios seeking predictable recurring production support",
    typicalUseFa: "دفاتری که به پشتیبانی فنی مستمر و قابل برنامه‌ریزی نیاز دارند",
  },
];

export type WorkflowStep = {
  number: string;
  titleEn: string;
  titleFa: string;
  descEn: string;
  descFa: string;
};

export const PRODUCTION_WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    number: "01",
    titleEn: "Project Request",
    titleFa: "ثبت درخواست پروژه",
    descEn:
      "Submit your initial scope, software versions, current status, and target deadline through the intake form. No confidential drawings are uploaded in Phase 1.",
    descFa:
      "محدوده اولیه، نرم‌افزار و نسخه، وضعیت فعلی پروژه و تاریخ تحویل مدنظر را در فرم ثبت کنید. در فاز اول هیچ فایل محرمانه‌ای آپلود نمی‌شود.",
  },
  {
    number: "02",
    titleEn: "Technical Assessment",
    titleFa: "ارزیابی فنی",
    descEn:
      "Our technical desk reviews feasibility, software compatibility, required deliverables, and any clarifying questions before scoping.",
    descFa:
      "تیم فنی امکان‌سنجی، سازگاری نرم‌افزارها، خروجی‌های لازم و سؤالات تکمیلی را پیش از برآورد بررسی می‌کند.",
  },
  {
    number: "03",
    titleEn: "Scope and Proposal",
    titleFa: "تعیین محدوده و پیشنهاد فنی",
    descEn:
      "You receive a written scope, deliverables list, estimated hours, proposed timeline, and terms for offline review and approval.",
    descFa:
      "محدوده کار، فهرست خروجی‌ها، ساعات تخمینی، زمان‌بندی پیشنهادی و شرایط همکاری به‌صورت مکتوب برای بررسی و تأیید ارسال می‌شود.",
  },
  {
    number: "04",
    titleEn: "Production",
    titleFa: "تولید و اجرای فنی",
    descEn:
      "Once approved and compliant onboarding is complete, production proceeds against your agreed standards and milestone checkpoints.",
    descFa:
      "پس از تأیید نهایی و تکمیل فرآیند انطباق و هماهنگی، تولید فنی مطابق استانداردهای توافق‌شده و نقاط کنترل پیش می‌رود.",
  },
  {
    number: "05",
    titleEn: "Quality Control",
    titleFa: "کنترل کیفیت (QC)",
    descEn:
      "Internal technical review checks drawing completeness, annotations, layering, schedules, and consistency against your brief.",
    descFa:
      "بازبینی داخلی فنی شامل کنترل کامل بودن شیت‌ها، اندازه‌گذاری، لایه‌بندی، جدول‌ها و انطباق با شرح خدمات انجام می‌شود.",
  },
  {
    number: "06",
    titleEn: "Delivery",
    titleFa: "تحویل نهایی",
    descEn:
      "Approved deliverables and structured handoff notes are released through mutually agreed channels.",
    descFa:
      "خروجی‌های تأییدشده همراه با یادداشت‌های فنی تحویل از طریق کانال توافق‌شده در اختیار دفتر شما قرار می‌گیرد.",
  },
];

/**
 * Strictly factual points grounded in existing NEELEH Office workflows and documented portfolio records.
 * No invented certifications, foreign offices, testimonials, or statistical claims.
 */
export const WHY_NEELEH_POINTS = [
  {
    index: "01",
    titleEn: "Practice Across Design, BIM & Parametric Tools",
    titleFa: "تجربه عملی در طراحی، BIM و ابزارهای پارامتریک",
    descEn:
      "Work documented in NEELEH Office spans architectural Phase-2 documentation, Archicad/Revit BIM coordination, Rhino/Grasshopper parametric detailing, and AutoCAD workflows.",
    descFa:
      "پروژه‌های مستندشده در دفتر نیله طیف نقشه‌کشی اجرایی فاز ۲، هماهنگی BIM (Archicad/Revit)، جزئیات پارامتریک (Rhino/Grasshopper) و گردش‌کار AutoCAD را در بر می‌گیرد.",
  },
  {
    index: "02",
    titleEn: "Structured Process With Internal QC Gates",
    titleFa: "فرآیند ساختاریافته همراه با کنترل کیفیت داخلی",
    descEn:
      "Every Production Support request follows an explicit 11-stage internal workflow covering technical review, compliance review, proposal approval, production, and quality control before delivery.",
    descFa:
      "هر درخواست پشتیبانی تولید در یک گردش‌کار ۱۱ مرحله‌ای شامل بررسی فنی، بررسی انطباق، تأیید پروپوزال، تولید و کنترل کیفیت پیش از تحویل مدیریت می‌شود.",
  },
  {
    index: "03",
    titleEn: "Transparent Scope & Operator Information",
    titleFa: "شفافیت در محدوده همکاری و اطلاعات بهره‌بردار",
    descEn:
      "We publish clear boundaries on what Phase 1 covers: initial scoping and written proposals only, with honest disclosure of our base studio location in Damghan, Iran, and remote collaboration model.",
    descFa:
      "محدوده فاز ۱ کاملاً شفاف است: صرفاً ارزیابی اولیه و ارائه پیشنهاد مکتوب، با معرفی واقعی پایگاه استودیو در دامغان (ایران) و مدل همکاری آنلاین.",
  },
] as const;

export const LEGAL_BOUNDARIES_NOTICE = {
  headingEn: "Legal, Privacy & Client Data Boundaries",
  headingFa: "چارچوب‌های حقوقی، حریم خصوصی و حفاظت از داده‌های کارفرما",
  badgeEn: "Pre-launch legal verification required",
  badgeFa: "نیازمند بازبینی حقوقی پیش از راه‌اندازی رسمی",
  introEn:
    "NEELEH Production Support Phase 1 accepts initial non-confidential business scoping inquiries only. Before formal commercial engagements, production file exchange, or cross-border contracting begin, all governing terms, privacy notices, and compliance obligations must be reviewed and verified by qualified legal counsel.",
  introFa:
    "فاز ۱ پشتیبانی تولید نیله صرفاً درخواست‌های اولیه و غیرمحرمانه برای برآورد فنی را دریافت می‌کند. پیش از آغاز قراردادهای تجاری رسمی، تبادل فایل‌های اجرایی یا همکاری فرامرزی، تمامی شرایط حقوقی، سیاست‌های حریم خصوصی و الزامات انطباق باید توسط مشاور حقوقی واجد شرایط بررسی و تأیید شود.",
  items: [
    {
      titleEn: "B2B Terms of Engagement",
      titleFa: "شرایط همکاری تجاری (B2B)",
      href: "/terms/",
      statusEn: "Draft placeholder — counsel review required before launch",
      statusFa: "پیش‌نویس — نیازمند بازبینی حقوقی پیش از انتشار نهایی",
    },
    {
      titleEn: "Privacy & Data Processing Notice",
      titleFa: "حریم خصوصی و پردازش اطلاعات",
      href: "/privacy/",
      statusEn: "Draft placeholder — retention & cross-border terms pending verification",
      statusFa: "پیش‌نویس — مدت نگهداری و انتقال فرامرزی نیازمند تأیید نهایی",
    },
    {
      titleEn: "Client Data Handling & File Uploads",
      titleFa: "مدیریت داده‌ها و فایل‌های پروژه",
      href: "/privacy/#client-data-handling",
      statusEn: "Confidential CAD/BIM file uploads are intentionally disabled in Phase 1",
      statusFa: "آپلود فایل‌های محرمانه CAD/BIM در فاز ۱ عمداً غیرفعال است",
    },
  ],
} as const;

export const COMMON_COUNTRIES = [
  "Iran",
  "United Arab Emirates",
  "Saudi Arabia",
  "Qatar",
  "Oman",
  "Kuwait",
  "Bahrain",
  "Turkey",
  "Armenia",
  "Georgia",
  "Germany",
  "United Kingdom",
  "Netherlands",
  "France",
  "Italy",
  "Spain",
  "Switzerland",
  "Austria",
  "Sweden",
  "Norway",
  "Denmark",
  "Ireland",
  "Canada",
  "United States",
  "Australia",
  "New Zealand",
  "Singapore",
  "Malaysia",
  "Japan",
  "Other",
] as const;

export const PRODUCTION_SEO = {
  landing: {
    en: {
      title: "Neeleh Production Support | Architectural & BIM Production Capacity",
      description:
        "B2B architectural & BIM production support for studios: project recovery, CAD/BIM documentation, production overflow, and monthly studio support.",
    },
    fa: {
      title: "پشتیبانی تولید نیله | ظرفیت فنی معماری و BIM برای دفاتر و استودیوها",
      description:
        "پشتیبانی تخصصی تولید B2B برای دفاتر معماری و مهندسی: احیای پروژه، مستندسازی BIM و CAD، پشتیبانی در اوج کار و پشتیبانی ماهانه استودیو.",
    },
  },
  intake: {
    en: {
      title: "Start a Production Support Request | Neeleh Office",
      description:
        "Submit an initial non-confidential B2B project brief for architectural or BIM production support assessment.",
    },
    fa: {
      title: "شروع درخواست پشتیبانی تولید | دفتر نیله",
      description:
        "ارسال شرح اولیه و غیرمحرمانه پروژه برای ارزیابی فنی پشتیبانی تولید معماری و BIM.",
    },
  },
} as const;
