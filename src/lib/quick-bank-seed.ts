export type QuickBankDomain = "TOOLS" | "MATERIALS" | "STANDARDS" | "LAWS" | "INNOVATIONS";
export type QuickBankSourceKind = "GITHUB" | "RSS" | "PORTAL" | "IR_REGISTRY";
export type QuickBankPricingModel = "FREE" | "OPEN_SOURCE" | "FREEMIUM" | "PAID" | "OFFICIAL";
export type IranAvailabilityStatus = "AVAILABLE" | "LIMITED_IMPORT" | "NOT_IN_IRAN" | "NA";

export type SeedQuickBankSource = {
  slug: string;
  nameFa: string;
  nameEn: string;
  url: string;
  feedUrl?: string;
  githubRepo?: string;
  kind: QuickBankSourceKind;
  domain: QuickBankDomain;
  descriptionFa: string;
  descriptionEn: string;
  cadenceFa: string;
  cadenceEn: string;
  syncEnabled: boolean;
  sortOrder: number;
};

export type SeedQuickBankItem = {
  slug: string;
  section: QuickBankDomain;
  categoryFa: string;
  categoryEn: string;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  relatedSoftware: string;
  relatedSoftwareEn: string;
  isStandalone: boolean;
  pricingModel: QuickBankPricingModel;
  priceNoteFa: string;
  priceNoteEn: string;
  versionOrRelease?: string;
  sourceName: string;
  sourceUrl: string;
  sourceSlug?: string;
  originType: "CURATED" | "GITHUB_SYNC" | "RSS_SYNC" | "ADMIN";
  materialPropertiesFa?: string;
  materialPropertiesEn?: string;
  availableInIran: IranAvailabilityStatus;
  iranMarketNoteFa?: string;
  iranMarketNoteEn?: string;
  supplierNameFa?: string;
  supplierNameEn?: string;
  supplierCityFa?: string;
  supplierCityEn?: string;
  supplierPhone?: string;
  supplierEmail?: string;
  supplierWebsite?: string;
  supplierAddressFa?: string;
  supplierAddressEn?: string;
  highlightsFa: string;
  highlightsEn: string;
  tags: string;
  featured: boolean;
  sortOrder: number;
};

export const SEED_QUICK_BANK_SOURCES: readonly SeedQuickBankSource[] = [
  {
    slug: "github-ifcopenshell-bonsai",
    nameFa: "IfcOpenShell / Bonsai (گیت‌هاب)",
    nameEn: "IfcOpenShell / Bonsai (GitHub)",
    url: "https://github.com/IfcOpenShell/IfcOpenShell",
    githubRepo: "IfcOpenShell/IfcOpenShell",
    kind: "GITHUB",
    domain: "TOOLS",
    descriptionFa:
      "مخزن مرجع موتور متن‌باز IFC و افزونه Bonsai (BlenderBIM سابق) برای مدل‌سازی بومی OpenBIM، شیت‌بندی و اعتبارسنجی IDS در بلندر.",
    descriptionEn:
      "Core open-source IFC engine and Bonsai add-on for native OpenBIM authoring, construction sheets, and IDS validation in Blender.",
    cadenceFa: "همگام‌سازی زنده GitHub API",
    cadenceEn: "Live GitHub API sync",
    syncEnabled: true,
    sortOrder: 1,
  },
  {
    slug: "github-speckle-systems",
    nameFa: "Speckle Systems Connectors (گیت‌هاب)",
    nameEn: "Speckle Systems Connectors (GitHub)",
    url: "https://github.com/specklesystems/speckle-sharp",
    githubRepo: "specklesystems/speckle-sharp",
    kind: "GITHUB",
    domain: "TOOLS",
    descriptionFa:
      "پلتفرم متن‌باز تبادل زنده مدل و داده بین Revit، Rhino، Grasshopper، Blender و AutoCAD با تاریخچه نسخه‌ها و وب‌ویوئر.",
    descriptionEn:
      "Open-source AEC data hub connecting Revit, Rhino, Grasshopper, Blender, and AutoCAD with live branching and web model viewing.",
    cadenceFa: "همگام‌سازی زنده GitHub API",
    cadenceEn: "Live GitHub API sync",
    syncEnabled: true,
    sortOrder: 2,
  },
  {
    slug: "github-pyrevit",
    nameFa: "pyRevit Labs (گیت‌هاب)",
    nameEn: "pyRevit Labs (GitHub)",
    url: "https://github.com/pyrevitlabs/pyRevit",
    githubRepo: "pyrevitlabs/pyRevit",
    kind: "GITHUB",
    domain: "TOOLS",
    descriptionFa:
      "محیط توسعه سریع ابزارهای Python/C# برای Autodesk Revit؛ شامل ده‌ها ابزار آماده شیت‌بندی، متره، کنترل کیفیت و اتوماسیون.",
    descriptionEn:
      "Rapid Python/C# add-in framework for Autodesk Revit packed with production sheet, QA/QC, and model automation utilities.",
    cadenceFa: "همگام‌سازی زنده GitHub API",
    cadenceEn: "Live GitHub API sync",
    syncEnabled: true,
    sortOrder: 3,
  },
  {
    slug: "github-ladybug-tools",
    nameFa: "Ladybug Tools (گیت‌هاب)",
    nameEn: "Ladybug Tools (GitHub)",
    url: "https://github.com/ladybug-tools/ladybug-grasshopper",
    githubRepo: "ladybug-tools/ladybug-grasshopper",
    kind: "GITHUB",
    domain: "TOOLS",
    descriptionFa:
      "مجموعه ابزارهای متن‌باز تحلیل تابش خورشید، نور روز، آسایش حرارتی و شبیه‌سازی انرژی متصل به EnergyPlus و Radiance.",
    descriptionEn:
      "Open-source environmental design suite for solar radiation, daylighting, and EnergyPlus/Radiance building simulation.",
    cadenceFa: "همگام‌سازی زنده GitHub API",
    cadenceEn: "Live GitHub API sync",
    syncEnabled: true,
    sortOrder: 4,
  },
  {
    slug: "github-blendergis",
    nameFa: "BlenderGIS (گیت‌هاب)",
    nameEn: "BlenderGIS (GitHub)",
    url: "https://github.com/domlysz/BlenderGIS",
    githubRepo: "domlysz/BlenderGIS",
    kind: "GITHUB",
    domain: "TOOLS",
    descriptionFa:
      "ابزار دریافت مستقیم نقشه‌های توپوگرافی DEM، داده‌های OpenStreetMap و تصاویر ماهواره‌ای زمین‌مرجع داخل محیط Blender.",
    descriptionEn:
      "Direct import of georeferenced DEM terrain, OpenStreetMap buildings, and satellite imagery into Blender.",
    cadenceFa: "همگام‌سازی زنده GitHub API",
    cadenceEn: "Live GitHub API sync",
    syncEnabled: true,
    sortOrder: 5,
  },
  {
    slug: "github-comfyui",
    nameFa: "ComfyUI — پایپ‌لاین AI معماری (گیت‌هاب)",
    nameEn: "ComfyUI — Node AI Engine (GitHub)",
    url: "https://github.com/comfyanonymous/ComfyUI",
    githubRepo: "comfyanonymous/ComfyUI",
    kind: "GITHUB",
    domain: "TOOLS",
    descriptionFa:
      "قدرتمندترین رابط گرهی متن‌باز برای اجرای محلی مدل‌های AI تصویرساز، ControlNet عمق/خطوط و رندرینگ کانسپت معماری.",
    descriptionEn:
      "Node-based open-source generative AI workflow engine widely adopted for ControlNet architectural visualization.",
    cadenceFa: "همگام‌سازی زنده GitHub API",
    cadenceEn: "Live GitHub API sync",
    syncEnabled: true,
    sortOrder: 6,
  },
  {
    slug: "food4rhino-portal",
    nameFa: "Food4Rhino — مرجع پلاگین‌های Rhino & Grasshopper",
    nameEn: "Food4Rhino — Official McNeel Plugin Hub",
    url: "https://www.food4rhino.com/",
    feedUrl: "https://www.food4rhino.com/rss.xml",
    kind: "RSS",
    domain: "TOOLS",
    descriptionFa:
      "مخزن رسمی McNeel برای کشف افزونه‌های جدید راینو و گرس‌هاپر در حوزه‌های پارامتریک، بهینه‌سازی سازه، CNC و رندرینگ.",
    descriptionEn:
      "Official McNeel app directory for Rhino & Grasshopper plugins spanning parametric geometry, structural analysis, and fabrication.",
    cadenceFa: "پایش RSS و بروزرسانی دوره‌ای",
    cadenceEn: "RSS feed & periodic refresh",
    syncEnabled: true,
    sortOrder: 7,
  },
  {
    slug: "blender-extensions",
    nameFa: "Blender Extensions — مخزن رسمی افزونه‌های بلندر",
    nameEn: "Blender Extensions Official Repository",
    url: "https://extensions.blender.org/",
    kind: "PORTAL",
    domain: "TOOLS",
    descriptionFa:
      "پایگاه رسمی انتشار Add-onها و تم‌های تاییدشده Blender 4.2+ با نصب یک‌کلیک، بررسی لایسنس و بروزرسانی خودکار.",
    descriptionEn:
      "Official curated repository for Blender 4.2+ add-ons and extensions with verified licensing and in-app updates.",
    cadenceFa: "پایش دوره‌ای کاتالوگ",
    cadenceEn: "Periodic catalog review",
    syncEnabled: true,
    sortOrder: 8,
  },
  {
    slug: "materialdistrict",
    nameFa: "MaterialDistrict — پایگاه جهانی مصالح نوین",
    nameEn: "MaterialDistrict — Global Innovative Materials",
    url: "https://materialdistrict.com/",
    kind: "PORTAL",
    domain: "MATERIALS",
    descriptionFa:
      "معتبرترین مرجع بین‌المللی معرفی متریال‌های جدید معماری، مصالح زیستی، کامپوزیت‌های نما، عایق‌های نانو و سطوح هوشمند.",
    descriptionEn:
      "Leading global index for innovative architectural materials, bio-based composites, acoustic panels, and smart facades.",
    cadenceFa: "پایش دوره‌ای پرتال + تطبیق با بازار ایران",
    cadenceEn: "Portal heartbeat + Iran market check",
    syncEnabled: true,
    sortOrder: 9,
  },
  {
    slug: "archdaily-materials",
    nameFa: "ArchDaily Materials & Catalogs",
    nameEn: "ArchDaily Materials & Building Products",
    url: "https://www.archdaily.com/materials",
    kind: "PORTAL",
    domain: "MATERIALS",
    descriptionFa:
      "کاتالوگ جهانی محصولات و سیستم‌های ساختمانی همراه با کاتالوگ‌های BIM/CAD، جزئیات نصب نما و مشخصات کارخانه‌ای.",
    descriptionEn:
      "Global catalog of architectural systems, cladding assemblies, glazing products, and downloadable BIM objects.",
    cadenceFa: "بروزرسانی هفتگی مصالح شاخص",
    cadenceEn: "Weekly material curation",
    syncEnabled: true,
    sortOrder: 10,
  },
  {
    slug: "bhrc-iran",
    nameFa: "مرکز تحقیقات راه، مسکن و شهرسازی (BHRC)",
    nameEn: "Road, Housing & Urban Development Research Center (BHRC)",
    url: "https://www.bhrc.ac.ir/",
    kind: "IR_REGISTRY",
    domain: "STANDARDS",
    descriptionFa:
      "مرجع رسمی صدور گواهینامه فنی برای مصالح و فناوری‌های نوین ساختمانی در ایران، آزمون‌های حریق نما و استانداردهای عملکردی.",
    descriptionEn:
      "Official Iranian authority issuing Technical Certificates for innovative building materials, facade fire tests, and structural systems.",
    cadenceFa: "پایش ابلاغیه‌ها و فهرست گواهینامه‌های فنی",
    cadenceEn: "Technical certificate registry tracking",
    syncEnabled: false,
    sortOrder: 11,
  },
  {
    slug: "buildingsmart-ids",
    nameFa: "buildingSMART International & IDS (گیت‌هاب)",
    nameEn: "buildingSMART International & IDS (GitHub)",
    url: "https://github.com/buildingSMART/IDS",
    githubRepo: "buildingSMART/IDS",
    kind: "GITHUB",
    domain: "STANDARDS",
    descriptionFa:
      "مخزن رسمی استاندارد جهانی OpenBIM، اسکیمای IFC 4.3 و مشخصات قابل خواندن با ماشین Information Delivery Specification.",
    descriptionEn:
      "Official repository for OpenBIM standards, IFC 4.3 schema governance, and Information Delivery Specification (IDS 1.0).",
    cadenceFa: "همگام‌سازی زنده GitHub API",
    cadenceEn: "Live GitHub API sync",
    syncEnabled: true,
    sortOrder: 12,
  },
  {
    slug: "inbr-iran",
    nameFa: "دفتر مقررات ملی و کنترل ساختمان (INBR)",
    nameEn: "Iran National Building Regulations Office (INBR)",
    url: "https://inbr.ir/",
    kind: "IR_REGISTRY",
    domain: "LAWS",
    descriptionFa:
      "مرجع رسمی انتشار، بازنگری و تفسیر مباحث ۲۲گانه مقررات ملی ساختمان ایران (حریق، معماری، انرژی مبحث ۱۹ و طراحی اجرایی).",
    descriptionEn:
      "Official authority for Iran's 22-volume National Building Regulations covering fire safety, energy efficiency (Code 19), and architectural design.",
    cadenceFa: "پایش ویرایش‌های ابلاغی و اصلاحیه‌ها",
    cadenceEn: "Code revision & circular tracking",
    syncEnabled: false,
    sortOrder: 13,
  },
  {
    slug: "github-awesome-bim-eth",
    nameFa: "Awesome AECO & ETH Digital Fabrication (گیت‌هاب)",
    nameEn: "Awesome AECO & Open Construction Tech (GitHub)",
    url: "https://github.com/awesome-aeco/Awesome-AECO",
    githubRepo: "awesome-aeco/Awesome-AECO",
    kind: "GITHUB",
    domain: "INNOVATIONS",
    descriptionFa:
      "فهرست جامع و زنده متن‌باز ابزارهای نوظهور صنعت ساخت، OpenBIM، رباتیک معماری، دوقلوی دیجیتال و AI/MCP.",
    descriptionEn:
      "Living open-source index tracking emerging AECO tools, OpenBIM, robotic fabrication, digital twins, and AI/MCP integrations.",
    cadenceFa: "همگام‌سازی زنده GitHub API",
    cadenceEn: "Live GitHub API sync",
    syncEnabled: true,
    sortOrder: 14,
  },
];

