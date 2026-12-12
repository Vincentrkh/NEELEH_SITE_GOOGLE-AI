import { db } from "@/lib/db";

const SEED_OFFICE_PROJECTS = [
  {
    slug: "zaferanieh-bim-mixed-tower",
    titleFa: "برج مسکونی–اداری زعفرانیه · مهندسی BIM",
    titleEn: "Zaferanieh Mixed-Use Tower · BIM LOD 350",
    discipline: "BIM",
    status: "COMPLETED",
    clientFa: "گروه توسعه و ساخت آرمان زعفرانیه",
    clientEn: "Arman Zaferanieh Development Group",
    locationFa: "تهران، زعفرانیه",
    locationEn: "Zaferanieh, Tehran",
    year: "۱۴۰۳",
    areaSqm: "۱۴,۵۰۰ مترمربع",
    lodLevel: "LOD 350",
    softwareStack: "Revit · Navisworks · Dynamo",
    artworkKey: "revit",
    coverImageUrl: null,
    summaryFa:
      "مدلسازی یکپارچه معماری، سازه و تأسیسات مکانیکی و الکتریکی در ۱۲ طبقه همراه با کشف تداخل‌های کارگاهی و استخراج متره دقیق 5D.",
    summaryEn:
      "Federated architectural, structural, and MEP BIM coordination across 12 floors with full clash resolution and automated 5D quantity takeoffs.",
    challengeFa:
      "تداخل‌های پرتعداد داکت‌های تأسیسات با تیرهای عمیق سازه بتنی و تغییر مداوم نقشه تیپ طبقات اداری پیش از شروع سفت‌کاری.",
    challengeEn:
      "Dense MEP ductwork clashes with deep post-tensioned concrete beams and late-stage layout revisions prior to structural rough-in.",
    solutionFa:
      "استقرار BEP اختصاصی دفتر نیله، تشکیل مدل فدره در Navisworks با گزارش هفتگی clash و تولید اسکریپت Dynamo برای به‌روزرسانی آنی جداول برآورد.",
    solutionEn:
      "Deployed Neeleh Office BEP governance, federated Navisworks weekly clash cycles, and Dynamo automation for live schedule synchronization.",
    deliverablesFa:
      "مدل یکپارچه Revit در سطح LOD 350\nگزارش کامل رفع تداخل‌های معماری، سازه و MEP\nجدول متره و برآورد مصالح متصل به مدل (5D)\nآلبوم شیت‌های اجرایی همگام‌سازی‌شده کارگاهی",
    deliverablesEn:
      "Federated Revit LOD 350 multi-discipline model\nResolved clash detection dossier (Arch / Str / MEP)\nLive model-linked 5D BOQ schedules\nSite-ready coordinated construction sheet set",
    featured: true,
    published: true,
    sortOrder: 1,
  },
  {
    slug: "damghan-parametric-brick-pavilion",
    titleFa: "پاویون فرهنگی و گالری آجر پارامتریک دامغان",
    titleEn: "Damghan Parametric Brick Cultural Pavilion",
    discipline: "PARAMETRIC",
    status: "COMPLETED",
    clientFa: "مؤسسه توسعه فضاهای فرهنگی سمنان",
    clientEn: "Semnan Cultural Spaces Foundation",
    locationFa: "دامغان، استان سمنان",
    locationEn: "Damghan, Semnan",
    year: "۱۴۰۳",
    areaSqm: "۱,۸۵۰ مترمربع",
    lodLevel: "LOD 400 Fabrication",
    softwareStack: "Rhino 3D · Grasshopper · Ladybug",
    artworkKey: "grasshopper",
    coverImageUrl: null,
    summaryFa:
      "طراحی پوسته آجری تنفسی با الگوریتم کنترل تابش آفتاب کویری و تولید نقشه‌های شماره‌گذاری‌شده چیدمان برای اجرای بدون خطای بنا.",
    summaryEn:
      "Climate-responsive parametric masonry facade controlling desert solar gain with numbered course-by-course assembly sheets for zero-error brickwork.",
    challengeFa:
      "تابش شدید غربی در تابستان و نیاز به کنترل حرارتی فضای گالری در کنار اجرای پوسته موج‌دار توسط تیم اجرایی بومی بدون ربات.",
    challengeEn:
      "Severe western summer solar exposure alongside the requirement to fabricate a doubly-curved brick screen using local craft masons.",
    solutionFa:
      "بهینه‌سازی زاویه تک‌تک آجرها با Ladybug در Grasshopper، محدودسازی چرخش‌ها به ۵ مدول استاندارد و صدور نقشه کدگذاری‌شده هر ردیف آجر.",
    solutionEn:
      "Solar-driven Grasshopper optimization quantized into 5 repeatable rotation angles with automated row-by-row assembly templates.",
    deliverablesFa:
      "تعریف الگوریتم پارامتریک پوسته و آنالیز تابش Ladybug\nشابلون‌های شماره‌گذاری‌شده اجرای ردیف به ردیف آجر\nجزئیات اتصال فلزی زیرسازی ضدلرزه پوسته\nمستندات طراحی کانسپت و فاز ۲ گالری",
    deliverablesEn:
      "Parametric Grasshopper geometry & Ladybug solar study\nNumbered brick-course erection templates\nSeismic steel substructure & anchor detailing\nComplete architectural concept & Phase-2 dossier",
    featured: true,
    published: true,
    sortOrder: 2,
  },
  {
    slug: "mashhad-specialist-clinic-phase2",
    titleFa: "کلینیک تخصصی مشهد · اسناد اجرایی فاز ۲",
    titleEn: "Mashhad Specialist Clinic · Phase-2 Execution",
    discipline: "ARCHITECTURE",
    status: "COMPLETED",
    clientFa: "مجمع پزشکی تخصصی مهر توس",
    clientEn: "Mehr-e-Tous Medical Group",
    locationFa: "مشهد، بلوار وکیل‌آباد",
    locationEn: "Vakilabad Blvd, Mashhad",
    year: "۱۴۰۲",
    areaSqm: "۶,۲۰۰ مترمربع",
    lodLevel: "Phase-2 Exec",
    softwareStack: "AutoCAD · Revit · Enscape",
    artworkKey: "autocad",
    coverImageUrl: null,
    summaryFa:
      "طراحی معماری و تهیه کامل نقشه‌های اجرایی فاز ۲ درمانی منطبق با ضوابط بهداشتی، مسیرهای استریل، دیتیل نازک‌کاری و تأییدیه نظام مهندسی.",
    summaryEn:
      "Full medical interior architecture and municipal Phase-2 construction documents meeting clean-zone circulation, acoustic specs, and MEP coordination.",
    challengeFa:
      "تفکیک کامل مسیر مراجعان، کادر درمان و تجهیزات آلوده در محدوده سازه موجود به همراه جزئیات دقیق آکوستیک و گچ‌برگ درمانی.",
    challengeEn:
      "Strict separation of patient, clinical staff, and sterile service circulation inside an existing structural shell with specialized wall assemblies.",
    solutionFa:
      "بازطراحی سیرکولاسیون عمودی، تدوین تیپ‌بندی جداره‌های درمانی و صدور بیش از ۱۴۰ شیت اجرایی فاز ۲ با کنترل لایه‌بندی استاندارد دفتر.",
    solutionEn:
      "Re-engineered core vertical circulation, standardized hospital partition types, and delivered 140+ layered Phase-2 sheets under strict QA checklists.",
    deliverablesFa:
      "آلبوم کامل نقشه‌های اجرایی فاز ۲ معماری و نازک‌کاری\nتیپ‌بندی جداره‌های آکوستیک، درها و جزئیات سقف کاذب درمانی\nرندرهای پرزنتیشن و تور مجازی پیش از ساخت در Enscape\nهم‌ترازی مدارک معماری با نقشه تأسیسات پزشکی",
    deliverablesEn:
      "140+ Phase-2 architectural & interior finish sheets\nAcoustic partition schedules, medical doors & ceiling details\nPre-construction Enscape lighting & material renders\nMedical gas & HVAC ceiling coordination overlays",
    featured: true,
    published: true,
    sortOrder: 3,
  },
  {
    slug: "isfahan-plaza-gfrc-canopy",
    titleFa: "پوسته GFRC و سایبان پلازای تجاری اصفهان",
    titleEn: "Isfahan Commercial Plaza · GFRC Facade & Canopy",
    discipline: "PARAMETRIC",
    status: "IN_PROGRESS",
    clientFa: "هولدینگ سرمایه‌گذاری نگین زنده",
    clientEn: "Negin Commercial Holding",
    locationFa: "اصفهان، چهارباغ بالا",
    locationEn: "Chaharbagh Bala, Isfahan",
    year: "۱۴۰۴",
    areaSqm: "۳,۴۰۰ مترمربع",
    lodLevel: "LOD 400",
    softwareStack: "Rhino 3D · Grasshopper · Tekla / CAD",
    artworkKey: "rhino",
    coverImageUrl: null,
    summaryFa:
      "مدل‌سازی سطح آزاد، پنل‌بندی اقتصادی GFRC با کمترین تعداد قالب، و تهیه نقشه‌های کارگاهی برش CNC و نصب سازه فضاکار سایبان.",
    summaryEn:
      "Freeform canopy rationalization, mold-minimized GFRC facade paneling, and CNC shop fabrication drawings for commercial plaza envelope.",
    challengeFa:
      "کنترل هزینه ساخت قالب‌های فایبرگلاس برای نمای منحنی ۳,۴۰۰ متری و دقت میلی‌متری درزی‌بندی پنل‌ها.",
    challengeEn:
      "Controlling fiberglass formwork costs across 3,400 m² of double-curved facade while preserving millimeter joint tolerances.",
    solutionFa:
      "خوشه‌بندی انحنای پنل‌ها با الگوریتم K-Means در Grasshopper و کاهش قالب‌های یکتا از ۲۸۰ عدد به ۳۴ تیپ مدولار.",
    solutionEn:
      "Applied Grasshopper curvature clustering to compress 280 unique panels down to 34 modular reusable GFRC mold families.",
    deliverablesFa:
      "مدل NURBS نهایی سطح و خوشه‌بندی اقتصادی قالب‌ها\nشیت‌های Shop Drawing برش CNC و دیتیل انکرینگ پنل GFRC\nجدول مختصات سه‌بعدی نقاط نصب برای نقشه‌برداری کارگاهی\nمستندات ارائه نهایی به کارفرما و ناظر سازه",
    deliverablesEn:
      "Rationalized NURBS surface & mold clustering optimization\nCNC shop drawings and GFRC panel anchorage details\n3D surveying coordinate schedules for site erection\nStructural facade engineer coordination package",
    featured: true,
    published: true,
    sortOrder: 4,
  },
  {
    slug: "neeleh-ai-phase2-qa-pipeline",
    titleFa: "سیستم هوشمند کنترل مدارک فاز ۲ و شیت‌بندی AI",
    titleEn: "Automated Phase-2 Sheet & AI QA Pipeline",
    discipline: "AI_WORKFLOW",
    status: "COMPLETED",
    clientFa: "کنسرسیوم دفاتر مشاور همکار",
    clientEn: "Partner Engineering Consultancies",
    locationFa: "تهران و دامغان (استقرار سراسری)",
    locationEn: "Tehran & Damghan (Multi-Studio)",
    year: "۱۴۰۴",
    areaSqm: "۱۲+ پروژه فعال",
    lodLevel: "BIM Governance",
    softwareStack: "Python · Dynamo · Revit API · LLM",
    artworkKey: "ai",
    coverImageUrl: null,
    summaryFa:
      "استقرار پایپ‌لاین اتوماسیون برای نام‌گذاری خودکار لایه‌ها، تولید شیت‌های تیپ، و ممیزی انطباق نقشه‌ها با چک‌لیست‌های نظام مهندسی.",
    summaryEn:
      "Custom Revit API, Dynamo, and AI document governance pipeline automating sheet assembly, naming audits, and building-code pre-checks.",
    challengeFa:
      "اتلاف بیش از ۳۰ درصد زمان معماران ارشد روی کنترل دستی تگ‌ها، کد اتاق‌ها، تطبیق جداول و خطاهای چاپی پیش از تحویل به نظام مهندسی.",
    challengeEn:
      "Senior architects losing over 30% of production hours manually checking room tags, sheet numbering, and municipal code annotations.",
    solutionFa:
      "طراحی ماژول کنترل خودکار مدل Revit به کمک Dynamo و اسکریپت‌های Python به همراه دستیار بررسی انطباق ضوابط مقررات ملی ساختمان.",
    solutionEn:
      "Built automated Revit model health auditors in Python/Dynamo coupled with rule-based compliance validation against national building codes.",
    deliverablesFa:
      "اسکریپت‌های Dynamo شیت‌بندی و برچسب‌گذاری خودکار پلان‌ها\nداشبورد کنترل کیفیت مدل BIM پیش از تحویل به کارفرما\nچک‌لیست دیجیتال ممیزی مباحث ۳، ۴ و ۱۹ مقررات ملی\nمستندات آموزش و استقرار ابزار برای تیم طراحی کارفرما",
    deliverablesEn:
      "Dynamo sheet-generation & auto-tagging scripts\nAutomated BIM model QA/QC health validator\nDigital compliance checklist for National Building Codes\nTeam deployment playbook & workflow handover",
    featured: true,
    published: true,
    sortOrder: 5,
  },
  {
    slug: "shiraz-mixed-use-digital-twin",
    titleFa: "دوقلوی دیجیتال مجموعه چندمنظوره شیراز",
    titleEn: "Shiraz Mixed-Use Complex · 5D Digital Twin",
    discipline: "BIM",
    status: "IN_PROGRESS",
    clientFa: "گروه ساختمانی پارس گستر",
    clientEn: "Pars Gostar Construction",
    locationFa: "شیراز، معالی‌آباد",
    locationEn: "Maaliabad, Shiraz",
    year: "۱۴۰۴",
    areaSqm: "۲۲,۰۰۰ مترمربع",
    lodLevel: "LOD 350",
    softwareStack: "Revit · Twinmotion · Synchro 4D",
    artworkKey: "blender",
    coverImageUrl: null,
    summaryFa:
      "طراحی مفهومی، شبیه‌سازی توالی زمان‌بندی اجرا (4D) و ارائه بصری مجموعه تجاری–اقامتی با دیتیل دقیق متریال و نورپردازی.",
    summaryEn:
      "Architectural visualization, 4D construction phasing simulation, and unified BIM asset repository for a 22,000 m² mixed-use destination.",
    challengeFa:
      "هماهنگی هم‌زمان سه زون تجاری، پارکینگ طبقاتی و واحدهای اقامتی در زمان اجرای فازبندی‌شده بدون توقف ترافیک شهری.",
    challengeEn:
      "Sequencing retail podium, deep underground parking, and hospitality wings under phased urban site logistics.",
    solutionFa:
      "اتصال مدل BIM به برنامه زمان‌بندی کارگاهی، شبیه‌سازی 4D مراحل اجرا و رندرینگ سینماتیک فضاهای عمومی برای جذب سرمایه‌گذار.",
    solutionEn:
      "Linked federated BIM phases to site schedules for 4D logistics simulation alongside high-craft architectural renders for stakeholders.",
    deliverablesFa:
      "مدل سه‌بعدی یکپارچه زون‌های تجاری و اقامتی\nانیمیشن و برنامه توالی زمان‌بندی اجرای 4D\nمجموعه رندرهای روز و شب نما و آتریوم مرکزی\nساختار فایل آماده بهره‌برداری و نگهداری (FM)",
    deliverablesEn:
      "Unified commercial & hospitality BIM model\n4D construction staging sequence simulation\nDay & dusk architectural visualization suite\nFacility-management (FM) structured asset hierarchy",
    featured: false,
    published: true,
    sortOrder: 6,
  },
];

let seededOnce = false;

export async function ensureOfficePortfolioSeeded(): Promise<number> {
  if (seededOnce) {
    const existing = await db.officeProject.count();
    if (existing > 0) return existing;
  }

  const count = await db.officeProject.count();
  if (count > 0) {
    seededOnce = true;
    return count;
  }

  for (const item of SEED_OFFICE_PROJECTS) {
    await db.officeProject.upsert({
      where: { slug: item.slug },
      update: {},
      create: item,
    });
  }

  seededOnce = true;
  return SEED_OFFICE_PROJECTS.length;
}
