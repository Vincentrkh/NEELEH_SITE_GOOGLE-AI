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
      "Structured architectural modeling and construction documentation prepared against your studio templates, naming conventions, and agreed LOD requirements.",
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
    subtitleEn: "Project-based burst capacity without permanent hiring",
    subtitleFa: "افزایش انعطاف‌پذیر ظرفیت تولید بدون استخدام دائمی",
    descriptionEn:
      "Short-term, founder-coordinated production support with project-based specialists when deadlines cluster, tender submissions overlap, or your architects need to focus on design and client reviews.",
    descriptionFa:
      "پشتیبانی فنی موقت با هماهنگی مؤسس و همکاری متخصصان پروژه‌ای برای زمان‌هایی که ددلاین‌ها هم‌زمان می‌شوند، مناقصه‌ها فشرده است یا تمرکز اصلی دفتر روی طراحی و کارفرما است.",
    scopePointsEn: [
      "Milestone-based support for tender and permit packages",
      "Parallel drafting, annotation, and sheet formatting",
      "Clear handoff notes aligned with your project leads",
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
      "Recurring monthly production hours agreed in writing for practices with steady documentation queues, model updates, template maintenance, and technical drafting revisions.",
    descriptionFa:
      "تخصیص ساعات فنی ماهانه به‌صورت مکتوب برای دفاتری که به‌طور مستمر نیاز به به‌روزرسانی مدل، اصلاح نقشه‌ها، نگهداری تمپلیت‌ها و تولید اسناد فنی دارند.",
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
    titleEn: "Technical Feasibility Review",
    titleFa: "بررسی امکان‌سنجی فنی",
    descEn:
      "Each request undergoes a structured technical feasibility review covering software compatibility, required deliverables, and any clarifying questions before scoping.",
    descFa:
      "هر درخواست یک بررسی امکان‌سنجی فنی ساختاریافته شامل سازگاری نرم‌افزارها، خروجی‌های لازم و سؤالات تکمیلی را پیش از برآورد طی می‌کند.",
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
      "Once approved and onboarding checks are complete, founder-led production proceeds with project-based specialist support where required by scope.",
    descFa:
      "پس از تأیید نهایی و تکمیل فرآیند انطباق و هماهنگی، تولید فنی با راهبری مؤسس و در صورت نیاز با همکاری متخصصان پروژه‌ای مطابق استانداردهای توافق‌شده پیش می‌رود.",
  },
  {
    number: "05",
    titleEn: "Quality Control",
    titleFa: "کنترل کیفیت (QC)",
    descEn:
      "A structured quality-control review checks drawing completeness, annotations, layering, schedules, and consistency against your brief prior to release.",
    descFa:
      "بازبینی ساختاریافته کنترل کیفیت (QC) پیش از تحویل، کامل بودن شیت‌ها، اندازه‌گذاری، لایه‌بندی، جدول‌ها و انطباق با شرح خدمات را بررسی می‌کند.",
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
 * Founder-led structure with project-based specialist support; no invented certifications, foreign offices, or team claims.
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
    titleEn: "Founder-Led Review & Structured QC Process",
    titleFa: "مدیریت مستقیم مؤسس و فرآیند کنترل کیفیت ساختاریافته",
    descEn:
      "Every request is reviewed directly under a founder-led workflow supported by project-based specialists when needed, with tracked feasibility review, compliance checks, proposal approval, and quality control prior to delivery.",
    descFa:
      "هر درخواست زیر نظر مستقیم مؤسس و با پشتیبانی متخصصان پروژه‌ای در صورت نیاز بررسی می‌شود و مراحل امکان‌سنجی، انطباق، تأیید پروپوزال و کنترل کیفیت (QC) پیش از تحویل به‌صورت مستند دنبال می‌شوند.",
  },
  {
    index: "03",
    titleEn: "Transparent Scope & Independent B2B Legal Docs",
    titleFa: "شفافیت محدوده همکاری و مستندات حقوقی مستقل",
    descEn:
      "Phase 1 covers initial scoping and written proposals only, with dedicated B2B terms, privacy, and verified data-handling disclosures separated from Neeleh Academy policies.",
    descFa:
      "محدوده فاز ۱ کاملاً شفاف است: صرفاً ارزیابی اولیه و ارائه پیشنهاد مکتوب، همراه با مستندات حقوقی، حریم خصوصی و مدیریت داده‌های مستقل از آکادمی و افشای واقعی پایگاه عملیاتی در دامغان، ایران.",
  },
] as const;