export const SEED_QUICK_BANK_ITEMS: readonly SeedQuickBankItem[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // 1) TOOLS — ابزارهای جدید معماری، BIM، پارامتریک، رندرینگ و AI
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: "tool-bonsai-blenderbim",
    section: "TOOLS",
    categoryFa: "OpenBIM و مدلسازی IFC",
    categoryEn: "OpenBIM & IFC Authoring",
    titleFa: "افزونه Bonsai (BlenderBIM سابق)",
    titleEn: "Bonsai (formerly BlenderBIM)",
    summaryFa:
      "تبدیل کامل Blender به محیط مدلسازی و شیت‌بندی بومی OpenBIM با پشتیبانی مستقیم از استاندارد IFC 4 و IFC 4.3، کنترل کیفیت IDS و متره خودکار بدون قفل لایسنس.",
    summaryEn:
      "Transforms Blender into a full native OpenBIM authoring environment with direct IFC4/4.3 editing, IDS validation, and construction documentation.",
    relatedSoftware: "Blender 4.2+",
    relatedSoftwareEn: "Blender 4.2+ Add-on",
    isStandalone: false,
    pricingModel: "OPEN_SOURCE",
    priceNoteFa: "کاملاً رایگان و متن‌باز (لایسنس LGPL)",
    priceNoteEn: "100% Free & Open Source (LGPL)",
    versionOrRelease: "v0.8.x (Live GitHub)",
    sourceName: "IfcOpenShell / GitHub",
    sourceUrl: "https://github.com/IfcOpenShell/IfcOpenShell",
    sourceSlug: "github-ifcopenshell-bonsai",
    originType: "GITHUB_SYNC",
    availableInIran: "NA",
    highlightsFa:
      "مدل‌سازی مستقیم روی اسکیمای IFC بدون تبدیل پرخطا\nتولید پلان، مقطع، نما و جدول زمان‌بندی 4D در بلندر\nاعتبارسنجی خودکار فایل با استاندارد buildingSMART IDS 1.0",
    highlightsEn:
      "Native IFC authoring without lossy proprietary translation\nAutomated architectural sheets, sections, and 4D schedules\nBuilt-in buildingSMART IDS 1.0 compliance validation",
    tags: "blender,bim,ifc,openbim,bonsai,free,opensource",
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "tool-speckle-connectors",
    section: "TOOLS",
    categoryFa: "تبادل داده و همکاری بین‌نرم‌افزاری",
    categoryEn: "Interoperability & Data Sync",
    titleFa: "اکوسیستم Speckle v3 (پل Revit ↔ Rhino ↔ Blender)",
    titleEn: "Speckle v3 AEC Connectors",
    summaryFa:
      "ارسال و همگام‌سازی زنده هندسه و پارامترهای مدل بین Revit، Rhino، Grasshopper، Blender و Power BI با کنترل نسخه (Branch/Commit) و بررسی آنلاین مدل.",
    summaryEn:
      "Real-time model and parameter streaming across Revit, Rhino, Grasshopper, Blender, and Power BI with branching and web review.",
    relatedSoftware: "Blender · Revit · Rhino · Grasshopper · AutoCAD",
    relatedSoftwareEn: "Blender · Revit · Rhino · Grasshopper",
    isStandalone: false,
    pricingModel: "FREEMIUM",
    priceNoteFa: "کانکتورها و سرور متن‌باز رایگان · کلود سازمانی پولی",
    priceNoteEn: "Open-source core & connectors Free · Cloud Pro paid",
    versionOrRelease: "v2.20+ / v3 Next-Gen",
    sourceName: "Speckle Systems / GitHub",
    sourceUrl: "https://github.com/specklesystems/speckle-sharp",
    sourceSlug: "github-speckle-systems",
    originType: "GITHUB_SYNC",
    availableInIran: "NA",
    highlightsFa:
      "حذف ارسال دستی فایل‌های سنگین RVT و FBX بین تیم طراحی و BIM\nامکان میزبانی اختصاصی سرور داخل دفتر (Self-Hosted)\nمقایسه تغییرات دو نسخه مدل به‌صورت بصری در مرورگر",
    highlightsEn:
      "Eliminates manual file exports between concept and BIM teams\nSupports self-hosted deployment on private studio servers\nVisual 3D diffing between model revisions directly in browser",
    tags: "speckle,revit,rhino,blender,grasshopper,sync,collaboration",
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "tool-pyrevit",
    section: "TOOLS",
    categoryFa: "اتوماسیون BIM و اسکریپت‌نویسی",
    categoryEn: "BIM Automation & Scripting",
    titleFa: "مجموعه ابزار و فریم‌ورک pyRevit",
    titleEn: "pyRevit Rapid Add-in Suite",
    summaryFa:
      "پرمخاطب‌ترین ابزار متن‌باز برای افزایش سرعت نقشه‌کشی، نام‌گذاری دسته‌ای شیت‌ها، شماره‌گذاری خودکار اتاق‌ها، کپی استاندارد View و توسعه دکمه‌های اختصاصی Revit با Python.",
    summaryEn:
      "Industry-standard open-source suite for batch sheet renumbering, QA sweeps, view templates, and custom Python tools inside Revit.",
    relatedSoftware: "Autodesk Revit",
    relatedSoftwareEn: "Autodesk Revit Add-in",
    isStandalone: false,
    pricingModel: "OPEN_SOURCE",
    priceNoteFa: "رایگان و متن‌باز",
    priceNoteEn: "Free & Open Source",
    versionOrRelease: "v5.0+ WIP",
    sourceName: "pyRevit Labs / GitHub",
    sourceUrl: "https://github.com/pyrevitlabs/pyRevit",
    sourceSlug: "github-pyrevit",
    originType: "GITHUB_SYNC",
    availableInIran: "NA",
    highlightsFa:
      "ابزارهای آماده Wipe/Purge، مقایسه View و تغییر نام دسته‌ای\nساخت نوار ابزار اختصاصی دفتر معماری تنها با فایل‌های Python\nصرفه‌جویی ۳۰ تا ۵۰ درصدی زمان تیم در شیت‌بندی فاز ۲",
    highlightsEn:
      "Ready-to-use batch renaming, sheet matching, and model cleanup tools\nCreate custom office ribbon tabs purely with Python scripts\nCuts repetitive Phase-2 documentation time dramatically",
    tags: "revit,pyrevit,python,automation,bim,phase2",
    featured: true,
    sortOrder: 3,
  },
  {
    slug: "tool-ladybug-honeybee",
    section: "TOOLS",
    categoryFa: "تحلیل اقلیم، نور و انرژی",
    categoryEn: "Climate, Daylight & Energy Simulation",
    titleFa: "پلتفرم Ladybug & Honeybee Tools",
    titleEn: "Ladybug & Honeybee Environmental Suite",
    summaryFa:
      "تحلیل دقیق تابش خورشید روی پوسته نما، سایه‌اندازی، آسایش حرارتی و انطباق با مبحث ۱۹ مقررات ملی ساختمان مستقیماً درون راینو و گرس‌هاپر.",
    summaryEn:
      "Validates facade solar gain, daylight autonomy, thermal comfort, and energy loads inside Rhino and Grasshopper.",
    relatedSoftware: "Rhino · Grasshopper · Blender",
    relatedSoftwareEn: "Rhino · Grasshopper · Blender",
    isStandalone: false,
    pricingModel: "OPEN_SOURCE",
    priceNoteFa: "رایگان و متن‌باز (پلتفرم کلود Pollination پولی)",
    priceNoteEn: "Open Source Free (Pollination cloud optional paid)",
    versionOrRelease: "v1.8+",
    sourceName: "Ladybug Tools / GitHub",
    sourceUrl: "https://github.com/ladybug-tools/ladybug-grasshopper",
    sourceSlug: "github-ladybug-tools",
    originType: "GITHUB_SYNC",
    availableInIran: "NA",
    highlightsFa:
      "استفاده از فایل‌های آب‌وهوای EPW شهرهای ایران (تهران، اصفهان، شیراز، دامغان)\nمحاسبه بهینه زاویه سایه‌بان و عمق شیدر نما پیش از ساخت\nاتصال معتبر به موتورهای علمی EnergyPlus و Radiance",
    highlightsEn:
      "Supports real EPW weather files for Iranian & global cities\nOptimizes louver angles and shading depth before fabrication\nValidated against EnergyPlus and Radiance physics engines",
    tags: "ladybug,honeybee,grasshopper,rhino,energy,climate,mabhase19",
    featured: false,
    sortOrder: 4,
  },
  {
    slug: "tool-blendergis",
    section: "TOOLS",
    categoryFa: "سایت‌آنالیز و نقشه شهری",
    categoryEn: "Site Analysis & Urban GIS",
    titleFa: "افزونه BlenderGIS",
    titleEn: "BlenderGIS Urban Terrain Importer",
    summaryFa:
      "دریافت مستقیم توده ساختمان‌های پیرامون سایت پروژه از OpenStreetMap، مدل سه‌بعدی توپوگرافی ارتفاعی و تصویر هوایی برای رندر سایت‌پلان.",
    summaryEn:
      "Pulls surrounding urban massing from OpenStreetMap, SRTM elevation terrain, and satellite rasters directly into Blender.",
    relatedSoftware: "Blender",
    relatedSoftwareEn: "Blender Add-on",
    isStandalone: false,
    pricingModel: "OPEN_SOURCE",
    priceNoteFa: "کاملاً رایگان و متن‌باز",
    priceNoteEn: "100% Free & Open Source",
    versionOrRelease: "v2.2.x",
    sourceName: "BlenderGIS / GitHub",
    sourceUrl: "https://github.com/domlysz/BlenderGIS",
    sourceSlug: "github-blendergis",
    originType: "GITHUB_SYNC",
    availableInIran: "NA",
    highlightsFa:
      "ساخت سریع مدل زمینه همسایگی پروژه در چند دقیقه\nپشتیبانی از Shapefile و GeoTIFF برای پروژه‌های شهرسازی و ویلاهای کوهستانی\nخروجی آماده تحلیل دید، منظر و سایه‌اندازی شهری",
    highlightsEn:
      "Builds accurate neighborhood context massing in minutes\nImports Shapefiles and GeoTIFF topography cleanly\nIdeal for site view-corridor and urban shadow studies",
    tags: "blender,gis,topography,site,osm,mapping",
    featured: false,
    sortOrder: 5,
  },
  {
    slug: "tool-d5-render",
    section: "TOOLS",
    categoryFa: "رندرینگ لحظه‌ای و AI",
    categoryEn: "Real-Time Raytracing & AI",
    titleFa: "موتور رندر D5 Render 2.9+",
    titleEn: "D5 Render 2.9+ Studio",
    summaryFa:
      "موتور رندر بلادرنگ مبتنی بر Path Tracing با همگام‌سازی زنده (LiveSync) با Blender، Revit، Rhino و SketchUp همراه با کتابخانه غنی متریال و دستیار AI نورپردازی.",
    summaryEn:
      "Real-time GPU path tracer featuring LiveSync with Blender, Revit, Rhino, and SketchUp plus AI atmosphere & PBR tools.",
    relatedSoftware: "نرم‌افزار مستقل + LiveSync (Blender / Revit / Rhino / SketchUp)",
    relatedSoftwareEn: "Standalone + LiveSync Plugins",
    isStandalone: true,
    pricingModel: "FREEMIUM",
    priceNoteFa: "نسخه Community رایگان · نسخه Pro اشتراکی (حدود ۳۰ دلار/ماه)",
    priceNoteEn: "Community edition Free · Pro ~$30/month",
    versionOrRelease: "v2.9+",
    sourceName: "D5 Render Official",
    sourceUrl: "https://www.d5render.com/",
    originType: "CURATED",
    availableInIran: "NA",
    highlightsFa:
      "تولید رندر 4K و انیمیشن معمارانه در چند ثانیه با GPU\nساخت خودکار نقشه‌های PBR از عکس با ابزار AI Material Snap\nنسخه رایگان بدون واترمارک روی رندرهای استاتیک و انیمیشن پایه",
    highlightsEn:
      "Produces 4K architectural stills and films in seconds\nAI-assisted PBR texture generation and atmosphere matching\nGenerous free tier without image watermarks",
    tags: "d5render,render,realtime,ai,blender,revit,sketchup,standalone",
    featured: true,
    sortOrder: 6,
  },
  {
    slug: "tool-comfyui-arch",
    section: "TOOLS",
    categoryFa: "هوش مصنوعی مولد معماری",
    categoryEn: "Generative Architectural AI",
    titleFa: "پایپ‌لاین ComfyUI + ControlNet معماری",
    titleEn: "ComfyUI + ControlNet Architectural Node Pipeline",
    summaryFa:
      "اجرای کاملاً بومی و بدون محدودیت هوش مصنوعی روی کارت گرافیک دفتر برای تبدیل اسکیس، مدل حجمی ساده یا Viewport بلندر به رندرهای متعدد با حفظ ۱۰۰٪ هندسه پلان و نما.",
    summaryEn:
      "Local GPU node-graph workflow turning rough sketches or Blender/Rhino viewports into geometry-locked architectural concepts.",
    relatedSoftware: "نرم‌افزار مستقل + پل Blender / Rhino",
    relatedSoftwareEn: "Standalone + Blender/Rhino Bridge",
    isStandalone: true,
    pricingModel: "OPEN_SOURCE",
    priceNoteFa: "رایگان و متن‌باز (اجرای آفلاین روی سیستم دفتر)",
    priceNoteEn: "Free & Open Source (Local Execution)",
    versionOrRelease: "Latest Core",
    sourceName: "ComfyUI / GitHub",
    sourceUrl: "https://github.com/comfyanonymous/ComfyUI",
    sourceSlug: "github-comfyui",
    originType: "GITHUB_SYNC",
    availableInIran: "NA",
    highlightsFa:
      "حفظ دقیق تناسبات نما و بازشوها با Canny و Depth ControlNet\nقابلیت ساخت گردش‌کار اختصاصی دفتر و اشتراک‌گذاری فایل JSON با تیم\nبدون نیاز به اشتراک دلاری و با حفظ محرمانگی پروژه‌های کارفرما",
    highlightsEn:
      "Preserves exact facade geometry via Depth & Canny ControlNet\nShareable JSON workflows tailored to office visual language\nZero cloud fees and full client project confidentiality",
    tags: "comfyui,ai,controlnet,render,concept,blender,standalone",
    featured: false,
    sortOrder: 7,
  },
  {
    slug: "tool-rhino-inside-revit",
    section: "TOOLS",
    categoryFa: "پل پارامتریک و BIM",
    categoryEn: "Parametric-to-BIM Bridge",
    titleFa: "فناوری Rhino.Inside.Revit",
    titleEn: "Rhino.Inside.Revit",
    summaryFa:
      "اجرای کامل Rhino 8 و Grasshopper مستقیماً درون حافظه Autodesk Revit برای تبدیل مستقیم فرم‌های پیچیده نما و سقف پارامتریک به فمیلی‌ها و المان‌های بومی BIM.",
    summaryEn:
      "Embeds Rhino 8 & Grasshopper directly inside Revit memory to stream parametric surfaces into native Revit families and BIM walls.",
    relatedSoftware: "Rhino 8 داخل Autodesk Revit",
    relatedSoftwareEn: "Rhino 8 inside Autodesk Revit",
    isStandalone: false,
    pricingModel: "FREEMIUM",
    priceNoteFa: "افزونه رایگان (نیازمند لایسنس Rhino 8)",
    priceNoteEn: "Free add-on (Requires Rhino 8 license)",
    versionOrRelease: "v1.x for Rhino 8",
    sourceName: "McNeel / Food4Rhino",
    sourceUrl: "https://www.rhino3d.com/features/rhino-inside-revit/",
    sourceSlug: "food4rhino-portal",
    originType: "CURATED",
    availableInIran: "NA",
    highlightsFa:
      "ساخت خودکار Curtain Panel، Adaptive Component و المان‌های سازه از الگوریتم\nدسترسی مستقیم به دیتابیس Revit بدون فایل واسط IFC/SAT\nاستاندارد طلایی دفاتر معماری برای پروژه‌های با نمای پارامتریک",
    highlightsEn:
      "Generates native Revit Curtain Panels and Adaptive Components\nDirect live API link eliminating SAT/DWG export steps\nStudio standard for bridging algorithmic facades with Phase-2 BIM",
    tags: "rhino,revit,grasshopper,bim,parametric",
    featured: false,
    sortOrder: 8,
  },
  {
    slug: "tool-hypar-generative",
    section: "TOOLS",
    categoryFa: "طراحی مولد پلان و سیستم‌ها",
    categoryEn: "Generative Space & Systems",
    titleFa: "پلتفرم طراحی مولد Hypar",
    titleEn: "Hypar Cloud Design Automation",
    summaryFa:
      "پلتفرم وب‌محور تولید خودکار چیدمان پلان اداری، هسته سازه‌ای، تیغه‌چینی و مسیر تاسیسات بر اساس ضوابط و خروجی مستقیم IFC و Revit.",
    summaryEn:
      "Cloud computational platform automating space planning, structural grids, and MEP layouts with instant IFC/Revit export.",
    relatedSoftware: "نرم‌افزار مستقل ابری + پلاگین Revit",
    relatedSoftwareEn: "Standalone Web + Revit Connector",
    isStandalone: true,
    pricingModel: "FREEMIUM",
    priceNoteFa: "حساب پایه رایگان · پلن سازمانی پولی",
    priceNoteEn: "Free starter tier · Paid Enterprise",
    versionOrRelease: "Cloud Platform 2026",
    sourceName: "Hypar Official",
    sourceUrl: "https://hypar.io/",
    originType: "CURATED",
    availableInIran: "NA",
    highlightsFa:
      "تولید ده‌ها آلترناتیو پلان داخلی و اداری در چند دقیقه\nمحاسبه هم‌زمان متراژ مفید، مساحت نمای شیشه‌ای و برآورد اولیه\nخروجی مستقیم مدل سه‌بعدی IFC و Revit",
    highlightsEn:
      "Generates dozens of code-checked test fits in minutes\nLive net-area, glazing ratio, and quantity metrics\nDirect IFC and Revit export for downstream detailing",
    tags: "hypar,generative,planning,cloud,standalone,bim",
    featured: false,
    sortOrder: 9,
  },
  {
    slug: "tool-testfit-configurator",
    section: "TOOLS",
    categoryFa: "امکان‌سنجی و مطالعات فاز صفر",
    categoryEn: "Feasibility & Massing",
    titleFa: "نرم‌افزار امکان‌سنجی سریع TestFit",
    titleEn: "TestFit Real-Time Feasibility",
    summaryFa:
      "ابزار تخصصی مطالعات امکان‌سنجی پروژه‌های مسکونی، پارکینگ و تجاری با محاسبه لحظه‌ای سطح اشغال، تعداد پارکینگ، تراکم و چیدمان تیپ واحدها.",
    summaryEn:
      "Real-time building configurator automating unit mix, structured parking stalls, FAR, and site yield feasibility studies.",
    relatedSoftware: "نرم‌افزار مستقل (خروجی Revit / SketchUp / CAD)",
    relatedSoftwareEn: "Standalone (Exports Revit / CAD / SKP)",
    isStandalone: true,
    pricingModel: "PAID",
    priceNoteFa: "پولی / اشتراک تجاری حرفه‌ای (دارای دموی آزمایشی)",
    priceNoteEn: "Commercial Paid Subscription (Trial available)",
    versionOrRelease: "v4.x",
    sourceName: "TestFit Official",
    sourceUrl: "https://www.testfit.io/",
    originType: "CURATED",
    availableInIran: "NA",
    highlightsFa:
      "کاهش زمان مطالعات توجیهی فاز صفر از چند هفته به چند ساعت\nچیدمان خودکار رامپ، پارکینگ ستون‌گذاری‌شده و کریدورهای فرار\nمناسب برای جلسات مشترک معمار و سرمایه‌گذار",
    highlightsEn:
      "Compresses Phase-0 feasibility studies from weeks to hours\nSolves parking stalls, structural bays, and unit efficiency live\nBuilt for architect-developer feasibility reviews",
    tags: "testfit,feasibility,massing,parking,standalone,paid",
    featured: false,
    sortOrder: 10,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 2) MATERIALS — مصالح نوین جهانی + وضعیت بازار ایران و اطلاعات تأمین‌کننده
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: "mat-gfrc-parametric-facade",
    section: "MATERIALS",
    categoryFa: "نمای خشک، پیش‌ساخته و پارامتریک",
    categoryEn: "Lightweight Architectural Cladding",
    titleFa: "پنل‌های نمای بتن الیافی GFRC / UHPC نسل جدید",
    titleEn: "Architectural GFRC & UHPC Thin-Shell Facade Panels",
    summaryFa:
      "نسل جدید پنل‌های نازک بتن مسلح به الیاف شیشه مقاوم به قلیا (AR-Glass) با وزن یک‌سوم بتن معمولی، قابلیت قالب‌گیری پارامتریک CNC و نصب خشک روی شاسی فلزی.",
    summaryEn:
      "Thin-profile alkali-resistant glass-fiber reinforced concrete panels delivering 1/3 the dead load of precast concrete with CNC moldability.",
    relatedSoftware: "Rhino / Grasshopper · Revit (شاپ‌دراوینگ CNC و زیرسازی)",
    relatedSoftwareEn: "Rhino / Grasshopper · Revit Shop Drawings",
    isStandalone: false,
    pricingModel: "OFFICIAL",
    priceNoteFa: "تولید داخلی و پروژه‌ای (برآورد بر اساس مترمربع و پیچیدگی قالب)",
    priceNoteEn: "Domestic fabrication priced per m² & mold complexity",
    versionOrRelease: "استاندارد ASTM C947 · نصب خشک",
    sourceName: "MaterialDistrict · تاییدیه BHRC",
    sourceUrl: "https://materialdistrict.com/",
    sourceSlug: "materialdistrict",
    originType: "CURATED",
    materialPropertiesFa:
      "ضخامت پوسته: 15–25 میلی‌متر | وزن مخصوص: 1850–2100 kg/m³ | مقاومت خمشی: > 18 MPa | کلاس حریق: A1 غیرقابل اشتعال | جذب آب: زیر 4% (آبگریز)",
    materialPropertiesEn:
      "Shell thickness: 15–25 mm | Density: 1850–2100 kg/m³ | Flexural strength: > 18 MPa | Fire class: A1 Non-combustible | Water absorption: < 4%",
    availableInIran: "AVAILABLE",
    iranMarketNoteFa:
      "این مصالح به‌طور کامل در ایران بومی‌سازی و تولید صنعتی می‌شود و برای پروژه‌های نمای خشک پارامتریک و کلاسیک با شاسی‌کشی استاندارد قابل سفارش است.",
    iranMarketNoteEn:
      "Fully manufactured domestically in Iran across multiple certified architectural precast factories for ventilated facade projects.",
    supplierNameFa: "شرکت ایناب (تهران) · واحد GFRC عمران و مسکن اصفهان (پارس‌نما تک آیریک)",
    supplierNameEn: "Inab Co. (Tehran) · Pars Nama Tak Ayrik / Esfahan GFRC",
    supplierCityFa: "تهران و اصفهان (ارسال سراسری)",
    supplierCityEn: "Tehran & Isfahan (Nationwide)",
    supplierPhone: "021-88502230 · 09913377500 · 031-45245694",
    supplierEmail: "info@inabco.ir",
    supplierWebsite: "https://inabco.ir",
    supplierAddressFa: "تهران (دفتر مرکزی ایناب) · اصفهان، شاهین‌شهر (کارخانه پارس‌نما تک آیریک: 09134718553)",
    supplierAddressEn: "Tehran (Inab HQ) · Isfahan, Shahin Shahr (Plant: +98-31-45245694)",
    highlightsFa:
      "حذف خطرات سقوط سنگ نما در زلزله با سیستم اتصال خشک (Dry-Fix)\nسازگار با قالب‌های فومی و چوبی تراش CNC از مدل Grasshopper\nدارای نمونه پروژه‌های اجراشده و کنترل کیفی مطابق ضوابط BHRC",
    highlightsEn:
      "Dry-fix anchorage eliminates seismic stone-drop hazards\nIdeal for CNC-milled molds exported from Grasshopper\nProven local track record compliant with BHRC facade rules",
    tags: "gfrc,uhpc,facade,cladding,parametric,iran,available,material",
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "mat-nano-facade-insulation",
    section: "MATERIALS",
    categoryFa: "عایق‌های نانو حرارتی و رطوبتی",
    categoryEn: "Nano Thermal & Waterproof Coatings",
    titleFa: "نانوعایق الاستومری و پوشش‌های آبگریز سرامیکی نما",
    titleEn: "Nano Ceramic Thermal & Hydrophobic Facade Coatings",
    summaryFa:
      "عایق‌های مایع پایه نانوسیلیکا و میکروسفرهای سرامیکی توخالی که با ضخامت کمتر از ۲ میلی‌متر موجب بازتابش تابش خورشیدی، کاهش پل حرارتی جداره و آب‌بندی کامل نما می‌شوند.",
    summaryEn:
      "Ultra-thin elastomeric nano-silica & ceramic microsphere coatings providing solar reflectance, thermal bridging reduction, and breathable waterproofing.",
    relatedSoftware: "محاسبه U-Value مبحث ۱۹ · Revit Thermal Layers",
    relatedSoftwareEn: "Code 19 Energy Calc · Revit Material Layers",
    isStandalone: false,
    pricingModel: "OFFICIAL",
    priceNoteFa: "تولید دانش‌بنیان داخلی (عرضه در بسته‌بندی صنعتی)",
    priceNoteEn: "Domestic knowledge-based industrial production",
    versionOrRelease: "مبحث ۱۹ مقررات ملی · نانومقیاس",
    sourceName: "MaterialDistrict / فناوری نانو ایران",
    sourceUrl: "https://kalimoura.ir/",
    originType: "CURATED",
    materialPropertiesFa:
      "ضخامت اجرا: 0.8–2 میلی‌متر | بازتابش خورشیدی (SRI): تا 88% | انعطاف‌پذیری الاستومری: > 250% | نفوذپذیری بخار آب: تنفس‌پذیر | مقاومت UV: بالا بدون پوسته‌شدن",
    materialPropertiesEn:
      "Dry film: 0.8–2 mm | Solar Reflectance Index: up to 88% | Elongation: > 250% | Vapor permeability: Breathable | UV stability: High",
    availableInIran: "AVAILABLE",
    iranMarketNoteFa:
      "تولید و عرضه مستقیم در ایران توسط شرکت‌های دانش‌بنیان شیمی ساختمان برای نمای سیمانی، آجری، پشت‌بام و آب‌بندی جداره‌های درز انقطاع انجام می‌شود.",
    iranMarketNoteEn:
      "Locally produced and stocked across Iran by certified nano construction chemical manufacturers.",
    supplierNameFa: "گروه صنعتی کالیمورا (تولیدکننده نانوعایق‌های ساختمانی)",
    supplierNameEn: "Kalimoura Industrial Group (Nano Insulation)",
    supplierCityFa: "تهران (پاکدشت) و شبکه نمایندگی سراسری",
    supplierCityEn: "Tehran (Pakdasht) & Nationwide Dealers",
    supplierPhone: "021-28420925 · 09127317947 · 09015631171",
    supplierEmail: "info@kalimoura.ir",
    supplierWebsite: "https://kalimoura.ir",
    supplierAddressFa: "تهران، پاکدشت، کانال آب شمالی، صنایع ۲، پلاک ۴۴",
    supplierAddressEn: "No. 44, Sanaye 2, North Water Canal, Pakdasht, Tehran",
    highlightsFa:
      "کاهش چشمگیر گرمای تابستانی پوسته بدون اشغال فضای مفید نما\nبسیار مناسب برای بهینه‌سازی انرژی ساختمان‌های موجود و نوساز\nاجرای سریع با اسپری ایرلس یا رول روی سطوح بتنی، آجری و سنگی",
    highlightsEn:
      "Reduces facade solar heat gain with minimal thickness\nIdeal for energy retrofits and Code 19 compliance\nSpray or roller application over concrete, brick, and plaster",
    tags: "nano,insulation,waterproof,facade,iran,kalimoura,mabhase19",
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "mat-rockwool-fireproof-panel",
    section: "MATERIALS",
    categoryFa: "جداره‌های عایق و سیستم‌های ضدحریق",
    categoryEn: "Fire-Rated Insulated Facade & Roof Systems",
    titleFa: "پانل ساندویچی هسته پشم‌سنگ نسوز (A1 Fire-Rated)",
    titleEn: "Non-Combustible Rockwool Core Architectural Sandwich Panel",
    summaryFa:
      "پنل‌های پیش‌ساخته جداره و سقف با هسته الیاف بازالتی پشم‌سنگ (جایگزین ایمن فوم‌های پلی‌یورتان اشتعال‌پذیر) مطابق با الزامات سخت‌گیرانه مبحث سوم مقررات ملی.",
    summaryEn:
      "Pre-engineered architectural cladding panels using stone-wool mineral core to achieve Class A1 non-combustibility and acoustic damping.",
    relatedSoftware: "Revit Wall Families · جزئیات فاز ۲ حریق",
    relatedSoftwareEn: "Revit Wall Families · Fire Detailing",
    isStandalone: false,
    pricingModel: "OFFICIAL",
    priceNoteFa: "تولید صنعتی در ایران با ضخامت‌های ۵ تا ۱۵ سانتی‌متر",
    priceNoteEn: "Manufactured locally in 50–150 mm thicknesses",
    versionOrRelease: "مبحث ۳ حریق · استاندارد EN 13501-1",
    sourceName: "BHRC · ضوابط ایمنی حریق",
    sourceUrl: "https://www.bhrc.ac.ir/",
    sourceSlug: "bhrc-iran",
    originType: "CURATED",
    materialPropertiesFa:
      "ضریب هدایت حرارتی λ: 0.036–0.040 W/m·K | واکنش در برابر آتش: کلاس A1 (مقاومت تا 1000°C) | افت صدا: 32–38 dB | دانسیته هسته: 100–120 kg/m³",
    materialPropertiesEn:
      "Thermal conductivity λ: 0.036–0.040 W/m·K | Fire class: A1 (up to 1000°C) | Acoustic Rw: 32–38 dB | Core density: 100–120 kg/m³",
    availableInIran: "AVAILABLE",
    iranMarketNoteFa:
      "به‌صورت گسترده در ایران تولید می‌شود و برای نمای ساختمان‌های بلند، کارخانه‌ها، بیمارستان‌ها و مراکز تجاری دارای تاییدیه حریق مبحث ۳ است.",
    iranMarketNoteEn:
      "Widely manufactured in Iran with full fire-safety acceptance under Code 3 for towers, hospitals, and industrial facilities.",
    supplierNameFa: "مجتمع صنعتی ماموت (البرز/تهران) · آریا بارون توس (سراسری)",
    supplierNameEn: "Mammut Industrial Complex · Aria Baroon Toos",
    supplierCityFa: "تهران / کرج (کردان) و مشهد (ارسال سراسر کشور)",
    supplierCityEn: "Tehran/Alborz & Mashhad (Nationwide)",
    supplierPhone: "021-4500 · 051-36228800",
    supplierWebsite: "https://mammut.ir",
    supplierAddressFa: "بزرگراه کرج-قزوین، پل کردان (ماموت) · نمایندگی‌های رسمی تهران و اصفهان",
    supplierAddressEn: "Kordan Bridge, Karaj-Qazvin Hwy (Mammut)",
    highlightsFa:
      "ایمنی کامل در برابر گسترش عمودی شعله در نماهای مرتفع\nکاهش هم‌زمان مصرف انرژی (مبحث ۱۹) و انتقال صوت (مبحث ۱۸)\nنصب سریع خشک با کاهش بار مرده اسکلت",
    highlightsEn:
      "Stops vertical flame spread on high-rise facades\nMeets both thermal (Code 19) and acoustic (Code 18) targets\nRapid dry erection reducing structural dead weight",
    tags: "rockwool,sandwich panel,fireproof,mabhase3,iran,available,facade",
    featured: false,
    sortOrder: 3,
  },
  {
    slug: "mat-thermowood-cladding",
    section: "MATERIALS",
    categoryFa: "چوب مهندسی و نمای پایدار",
    categoryEn: "Thermally Modified Architectural Timber",
    titleFa: "چوب حرارت‌دیده نمای ساختمان (ThermoWood® Class D)",
    titleEn: "Thermally Modified Timber Cladding (ThermoWood®)",
    summaryFa:
      "چوب فرآوری‌شده با بخار و حرارت ۱۸۵ تا ۲۱۵ درجه سانتی‌گراد بدون مواد شیمیایی سمی، مقاوم در برابر رطوبت، قارچ، حشرات و تغییرات ابعادی برای نما و لوور.",
    summaryEn:
      "Chemical-free steam/heat-modified timber (185–215°C) offering dimensional stability and decay resistance for facades and louvers.",
    relatedSoftware: "Blender / SketchUp PBR · دیتیل زیرسازی نما",
    relatedSoftwareEn: "Blender / SketchUp PBR · Louver Detailing",
    isStandalone: false,
    pricingModel: "OFFICIAL",
    priceNoteFa: "موجود در ایران (وارداتی فنلاند و فرآوری بومی ایرانی)",
    priceNoteEn: "Available in Iran (Finnish imports & local heat-treated)",
    versionOrRelease: "Thermo-D Structural Facade Grade",
    sourceName: "International ThermoWood / بازار چوب نما",
    sourceUrl: "https://materialdistrict.com/",
    sourceSlug: "materialdistrict",
    originType: "CURATED",
    materialPropertiesFa:
      "رطوبت تعادلی: 4–7% | دوام زیستی: کلاس 2 (EN 113) | کاهش هم‌کشیدگی/واکشیدگی: 50–90% | ضخامت رایج نما: 19–26 میلی‌متر",
    materialPropertiesEn:
      "Equilibrium moisture: 4–7% | Durability: Class 2 | Shrinkage/swelling reduction: 50–90% | Standard facade profile: 19–26 mm",
    availableInIran: "AVAILABLE",
    iranMarketNoteFa:
      "هم نسخه‌های وارداتی فنلاندی (Luna/Thermory) و هم خطوط تولید ترموود بومی در شهرک‌های صنعتی تهران و شمال کشور به‌صورت آماده قابل تامین هستند.",
    iranMarketNoteEn:
      "Readily stocked across Iran via both European imports and domestic thermal-modification timber plants.",
    supplierNameFa: "کینگ‌وود (تهران) · ترمووود کیان (تولیدکننده ایرانی)",
    supplierNameEn: "KingWood (Tehran) · Kian ThermoWood",
    supplierCityFa: "تهران (خاوران / غرب تهران) و ارسال به سراسر کشور",
    supplierCityEn: "Tehran (Khavaran) & Nationwide Shipping",
    supplierPhone: "09129361960 · 021-65410305 · 09122489299",
    supplierWebsite: "https://termowoodkian.com",
    supplierAddressFa: "تهران، جاده خاوران، شهرک صنعتی خاوران، سایت چوبفروشان، پلاک ۶۳۱۷",
    supplierAddressEn: "No. 6317, Timber Site, Khavaran Industrial Zone, Tehran",
    highlightsFa:
      "مناسب برای اقلیم‌های خشک و مرطوب با زیرسازی کلیپس مخفی\nتوصیه اکید به اجرای رنگ نانو ضد-UV هر ۲ تا ۳ سال در اقلیم پرآفتاب ایران\nقابل استفاده در نمای خشک، پرگولا، سقف کاذب و دک محوطه",
    highlightsEn:
      "Reliable across dry and humid regions with hidden clip systems\nRequires UV-shield oil maintenance in high-solar Iranian climates\nIdeal for rainscreen cladding, louvers, pergolas, and decks",
    tags: "thermowood,timber,wood,facade,louver,iran,available",
    featured: false,
    sortOrder: 4,
  },
  {
    slug: "mat-bipv-solar-facade",
    section: "MATERIALS",
    categoryFa: "شیشه هوشمند و انرژی خورشیدی یکپارچه",
    categoryEn: "Smart Glazing & BIPV Systems",
    titleFa: "شیشه‌های فتوولتائیک رنگی و نیمه‌شفاف نما (BIPV)",
    titleEn: "Colored & Semi-Transparent BIPV Solar Facade Glass",
    summaryFa:
      "شیشه‌های دوجداره و سه‌جداره نما با لایه مولد برق خورشیدی پنهان (بدون ظاهر صنعتی سلول آبی) که هم نقش شیشه نمای معماری و هم نیروگاه تولید برق ساختمان را ایفا می‌کنند.",
    summaryEn:
      "Architectural laminated/IGU facade glazing integrating concealed photovoltaic cells to turn building envelopes into clean power generators.",
    relatedSoftware: "Ladybug Solar Analysis · Revit Curtain Wall",
    relatedSoftwareEn: "Ladybug Solar Analysis · Revit Curtain Wall",
    isStandalone: false,
    pricingModel: "PAID",
    priceNoteFa: "واردات پروژه‌ای و سفارشی بر اساس ابعاد کرتین‌وال",
    priceNoteEn: "Project-based import priced per custom IGU size",
    versionOrRelease: "IEC 61215 · EN 12600",
    sourceName: "ArchDaily Materials · BIPV EU",
    sourceUrl: "https://www.archdaily.com/materials",
    sourceSlug: "archdaily-materials",
    originType: "CURATED",
    materialPropertiesFa:
      "توان خروجی: 60 تا 180 Wp/m² | ضریب حرارتی U-value: 1.0–1.4 W/m²·K | عبور نور مرئی (VLT): قابل سفارش 10% تا 50% | ایمنی: سکوریت و لمینت استاندارد نما",
    materialPropertiesEn:
      "Peak output: 60–180 Wp/m² | U-value: 1.0–1.4 W/m²·K | Visible transmittance: 10–50% | Safety: Tempered laminated IGU",
    availableInIran: "LIMITED_IMPORT",
    iranMarketNoteFa:
      "تولید انبوه شیشه BIPV رنگی/نیمه‌شفاف معماری در ایران هنوز فراگیر نشده و عمدتاً به‌صورت واردات سفارشی پروژه‌ای از طریق شرکت‌های مجری نمای کرتین‌وال و مهندسی انرژی خورشیدی تامین می‌شود.",
    iranMarketNoteEn:
      "Architectural colored BIPV glass is not yet mass-produced domestically; supplied via custom project import by facade & solar contractors.",
    supplierNameFa: "تامین از طریق مجریان تخصصی کرتین‌وال و انرژی خورشیدی (سفارشی — استعلام تاییدیه BHRC)",
    supplierNameEn: "Custom project procurement via specialized Curtain Wall & Solar EPCs",
    supplierCityFa: "تهران / واردات سفارشی پروژه‌ای",
    supplierCityEn: "Tehran / Custom Project Import",
    supplierWebsite: "https://www.bhrc.ac.ir/",
    supplierAddressFa: "نیازمند هماهنگی مهندسی نما با شاسی‌کشی کرتین‌وال و استعلام گواهینامه فنی مبحث ۱۹",
    supplierAddressEn: "Requires structural IGU engineering and Code 19 compliance review",
    highlightsFa:
      "تبدیل سطوح عمودی بدون استفاده برج‌های اداری و تجاری به تولید برق\nکاهش هم‌زمان بار سرمایشی تابستان به‌عنوان فیلتر تابش (SHGC پایین)\nنیازمند طراحی مسیر سیم‌کشی مخفی درون مولین‌های آلومینیومی در فاز ۲",
    highlightsEn:
      "Harvests solar power across vertical tower facades\nActs simultaneously as solar-control shading (low SHGC)\nRequires concealed mullion conduit detailing in Phase-2",
    tags: "bipv,solar,glass,curtain wall,facade,limited,import",
    featured: true,
    sortOrder: 5,
  },
  {
    slug: "mat-aerogel-blanket",
    section: "MATERIALS",
    categoryFa: "ابرعایق‌های فوق‌نازک نانو",
    categoryEn: "Super-Insulating Aerogel Systems",
    titleFa: "پتو و پنل ابرعایق سیلیکا آئروژل (Silica Aerogel)",
    titleEn: "Silica Aerogel Super-Insulation Blanket",
    summaryFa:
      "کم‌ضخامت‌ترین عایق حرارتی جامد شناخته‌شده در جهان با ۹۰٪ هوای محبوس در ساختار نانومتخلخل؛ عایق‌کاری معادل ۱۰ سانتی‌متر فوم را تنها در ۲ سانتی‌متر فراهم می‌کند.",
    summaryEn:
      "World's lowest-conductivity flexible insulation blanket matching 10 cm of conventional foam in just ~2 cm without sacrificing floor area.",
    relatedSoftware: "محاسبات انرژی مبحث ۱۹ · جزئیات پل حرارتی",
    relatedSoftwareEn: "Code 19 Energy Modeling · Thermal Bridge Details",
    isStandalone: false,
    pricingModel: "PAID",
    priceNoteFa: "هزینه بالا / وارداتی و پروژه‌ای (رول‌های ۱۰ میلی‌متری)",
    priceNoteEn: "Premium imported material (10 mm rolls/boards)",
    versionOrRelease: "ASTM C1728 · Class A1/A2",
    sourceName: "MaterialDistrict",
    sourceUrl: "https://materialdistrict.com/",
    sourceSlug: "materialdistrict",
    originType: "CURATED",
    materialPropertiesFa:
      "ضریب هدایت حرارتی λ: 0.015 W/m·K (پایین‌ترین در کلاس خود) | ضخامت رول: 5 تا 10 میلی‌متر | مقاومت فشاری: بالا در برابر لهیدگی | آبگریز و مقاوم در برابر رطوبت",
    materialPropertiesEn:
      "Thermal conductivity λ: 0.015 W/m·K | Thickness: 5–10 mm | High compressive recovery | Hydrophobic & vapor-open",
    availableInIran: "LIMITED_IMPORT",
    iranMarketNoteFa:
      "آئروژل‌های تجاری ساختمان به‌صورت محدود و عمدتاً وارداتی (بیشتر برای بازسازی بناهای ارزشمند تاریخی، رفع پل حرارتی ستون‌ها و پروژه‌های صنعتی خاص) در ایران یافت می‌شوند.",
    iranMarketNoteEn:
      "Available in Iran via specialized industrial importers; mainly specified for tight thermal bridges and heritage retrofits.",
    supplierNameFa: "عرضه محدود توسط واردکنندگان عایق‌های صنعتی و شرکت‌های فناور نانو",
    supplierNameEn: "Limited import via specialized industrial thermal insulation suppliers",
    supplierCityFa: "تهران (واردات موردی و آزمایشگاهی)",
    supplierCityEn: "Tehran (Project/Industrial Import)",
    supplierWebsite: "https://www.bhrc.ac.ir/",
    supplierAddressFa: "پیشنهاد: برای مصارف عمومی، ترکیب عایق پشم‌سنگ یا نانوکوتینگ داخلی مقرون‌به‌صرفه‌تر است",
    supplierAddressEn: "Note: For standard walls, mineral wool or nano-coatings are more cost-effective locally",
    highlightsFa:
      "ایده‌آل برای حذف پل حرارتی تیرها و ستون‌های بتنی در مبحث ۱۹ بدون کاهش مساحت داخلی\nمقاوم در برابر رطوبت و بدون افت عملکرد حرارتی در طول زمان",
    highlightsEn:
      "Solves concrete column/slab-edge thermal bridges in slim spaces\nHydrophobic performance retains R-value over building lifespan",
    tags: "aerogel,insulation,nano,thermal,limited,mabhase19",
    featured: false,
    sortOrder: 6,
  },
  {
    slug: "mat-translucent-concrete",
    section: "MATERIALS",
    categoryFa: "بتن هوشمند و دکوراتیو",
    categoryEn: "Smart & Optical Concrete",
    titleFa: "بتن نیمه‌شفاف انتقال‌دهنده نور (Translucent Concrete)",
    titleEn: "Optical Fiber Translucent Concrete (LiTraCon-Type)",
    summaryFa:
      "بلوک‌ها و پنل‌های بتنی حاوی ۴ تا ۵ درصد فیبرهای نوری شیشه‌ای موازی که سایه‌روشن و نور طبیعی را بدون کاهش مقاومت فشاری از میان جداره بتنی عبور می‌دهند.",
    summaryEn:
      "Structural-grade concrete embedded with 4–5% parallel glass optical fibers transmitting daylight and silhouettes through solid walls.",
    relatedSoftware: "Blender Light Simulation · دیتیل نورپردازی لابی",
    relatedSoftwareEn: "Blender Light Simulation · Interior Feature Detailing",
    isStandalone: false,
    pricingModel: "PAID",
    priceNoteFa: "سفارشی و دکوراتیو با قیمت هر مترمربع بالا",
    priceNoteEn: "Custom artisanal/industrial panels priced per m²",
    versionOrRelease: "مقاومت فشاری C40+",
    sourceName: "ArchDaily Materials",
    sourceUrl: "https://www.archdaily.com/materials",
    sourceSlug: "archdaily-materials",
    originType: "CURATED",
    materialPropertiesFa:
      "مقاومت فشاری: 45–55 MPa | سهم حجمی فیبر نوری: 4% | دانسیته: 2100–2400 kg/m³ | کاربرد: دیوارهای شاخص لابی، کانتر و پیش‌ساخته نما",
    materialPropertiesEn:
      "Compressive strength: 45–55 MPa | Optical fiber ratio: 4% | Density: 2100–2400 kg/m³ | Use: Feature walls & illuminated partitions",
    availableInIran: "LIMITED_IMPORT",
    iranMarketNoteFa:
      "تولید انبوه کارخانه‌ای در مقیاس گسترده ندارد، اما نمونه‌های سفارشی آن توسط کارگاه‌های بتن تخصصی و شرکت‌های فناور بتن (از جمله واحدهای بتن دکوراتیو دانش‌بنیان) به‌صورت پروژه‌ای ساخته می‌شود.",
    iranMarketNoteEn:
      "Not stocked as mass commodity, though custom architectural panels are fabricated on commission by specialized Iranian concrete workshops.",
    supplierNameFa: "تولید سفارشی توسط شرکت‌های دانش‌بنیان بتن دکوراتیو (نظیر واحدهای پژوهشی و هنری بتن در تهران)",
    supplierNameEn: "Custom fabrication via Iranian architectural precast & R&D concrete studios",
    supplierCityFa: "تهران (ساخت سفارشی پروژه‌ای)",
    supplierCityEn: "Tehran (Bespoke Commission)",
    supplierWebsite: "https://henza.net/",
    supplierAddressFa: "استعلام تولید نمونه‌های بتنی خاص و قطعات پیش‌ساخته سفارشی از طریق تولیدکنندگان دانش‌بنیان بتن",
    supplierAddressEn: "Verify mold lead times and LED backlight depth prior to detailing",
    highlightsFa:
      "ایجاد جلوه‌های نوری منحصربه‌فرد در لابی‌های لوکس، بناهای یادمانی و فضاهای نمایشگاهی\nنیاز به طراحی دسترسی تعمیر منبع نور پشت پنل در نقشه‌های فاز ۲",
    highlightsEn:
      "Dramatic silhouette transmission for lobbies, museums, and monoliths\nRequires serviceable backlight cavity planning in Phase-2 details",
    tags: "concrete,translucent,optical,interior,lobby,limited",
    featured: false,
    sortOrder: 7,
  },
  {
    slug: "mat-mass-timber-bioconcrete",
    section: "MATERIALS",
    categoryFa: "سازه کربن‌منفی و مصالح زیستی آینده",
    categoryEn: "Carbon-Negative & Bio-Engineered Systems",
    titleFa: "چوب مهندسی سازه‌ای CLT و بتن خودترمیم‌شونده باکتریایی",
    titleEn: "Cross-Laminated Mass Timber (CLT) & Bacterial Bio-Concrete",
    summaryFa:
      "دو فناوری پیشران کاهش ردپای کربن در معماری جهان: پانل‌های چندلایه چوب سازه‌ای جایگزین اسکلت بتنی در برج‌ها، و بتن حاوی باکتری‌های فعال‌شونده با رطوبت برای بستن خودکار ترک‌ها.",
    summaryEn:
      "Flagship low-carbon structural materials: engineered Cross-Laminated Timber for multi-story frames and self-healing bio-concrete sealing micro-cracks autonomously.",
    relatedSoftware: "Revit Structural · Grasshopper Timber Grids",
    relatedSoftwareEn: "Revit Structural · Grasshopper Timber Grids",
    isStandalone: false,
    pricingModel: "PAID",
    priceNoteFa: "فناوری بین‌المللی (فاز صنعتی تجاری در اروپا و آمریکای شمالی)",
    priceNoteEn: "Commercial in Europe & North America · Pre-market in Iran",
    versionOrRelease: "Eurocode 5 / EN 16351 (CLT)",
    sourceName: "MaterialDistrict · ETH Zurich",
    sourceUrl: "https://dfab.ch/",
    sourceSlug: "github-awesome-bim-eth",
    originType: "CURATED",
    materialPropertiesFa:
      "نسبت مقاومت به وزن CLT: بسیار بالا (۵ برابر سبک‌تر از بتن مسلح) | کربن ذخیره‌شده: ~0.8 تن CO2 به ازای هر مترمکعب | خودترمیمی Bio-Concrete: بستن ترک تا 0.8 میلی‌متر",
    materialPropertiesEn:
      "CLT weight: ~1/5th of reinforced concrete | Sequestered carbon: ~0.8 t CO2/m³ | Bio-concrete crack healing: up to 0.8 mm",
    availableInIran: "NOT_IN_IRAN",
    iranMarketNoteFa:
      "در حال حاضر سازه کامل CLT کارخانه‌ای و بتن خودترمیم‌شونده تجاری به‌صورت انبوه وارد زنجیره تامین و آیین‌نامه‌های اجرایی بازار ساخت ایران نشده و عمدتاً در سطح پژوهش‌های دانشگاهی و پروژه‌های آزمایشگاهی است.",
    iranMarketNoteEn:
      "Neither industrial structural CLT nor commercial self-healing bio-concrete is widely available in Iran's construction market yet (currently limited to R&D).",
    supplierNameFa: "هنوز در بازار ایران عرضه تجاری نشده است",
    supplierNameEn: "Not yet commercially available in Iran",
    supplierCityFa: "بازار جهانی (اروپا / آمریکای شمالی)",
    supplierCityEn: "Global Market Only (EU / North America)",
    supplierWebsite: "https://materialdistrict.com/",
    highlightsFa:
      "رصد مداوم جهت آمادگی فنی دفاتر برای پروژه‌های بین‌المللی و انتقال فناوری آینده\nجایگزین قابل دسترس فعلی در ایران: تیرچوب‌های مهندسی سبک در دهانه‌های محدود و افزودنی‌های کریستال‌شونده آب‌بند بتن",
    highlightsEn:
      "Tracked continuously for international commissions and future localization\nClosest local alternative in Iran: crystalline waterproofing admixtures & engineered glulam beams",
    tags: "clt,masstimber,bioconcrete,sustainability,carbon,not_in_iran,innovation",
    featured: false,
    sortOrder: 8,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 3) STANDARDS — استانداردهای فنی و مهندسی
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: "std-iso-19650-bep",
    section: "STANDARDS",
    categoryFa: "مدیریت اطلاعات و BIM سازمانی",
    categoryEn: "BIM Information Management",
    titleFa: "استاندارد بین‌المللی ISO 19650 (سری ۱ تا ۵)",
    titleEn: "ISO 19650 BIM Information Management Series",
    summaryFa:
      "چارچوب مرجع جهانی برای مدیریت اطلاعات چرخه عمر ساختمان با BIM شامل تعریف CDE، سند EIR کارفرما، برنامه اجرای BEP و تحویل دوقلوی دیجیتال.",
    summaryEn:
      "Global framework governing BIM Common Data Environments (CDE), Employer's Information Requirements (EIR), BEP, and handover.",
    relatedSoftware: "Revit · Bonsai · Navisworks · BIMcloud / Speckle",
    relatedSoftwareEn: "Revit · Bonsai · Navisworks · Speckle",
    isStandalone: true,
    pricingModel: "PAID",
    priceNoteFa: "متن رسمی استاندارد ISO پولی · راهنمای اجرایی UK BIM Framework رایگان",
    priceNoteEn: "Official ISO text paid · UK BIM Framework guidance Free",
    versionOrRelease: "ISO 19650-1..5",
    sourceName: "buildingSMART / ISO",
    sourceUrl: "https://github.com/buildingSMART/IDS",
    sourceSlug: "buildingsmart-ids",
    originType: "CURATED",
    availableInIran: "NA",
    highlightsFa:
      "الگوی رسمی نام‌گذاری فایل‌ها، کنترل نسخه‌های WIP / Shared / Published\nمرجع تدوین قراردادهای BIM در پروژه‌های بزرگ دفتر نیله",
    highlightsEn:
      "Standardizes WIP / Shared / Published states and file naming\nCore reference for Neeleh Office BIM Execution Plans",
    tags: "iso19650,bim,cde,bep,standard",
    featured: false,
    sortOrder: 1,
  },
  {
    slug: "std-buildingsmart-ifc43-ids",
    section: "STANDARDS",
    categoryFa: "تبادل باز و کنترل کیفیت مدل (OpenBIM)",
    categoryEn: "OpenBIM Schema & Model Auditing",
    titleFa: "استاندارد IFC 4.3 و مشخصات IDS 1.0",
    titleEn: "buildingSMART IFC 4.3 & IDS 1.0 Standard",
    summaryFa:
      "استاندارد XML قابل خواندن با ماشین (Information Delivery Specification) برای بررسی خودکار وجود تمام پارامترهای اجباری، کد مصالح و طبقه‌بندی المان‌ها درون فایل IFC.",
    summaryEn:
      "Machine-readable XML specification enabling automated pass/fail verification of mandatory BIM properties and classifications inside IFC files.",
    relatedSoftware: "Bonsai (BlenderBIM) · Revit IFC Exporter · Archicad",
    relatedSoftwareEn: "Bonsai (BlenderBIM) · Revit · Archicad",
    isStandalone: false,
    pricingModel: "OPEN_SOURCE",
    priceNoteFa: "کاملاً رایگان و استاندارد باز جهانی",
    priceNoteEn: "100% Free Open International Standard",
    versionOrRelease: "IDS v1.0 Official",
    sourceName: "buildingSMART IDS / GitHub",
    sourceUrl: "https://github.com/buildingSMART/IDS",
    sourceSlug: "buildingsmart-ids",
    originType: "GITHUB_SYNC",
    availableInIran: "NA",
    highlightsFa:
      "حذف چک‌لیست‌های دستی زمان‌بر در کنترل مدل‌های BIM تیم‌ها\nامکان تعریف قوانین اختصاصی دفتر (مثلاً الزام کد متریال برای هر دیوار)",
    highlightsEn:
      "Automates manual BIM QA checklists across consultants\nEnforces required material, fire-rating, and classification parameters",
    tags: "ifc,ids,buildingsmart,openbim,qa,standard",
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "std-bhrc-technical-certificate",
    section: "STANDARDS",
    categoryFa: "تاییدیه مصالح و سیستم‌های نوین (ایران)",
    categoryEn: "Iran Innovative Materials Certification",
    titleFa: "آیین‌نامه و گواهینامه فنی مصالح نوین مرکز تحقیقات (BHRC)",
    titleEn: "BHRC Technical Certificate for Innovative Building Materials",
    summaryFa:
      "سند پشتیبان رسمی مقررات ملی ساختمان ایران برای احراز کیفیت، دوام، عملکرد لرزه‌ای و ایمنی حریق مصالح و سیستم‌های ساختمانی فاقد استاندارد ملی متعارف.",
    summaryEn:
      "Official Iranian certification proving seismic, fire, and durability compliance for new architectural materials and facade systems.",
    relatedSoftware: "فرایند اجرایی دفتر · استعلام پروژه‌ای مصالح",
    relatedSoftwareEn: "Specification & Procurement Compliance",
    isStandalone: true,
    pricingModel: "OFFICIAL",
    priceNoteFa: "دستورالعمل و سامانه استعلام رایگان رسمی",
    priceNoteEn: "Official public verification portal",
    versionOrRelease: "فهرست مصالح تاییدشده BHRC",
    sourceName: "مرکز تحقیقات راه، مسکن و شهرسازی (BHRC)",
    sourceUrl: "https://www.bhrc.ac.ir/",
    sourceSlug: "bhrc-iran",
    originType: "CURATED",
    availableInIran: "AVAILABLE",
    highlightsFa:
      "استعلام اعتبار گواهینامه فنی تولیدکنندگان GFRC، وال‌پست نوین و عایق‌ها پیش از عقد قرارداد\nالزامی برای اخذ تاییدیه ناظر و شهرداری روی سیستم‌های ساختمانی جدید",
    highlightsEn:
      "Verify manufacturer certificate validity before specifying new facade or wall systems\nRequired by municipal inspectors for non-traditional assemblies",
    tags: "bhrc,certificate,iran,standard,materials",
    featured: false,
    sortOrder: 3,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 4) LAWS — قوانین، ضوابط و مقررات ملی ساختمان
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: "law-mabhase-3-fire-safety",
    section: "LAWS",
    categoryFa: "مقررات ملی ساختمان ایران — ایمنی و حریق",
    categoryEn: "Iran Building Code — Fire & Life Safety",
    titleFa: "مبحث سوم مقررات ملی: حفاظت ساختمان‌ها در برابر حریق (الزامات نما و فرار)",
    titleEn: "Iran Code 3: Fire Protection, Escape Routes & Facade Flame-Spread",
    summaryFa:
      "ضوابط الزامی طراحی راه‌های خروج، پله‌های فرار دودبند، فاصله ایمن بازشوها و ممنوعیت استفاده از مصالح نما و عایق‌های اشتعال‌پذیر (مثل کامپوزیت PE غیرنسوز) در ساختمان‌ها.",
    summaryEn:
      "Mandatory rules governing egress stairwells, smoke control, fire-rated doors, and non-combustible cladding assemblies.",
    relatedSoftware: "AutoCAD / Revit دیتیل‌های اجرایی فاز ۲",
    relatedSoftwareEn: "AutoCAD / Revit Phase-2 Code Detailing",
    isStandalone: true,
    pricingModel: "OFFICIAL",
    priceNoteFa: "مقررات رسمی قانونی کشور (دفتر مقررات ملی)",
    priceNoteEn: "Official Mandatory National Code",
    versionOrRelease: "مبحث ۳ — ویرایش رسمی",
    sourceName: "دفتر مقررات ملی و کنترل ساختمان (INBR)",
    sourceUrl: "https://inbr.ir/",
    sourceSlug: "inbr-iran",
    originType: "CURATED",
    availableInIran: "AVAILABLE",
    highlightsFa:
      "کنترل دقیق عرض راه‌پله، درب‌های خروج ضدحریق و متوقف‌کننده‌های شعله در درزهای نما (Firestop)\nپیش‌نیاز الزامی اخذ پایان کار و تاییدیه سازمان آتش‌نشانی",
    highlightsEn:
      "Enforces stairwell geometry, fire-rated doors, and facade perimeter firestops\nMandatory prerequisite for municipal & fire-department sign-off",
    tags: "mabhase3,fire,code,inbr,law,iran,phase2",
    featured: false,
    sortOrder: 1,
  },
  {
    slug: "law-mabhase-19-energy",
    section: "LAWS",
    categoryFa: "مقررات ملی ساختمان ایران — انرژی و پوسته",
    categoryEn: "Iran Building Code — Energy & Envelope",
    titleFa: "مبحث نوزدهم مقررات ملی: صرفه‌جویی در مصرف انرژی و جداره‌های حرارتی",
    titleEn: "Iran Code 19: Building Envelope Thermal & Energy Efficiency",
    summaryFa:
      "الزامات قانونی ضریب انتقال حرارت مجاز دیوار خارجی، بام، پنجره‌های دوجداره/ترمال‌بریک، رفع پل حرارتی و کنترل نسبت سطح بازشو (WWR) بر اساس اقلیم شهر پروژه.",
    summaryEn:
      "Mandatory U-value limits for exterior walls, roofs, thermal-break windows, and Window-to-Wall Ratio across Iranian climate zones.",
    relatedSoftware: "Ladybug · Excel محاسبه مبحث ۱۹ · دیوارهای چندلایه Revit",
    relatedSoftwareEn: "Ladybug · Energy Calc · Revit Wall Assemblies",
    isStandalone: true,
    pricingModel: "OFFICIAL",
    priceNoteFa: "الزامی برای پروانه و نظام مهندسی (گروه‌های ساختمانی ۱ تا ۳)",
    priceNoteEn: "Mandatory for municipal building permits",
    versionOrRelease: "مبحث ۱۹ — ویرایش بازنگری‌شده",
    sourceName: "دفتر مقررات ملی و کنترل ساختمان (INBR)",
    sourceUrl: "https://inbr.ir/",
    sourceSlug: "inbr-iran",
    originType: "CURATED",
    availableInIran: "AVAILABLE",
    highlightsFa:
      "تعیین دقیق ضخامت عایق پشم‌سنگ یا پلی‌استایرن و نوع شیشه Low-E برای اخذ تاییدیه نظام مهندسی\nجلوگیری از اصلاحیه‌های سنگین نقشه‌های فاز ۲ پیش از صدور پروانه",
    highlightsEn:
      "Governs wall/roof insulation thickness and Low-E glazing specs\nPrevents costly Phase-2 permit rejections during engineering review",
    tags: "mabhase19,energy,u-value,code,inbr,law,iran",
    featured: true,
    sortOrder: 2,
  },
  {
    slug: "law-urban-facade-guidelines",
    section: "LAWS",
    categoryFa: "ضوابط سیما و منظر و کمیته نما",
    categoryEn: "Municipal Facade & Urban Skyline Rules",
    titleFa: "ضوابط طراحی نمای شهری و دستورالعمل‌های کمیته سیما و منظر",
    titleEn: "Municipal Facade Review & Urban Streetscape Regulations",
    summaryFa:
      "قوانین طراحی جداره‌های شهری شامل محدودیت پیش‌آمدگی کنسول‌ها، رعایت هارمونی رنگ و مصالح بومی، نحوه جانمایی تجهیزات تاسیساتی (اسپلیت/پکیج) و استاندارد نورپردازی غیرآلاینده.",
    summaryEn:
      "Civic facade regulations covering projection limits, material palettes, concealed MEP equipment louvers, and anti-glare night lighting.",
    relatedSoftware: "SketchUp / Blender / AutoCAD شیت کمیته نما",
    relatedSoftwareEn: "SketchUp / Blender / AutoCAD Facade Sheets",
    isStandalone: true,
    pricingModel: "OFFICIAL",
    priceNoteFa: "ضوابط رسمی شهرداری‌ها و شورای عالی معماری",
    priceNoteEn: "Official municipal architectural board rules",
    versionOrRelease: "به‌روزرسانی ضوابط کمیته نما",
    sourceName: "دفتر مقررات ملی / شورای عالی شهرسازی و معماری",
    sourceUrl: "https://inbr.ir/",
    sourceSlug: "inbr-iran",
    originType: "CURATED",
    availableInIran: "AVAILABLE",
    highlightsFa:
      "پوشش اجباری کندانسور کولر با لوورهای هماهنگ با نما و کنترل میزان مصالح براق\nارائه شیت کد مصالح، کد رنگ RAL و دیتیل نورپردازی مخفی برای جلسه دفاع کمیته نما",
    highlightsEn:
      "Mandates screened MEP louvers and limits overly reflective facade ratios\nRequires annotated material/RAL sheets for municipal facade approval",
    tags: "facade,municipal,law,urban,iran,komiteh",
    featured: false,
    sortOrder: 3,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 5) INNOVATIONS — نوآوری‌های فنی و پژوهشی معماری و ساخت
  // ═══════════════════════════════════════════════════════════════════════════
  {
    slug: "innov-3d-gaussian-splatting-bim",
    section: "INNOVATIONS",
    categoryFa: "اسکن واقعیت و بازسازی سه‌بعدی فوری",
    categoryEn: "Reality Capture & As-Built 3D",
    titleFa: "بازسازی فضاهای موجود با 3D Gaussian Splatting و اتصال به BIM",
    titleEn: "3D Gaussian Splatting As-Built Capture to Blender/BIM",
    summaryFa:
      "تبدیل فیلم یا عکس‌های عادی موبایل و پهپاد از بناهای موجود یا کارگاه در حال ساخت به مدل نوری فوق‌واقع‌گرایانه برای مدل‌سازی سریع وضع موجود، بازسازی و مقایسه با مدل BIM.",
    summaryEn:
      "Converts standard smartphone/drone footage into photoreal real-time 3D scenes for rapid as-built renovation and site BIM checks.",
    relatedSoftware: "Blender (Kiri / 3DGS Add-ons) · نرم‌افزارهای اسکن ابری",
    relatedSoftwareEn: "Blender 3DGS Add-ons · Cloud Capture",
    isStandalone: false,
    pricingModel: "FREEMIUM",
    priceNoteFa: "موتورهای متن‌باز (Nerfstudio / Brush) رایگان · سرویس‌های موبایل فریمیوم",
    priceNoteEn: "Open-source engines Free · Mobile capture apps Freemium",
    versionOrRelease: "Real-Time 2025–2026",
    sourceName: "Awesome BIM & ETH Digital Fab",
    sourceUrl: "https://github.com/awesome-aeco/Awesome-AECO",
    sourceSlug: "github-awesome-bim-eth",
    originType: "CURATED",
    availableInIran: "NA",
    highlightsFa:
      "کاهش هزینه برداشت دستی و اسکن لیزری در پروژه‌های مرمت، نماسازی مجدد و طراحی داخلی\nایمپورت مستقیم در محیط بلندر برای اندازه‌گذاری و چک تناسبات",
    highlightsEn:
      "Slashes survey costs on interior renovations and existing facades\nImports directly into Blender as visual reference beneath BIM geometry",
    tags: "gaussian,splatting,scan,bim,blender,innovation,asbuilt",
    featured: true,
    sortOrder: 1,
  },
  {
    slug: "innov-robotic-3d-concrete-printing",
    section: "INNOVATIONS",
    categoryFa: "ساخت دیجیتال و رباتیک کارگاهی",
    categoryEn: "Digital Fabrication & 3D Construction Printing",
    titleFa: "چاپ سه‌بعدی رباتیک بتن و مصالح خاکی (3DCP)",
    titleEn: "Robotic 3D Concrete & Earth Construction Printing (3DCP)",
    summaryFa:
      "تبدیل مستقیم مسیرهای هندسی تولیدشده در Grasshopper به G-Code بازوی رباتیک و چاپگر دروازه‌ای برای اجرای دیوارهای موج‌دار، مبلمان شهری بتنی و سازه‌های بدون قالب.",
    summaryEn:
      "Direct Grasshopper-to-G-Code robotic extrusion workflows creating formwork-free curved concrete walls and bio-earth pavilions.",
    relatedSoftware: "Rhino · Grasshopper (KUKA|prc / Robots) · Blender",
    relatedSoftwareEn: "Rhino · Grasshopper · Robotics G-Code",
    isStandalone: false,
    pricingModel: "OPEN_SOURCE",
    priceNoteFa: "ابزارهای مسیرسازی پلتفرم پارامتریک متن‌باز · دستگاه چاپ صنعتی",
    priceNoteEn: "Open-source path planners · Industrial gantry/robot hardware",
    versionOrRelease: "ISO/ASTM 52939 Construction AM",
    sourceName: "ETH Zurich NCCR Digital Fabrication",
    sourceUrl: "https://dfab.ch/",
    sourceSlug: "github-awesome-bim-eth",
    originType: "CURATED",
    availableInIran: "LIMITED_IMPORT",
    highlightsFa:
      "حذف قالب‌بندی پرهزینه در فرم‌های منحنی و المان‌های محوطه‌سازی و نما\nتحقق پایداری مصالح با کاهش مصرف بتن در مقاطع بهینه‌شده توپولوژیک",
    highlightsEn:
      "Eliminates single-use formwork on double-curved architectural elements\nCuts concrete volume via topology-optimized internal ribs",
    tags: "3dcp,robotics,grasshopper,eth,fabrication,innovation",
    featured: false,
    sortOrder: 2,
  },
  {
    slug: "innov-ai-openbim-qa-automation",
    section: "INNOVATIONS",
    categoryFa: "هوش مصنوعی و کنترل کیفی خودکار مدل",
    categoryEn: "AI + OpenBIM Automated QA/QC",
    titleFa: "ممیزی خودکار نقشه‌های فاز ۲ و مدل IFC با عامل‌های AI",
    titleEn: "AI-Assisted OpenBIM & Code Compliance Checking",
    summaryFa:
      "ترکیب اسکیمای ساختاریافته IFC و قوانین IDS با مدل‌های زبانی برای بررسی سریع تداخل‌ها، کنترل ضوابط مقررات ملی و تولید گزارش اصلاحات برای تیم طراحی.",
    summaryEn:
      "Combines structured IFC/IDS schemas with AI reasoning to flag missing code parameters, naming errors, and clash priorities automatically.",
    relatedSoftware: "Python · IfcOpenShell · pyRevit · MCP/AI Pipelines",
    relatedSoftwareEn: "Python · IfcOpenShell · pyRevit · AI Pipelines",
    isStandalone: true,
    pricingModel: "OPEN_SOURCE",
    priceNoteFa: "معماری اسکریپت اختصاصی دفاتر با کتابخانه‌های باز",
    priceNoteEn: "Custom studio pipeline using open Python/IFC libraries",
    versionOrRelease: "2026 Studio Workflow",
    sourceName: "IfcOpenShell · Awesome BIM",
    sourceUrl: "https://github.com/awesome-aeco/Awesome-AECO",
    sourceSlug: "github-awesome-bim-eth",
    originType: "CURATED",
    availableInIran: "NA",
    highlightsFa:
      "اجرای چک‌لیست صدها المان مدل در چند ثانیه پیش از تحویل به کارفرما\nتولید خودکار خلاصه مغایرت‌ها و وظایف رفع خطا به زبان فارسی و انگلیسی",
    highlightsEn:
      "Audits thousands of model elements in seconds before client handoff\nGenerates bilingual actionable clash & parameter fix summaries",
    tags: "ai,openbim,ifc,qa,automation,innovation,python",
    featured: false,
    sortOrder: 3,
  },
];
