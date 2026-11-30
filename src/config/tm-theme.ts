/* ═══════════════════════════════════════════════════════════════════════════
   TM Theme Config — Source of truth for Tres Mares visual & motion tokens
   ═══════════════════════════════════════════════════════════════════════════ */

export const TMX_COLORS = {
  red: "#e41613",
  redDark: "#d30000",
  graphite: "#2b2b2b",
  overlay: "#18181a",
  greyMid: "#d5d5d5",
  greyPale: "#f2f2f2",
  greyLightest: "#f7f7f7",
  hairline: "rgba(43, 43, 43, 0.2)",
  white: "#ffffff",
} as const;

export const TMX_FONTS = {
  sans: '"Instrument Sans Var", "Estedad Var", "Vazirmatn Var", Helvetica, Arial, sans-serif',
  numeric: 'var(--font-tm-serif), "Instrument Serif", "Estedad Var", Georgia, serif',
} as const;

export const TMX_EASE = {
  out: [0.16, 1, 0.3, 1] as const,
  p2out: [0.5, 1, 0.89, 1] as const,
  inOut: [0.87, 0, 0.13, 1] as const,
} as const;

export const TMX_HERO_SCENE = {
  scrollScaleFrom: 1.04,
  scrollScaleTo: 1.24,
} as const;

export const TMX_STRATEGY = {
  stageViewports: 4,
  imageYPercent: 18,
  textYPercent: 28,
} as const;

export const TMX_TIMELINE = {
  frameOpenSeconds: 1.4,
  frameOpenFrom: "inset(50%)",
  frameOpenTo: "inset(0%)",
  rollSeconds: 1.4,
  rollStagger: 0.035,
} as const;

export const TMX_REVEAL = {
  headingOpacityFrom: 0.08,
  headingStagger: 0.02,
} as const;

export const TMX_WHEEL = {
  items: 11,
  rotationRangeDeg: 95,
} as const;

/* ── 4 Core Studio Practice Pillars matching Tres Mares 4-part Strategy Stage ─ */

