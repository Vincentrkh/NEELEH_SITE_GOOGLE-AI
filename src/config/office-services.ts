/* ═══════════════════════════════════════════════════════════════════════════
   Neeleh Office Services Registry — Dedicated to Architectural Design, BIM,
   Parametric Systems, and Studio AI Automation (strictly separate from Academy)
   ═══════════════════════════════════════════════════════════════════════════ */

export type OfficeServiceScope = "architecture" | "bim" | "parametric" | "ai";

export type OfficeServiceScopeDef = {
  key: OfficeServiceScope;
  index: string;
  navFa: string;
  navEn: string;
  subFa: string;
  subEn: string;
  labelFa: string;
  labelEn: string;
  descFa: string;
  descEn: string;
  svgKind: "beginner" | "intermediate" | "pro" | "compare";
};

export const OFFICE_SERVICE_SCOPES: readonly OfficeServiceScopeDef[] = [
  {
    key: "architecture",
    index: "01",
    navFa: "معماری و فاز ۲ · از ایده تا کارگاه",
    navEn: "Design & Phase-2 · Concept to Site",
    subFa: "طراحی کانسپت، معماری داخلی و اسناد اجرایی کارگاهی",
    subEn: "Architectural concepting & code-compliant construction docs",
    labelFa: "معماری و فاز ۲",
    labelEn: "Design & Phase-2",
    descFa: "تبدیل کانسپت فضایی به پلان‌های دقیق نظام مهندسی، دیتیل‌های اجرایی و نقشه‌های آماده تحویل به کارگاه.",
    descEn: "Translating architectural concepts into municipal-compliant plans, construction details, and site-ready drawing sets.",
    svgKind: "beginner",
  },
  {
    key: "bim",
    index: "02",
    navFa: "مهندسی BIM · دوقلوی دیجیتال",
    navEn: "BIM Studio · Digital Twin",
    subFa: "مدل‌سازی هم‌زمان سازه و معماری، رفع تداخل و متره 5D",
    subEn: "Federated coordination, clash detection & 5D quantity takeoff",
    labelFa: "مهندسی BIM",
    labelEn: "BIM Engineering",
    descFa: "ایجاد دوقلوی دیجیتال ساختمان در سطح LOD 300 تا LOD 400 با هماهنگی بین‌رشته‌ای و استخراج دقیق مقادیر.",
    descEn: "Building LOD 300–400 digital twins with multi-discipline clash resolution, BEP governance, and live schedules.",
    svgKind: "intermediate",
  },
  {
    key: "parametric",
    index: "03",
    navFa: "فرم و نما · پوسته پارامتریک",
    navEn: "Parametric · Facade & Fabrication",
    subFa: "هندسه الگوریتمی، بهینه‌سازی GFRC و نقشه‌های ساخت دیجیتال",
    subEn: "Algorithmic geometry, facade rationalization & CNC shop drawings",
    labelFa: "فرم و نما",
    labelEn: "Parametric & Facades",
    descFa: "مهندسی پوسته‌های پیچیده، آجرچینی الگوریتمی و پنل‌های مدولار آماده برش CNC و نصب دقیق در کارگاه.",
    descEn: "Engineering double-curved facades, algorithmic masonry, and modular GFRC panels ready for fabrication.",
    svgKind: "pro",
  },
  {
    key: "ai",
    index: "04",
    navFa: "استودیوی AI · اتوماسیون هوشمند",
    navEn: "AI Systems · Studio Automation",
    subFa: "اسکریپت‌نویسی پایپ‌لاین BIM و ابزارهای هوشمند اختصاصی",
    subEn: "BIM pipeline scripts & custom architectural AI workflows",
    labelFa: "استودیوی AI",
    labelEn: "AI Automation",
    descFa: "طراحی ابزارهای اتوماسیون ترسیم، شیت‌بندی خودکار و پایپ‌لاین‌های هوش مصنوعی اختصاصی برای دفاتر معماری و کارفرمایان.",
    descEn: "Deploying automated sheet-generation scripts, Dynamo/Python pipelines, and bespoke AI design workflows.",
    svgKind: "compare",
  },
] as const;

