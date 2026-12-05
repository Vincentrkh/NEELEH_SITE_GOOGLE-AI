export type GlossaryCategory =
  | "studio"
  | "cad"
  | "bim"
  | "rendering"
  | "computational"
  | "practice";

export type GlossaryTerm = {
  slug: string;
  category: GlossaryCategory;
  termFa: string;
  termEn: string;
  shortFa: string;
  shortEn: string;
  bodyFa: string[];
  bodyEn: string[];
  patternsFa: string[];
  patternsEn: string[];
  courseSlugs: string[];
  postSlugs: string[];
  externalRef: {
    labelFa: string;
    labelEn: string;
    url: string;
  };
};

export const GLOSSARY_CATEGORY_LABELS: Record<
  GlossaryCategory,
  { fa: string; en: string }
> = {
  studio: { fa: "معماری، اقلیم و استودیو", en: "Studio & Bioclimatic Design" },
  cad: { fa: "نقشه‌کشی فنی و فاز ۲", en: "Drafting & Phase-2 Detailing" },
  bim: { fa: "BIM و OpenBIM", en: "BIM & OpenBIM Standards" },
  rendering: { fa: "بلندر، نور و رندرینگ", en: "Blender, Lighting & Visualization" },
  computational: { fa: "طراحی پارامتریک و AI", en: "Computational Design & AI" },
  practice: { fa: "مدیریت پروژه و متره", en: "Practice, QA & Takeoff" },
};