export const TMX_STRATEGIES = [
  {
    id: "drafting",
    label: { fa: "طراحی و فاز دوم", en: "Phase-2 Architecture" },
    title: { fa: ["طراحی و", "فاز دوم"], en: ["Phase-2", "Architecture"] },
    desc: {
      fa: "از کانسپت و طراحی معماری تا نقشه‌کشی اجرایی فاز دوم منطبق با ضوابط نظام مهندسی؛ پایه‌ای دقیق برای اجرای بی‌نقص پروژه‌های دفتر.",
      en: "From architectural concept to complete Phase-2 construction documentation — built to engineering codes for seamless on-site delivery.",
    },
    kpi: [
      { key: { fa: "گستره", en: "Scope" }, value: { fa: "کانسپت تا اجرایی", en: "Concept → Execution" } },
      { key: { fa: "بازه تحویل", en: "Delivery" }, value: { fa: "۱۵ تا ۳۰ روز", en: "15–30 Days" } },
      { key: { fa: "خروجی", en: "Output" }, value: { fa: "ست نقشه فاز دوم", en: "Construction Set" } },
      { key: { fa: "ابزار", en: "Stack" }, value: { fa: "AutoCAD · Standards", en: "AutoCAD · Codes" } },
    ],
    art: "slab" as const,
    href: "/services?scope=architecture",
  },
  {
    id: "bim",
    label: { fa: "مدیریت و BIM", en: "BIM Governance" },
    title: { fa: ["مدیریت و", "مدل BIM"], en: ["BIM &", "Coordination"] },
    desc: {
      fa: "مدل‌سازی اطلاعات ساختمان (BIM)، تدوین BEP، رفع تداخل‌های بین‌رشته‌ای و استخراج متره دقیق برای پروژه‌های ساختمانی و تجاری.",
      en: "Federated BIM implementation, BEP governance, clash coordination, and automated quantity takeoffs for real-world builds.",
    },
    kpi: [
      { key: { fa: "استاندارد", en: "Standard" }, value: { fa: "LOD 300 → LOD 400", en: "LOD 300 → LOD 400" } },
      { key: { fa: "تمرکز", en: "Focus" }, value: { fa: "هماهنگی بین‌رشته‌ای", en: "Clash Coordination" } },
      { key: { fa: "خروجی", en: "Output" }, value: { fa: "مدل و متره دقیق", en: "Federated BIM + BOQ" } },
      { key: { fa: "ابزار", en: "Stack" }, value: { fa: "Revit · Navisworks", en: "Revit · BIM 360" } },
    ],
    art: "cross" as const,
    href: "/services?scope=bim",
  },
  {
    id: "parametric",
    label: { fa: "طراحی پارامتریک", en: "Parametric Facades" },
    title: { fa: ["طراحی", "پارامتریک"], en: ["Parametric", "Systems"] },
    desc: {
      fa: "طراحی هندسه الگوریتمی، بهینه‌سازی نماهای پیچیده و آماده‌سازی فایل‌های شاپ‌دراوینگ و ساخت دیجیتال با Rhino و Grasshopper.",
      en: "Algorithmic geometry, façade rationalization, and fabrication-ready shop drawings engineered with Rhino and Grasshopper.",
    },
    kpi: [
      { key: { fa: "تخصص", en: "Focus" }, value: { fa: "هندسه الگوریتمی", en: "Computational Geometry" } },
      { key: { fa: "کاربرد", en: "Application" }, value: { fa: "نما و پوسته‌های خاص", en: "Facades & Shells" } },
      { key: { fa: "خروجی", en: "Output" }, value: { fa: "فایل شاپ و ساخت", en: "Fabrication Data" } },
      { key: { fa: "ابزار", en: "Stack" }, value: { fa: "Rhino · Grasshopper", en: "Rhino · Grasshopper" } },
    ],
    art: "circle" as const,
    href: "/services?scope=parametric",
  },
  {
    id: "ai",
    label: { fa: "هوش مصنوعی دفتر", en: "AI Studio Systems" },
    title: { fa: ["هوش مصنوعی", "در دفتر"], en: ["AI Studio", "Systems"] },
    desc: {
      fa: "توسعه پایپ‌لاین‌های هوش مصنوعی، اتوماسیون نقشه‌کشی، تحلیل اولیه طرح و استقرار ابزارهای هوشمند اختصاصی در پروژه‌های دفتر نیله.",
      en: "Custom AI pipelines, automated drafting scripts, and intelligent design workflows integrated into Neeleh Office deliveries.",
    },
    kpi: [
      { key: { fa: "گستره", en: "Scope" }, value: { fa: "کانسپت تا اتوماسیون", en: "Concept → Automation" } },
      { key: { fa: "همکاری", en: "Delivery" }, value: { fa: "پروژه‌ای و B2B", en: "Project & B2B" } },
      { key: { fa: "خروجی", en: "Output" }, value: { fa: "پایپ‌لاین هوشمند", en: "Studio Pipeline" } },
      { key: { fa: "پوشش", en: "Reach" }, value: { fa: "همکاری سراسری", en: "Nationwide Remote" } },
    ],
    art: "gable" as const,
    href: "/services?scope=ai",
  },
] as const;