export type OfficeServiceItem = {
  id: string;
  index: string;
  scope: OfficeServiceScope;
  artworkKey: string;
  titleFa: string;
  titleEn: string;
  creativeTagFa: string;
  creativeTagEn: string;
  summaryFa: string;
  summaryEn: string;
  outcomeFa: string;
  outcomeEn: string;
  idealForFa: string;
  idealForEn: string;
  turnaroundFa: string;
  turnaroundEn: string;
  standardFa: string;
  standardEn: string;
  stack: string;
  deliverablesFa: string[];
  deliverablesEn: string[];
  stagesFa: string[];
  stagesEn: string[];
};

export const OFFICE_SERVICES: readonly OfficeServiceItem[] = [
  {
    id: "concept-spatial-design",
    index: "01",
    scope: "architecture",
    artworkKey: "sketchup",
    titleFa: "معماری کانسپت و فضاسازی",
    titleEn: "Architectural Concept & Spatial Design",
    creativeTagFa: "از بستر و اقلیم تا فرم زنده",
    creativeTagEn: "Site climate to living spatial form",
    summaryFa:
      "طراحی معماری و حجم‌پردازی ساختمان‌های مسکونی، تجاری، پلازاهای شهری و فضاهای اداری با تحلیل نور، اقلیم و سیرکولاسیون.",
    summaryEn:
      "Architectural programming and massing for residential, commercial, urban plaza, and workplace projects anchored in daylight and circulation analysis.",
    outcomeFa: "آلبوم کانسپت سه‌بعدی، دیاگرام‌های اقلیمی و سناریوی فضایی آماده تایید کارفرما",
    outcomeEn: "3D concept dossier, solar/climatic diagrams, and client-ready spatial strategy",
    idealForFa: "کارفرمایان پروژه‌های مسکونی شاخص، تجاری و مجموعه‌های چندمنظوره",
    idealForEn: "Developers, private commissions, and multi-use commercial owners",
    turnaroundFa: "۱۰ تا ۲۱ روز کاری",
    turnaroundEn: "10–21 business days",
    standardFa: "فاز ۰ تا پایان فاز ۱",
    standardEn: "Phase 0 → Phase 1",
    stack: "SketchUp · Rhino · Enscape · Sun Analysis",
    deliverablesFa: [
      "مطالعات بستر، تحلیل تابش خورشید و دیاگرام سیرکولاسیون",
      "آلترناتیوهای حجمی سه‌بعدی و پلان‌های تیپ معماری",
      "پرونده پرزانته اجرایی و رندرهای فضاهای شاخص برای تصمیم‌گیری کارفرما",
    ],
    deliverablesEn: [
      "Site context study, solar path modeling, and circulation diagrams",
      "Comparative massing alternatives and schematic floor plans",
      "Executive presentation deck and key atmospheric visualizations",
    ],
    stagesFa: [
      "برداشت برنامه فیزیکی، ضوابط طرح تفصیلی و محدودیت‌های زمین",
      "توسعه دو سناریوی حجمی با بررسی نور، دید و بهره‌وری زیربنا",
      "جمع‌بندی کانسپت نهایی و تحویل پکیج تاییدیه فاز ۱",
    ],
    stagesEn: [
      "Brief intake, zoning envelope audit, and constraint mapping",
      "Massing exploration with daylight and net-area efficiency checks",
      "Finalized schematic dossier handoff for Phase-2 transition",
    ],
  },
  {
    id: "phase2-construction-docs",
    index: "02",
    scope: "architecture",
    artworkKey: "autocad",
    titleFa: "مهندسی فاز ۲ و اسناد کارگاهی",
    titleEn: "Phase-2 Execution & Shop Documentation",
    creativeTagFa: "صفر ابهام میان نقشه و کارگاه",
    creativeTagEn: "Zero ambiguity from sheet to jobsite",
    summaryFa:
      "تهیه کامل نقشه‌های اجرایی معماری، دیتیل‌های بزرگ‌مقیاس درز انقطاع، عایق‌کاری، پله، نما و مطابقت با مبحث سوم تا بیست‌ودوم مقررات ملی.",
    summaryEn:
      "Complete Phase-2 construction drawing sets covering wall sections, waterproofing, stairs, facade joinery, and full building code compliance.",
    outcomeFa: "ست کامل نقشه‌های مهردار اجرایی، تیپ‌بندی در و پنجره و دفترچه دیتیل کارگاهی",
    outcomeEn: "Stamped construction document set, door/window schedules, and field detail book",
    idealForFa: "پیمانکاران، مهندسان مجری و دفاتر معماری نیازمند برون‌سپاری دقیق فاز ۲",
    idealForEn: "Contractors, site engineers, and studios commissioning rigorous Phase-2 packs",
    turnaroundFa: "۱۵ تا ۳۰ روز کاری",
    turnaroundEn: "15–30 business days",
    standardFa: "مطابق مقررات ملی ساختمان",
    standardEn: "Full Code Compliance",
    stack: "AutoCAD · CAD Standards · Code Checklists",
    deliverablesFa: [
      "پلان‌های آکس‌بندی، اندازه‌گذاری دقیق، مبلمان و سقف کاذب",
      "مقطع‌ها و نماهای اجرایی با جزئیات مصالح در مقیاس ۱:۲۰ و ۱:۵",
      "جدول‌های تیپ بازشوها، نازک‌کاری و فایل‌های DWG لایه‌بندی‌شده",
    ],
    deliverablesEn: [
      "Dimensioned architectural plans, grid references, and reflected ceiling plans",
      "Sections, elevations, and 1:20 / 1:5 material assembly details",
      "Door/window/finish schedules with cleanly layered DWG + PDF packs",
    ],
    stagesFa: [
      "تطبیق نقشه‌های معماری با محاسبات سازه و تاسیسات مکانیکی و برقی",
      "ترسیم جزئیات گره‌های اجرایی پربرخورد (بام، نما، تر‌سرویس‌ها، پله)",
      "کنترل کیفیت خطوط، اندازه‌ها و تحویل نسخه نهایی آماده اجرا",
    ],
    stagesEn: [
      "Cross-checking architectural layouts against structural and MEP inputs",
      "Detailing high-risk field junctions (roof, wet zones, stairs, facade)",
      "QA/QC sheet audit and final layered DWG/PDF release",
    ],
  },
  {
    id: "federated-bim-coordination",
    index: "03",
    scope: "bim",
    artworkKey: "revit",
    titleFa: "دوقلوی دیجیتال و هماهنگی BIM",
    titleEn: "Digital Twin & Federated BIM Coordination",
    creativeTagFa: "کشف تداخل پیش از اولین بتون‌ریزی",
    creativeTagEn: "Resolve every clash before concrete pours",
    summaryFa:
      "مدل‌سازی اطلاعات ساختمان (معماری، سازه، تاسیسات)، تدوین BEP پروژه، کِلَش‌چک سیستماتیک و تحویل مدل هماهنگ آماده کارگاه.",
    summaryEn:
      "Multi-discipline Revit modeling, BEP authoring, automated clash detection, and issue-tracked federated models built to ISO 19650.",
    outcomeFa: "مدل فدره عاری از تداخل فیزیکی، گزارش‌های Clash و شیت‌های مستقیم از مدل",
    outcomeEn: "Clash-free federated model, audit reports, and live model-derived sheets",
    idealForFa: "پروژه‌های بیمارستانی، اداری، برج‌ها و مجتمع‌های پیچیده تاسیساتی",
    idealForEn: "Hospitals, commercial towers, and MEP-intensive developments",
    turnaroundFa: "۲۰ تا ۴۵ روز کاری",
    turnaroundEn: "20–45 business days",
    standardFa: "ISO 19650 · LOD 350",
    standardEn: "ISO 19650 · LOD 350",
    stack: "Revit · Navisworks · IFC · BIM 360",
    deliverablesFa: [
      "سند برنامه اجرای BIM (BEP) و ساختار نام‌گذاری فایل‌های پروژه",
      "مدل سه‌بعدی فدره معماری، سازه و تاسیسات در سطح جزئیات توافق‌شده",
      "گزارش تداخل‌ها (Clash Matrix) به همراه فایل IFC و RVTs",
    ],
    deliverablesEn: [
      "Project BIM Execution Plan (BEP) and shared coordinate setup",
      "Federated Architecture, Structure, and MEP Revit models at agreed LOD",
      "Prioritized Clash Detection Matrix plus open IFC + native Revit packages",
    ],
    stagesFa: [
      "تعریف مختصات مشترک، ترازها و تدوین پروتکل مدلسازی تیم‌ها",
      "مدل‌سازی هم‌زمان رشته‌ها و اجرای چرخه‌های رفع تداخل هفتگی",
      "تثبیت مدل هماهنگ و استخراج مستقیم نقشه‌ها و لیستی‌وفر",
    ],
    stagesEn: [
      "Shared coordinates calibration and modeling protocol alignment",
      "Multi-trade authoring paired with weekly Navisworks clash sprints",
      "Frozen coordinated release with linked schedules and IFC export",
    ],
  },
  {
    id: "bim-5d-boq-governance",
    index: "04",
    scope: "bim",
    artworkKey: "excel",
    titleFa: "متره 5D، برآورد و پرزانته رئال",
    titleEn: "5D Quantity Takeoff & Architectural Visualization",
    creativeTagFa: "عدد دقیق هزینه هم‌گام با تصویر واقعی",
    creativeTagEn: "Audit-grade quantities paired with photoreal views",
    summaryFa:
      "اتصال مستقیم مدل BIM به جداول متره و برآورد فهرست‌بها همراه با تولید رندرها، انیمیشن و تور سه‌بعدی برای جذب سرمایه‌گذار و پیش‌فروش.",
    summaryEn:
      "Linking live BIM elements to parametric quantity schedules and cost breakdowns alongside photorealistic renders and interactive walkthroughs.",
    outcomeFa: "فایل متره تفکیکی متصل به مدل، رندرهای 4K و ویدئوی معرفی پروژه",
    outcomeEn: "Model-linked BOQ spreadsheets, 4K render suite, and project walkthrough film",
    idealForFa: "سازندگان، تیم‌های برآورد و مدیران پروژه در فاز مناقصه یا بازاریابی",
    idealForEn: "Developers, estimators, and tender teams needing cost + visual certainty",
    turnaroundFa: "۱۲ تا ۲۵ روز کاری",
    turnaroundEn: "12–25 business days",
    standardFa: "دقت متره ±۲٪ · رندر 4K",
    standardEn: "±2% Takeoff · 4K Output",
    stack: "Revit Schedules · Excel · Enscape · Lumion",
    deliverablesFa: [
      "جداول هوشمند متره مصالح (بتن، آرماتور، نما، نازک‌کاری) با لینک به مدل",
      "مجموعه تصاویر رئال خارجی و داخلی با نورپردازی دقیق روز و شب",
      "تور تعاملی وب یا انیمیشن معرفی پروژه با برندینگ کارفرما",
    ],
    deliverablesEn: [
      "Traceable quantity takeoffs (concrete, finishes, glazing, cladding)",
      "Day & dusk exterior/interior photorealistic image series",
      "Interactive walkthrough package or branded launch animation",
    ],
    stagesFa: [
      "پالایش پارامترهای مدل و استانداردسازی کدهای متره در اکسل و رویت",
      "تنظیم متریال واقعی، نور طبیعی بومی و کادربندی معماری صحنه‌ها",
      "تطبیق نهایی ارقام برآورد با نقشه‌ها و تحویل فایل‌های ارائه",
    ],
    stagesEn: [
      "Parameter mapping across Revit schedules and structured Excel templates",
      "Physically calibrated materials, daylight rigs, and camera staging",
      "Cross-audit of BOQ totals and final visual + tabular delivery",
    ],
  },
  {
    id: "parametric-facade-fabrication",
    index: "05",
    scope: "parametric",
    artworkKey: "grasshopper",
    titleFa: "پوسته‌های پارامتریک و شاپ ساخت",
    titleEn: "Parametric Facades & Digital Fabrication",
    creativeTagFa: "از الگوریتم ریاضی تا قطعه شماره‌گذاری‌شده",
    creativeTagEn: "From algorithmic rules to numbered CNC panels",
    summaryFa:
      "طراحی نماهای پارامتریک آجری، فلزی و GFRC، منطقی‌سازی پنل‌های منحنی و استخراج شیت‌های برش لیزر، CNC و نقشه نصب کارگاهی.",
    summaryEn:
      "Designing algorithmic brick, metal, and GFRC facades with geometric rationalization, nesting sheets, and field installation maps.",
    outcomeFa: "اسکریپت پارامتریک اختصاصی، فایل‌های CNC شماره‌دار و نقشه زیرسازی نصب",
    outcomeEn: "Custom Grasshopper definition, numbered CNC cut sheets, and substructure map",
    idealForFa: "پروژه‌های دارای نمای خاص، سقف‌های مشبک، لابی‌های شاخص و کارگاه‌های ساخت",
    idealForEn: "Signature facades, sculptural ceilings, lobbies, and fabrication partners",
    turnaroundFa: "۱۵ تا ۳۵ روز کاری",
    turnaroundEn: "15–35 business days",
    standardFa: "فایل آماده CNC · DXF/STEP",
    standardEn: "Fabrication Ready · DXF/STEP",
    stack: "Rhino · Grasshopper · Kangaroo · Revit",
    deliverablesFa: [
      "تعریف الگوریتم پارامتریک با کنترل تابش، دید و بهینه‌سازی پرت مصالح",
      "شماره‌گذاری یکتای تمام قطعات و چیدمان بهینه برش (Nesting) ورق یا سنگ",
      "نقشه شاپ‌دراوینگ زیرسازی فلزی، اتصالات خشک و ترتیب نصب در نما",
    ],
    deliverablesEn: [
      "Parametric definition optimizing daylight, privacy, and sheet yield",
      "Unique piece tagging and nested CNC cut files ready for shop floor",
      "Substructure shop drawings, dry-fix brackets, and installation sequence",
    ],
    stagesFa: [
      "آزمایش فرم و تحلیل بهینه‌سازی هندسی برای کاهش تیپ‌های ساخت",
      "مدل‌سازی دیتیل اتصال هر پنل و انطباق با تلورانس‌های اجرایی کارگاه",
      "خروجی گرفتن تمام شیت‌های کارخانه به همراه راهنمای مونتاژ",
    ],
    stagesEn: [
      "Form rationalization to minimize custom mold/panel families",
      "Bracket tolerance modeling aligned with site steelwork tolerances",
      "Automated export of shop tickets, DXFs, and assembly keys",
    ],
  },
  {
    id: "ai-studio-automation",
    index: "06",
    scope: "ai",
    artworkKey: "ai-bim",
    titleFa: "اتوماسیون استودیو و پایپ‌لاین AI",
    titleEn: "Studio Automation & Custom AI Pipelines",
    creativeTagFa: "سرعت چندبرابری در نقشه‌کشی و پردازش BIM",
    creativeTagEn: "Multiply studio speed across drafting & BIM",
    summaryFa:
      "توسعه اسکریپت‌های اختصاصی Dynamo و Python برای حذف کارهای تکراری در دفاتر معماری، شیت‌بندی خودکار، کنترل کیفیت مدل و جریان‌های طراحی AI.",
    summaryEn:
      "Custom Dynamo/Python tooling and studio AI workflows to automate repetitive Revit documentation, sheet QA, and rapid concept iteration.",
    outcomeFa: "پکیج اسکریپت اختصاصی دفتر، مستندات بهره‌برداری و آموزش کوتاه تیم فنی",
    outcomeEn: "Custom office script suite, technical handbook, and team onboarding",
    idealForFa: "دفاتر معماری، تیم‌های BIM سازمانی و شرکت‌های مهندسین مشاور",
    idealForEn: "Architecture practices, enterprise BIM teams, and engineering consultancies",
    turnaroundFa: "۱۰ تا ۲۸ روز کاری",
    turnaroundEn: "10–28 business days",
    standardFa: "پکیج B2B اختصاصی",
    standardEn: "Custom B2B Pipeline",
    stack: "Dynamo · Python · Revit API · AI Workflows",
    deliverablesFa: [
      "تحلیل گلوگاه‌های تکراری نقشه‌کشی و مدل‌سازی در تیم فعلی دفتر",
      "توسعه ابزارهای خودکارنام‌گذاری، ویو‌ساز، کُدچک و همگام‌سازی شیت‌ها",
      "راه‌اندازی گردش‌کار تولید ایده‌های بصری با AI متصل به رفرنس‌های معماری دفتر",
    ],
    deliverablesEn: [
      "Audit of repetitive drafting bottlenecks inside your current studio pipeline",
      "Custom tools for batch sheet creation, tagging, QA checks, and parameter sync",
      "Style-consistent AI concept pipelines integrated with your architectural archive",
    ],
    stagesFa: [
      "بررسی ساختار فایل‌ها و چرخه کار تیم معماری یا مهندسین مشاور",
      "کدنویسی و تست ابزارها روی یک پروژه واقعی در محیط استودیو",
      "نصب در سیستم دفتر و تحویل راهنمای بهره‌برداری به سرپرست BIM",
    ],
    stagesEn: [
      "Workflow audit across sample office models and CAD libraries",
      "Script engineering and sandbox stress-testing on an active project",
      "Studio deployment with handbook and technical handoff to your BIM lead",
    ],
  },
] as const;