export const ARCHITECTURE_GLOSSARY: GlossaryTerm[] = [
  {
    slug: "design-brief",
    category: "studio",
    termFa: "بریف طراحی معماری (Design Brief)",
    termEn: "Architectural Design Brief",
    shortFa: "سند راهبردی پیش از شروع طراحی که نیازهای کارفرما، برنامه فیزیکی، محدودیت‌های سایت و اهداف کیفی فضا را تعریف می‌کند.",
    shortEn: "Foundational pre-design document capturing client goals, spatial program, site constraints, and performance benchmarks.",
    bodyFa: [
      "بریف طراحی معماری نخستین و تعیین‌کننده‌ترین مدرک پروژه پیش از کشیدن حتی یک خط در اتوکد یا مدل‌سازی سه‌بعدی در بلندر است. در این سند، خواسته‌های کمی (متراژ فضاها، تعداد کاربران، بودجه) در کنار خواسته‌های کیفی (خلوت، نور طبیعی، ارتباط با حیاط، ریتم زندگی روزانه) صورت‌بندی می‌شوند.",
      "بخش بزرگی از دوباره کاری‌ها در دفاتر معماری به دلیل نبود بریف مکتوب و تاییدشده رخ می‌دهد. در روش‌شناسی آکادمی نیله، هنرجو یاد می‌گیرد بریف خام کارفرما را به ماتریس هم‌جواری، دیاگرام حرکت و اهداف اقلیمی قابل اندازه‌گیری تبدیل کند.",
    ],
    bodyEn: [
      "An architectural design brief translates raw client aspirations into measurable spatial programs, adjacency rules, environmental targets, and budget constraints before massing begins.",
      "Documenting an explicit brief prevents costly scope drift later in Phase-2 documentation and BIM modeling, anchoring both early studio decisions and RIBA Stage 1-2 deliverables.",
    ],
    patternsFa: ["بریف طراحی معماری", "بریف طراحی", "بریف معماری", "بریف"],
    patternsEn: ["design brief", "architectural brief", "project brief"],
    courseSlugs: ["architecture-for-life-studio", "interior-design", "architecture-office-management"],
    postSlugs: ["architecture-for-life-workflow", "architecture-studio-scope-risk-delivery"],
    externalRef: {
      labelFa: "چارچوب تدوین بریف در مراحل RIBA Plan of Work",
      labelEn: "RIBA Plan of Work — Stage 1 Preparation & Brief",
      url: "https://www.architecture.com/knowledge-and-resources/resources-landing-page/riba-plan-of-work",
    },
  },
  {
    slug: "phase-2-working-drawings",
    category: "cad",
    termFa: "نقشه‌های فاز ۲ و جزئیات اجرایی",
    termEn: "Phase-2 Working Drawings & Detailing",
    shortFa: "مجموعه نقشه‌های دقیق ابعادی، تیپ‌بندی‌ها و دیتیل‌های ساخت‌وساز که امکان اجرای بی‌ابهام ساختمان در کارگاه را فراهم می‌کنند.",
    shortEn: "Dimensioned construction-ready plans, sections, schedules, and wall assemblies engineered for zero-ambiguity site execution.",
    bodyFa: [
      "برخلاف نقشه‌های فاز ۱ که ایده فضایی و اخذ جواز را پوشش می‌دهند، نقشه‌های اجرایی فاز ۲ راهنمای مستقیم پیمانکار، ناظر و اکیپ‌های نازک‌کاری در کارگاه هستند. ضخامت واقعی لایه‌های دیوار، درزهای انقطاع، تراز کف تمام‌شده و دیتیل‌های عایق‌کاری حرارتی و رطوبتی همگی باید بدون تناقض بیان شوند.",
      "خطای کوچک در انطباق پلان مبلمان، آکس ستون‌ها یا کد ارتفاعی پله در فاز ۲ می‌تواند هزینه سنگین تخریب در کارگاه بسازد؛ بنابراین چک‌لیست کنترل کیفیت بین‌رشته‌ای بخش جدایی‌ناپذیر فاز ۲ است.",
    ],
    bodyEn: [
      "Unlike schematic Phase-1 permit drawings, Phase-2 working drawings govern real field construction—resolving exact wall buildup thicknesses, finished floor elevations, waterproofing laps, and joinery tolerances.",
      "Rigorous cross-checking between architectural plans, structural grids, and MEP penetrations eliminates expensive on-site RFIs and rework.",
    ],
    patternsFa: ["نقشه‌کشی اجرایی", "نقشه‌های اجرایی", "نقشه‌های فاز ۲", "فاز ۲"],
    patternsEn: ["phase-2", "phase 2", "working drawings", "construction drawings"],
    courseSlugs: ["autocad-phase2", "phase2-working-drawings", "revit-bim"],
    postSlugs: ["executive-drafting-mistakes", "phase2-detailing-construction-qa"],
    externalRef: {
      labelFa: "استاندارد بین‌المللی گرافیک نقشه‌کشی فنی ISO 128",
      labelEn: "ISO 128 Technical Drawings — General Principles",
      url: "https://www.iso.org/standard/76253.html",
    },
  },
  {
    slug: "xref",
    category: "cad",
    termFa: "رجوع خارجی (Xref) در CAD",
    termEn: "External Reference (Xref)",
    shortFa: "سازوکار پیوند زنده فایل‌های DWG مجزا (سازه، تاسیسات، سایت) به نقشه اصلی بدون کپی‌کردن هندسه و افزایش حجم فایل.",
    shortEn: "Live-linking separate discipline DWG drawings into a host file without duplicating geometry or inflating file size.",
    bodyFa: [
      "استفاده از Xref با حالت Overlay به معمار اجازه می‌دهد آکس‌بندی سازه یا مسیر رایزرهای تاسیساتی را به‌صورت مرجع زنده زیر پلان معماری ببیند. با هر بار به‌روزرسانی فایل سازه، نقشه معماری بلافاصله تغییر را نمایش می‌دهد.",
      "کپی‌پیست مستقیم به جای Xref یکی از رایج‌ترین خطاهای دفاتر فنی است که باعث ناهمگونی نقشه‌ها بین مهندسان تیم می‌شود.",
    ],
    bodyEn: [
      "Attaching discipline files via Xref Overlay prevents circular links while letting architectural sheets reflect structural and MEP updates live without duplicating entities.",
    ],
    patternsFa: ["رجوع خارجی", "Xref"],
    patternsEn: ["External Reference", "Xref"],
    courseSlugs: ["autocad-phase2", "b2b-automation"],
    postSlugs: ["executive-drafting-mistakes", "office-b2b-bim-cad-standardization"],
    externalRef: {
      labelFa: "مستندات رسمی Autodesk AutoCAD درباره Xref",
      labelEn: "Autodesk AutoCAD Documentation — External References",
      url: "https://help.autodesk.com/view/ACD/2025/ENU/",
    },
  },
  {
    slug: "ctb-stb-plotting",
    category: "cad",
    termFa: "جداول چاپ CTB و STB",
    termEn: "CTB & STB Plot Style Tables",
    shortFa: "استاندارد کنترل ضخامت قلم، رنگ چاپ و خوانایی نقشه‌های معماری در خروجی PDF و چاپ پلاتر.",
    shortEn: "Plot style tables mapping CAD layer colors or named styles to consistent lineweights for crisp architectural plotting.",
    bodyFa: [
      "تفکیک بصری میان خط برش دیوار سازه‌ای (۰.۵ میلی‌متر)، مبلمان (۰.۱۵ میلی‌متر) و هاشور (۰.۰۹ میلی‌متر) هویت حرفه‌ای نقشه اجرایی را می‌سازد. جدول CTB بر پایه رنگ لایه و جدول STB بر پایه نام استایل این وزن‌دهی را استاندارد می‌کنند.",
    ],
    bodyEn: [
      "Clear visual hierarchy between cut walls, openings, furnishings, and grid lines relies on standardized CTB (color-dependent) or STB (named) plot style tables across the office.",
    ],
    patternsFa: ["CTB", "STB", "ضخامت خط"],
    patternsEn: ["CTB", "STB", "plot style"],
    courseSlugs: ["autocad-phase2"],
    postSlugs: ["executive-drafting-mistakes"],
    externalRef: {
      labelFa: "راهنمای رسمی استاندارد چاپ در AutoCAD",
      labelEn: "Autodesk AutoCAD — Plot Style Tables Reference",
      url: "https://www.autodesk.com/products/autocad/overview",
    },
  },
  {
    slug: "bim",
    category: "bim",
    termFa: "مدلسازی اطلاعات ساختمان (BIM)",
    termEn: "Building Information Modeling (BIM)",
    shortFa: "فرایند ساخت مدل سه‌بعدی هوشمند و داده‌محور که تمام نقشه‌ها، مقاطع، متره و اطلاعات نگهداری ساختمان از آن استخراج می‌شوند.",
    shortEn: "Information-rich 3D modeling process coordinating geometry, schedules, quantities, and lifecycle data in a single source of truth.",
    bodyFa: [
      "در گردش‌کار BIM، دیوار یا پنجره صرفاً دو خط موازی نیست؛ یک شیء پارامتریک دارای متریال، ضریب انتقال حرارت، کد متره، قیمت و مشخصات سازه‌ای است. تغییر ارتفاع یک پنجره در نما هم‌زمان پلان، مقطع و جدول در و پنجره (Schedule) را به‌روز می‌کند.",
    ],
    bodyEn: [
      "Inside a BIM environment, building components carry parametric geometry alongside thermal, structural, and cost metadata—so any elevation adjustment synchronizes plans, sections, and quantity schedules automatically.",
    ],
    patternsFa: ["مدلسازی اطلاعات ساختمان", "BIM"],
    patternsEn: ["Building Information Modeling", "BIM"],
    courseSlugs: ["revit-bim", "openbim-qa-control", "archicad-bim", "revit-structure"],
    postSlugs: ["bim-revit-primer", "openbim-ifc-ids-bcf-workflow"],
    externalRef: {
      labelFa: "مبانی BIM و استانداردهای بین‌المللی buildingSMART",
      labelEn: "buildingSMART International — BIM & Open Standards",
      url: "https://www.buildingsmart.org/",
    },
  },
  {
    slug: "openbim",
    category: "bim",
    termFa: "اوپن‌بیم (OpenBIM)",
    termEn: "OpenBIM Workflow",
    shortFa: "رویکرد همکاری باز و مستقل از نرم‌افزار در پروژه‌های ساخت که بر استانداردهای بی‌طرف IFC، IDS و BCF استوار است.",
    shortEn: "Vendor-neutral collaborative BIM methodology enabling architects, engineers, and owners to share audited data without software lock-in.",
    bodyFa: [
      "در پروژه‌های واقعی، معمار ممکن است از Blender یا Archicad استفاده کند و تیم سازه از Revit یا Tekla بهره ببرد. OpenBIM این امکان را می‌دهد که داده‌ها بدون قفل شدن در فرمت اختصاصی یک شرکت، با کیفیت و قابلیت ممیزی ردوبدل شوند.",
    ],
    bodyEn: [
      "OpenBIM frees architectural and engineering teams from single-vendor file lock-in, preserving rich semantic properties across Revit, Archicad, Blender/Bonsai, and structural tools.",
    ],
    patternsFa: ["اوپن‌بیم", "OpenBIM"],
    patternsEn: ["OpenBIM"],
    courseSlugs: ["openbim-qa-control", "blender-architecture", "archicad-bim", "revit-bim"],
    postSlugs: ["openbim-ifc-ids-bcf-workflow", "blender-open-source-architecture-pipeline"],
    externalRef: {
      labelFa: "صفحه رسمی OpenBIM در buildingSMART",
      labelEn: "buildingSMART — What is OpenBIM?",
      url: "https://www.buildingsmart.org/about/openbim/",
    },
  },
  {
    slug: "ifc",
    category: "bim",
    termFa: "استاندارد و فرمت IFC",
    termEn: "Industry Foundation Classes (IFC)",
    shortFa: "استاندارد بین‌المللی ISO 16739 برای تبادل بدون اتلاف هندسه و مشخصات مهندسی ساختمان میان نرم‌افزارهای مختلف BIM.",
    shortEn: "ISO 16739 open data schema for lossless architectural and engineering BIM exchange across diverse software platforms.",
    bodyFa: [
      "فرمت IFC (مخفف Industry Foundation Classes) ستون فقرات OpenBIM است. برخلاف فایل‌های صرفاً مش (مثل OBJ یا FBX)، در IFC هر دیوار، تیر، ستون، فضا و در با نام کلاس استاندارد، روابط طبقه و ویژگی‌های فنی خود (Property Sets) ذخیره می‌شود.",
      "با ابزارهای متن‌باز مثل Bonsai (BlenderBIM) حتی می‌توان مدل IFC را به‌صورت بومی و مستقیم بدون نیاز به تبدیل‌گر واسط ویرایش و ممیزی کرد.",
    ],
    bodyEn: [
      "Certified under ISO 16739, IFC preserves semantic building classifications (IfcWall, IfcSlab, IfcSpace), spatial containment, and technical Property Sets across CAD/BIM tools—and serves as the native data model inside Bonsai for Blender.",
    ],
    patternsFa: ["فرمت IFC", "استاندارد IFC", "IFC"],
    patternsEn: ["Industry Foundation Classes", "IFC"],
    courseSlugs: ["openbim-qa-control", "blender-architecture", "revit-bim", "revit-structure"],
    postSlugs: ["openbim-ifc-ids-bcf-workflow", "blender-open-source-architecture-pipeline"],
    externalRef: {
      labelFa: "مشخصات فنی استاندارد IFC در buildingSMART",
      labelEn: "buildingSMART — Industry Foundation Classes (IFC)",
      url: "https://www.buildingsmart.org/standards/bsi-standards/industry-foundation-classes/",
    },
  },
  {
    slug: "ids",
    category: "bim",
    termFa: "مشخصات تحویل اطلاعات (IDS)",
    termEn: "Information Delivery Specification (IDS)",
    shortFa: "استاندارد خوانا برای ماشین جهت تعریف دقیق الزامات داده‌ای مدل BIM و ممیزی خودکار کیفیت فایل‌های IFC پیش از تحویل.",
    shortEn: "Machine-readable XML standard specifying exact BIM information requirements for automated QA auditing of IFC deliverables.",
    bodyFa: [
      "IDS به مدیر BIM امکان می‌دهد قواعدی مثل «هر در خارجی باید مقدار FireRating و کد طبقه‌بندی داشته باشد» را در قالب استاندارد تعریف کند تا نرم‌افزار در چند ثانیه کل مدل IFC را بررسی و گزارش خطا بدهد.",
    ],
    bodyEn: [
      "IDS turns ambiguous BIM execution checklists into automated validation rules—auditing thousands of IFC elements in seconds against client and ISO 19650 criteria.",
    ],
    patternsFa: ["مشخصات تحویل اطلاعات", "IDS"],
    patternsEn: ["Information Delivery Specification", "IDS"],
    courseSlugs: ["openbim-qa-control"],
    postSlugs: ["openbim-ifc-ids-bcf-workflow"],
    externalRef: {
      labelFa: "استاندارد IDS در buildingSMART",
      labelEn: "buildingSMART — Information Delivery Specification (IDS)",
      url: "https://www.buildingsmart.org/standards/bsi-standards/information-delivery-specification-ids/",
    },
  },
  {
    slug: "bcf",
    category: "bim",
    termFa: "فرمت همکاری بی‌آی‌ام (BCF)",
    termEn: "BIM Collaboration Format (BCF)",
    shortFa: "استاندارد باز برای ثبت، ارجاع و پیگیری تداخل‌ها و خطاهای طراحی میان نرم‌افزارهای مختلف همراه با زاویه دوربین و مسئول اقدام.",
    shortEn: "Open XML format exchanging clash viewpoints, issue comments, and resolution ownership between Revit, Archicad, and Blender teams.",
    bodyFa: [
      "به جای ارسال اسکرین‌شات‌های پراکنده در پیام‌رسان‌ها، فایل BCF زاویه دقیق دوربین، شناسه‌های المان‌های درگیر (GUID)، توضیح اشکال و وضعیت پیگیری را ذخیره می‌کند تا همکار شما مستقیم روی همان نقطه در نرم‌افزار خودش زوم کند.",
    ],
    bodyEn: [
      "BCF replaces ad-hoc screenshot emails with structured, trackable issue packages storing exact camera coordinates, element GUIDs, and assignee status across BIM applications.",
    ],
    patternsFa: ["فرمت BCF", "BCF"],
    patternsEn: ["BIM Collaboration Format", "BCF"],
    courseSlugs: ["openbim-qa-control", "archicad-bim"],
    postSlugs: ["openbim-ifc-ids-bcf-workflow", "archicad-complex-profiles-teamwork"],
    externalRef: {
      labelFa: "مستندات رسمی BCF در buildingSMART",
      labelEn: "buildingSMART — BIM Collaboration Format (BCF)",
      url: "https://www.buildingsmart.org/standards/bsi-standards/bim-collaboration-format-bcf/",
    },
  },
  {
    slug: "lod",
    category: "bim",
    termFa: "سطح جزئیات مدل (LOD)",
    termEn: "Level of Development (LOD)",
    shortFa: "مقیاس استاندارد (از LOD 100 تا LOD 500) برای تعیین دقت هندسی و میزان اطلاعات مهندسی قابل اتکای هر المان در مراحل پروژه.",
    shortEn: "Standardized BIM maturity scale (LOD 100–500) defining reliable geometric precision and attached metadata at each project phase.",
    bodyFa: [
      "درک دقیق تفاوت میان LOD 200 (حجم تقریبی)، LOD 300 (ابعاد دقیق برای مناقصه)، LOD 350 (مدلسازی اتصالات و محل عبور تداخل‌ها) و LOD 400 (جزئیات ساخت کارگاهی) از سنگین‌شدن بی‌مورد مدل در مراحل اولیه و کم‌اطلاعی مدل در مرحله اجرا جلوگیری می‌کند.",
    ],
    bodyEn: [
      "Distinguishing LOD 200 schematic massing from LOD 300 tender models and LOD 350/400 coordinated interface detailing prevents over-modeling early concepts while securing downstream constructability.",
    ],
    patternsFa: ["سطح جزئیات", "LOD 350", "LOD 300", "LOD"],
    patternsEn: ["Level of Development", "LOD 350", "LOD"],
    courseSlugs: ["revit-bim", "openbim-qa-control", "revit-structure"],
    postSlugs: ["bim-revit-primer", "revit-structure-rebar-coordination"],
    externalRef: {
      labelFa: "مرجع استاندارد BIMForum LOD Specification",
      labelEn: "BIMForum — Level of Development (LOD) Specification",
      url: "https://bimforum.org/lod/",
    },
  },
  {
    slug: "iso-19650",
    category: "practice",
    termFa: "استاندارد مدیریت اطلاعات ISO 19650",
    termEn: "ISO 19650 Information Management",
    shortFa: "استاندارد بین‌المللی برای سازمان‌دهی تبادل داده، نام‌گذاری فایل‌ها، کنترل نسخه (WIP تا Published) و تحویل مدل‌های BIM.",
    shortEn: "International standard governing BIM information management, CDE workflows, file naming conventions, and project delivery QA.",
    bodyFa: [
      "استاندارد ISO 19650 چارچوب واحدی از درخواست کارفرما (EIR) و برنامه اجرای BIM (BEP) تا چرخه تصویب مدارک در محیط داده مشترک (CDE) ارائه می‌دهد.",
    ],
    bodyEn: [
      "ISO 19650 aligns clients, designers, and contractors around common naming rules, BIM Execution Plans (BEP), and audited milestone handoffs.",
    ],
    patternsFa: ["ISO 19650"],
    patternsEn: ["ISO 19650"],
    courseSlugs: ["openbim-qa-control", "architecture-office-management", "b2b-automation"],
    postSlugs: ["openbim-ifc-ids-bcf-workflow", "architecture-studio-scope-risk-delivery", "office-b2b-bim-cad-standardization"],
    externalRef: {
      labelFa: "معرفی رسمی استاندارد ISO 19650",
      labelEn: "ISO 19650-1 Organization & Digitization of Information",
      url: "https://www.iso.org/standard/68078.html",
    },
  },
  {
    slug: "cde",
    category: "practice",
    termFa: "محیط داده مشترک (CDE)",
    termEn: "Common Data Environment (CDE)",
    shortFa: "مخزن واحد و قابل ردیابی پروژه که اسناد و مدل‌ها را در چهار وضعیت در حال کار (WIP)، اشتراکی، منتشرشده و آرشیو مدیریت می‌کند.",
    shortEn: "Single source-of-truth project repository managing WIP, Shared, Published, and Archived design deliverables.",
    bodyFa: [
      "در CDE هر تغییر در نقشه یا مدل دارای کد بازنگری مشخص است و ریسک کار کردن پیمانکار روی نقشه منقضی‌شده به صفر می‌رسد.",
    ],
    bodyEn: [
      "A structured CDE ensures every consultant and site engineer works strictly from verified Published drawings rather than outdated chat attachments.",
    ],
    patternsFa: ["محیط داده مشترک", "CDE"],
    patternsEn: ["Common Data Environment", "CDE"],
    courseSlugs: ["openbim-qa-control", "architecture-office-management"],
    postSlugs: ["openbim-ifc-ids-bcf-workflow", "architecture-studio-scope-risk-delivery"],
    externalRef: {
      labelFa: "ساختار CDE در استاندارد ISO 19650",
      labelEn: "UK BIM Framework — ISO 19650 CDE Guidance",
      url: "https://ukbimframework.org/",
    },
  },
  {
    slug: "worksharing",
    category: "bim",
    termFa: "کار تیمی مرکزی (Worksharing)",
    termEn: "BIM Worksharing & Central Model",
    shortFa: "روش کار هم‌زمان چند معمار و مهندس روی یک پروژه BIM با تقسیم کار به Worksetها و همگام‌سازی فایل‌های محلی با فایل مرکزی.",
    shortEn: "Multi-user BIM collaboration method splitting models into Worksets while synchronizing Local edits safely to a Central model.",
    bodyFa: [
      "بدون تنظیم اصولی Worksharing، تداخل دسترسی المان‌ها و خراب شدن فایل مرکزی در پروژه‌های بزرگ اجتناب‌ناپذیر است. هر عضو تیم نسخه Local دارد و تغییرات را به‌صورت کنترل‌شده Synchronize می‌کند.",
    ],
    bodyEn: [
      "Proper Worksharing divides architectural interiors, cores, and facades into logical Worksets so teams edit concurrently without locking bottlenecks.",
    ],
    patternsFa: ["Worksharing", "فایل مرکزی", "Teamwork"],
    patternsEn: ["Worksharing", "Teamwork", "Central Model"],
    courseSlugs: ["revit-bim", "archicad-bim"],
    postSlugs: ["bim-revit-primer", "archicad-complex-profiles-teamwork"],
    externalRef: {
      labelFa: "راهنمای Worksharing در مستندات Autodesk Revit",
      labelEn: "Autodesk Revit Help — Collaborate with Worksharing",
      url: "https://help.autodesk.com/view/RVT/2025/ENU/",
    },
  },
  {
    slug: "shared-parameters",
    category: "bim",
    termFa: "پارامتر مشترک (Shared Parameter)",
    termEn: "Shared Parameters",
    shortFa: "تعریف یکپارچه پارامترهای سفارشی دارای شناسه GUID یکتا برای همخوانی میان فمیلی‌ها، برچسب‌های نقشه (Tag) و جداول متره.",
    shortEn: "GUID-backed custom data fields shared consistently across BIM families, drawing annotations (Tags), and live Schedules.",
    bodyFa: [
      "تنها از طریق Shared Parameter می‌توان اطمینان داشت کدی که داخل فمیلی در یا پنجره تعریف کرده‌اید هم در جدول متره و هم در برچسب نقشه به‌صورت یکسان خوانده شود و به اکسل یا IFC منتقل گردد.",
    ],
    bodyEn: [
      "Shared Parameters establish a consistent data schema across families and projects—essential for reliable Tags, live Schedules, Dynamo automation, and Excel BOQ exports.",
    ],
    patternsFa: ["پارامتر مشترک", "Shared Parameter", "Shared Parameters"],
    patternsEn: ["Shared Parameter", "Shared Parameters"],
    courseSlugs: ["revit-bim", "dynamo-revit", "excel-smart-takeoff"],
    postSlugs: ["bim-revit-primer", "dynamo-revit-office-automation"],
    externalRef: {
      labelFa: "مستندات Shared Parameters در Revit",
      labelEn: "Autodesk Revit — Shared Parameters Overview",
      url: "https://www.autodesk.com/products/revit/overview",
    },
  },
  {
    slug: "clash-detection",
    category: "bim",
    termFa: "کنترل تداخل (Clash Detection)",
    termEn: "Multidisciplinary Clash Detection",
    shortFa: "یافتن خودکار برخورد فیزیکی میان المان‌های معماری، سازه و تاسیسات پیش از شروع عملیات اجرایی در کارگاه.",
    shortEn: "Automated detection of geometric collisions and clearance conflicts between architectural, structural, and MEP systems before construction.",
    bodyFa: [
      "کنترل تداخل شامل بررسی تداخل سخت (مانند عبور کانال هوا از تیر بتنی) و تداخل نرم (کمبود فضای دسترسی سرویس یا بازشوی در) است. خروجی این مرحله در قالب گزارش BCF برای رفع فوری میان تیم‌ها توزیع می‌شود.",
    ],
    bodyEn: [
      "Detecting hard collisions (duct vs. beam) and soft clearance issues in 3D BIM models saves orders of magnitude in field rework and schedule delays.",
    ],
    patternsFa: ["کنترل تداخل", "تداخل‌های سازه", "Clash Detection"],
    patternsEn: ["Clash Detection", "clash detection"],
    courseSlugs: ["openbim-qa-control", "revit-structure", "revit-bim"],
    postSlugs: ["openbim-ifc-ids-bcf-workflow", "revit-structure-rebar-coordination"],
    externalRef: {
      labelFa: "هماهنگی تداخل‌ها با استاندارد باز BCF",
      labelEn: "buildingSMART — Clash & Issue Coordination Standards",
      url: "https://www.buildingsmart.org/standards/bsi-standards/bim-collaboration-format-bcf/",
    },
  },
  {
    slug: "geometry-nodes",
    category: "computational",
    termFa: "گره‌های هندسی بلندر (Geometry Nodes)",
    termEn: "Blender Geometry Nodes",
    shortFa: "سیستم مدلسازی رویه‌ای و پارامتریک داخل Blender برای تولید هوشمند نماها، پلکان‌ها، نرده‌ها، توزیع گیاهان و قطعات تکراری معماری.",
    shortEn: "Procedural node-based geometry engine in Blender for non-destructive facades, stairs, louvers, and landscape scattering.",
    bodyFa: [
      "Geometry Nodes بلندر را از یک ابزار صرفاً مش‌محور به یک پلتفرم پارامتریک قدرتمند تبدیل کرده است. تغییر فاصله لوورهای نما یا ارتفاع پله به‌صورت آنی و غیرمخرب کل هندسه پروژه را بازتولید می‌کند.",
    ],
    bodyEn: [
      "Geometry Nodes empowers architects to construct responsive facades, structural arrays, and terrain scattering pipelines natively inside open-source Blender without destructive mesh edits.",
    ],
    patternsFa: ["Geometry Nodes", "گره‌های هندسی"],
    patternsEn: ["Geometry Nodes"],
    courseSlugs: ["blender-architecture", "grasshopper-parametric"],
    postSlugs: ["blender-open-source-architecture-pipeline", "migrating-3dsmax-vray-to-blender-cycles"],
    externalRef: {
      labelFa: "مستندات رسمی Geometry Nodes در Blender 5.2",
      labelEn: "Blender Manual — Geometry Nodes",
      url: "https://docs.blender.org/manual/en/5.2/modeling/geometry_nodes/index.html",
    },
  },
  {
    slug: "cycles-rendering",
    category: "rendering",
    termFa: "موتور رندر فیزیکی Cycles",
    termEn: "Cycles Path-Tracing Engine",
    shortFa: "موتور رندر رهگیری پرتو (Path Tracing) بومی در Blender که بازتاب نور طبیعی، سایه‌های نرم و متریال‌های واقعی معماری را شبیه‌سازی می‌کند.",
    shortEn: "Physically based ray-tracing renderer built into Blender for accurate architectural global illumination, glass refraction, and shadows.",
    bodyFa: [
      "Cycles بر مبنای قوانین واقعی فیزیک نور محاسبه می‌شود و همراه با الگوریتم‌های Denoising جدید روی GPU، کیفیت فوتورئال قابل رقابت با V-Ray و Corona را بدون هزینه لایسنس اضافه ارائه می‌دهد.",
    ],
    bodyEn: [
      "Using physically plausible path tracing and GPU acceleration, Cycles matches proprietary engines in indirect daylight bounce, caustics, and architectural material fidelity.",
    ],
    patternsFa: ["Cycles", "موتور رندر"],
    patternsEn: ["Cycles", "path tracing"],
    courseSlugs: ["blender-architecture", "max-vray-to-blender-workshop", "ai-architectural-cinema"],
    postSlugs: ["blender-open-source-architecture-pipeline", "migrating-3dsmax-vray-to-blender-cycles"],
    externalRef: {
      labelFa: "مستندات موتور رندر Cycles در Blender",
      labelEn: "Blender Manual — Cycles Render Engine",
      url: "https://docs.blender.org/manual/en/5.2/render/cycles/index.html",
    },
  },
  {
    slug: "pbr-materials",
    category: "rendering",
    termFa: "متریال مبتنی بر فیزیک (PBR)",
    termEn: "Physically Based Rendering (PBR)",
    shortFa: "استاندارد تعریف متریال با نقشه‌های Albedo، Roughness، Metallic و Normal برای رفتار دقیق مصالح زیر هر زاویه نورپردازی.",
    shortEn: "Standardized material authoring workflow using Albedo, Roughness, Metalness, and Normal maps for physically accurate shading under any light.",
    bodyFa: [
      "تنظیم متریال‌های معماری مثل بتن اکسپوز، چوب ترمو یا سنگ تراورتن بر پایه اصول PBR باعث می‌شود مصالح هم در رندر بلندر و هم در رندر بی‌درنگ Lumion و Enscape رفتار واقعی و بدون درخشش مصنوعی داشته باشند.",
    ],
    bodyEn: [
      "PBR material calibration ensures concrete, travertine, timber, and glazing behave consistently across Cycles, Eevee, Lumion, and Enscape lighting rigs.",
    ],
    patternsFa: ["PBR", "متریال PBR"],
    patternsEn: ["PBR", "Physically Based Rendering"],
    courseSlugs: ["blender-architecture", "max-vray-to-blender-workshop", "lumion-rendering"],
    postSlugs: ["migrating-3dsmax-vray-to-blender-cycles", "lumion-landscape-lighting-storytelling"],
    externalRef: {
      labelFa: "راهنمای شیدر Principled BSDF (PBR) در Blender",
      labelEn: "Blender Manual — Principled BSDF",
      url: "https://docs.blender.org/manual/en/5.2/render/shader_nodes/shader/principled.html",
    },
  },
  {
    slug: "nurbs-modeling",
    category: "computational",
    termFa: "مدلسازی دقیق NURBS",
    termEn: "NURBS Surface Modeling",
    shortFa: "تکنیک ریاضی مدلسازی سطوح آزاد و منحنی‌های پیوسته (G2/G3) در Rhino برای پوسته‌های معماری و آماده‌سازی ساخت دیجیتال.",
    shortEn: "Exact mathematical spline and surface geometry (B-Reps) in Rhino 3D enabling curvature-continuous shells and fabrication tolerances.",
    bodyFa: [
      "برخلاف سطوح چندضلعی (Polygon Mesh) که انحنا را به وجهک‌های صاف می‌شکنند، سطوح NURBS در Rhino دقت بی‌نهایت ریاضی دارند و مستقیماً برای لیزرکات، CNC و رباتیک معماری قابل خروجی گرفتن هستند.",
    ],
    bodyEn: [
      "Unlike faceted polygon meshes, NURBS geometry maintains exact curvature continuity suitable for custom facade panels, timber shells, and CNC/laser fabrication.",
    ],
    patternsFa: ["NURBS", "مدلسازی NURBS"],
    patternsEn: ["NURBS"],
    courseSlugs: ["rhino-nurbs", "grasshopper-parametric"],
    postSlugs: ["rhino-nurbs-visualarq-fabrication", "grasshopper-facade-patterns"],
    externalRef: {
      labelFa: "معرفی فناوری NURBS در مستندات McNeel Rhino",
      labelEn: "Rhino 3D — What is NURBS?",
      url: "https://www.rhino3d.com/features/nurbs/",
    },
  },
  {
    slug: "parametric-design",
    category: "computational",
    termFa: "طراحی پارامتریک و الگوریتمی",
    termEn: "Parametric & Algorithmic Design",
    shortFa: "تعریف روابط منطقی و پارامترهای ورودی به‌جای ترسیم ثابت، تا فرم نما و سازه با تغییر آفتاب، دید یا بودجه بهینه شود.",
    shortEn: "Rule-based geometric system linking architectural form to environmental inputs, sightlines, structural spans, and fabrication limits.",
    bodyFa: [
      "در طراحی پارامتریک با Grasshopper یا Geometry Nodes، معمار یک سیستم منطقی می‌سازد: زاویه بازشدن شیدینگ‌های نما مستقیماً به زاویه تابش خورشید روی هر پانل گره می‌خورد.",
    ],
    bodyEn: [
      "Parametric systems tie facade aperture angles, panelization modules, or structural diagrids directly to solar data and fabrication rationales.",
    ],
    patternsFa: ["طراحی پارامتریک", "پارامتریک", "الگوریتمی"],
    patternsEn: ["Parametric Design", "parametric design", "algorithmic design"],
    courseSlugs: ["grasshopper-parametric", "rhino-nurbs", "building-performance-simulation"],
    postSlugs: ["grasshopper-facade-patterns", "ladybug-honeybee-building-performance"],
    externalRef: {
      labelFa: "پلتفرم رسمی Grasshopper 3D",
      labelEn: "Grasshopper 3D — Algorithmic Modeling for Rhino",
      url: "https://www.grasshopper3d.com/",
    },
  },
  {
    slug: "passive-thermal-comfort",
    category: "studio",
    termFa: "طراحی پسیو و استاندارد ASHRAE 55",
    termEn: "Passive Design & ASHRAE Standard 55",
    shortFa: "استفاده هوشمند از جهت‌گیری، جرم حرارتی، سایه‌بان و تهویه طبیعی برای تامین آسایش حرارتی با کمترین وابستگی به تاسیسات مکانیکی.",
    shortEn: "Harnessing solar geometry, thermal mass, shading, and cross-ventilation calibrated to ASHRAE 55 occupant comfort envelopes.",
    bodyFa: [
      "استاندارد ASHRAE 55 محدوده آسایش حرارتی انسان را بر حسب دما، رطوبت، جریان هوا و دمای تابشی سطوح تعریف می‌کند. طراحی پسیو با تحلیل اقلیم سایت پیش از نصب سیستم‌های سرمایش و گرمایش، مصرف انرژی ساختمان را به‌شدت کاهش می‌دهد.",
    ],
    bodyEn: [
      "ASHRAE Standard 55 defines adaptive thermal comfort envelopes. Integrating passive orientation, thermal mass, and night-flush ventilation cuts peak mechanical loads.",
    ],
    patternsFa: ["ASHRAE 55", "طراحی پسیو", "آسایش حرارتی"],
    patternsEn: ["ASHRAE 55", "ASHRAE Standard 55", "passive design", "thermal comfort"],
    courseSlugs: ["climate-comfort-sustainable-design", "building-performance-simulation", "architecture-for-life-studio"],
    postSlugs: ["bioclimatic-passive-comfort-architecture", "ladybug-honeybee-building-performance"],
    externalRef: {
      labelFa: "استاندارد رسمی ASHRAE Standard 55",
      labelEn: "ASHRAE Standard 55 — Thermal Environmental Conditions",
      url: "https://www.ashrae.org/technical-resources/bookstore/standard-55-thermal-environmental-conditions-for-human-occupancy",
    },
  },
  {
    slug: "daylighting-en17037",
    category: "studio",
    termFa: "روشنایی روز و استاندارد EN 17037",
    termEn: "Daylighting & EN 17037",
    shortFa: "چارچوب مهندسی سنجش کیفیت نور طبیعی، دسترسی به تابش مستقیم خورشید، دید به بیرون و کنترل خیرگی (Glare) در فضاهای معماری.",
    shortEn: "European daylight standard quantifying natural illuminance autonomy, view out, solar exposure, and visual glare mitigation.",
    bodyFa: [
      "بر اساس استاندارد EN 17037، نور خوب به معنای شیشه‌کاری حداکثری نیست؛ بلکه تعادل میان نفوذ نور به عمق اتاق، حفظ دید افق و جلوگیری از خیرگی چشم ساکنان است.",
    ],
    bodyEn: [
      "EN 17037 balances sufficient illuminance across deep floor plates with crisp exterior views and glare protection.",
    ],
    patternsFa: ["EN 17037", "نور روز", "روشنایی روز", "خیرگی"],
    patternsEn: ["EN 17037", "daylight", "daylighting", "glare"],
    courseSlugs: ["architecture-for-life-studio", "climate-comfort-sustainable-design", "building-performance-simulation"],
    postSlugs: ["architecture-for-life-workflow", "bioclimatic-passive-comfort-architecture", "ladybug-honeybee-building-performance"],
    externalRef: {
      labelFa: "مرجع کاربردی استاندارد EN 17037",
      labelEn: "EN 17037 Daylight in Buildings Reference",
      url: "https://www.velux.com/what-we-do/research-and-knowledge/deic-basic-book/daylight/daylight-requirements-in-building-codes",
    },
  },
  {
    slug: "bioclimatic-microclimate",
    category: "studio",
    termFa: "اقلیم و میکرواقلیم شهری (UTCI)",
    termEn: "Bioclimatic Design & UTCI Microclimate",
    shortFa: "شاخص دمای معادل فیزیولوژیک محیط باز (UTCI) و طراحی سایه، پوشش گیاهی و حوض آب برای کاهش جزیره گرمایی فضاهای بیرونی.",
    shortEn: "Universal Thermal Climate Index (UTCI) guiding shaded pergolas, permeable paving, and vegetation to improve outdoor microclimates.",
    bodyFa: [
      "در طراحی منظر و فضاهای عمومی شهری، دمای هوا به تنهایی گویای حس گرما یا سرما نیست؛ شاخص UTCI اثر باد، رطوبت و دمای تابشی سنگ‌فرش زیر آفتاب را ترکیب می‌کند تا تصمیم دقیق برای کاشت درخت و مصالح سایه‌انداز گرفته شود.",
    ],
    bodyEn: [
      "UTCI combines air temperature, wind speed, humidity, and solar mean radiant temperature so landscape and urban designers test shading trees and surface albedo accurately.",
    ],
    patternsFa: ["UTCI", "میکرواقلیم", "جزیره گرمایی"],
    patternsEn: ["UTCI", "microclimate", "urban heat island"],
    courseSlugs: ["landscape-outdoor-design", "urban-design-public-spaces", "building-performance-simulation"],
    postSlugs: ["landscape-green-infrastructure-microclimate", "human-scale-urban-public-spaces"],
    externalRef: {
      labelFa: "مستندات علمی UTCI و ابزارهای Ladybug",
      labelEn: "Ladybug Tools — Outdoor Comfort & UTCI Workflow",
      url: "https://www.ladybug.tools/ladybug.html",
    },
  },
  {
    slug: "adaptive-reuse",
    category: "studio",
    termFa: "باززنده‌سازی و استفاده مجدد تطبیقی",
    termEn: "Heritage Adaptive Reuse",
    shortFa: "طراحی مداخله معماری معاصر درون بناهای تاریخی با حفظ اصالت، خوانایی مداخله جدید و رعایت منشورهای مرمت بین‌المللی.",
    shortEn: "Integrating contemporary architectural programs inside heritage fabric with reversible detailing and conservation integrity.",
    bodyFa: [
      "اصول منشور ونیز و بورا بر برگشت‌پذیری مداخلات جدید، آسیب‌شناسی رطوبت و سازه تاریخی و تمایز صادقانه مصالح معاصر از بدنه اصلی بنا تاکید دارند.",
    ],
    bodyEn: [
      "Rooted in the Venice and Burra Charters, adaptive reuse honors historical layering through reversible structural interventions and moisture-safe detailing.",
    ],
    patternsFa: ["باززنده‌سازی", "مرمت", "استفاده مجدد تطبیقی"],
    patternsEn: ["adaptive reuse", "Adaptive Reuse", "Venice Charter"],
    courseSlugs: ["heritage-adaptive-reuse"],
    postSlugs: ["heritage-adaptive-reuse-conservation"],
    externalRef: {
      labelFa: "اصول بین‌المللی مرمت بناهای تاریخی ICOMOS",
      labelEn: "ICOMOS — Venice Charter & Conservation Principles",
      url: "https://www.icomos.org/en/participer/179-articles-en-francais/ressources/charters-and-standards/157-the-venice-charter",
    },
  },
  {
    slug: "interior-ergonomics-millwork",
    category: "studio",
    termFa: "ارگونومی فضا و دیتیل نازک‌کاری",
    termEn: "Interior Ergonomics & Millwork Detailing",
    shortFa: "طراحی دقیق ابعاد حرکت، دسترسی و گره‌های اجرایی کابینت‌سازی، دیوارکوب و سقف کاذب بر مبنای استانداردهای انسانی.",
    shortEn: "Human-scale circulation clearances alongside shop-level joinery, millwork, lighting coves, and acoustic finish assemblies.",
    bodyFa: [
      "معماری داخلی موفق فراتر از چیدمان رنگ و مبلمان است؛ جزئیات برخورد کناف با دیوار، درزهای سایه (Shadow Gap)، شیب رمپ دسترسی و ارگونومی آشپزخانه و فضای کار را با نقشه‌کشی اجرایی ترکیب می‌کند.",
    ],
    bodyEn: [
      "Rigorous interior architecture bridges anthropometric clearances with exact cabinet reveals, acoustic ceiling plenums, and wet-zone waterproofing transitions.",
    ],
    patternsFa: ["ارگونومی", "نازک‌کاری", "Millwork", "معماری داخلی"],
    patternsEn: ["ergonomics", "millwork", "interior architecture"],
    courseSlugs: ["interior-design", "phase2-working-drawings"],
    postSlugs: ["interior-architecture-ergonomics-millwork", "phase2-detailing-construction-qa"],
    externalRef: {
      labelFa: "استاندارد طراحی دسترس‌پذیر و ارگونومی فضایی ISO 21542",
      labelEn: "ISO 21542 — Accessibility & Usability of Built Environment",
      url: "https://www.iso.org/standard/71860.html",
    },
  },
  {
    slug: "comfyui-controlnet",
    category: "computational",
    termFa: "گردش‌کار گره‌ای AI (ComfyUI و ControlNet)",
    termEn: "ComfyUI & ControlNet Node Pipeline",
    shortFa: "کنترل دقیق هندسه پلان، مقطع و پرسپکتیو معماری هنگام تولید تصویر کانسپت با هوش مصنوعی با استفاده از نقشه‌های Depth و Canny.",
    shortEn: "Deterministic node-based AI rendering pipeline locking architectural proportions via Depth, Canny linework, and segmentation maps.",
    bodyFa: [
      "تایپ پرامپت متنی به تنهایی معماری را تحریف می‌کند. در ComfyUI با ورودی دادن رندر خطی یا Depth Map خروجی از Blender و Revit به نودهای ControlNet، هوش مصنوعی به جای تغییر ساختار حجم، فقط متریال، نور و اتمسفر را روی طرح اصلی معمار کاوش می‌کند.",
    ],
    bodyEn: [
      "By feeding exact Depth passes and Canny edge maps from Blender or Revit into ComfyUI ControlNet nodes, architects test materials and lighting scenarios without hallucinating proportions.",
    ],
    patternsFa: ["ComfyUI", "ControlNet", "گره‌ای هوش مصنوعی"],
    patternsEn: ["ComfyUI", "ControlNet", "Depth Map"],
    courseSlugs: ["ai-concept-studio", "ai-architectural-cinema", "ai-architecture", "blender-architecture"],
    postSlugs: ["ai-concept-studio-comfyui-control", "ai-architectural-cinema-continuity", "ai-in-architecture-office"],
    externalRef: {
      labelFa: "مستندات رسمی ComfyUI و گردش‌کار گره‌ای",
      labelEn: "ComfyUI Official Documentation",
      url: "https://docs.comfy.org/",
    },
  },
  {
    slug: "boq-quantity-takeoff",
    category: "practice",
    termFa: "متره و برآورد هوشمند (BOQ)",
    termEn: "Bill of Quantities (BOQ) & Takeoff",
    shortFa: "استخراج ساختاریافته احجام مصالح (بتن، آرماتور، نازک‌کاری) با فرمول‌بندی دقیق و اتصال مستقیم به فهرست‌بها و مدل BIM.",
    shortEn: "Structured extraction of material volumes, rebar weights, and finish areas linked dynamically between CAD/BIM schedules and Excel.",
    bodyFa: [
      "اتصال خروجی Schedule نرم‌افزارهای BIM به شیت‌های هوشمند اکسل با Power Query خطای کسر و اضافه سنتی در متره را حذف کرده و امکان به‌روزرسانی آنی برآورد هزینه با هر تغییر نقشه را فراهم می‌کند.",
    ],
    bodyEn: [
      "Connecting BIM element schedules via Power Query to structured Excel BOQ workbooks guarantees auditable quantity updates every time the architectural design evolves.",
    ],
    patternsFa: ["متره و برآورد", "متره", "BOQ", "فهرست‌بها"],
    patternsEn: ["BOQ", "Bill of Quantities", "quantity takeoff", "Quantity Takeoff"],
    courseSlugs: ["excel-smart-takeoff", "dynamo-revit", "revit-bim"],
    postSlugs: ["smart-quantity-takeoff-excel", "dynamo-revit-office-automation"],
    externalRef: {
      labelFa: "استاندارد بین‌المللی اندازه‌گیری ساخت ICMS / RICS NRM",
      labelEn: "RICS New Rules of Measurement (NRM)",
      url: "https://www.rics.org/profession-standards/rics-standards-and-guidance/sector-standards/construction-standards/nrm",
    },
  },
  {
    slug: "dfma-digital-fabrication",
    category: "computational",
    termFa: "طراحی برای ساخت و مونتاژ (DFMA)",
    termEn: "Design for Manufacture & Assembly (DFMA)",
    shortFa: "آماده‌سازی هندسه قطعات معماری با در نظر گرفتن عرض مته CNC، تلورانس مونتاژ، چیدمان بهینه ورق (Nesting) و شماره‌گذاری کارگاهی.",
    shortEn: "Rationalizing complex architectural assemblies for CNC, laser cutting, kerf tolerances, sheet nesting, and tagged field assembly.",
    bodyFa: [
      "بدون در نظر گرفتن قوانین DFMA در مرحله مدلسازی پارامتریک، بسیاری از قطعات نما یا سازه‌های چوبی پیچیده در کارخانه غیرقابل‌ساخت یا بسیار گران‌قیمت می‌شوند.",
    ],
    bodyEn: [
      "Incorporating sheet nesting, toolpath offsets, and bolted joinery clearances early in Rhino and Grasshopper turns complex forms into buildable kit-of-parts.",
    ],
    patternsFa: ["DFMA", "ساخت دیجیتال", "CNC"],
    patternsEn: ["DFMA", "digital fabrication", "CNC"],
    courseSlugs: ["rhino-nurbs", "grasshopper-parametric"],
    postSlugs: ["rhino-nurbs-visualarq-fabrication", "grasshopper-facade-patterns"],
    externalRef: {
      labelFa: "چارچوب DFMA در راهنمای طراحی و ساخت RIBA",
      labelEn: "RIBA — Design for Manufacture & Assembly (DfMA) Overlay",
      url: "https://www.architecture.com/knowledge-and-resources/resources-landing-page/riba-plan-of-work",
    },
  },
  {
    slug: "architectural-post-production",
    category: "rendering",
    termFa: "پست‌پروداکشن و شیت‌بندی معماری",
    termEn: "Architectural Post-Production & Presentation Boards",
    shortFa: "ترکیب لایه‌های رندر (EXR، Z-Depth، Cryptomatte)، تنظیم نور، بافت‌گذاری غیرمخرب و چیدمان گرافیکی شیت‌های ارائه مسابقات.",
    shortEn: "Non-destructive 32-bit pass compositing, atmospheric depth grading, entourage scaling, and competition board layout.",
    bodyFa: [
      "پست‌پروداکشن حرفه‌ای در Photoshop یا کامپوزیتور Blender با استفاده از لایه‌های Cryptomatte و Mist Pass انجام می‌شود تا در چند ثانیه بتوان روشنایی، کنتراست و بافت آسمان را بدون خراب کردن کیفیت تصویر اصلاح کرد.",
    ],
    bodyEn: [
      "Using EXR Cryptomatte masks and Mist passes allows lossless lighting tweaks and cohesive graphic storytelling on architectural competition sheets.",
    ],
    patternsFa: ["پست‌پروداکشن", "شیت‌بندی", "Cryptomatte"],
    patternsEn: ["post-production", "Post-Production", "Cryptomatte"],
    courseSlugs: ["photoshop-architecture", "blender-architecture"],
    postSlugs: ["photoshop-architectural-postproduction-boards", "blender-open-source-architecture-pipeline"],
    externalRef: {
      labelFa: "مستندات ابزارهای غیرمخرب Adobe Photoshop",
      labelEn: "Adobe Photoshop — Adjustment Layers & Masking Guide",
      url: "https://helpx.adobe.com/photoshop/using/adjustment-and-fill-layers.html",
    },
  },
];

export const GLOSSARY_BY_SLUG = Object.fromEntries(
  ARCHITECTURE_GLOSSARY.map((t) => [t.slug, t]),
) as Record<string, GlossaryTerm>;

export function getGlossaryTermsForCourse(courseSlug: string): GlossaryTerm[] {
  return ARCHITECTURE_GLOSSARY.filter((t) => t.courseSlugs.includes(courseSlug));
}

export function getGlossaryTermsForPost(postSlug: string): GlossaryTerm[] {
  return ARCHITECTURE_GLOSSARY.filter((t) => t.postSlugs.includes(postSlug));
}