export const TMX_MILESTONES = [
  {
    year: 1376,
    fa: "شروع ورود حرفه‌ای به دنیای BIM با Archicad",
    en: "Entering the professional BIM world with Archicad",
    faSub: "آغاز طراحی و مستندسازی یکپارچه معماری بر پایه مدل‌سازی اطلاعات ساختمان.",
    enSub: "First structured architectural workflows grounded in Archicad object-based BIM.",
  },
  {
    year: 1378,
    fa: "طراحی سردر دانشگاه پیام نور (تیپ شده در استان)",
    en: "Payame Noor University Portal — standardized provincial prototype",
    faSub: "طراحی سردر شاخص دانشگاهی با قابلیت تکرار تیپ و تطبیق با اقلیم استان.",
    enSub: "Monumental gateway architecture adopted as a modular provincial standard.",
  },
  {
    year: 1389,
    fa: "طراحی و ساخت ساعت آفتابی قطبی - افقی (دانش و رفتار خورشید و اقلیم)",
    en: "Design & fabrication of Polar-Horizontal Sundial",
    faSub: "مطالعه و پیاده‌سازی دقیق زاویه تابش خورشید، محور قطبی و رفتار اقلیمی در فضا.",
    enSub: "Applied solar geometry, latitude calibration, and climatic orientation built in full scale.",
  },
  {
    year: 1400,
    fa: "طراحی پلازای شهری - Archicad (و شکل‌گیری هم‌افزایی تجربه‌ها زیر نام نیله)",
    en: "Urban Plaza design in Archicad & emergence of Neeleh",
    faSub: "مدل‌سازی کامل فضای عمومی شهری در Archicad و تجمیع تجربه‌های ۱۳۷۹ تا امروز در نیله.",
    enSub: "Comprehensive public plaza BIM delivery alongside the unification of practice since 2000 under Neeleh.",
  },
  {
    year: 1401,
    fa: "طراحی الگوریتم پارامتریک آجری",
    en: "Parametric brick masonry algorithm design",
    faSub: "تدوین منطق محاسباتی برای آجرچینی هوشمند، گردش نور و کنترل زوایای چیدمان نما.",
    enSub: "Computational Grasshopper definitions driving perforated and rotated brickwork facades.",
  },
  {
    year: 1402,
    fa: "تلفیق GFRC در طراحی BIM",
    en: "Integrating GFRC modular panels into BIM workflows",
    faSub: "مدل‌سازی دقیق پنل‌های بتن مسلح به الیاف شیشه، اتصالات خشک و لیست‌وفر در محیط BIM.",
    enSub: "Panel rationalization, shop-drawing scheduling, and fabrication tolerances inside BIM.",
  },
  {
    year: 1403,
    fa: "مدل‌سازی BIM و مستندسازی میراث دامغان و کارگاه‌های تخصصی",
    en: "Heritage BIM documentation in Damghan & specialized workshops",
    faSub: "بازآفرینی دیجیتال آثار معماری دامغان و انتقال تجربه مستقیم در کارگاه‌های حضوری و آنلاین.",
    enSub: "3D architectural documentation of Damghan landmarks and studio-led BIM cohorts.",
  },
  {
    year: 1404,
    fa: "گسترش گردش‌کارهای هوش مصنوعی و طراحی محاسباتی",
    en: "Expanding AI-augmented architecture & computational systems",
    faSub: "تلفیق هوش مصنوعی مولد، اتوماسیون نقشه و مدل‌سازی پارامتریک در پروژه‌های معماری و سیستم‌های دفتر.",
    enSub: "Integrating generative AI pipelines and automated BIM coordination across studio deliveries.",
  },
  {
    year: 1405,
    fa: "اکوسیستم یکپارچه دفتر نیله برای CAD · BIM · Parametric · AI",
    en: "Unified Neeleh Office ecosystem for CAD, BIM & AI",
    faSub: "دفتر معماری و مهندسی BIM بدون محدودیت جغرافیایی، با استودیوی مرکزی در دامغان و همکاری سراسری.",
    enSub: "Location-independent studio practice connecting the Damghan atelier with projects nationwide.",
  },
] as const;

/* Cities shown on the Semi-Circular Expansion Arc */
export const TMX_CITIES = [
  { caption: "Tabriz", captionFa: "تبریز", note: "Online" },
  { caption: "Rasht", captionFa: "رشت", note: "Online" },
  { caption: "Shiraz", captionFa: "شیراز", note: "Online" },
  { caption: "Isfahan", captionFa: "اصفهان", note: "Online" },
  { caption: "Mashhad", captionFa: "مشهد", note: "Online" },
  { caption: "Damghan", captionFa: "دامغان", note: "Main Studio" },
  { caption: "Yazd", captionFa: "یزد", note: "Online" },
  { caption: "Ahvaz", captionFa: "اهواز", note: "Online" },
  { caption: "Kerman", captionFa: "کرمان", note: "Online" },
  { caption: "Dubai", captionFa: "دبی", note: "Partner" },
  { caption: "London", captionFa: "لندن", note: "Partner" },
] as const;

export const TMX_STATS_FALLBACK = {
  founded: "2000",
  foundedShamsi: "1379",
  years: "+26",
  projects: "+120",
  disciplines: "4",
  deliveryWindow: "15 - 45",
  studioPaths: "4",
  graduates: "+300",
  hours: "16 - 36",
  courses: "9",
  paths: "3",
} as const;