export const OFFICE_ENGINEERING_STANDARDS = [
  {
    id: "std-phase2",
    scope: "architecture" as OfficeServiceScope,
    titleFa: "استاندارد لایه‌بندی و ترسیم اسناد فاز ۲ دفتر نیله",
    titleEn: "Neeleh Phase-2 Layering & Sheet Packaging Standard",
    detailFa: "ساختار لایه‌ها، ضخامت قلم، تیپ‌بندی آکس‌ها و چک‌لیست کنترل کیفیت نقشه‌های کارگاهی",
    detailEn: "Layer conventions, pen weights, grid taxonomy, and field QC sheet checklists",
    format: "DWG · CTB · PDF/A",
  },
  {
    id: "std-bep",
    scope: "bim" as OfficeServiceScope,
    titleFa: "چارچوب اجرایی BIM و پروتکل رفع تداخل (BEP / ISO 19650)",
    titleEn: "BIM Execution Plan (BEP) & Clash Governance Matrix",
    detailFa: "الگوی ماتریس LOD، تنظیم مختصات مشترک، کدگذاری پارامترها و قوانین کِلَش‌چک بین‌رشته‌ای",
    detailEn: "LOD matrix templates, shared coordinates setup, parameter schemas, and clash tolerances",
    format: "RVT · NWF · IFC 4",
  },
  {
    id: "std-boq",
    scope: "bim" as OfficeServiceScope,
    titleFa: "استاندارد متره متصل به مدل 5D و کنترل برآورد",
    titleEn: "5D Model-Linked Takeoff & Cost Reconciliation Spec",
    detailFa: "ساختار جداول متره مستقیم از رویت و کدهای تطبیق با فهرست‌بها در اکسل",
    detailEn: "Live Revit quantity schedules mapped to structured Excel cost workbooks",
    format: "RVT · XLSX",
  },
  {
    id: "std-fab",
    scope: "parametric" as OfficeServiceScope,
    titleFa: "پروتکل شاپ‌دراوینگ پارامتریک و چیدمان برش دیجیتال",
    titleEn: "Parametric Shop Drawing & CNC Nesting Protocol",
    detailFa: "قوانین کدگذاری قطعات یکتا، تلورانس درزهای حرارتی و فرمت خروجی ماشین‌کاری",
    detailEn: "Piece ID conventions, thermal movement gaps, and 3-axis/5-axis cut geometry specs",
    format: "3DM · GH · DXF/STEP",
  },
  {
    id: "std-ai",
    scope: "ai" as OfficeServiceScope,
    titleFa: "چارچوب اسکریپت‌های اتوماسیون و کنترل خروجی AI در دفتر",
    titleEn: "Studio Automation & AI Pipeline Integration Spec",
    detailFa: "الگوی ایمن نگهداری اسکریپت‌های Dynamo/Python و ثبت تغییرات خودکار در مدل‌ها",
    detailEn: "Versioned Dynamo/Python node standards and model audit logging for architectural teams",
    format: "DYN · PY · JSON",
  },
] as const;

export function getOfficeServiceScope(scope?: string | null): OfficeServiceScope | "all" {
  if (scope === "architecture" || scope === "bim" || scope === "parametric" || scope === "ai") {
    return scope;
  }
  return "all";
}

export function mapTierToOfficeScope(tier?: string | null): OfficeServiceScope | "all" {
  switch (tier) {
    case "BEGINNER":
      return "architecture";
    case "INTERMEDIATE":
      return "bim";
    case "PRO":
      return "parametric";
    default:
      return "all";
  }
}