export const LEGAL_BOUNDARIES_NOTICE = {
  eyebrowEn: "LEGAL & DATA GOVERNANCE",
  eyebrowFa: "حاکمیت حقوقی و حفاظت از داده‌ها",
  headingEn: "Standalone B2B Legal, Privacy & Data Handling Framework",
  headingFa: "چارچوب مستقل حقوقی، حریم خصوصی و مدیریت داده‌های B2B",
  badgeEn: "Separate From Academy · Contract Required",
  badgeFa: "مجزا از آکادمی · نیازمند قرارداد رسمی",
  introEn:
    "NEELEH Production Support publishes independent B2B legal documentation separate from Neeleh Academy. Phase 1 intake is non-binding and collects non-confidential scoping metadata only; binding commercial terms, NDA, and jurisdictional eligibility reviews are completed in writing before production begins.",
  introFa:
    "واحد پشتیبانی تولید نیله مستندات حقوقی مستقل B2B و مجزا از آکادمی نیله ارائه می‌دهد. فرم اولیه فاز ۱ کاملاً غیرالزام‌آور است و صرفاً فراداده‌های غیرمحرمانه برآورد پروژه را دریافت می‌کند؛ شرایط تجاری قطعی، توافق‌نامه محرمانگی (NDA) و بررسی‌های انطباق پیش از آغاز تولید به‌صورت مکتوب نهایی می‌شوند.",
  principles: [
    {
      labelEn: "Non-Binding Intake",
      labelFa: "فرم غیرالزام‌آور",
      detailEn: "No contract, invoice, or payment obligation",
      detailFa: "بدون قرارداد قطعی، فاکتور یا تعهد پرداخت",
    },
    {
      labelEn: "Data Minimization",
      labelFa: "کمینه‌سازی داده",
      detailEn: "No IDs, passports, or banking data requested",
      detailFa: "عدم دریافت مدارک هویتی، گذرنامه یا داده بانکی",
    },
    {
      labelEn: "Zero Phase 1 Uploads",
      labelFa: "ممنوعیت آپلود در فاز ۱",
      detailEn: "Confidential CAD/BIM files disabled in intake",
      detailFa: "آپلود فایل‌های محرمانه CAD/BIM غیرفعال است",
    },
    {
      labelEn: "No External AI Access",
      labelFa: "عدم ارسال به AI خارجی",
      detailEn: "Client briefs never sent to external LLM APIs",
      detailFa: "شرح پروژه‌ها به مدل‌های AI خارجی ارسال نمی‌شود",
    },
  ],
  items: [
    {
      code: "01",
      titleEn: "B2B Terms of Engagement",
      titleFa: "شرایط عمومی همکاری تجاری (B2B)",
      doc: "terms",
      hash: "#b2b-production-terms",
      statusEn: "Operator transparency, non-binding proposals, scope, warranties & dispute framework",
      statusFa: "شفافیت بهره‌بردار، پیشنهاد غیرالزام‌آور، محدوده کار، ضمانت‌ها و حل اختلاف",
    },
    {
      code: "02",
      titleEn: "IP Ownership & Mutual NDA",
      titleFa: "مالکیت فکری و محرمانگی (NDA)",
      doc: "terms",
      hash: "#ip-confidentiality",
      statusEn: "WIPO / Berne principles, background IP retention, portfolio restrictions & NDA",
      statusFa: "اصول WIPO/برن، مالکیت ابزارهای پایه، منع انتشار بدون مجوز و NDA",
    },
    {
      code: "03",
      titleEn: "Compliance & Cross-Border Trade",
      titleFa: "انطباق، تحریم‌ها و تجارت فرامرزی",
      doc: "terms",
      hash: "#compliance-eligibility",
      statusEn: "Export controls, AML/KYC, sanctions & payment-eligibility verification policy",
      statusFa: "کنترل صادرات، AML/KYC، بررسی انطباق تحریم و مجاز بودن پرداخت",
    },
    {
      code: "04",
      titleEn: "Privacy & Data Protection Notice",
      titleFa: "اطلاعیه حریم خصوصی و حفاظت از داده",
      doc: "privacy",
      hash: "#b2b-privacy-notice",
      statusEn: "GDPR Art. 5 & 6 lawful bases, controller identity & international transfer disclosures",
      statusFa: "مبانی قانونی مواد ۵ و ۶ GDPR، هویت کنترل‌کننده و انتقال فرامرزی",
    },
    {
      code: "05",
      titleEn: "Data Handling & Verified Controls",
      titleFa: "مدیریت داده‌ها و کنترل‌های تأییدشده",
      doc: "data-handling",
      hash: "#verified-technical-controls",
      statusEn: "RBAC, scrypt/HMAC sessions, rate limits, upload ban & transparent limitations",
      statusFa: "RBAC، نشست‌های امن، محدودیت نرخ، منع آپلود و محدودیت‌های شفاف",
    },
    {
      code: "06",
      titleEn: "Retention & Subprocessors",
      titleFa: "نگهداری داده و پردازشگرهای فرعی",
      doc: "data-handling",
      hash: "#subprocessors-table",
      statusEn: "Conditional processors, manual retention targets & data-subject rights procedure",
      statusFa: "پردازشگرهای مشروط، سیاست دستی نگهداری داده و حقوق صاحبان اطلاعات",
    },
  ],
  footnoteEn:
    "Binding terms, governing law, and cross-border legal eligibility remain subject to independent review by qualified counsel and formal written execution (MSA/SOW, NDA, DPA) prior to any commercial production. Neeleh does not claim GDPR certification, ISO 27001, SOC 2, or automated sanctions-screening certification.",
  footnoteFa:
    "شرایط الزام‌آور، قانون حاکم و انطباق قانونی همکاری‌های فرامرزی پیش از آغاز هر تولید تجاری رسمی نیازمند بررسی مشاور حقوقی واجد شرایط و امضای قرارداد کتبی (MSA/SOW، NDA و DPA) است. نیله ادعای دریافت گواهی‌نامه رسمی GDPR، ISO 27001، SOC 2 یا سامانه خودکار غربالگری تحریم ندارد.",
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
      title: "Neeleh Production Support | Remote B2B Architectural & BIM Support",
      description:
        "Remote B2B architectural & BIM production support for studios: project recovery, CAD/BIM documentation, production overflow, and monthly studio support.",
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
        "Submit an initial non-confidential B2B project brief for architectural or BIM production support feasibility review.",
    },
    fa: {
      title: "شروع درخواست پشتیبانی تولید | دفتر نیله",
      description:
        "ارسال شرح اولیه و غیرمحرمانه پروژه برای ارزیابی فنی پشتیبانی تولید معماری و BIM.",
    },
  },
} as const;
