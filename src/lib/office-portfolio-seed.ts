import { db } from "@/lib/db";
import { IBN_SINA_MONOGRAPH, IBN_SINA_SLUG } from "@/lib/ibn-sina-monograph";
import {
  HOUSE_OF_SOFT_THRESHOLDS_MONOGRAPH,
  HOUSE_OF_SOFT_THRESHOLDS_SLUG,
} from "@/lib/house-of-soft-thresholds-monograph";
import { NOROUZI_MONOGRAPH, NOROUZI_SLUG } from "@/lib/norouzi-monograph";
import { LEMON_CAFE_MONOGRAPH, LEMON_CAFE_SLUG } from "@/lib/lemon-cafe-monograph";
import {
  AUTO_CHERAGHIAN_MONOGRAPH,
  AUTO_CHERAGHIAN_SLUG,
} from "@/lib/auto-cheraghian-monograph";

const IBN_SINA_SEED_RECORD = {
  slug: IBN_SINA_SLUG,
  titleFa: "درمانگاه خصوصی ابن سینا دامغان · معماری، GFRC و بتن اکسپوز",
  titleEn: "Ibn Sina Private Clinic, Damghan · GFRC & Exposed Concrete Architecture",
  discipline: "ARCHITECTURE",
  status: "COMPLETED",
  clientFa: "دکتر مهرزاد یعقوبی",
  clientEn: "Dr. Mehrzad Yaqubi",
  locationFa: "دامغان، خیابان شهید فلاحی",
  locationEn: "Shahid Fallahi St., Damghan",
  year: "۱۴۰۱–۱۴۰۳",
  areaSqm: "۳ طبقه (درمانگاه + مسکونی + پارکینگ)",
  lodLevel: "Architectural + GFRC Shop (Box 80×80×2.5)",
  softwareStack: "Archicad · Rhino · Grasshopper · SketchUp · Lumion · Enscape",
  artworkKey: "rhino",
  coverImageUrl: "/assets/portfolio/ibn-sina/cover.webp",
  summaryFa:
    "طراحی جامع معماری، داخلی و شاپ‌دراوینگ اجرایی درمانگاه تخصصی ابن سینا در دامغان با کانسپت «قوس و حمایت‌گری» و معرفی هم‌نشینی متریال‌های نوین بتن پیش‌ساخته GFRC و بتن اکسپوز تیره در بافت شهری.",
  summaryEn:
    "Comprehensive architectural, interior, and GFRC fabrication package for Ibn Sina Private Clinic in Damghan—rooted in the 'Arch & Protective Sheltering' concept and pioneering curved precast GFRC alongside dark exposed concrete.",
  challengeFa:
    "ایجاد هویت درمانی آرامش‌بخش و متمایز در معبر شهری دامغان، تفکیک کامل سیرکولاسیون تخصصی همکف درمانی (پذیرش، پزشک، جراحی، لیزر، سرُم و تزریقات) از طبقه اول مسکونی، و حل مهندسی شاسی باربر قطعات سنگین قوسی GFRC در ارتفاع ۱۰.۷۷ متری.",
  challengeEn:
    "Forging a calming civic landmark in Damghan while strictly separating ground-floor clinical patient flows (reception, surgery, laser, serum, injections) from the upper private suite, and engineering seismic steel subframes for monumental curved GFRC arches.",
  solutionFa:
    "طراحی پوسته‌های قوسی سفید GFRC با فریم پشت پنل Box 4×4×0.2 و رادهای ثقلی Ø10 بر روی پس‌زمینه بتن اکسپوز زغالی؛ محاسبه و بهینه‌سازی اجزای محدود شاسی تا مقطع نهایی Box 80×80×2.5؛ طراحی پارامتریک نرده CNC در Grasshopper و هماهنگی کامل پلان‌های BIM در Archicad.",
  solutionEn:
    "Detailed curved white GFRC arch fins on Box 4×4×0.2 perimeter frames with Ø10 gravity rods over modular dark exposed concrete; FEA-optimized structural subframe finalized at Box 80×80×2.5 mm; Grasshopper-unfolded laser-cut fence and full BIM plans in Archicad.",
  deliverablesFa:
    "طراحی معماری و نقشه‌های مبلمان اجرایی همکف درمانی، طبقه اول و زیرزمین (Archicad)\nمدل‌سازی NURBS قوس‌های نما، کانتر مرمر منحنی و در ورودی ترکیبی (Rhino 3D)\nالگوریتم نرده پارامتریک محوطه و شیت گسترده برش لیزر CNC (Grasshopper)\nشاپ‌دراوینگ کارگاهی قطعات GFRC و دفترچه محاسبات شاسی نما Box 80×80×2.5\nرندرهای روز و داخلی فضاهای درمانی و انتظار (Lumion & Enscape / SketchUp)",
  deliverablesEn:
    "Clinical ground floor, residential first floor & basement architectural plans (Archicad)\nNURBS facade curves, curved marble/walnut counter & custom door detailing (Rhino 3D)\nAlgorithmic courtyard fence & unfolded CNC laser-cut sheets (Grasshopper)\nPrecast GFRC shop drawings & AISC 360-10 structural subframe FEA dossier (Box 80×80×2.5)\nPhotorealistic exterior & interior architectural visualization (Lumion, Enscape & SketchUp)",
  galleryJson: JSON.stringify(IBN_SINA_MONOGRAPH),
  featured: true,
  published: true,
  sortOrder: 0,
};

const HOUSE_OF_SOFT_THRESHOLDS_SEED_RECORD = {
  slug: HOUSE_OF_SOFT_THRESHOLDS_SLUG,
  titleFa: "خانه آستانه‌های نرم (آقای تسلیمی) · معماری آجری، فولاد و تحلیل سایت",
  titleEn: "House of Soft Thresholds (Mr. Taslimi) · Brick, Steel & Courtyard Dwelling",
  discipline: "ARCHITECTURE",
  status: "COMPLETED",
  clientFa: "آقای تسلیمی",
  clientEn: "Mr. Taslimi",
  locationFa: "بافت مسکونی کم‌ارتفاع · پلاک ۳/۳",
  locationEn: "Low-Rise Residential District · No. 3/3",
  year: "۱۴۰۱",
  areaSqm: "خانه خانوادگی (حیاط + ایوان + زیرزمین)",
  lodLevel: "Site Analysis + Phase-2 Details (1:5–1:30)",
  softwareStack: "AutoCAD · Rhino · SketchUp · GIS · Lumion · Enscape",
  artworkKey: "autocad",
  coverImageUrl: "/assets/portfolio/house-of-soft-thresholds/cover.webp",
  summaryFa:
    "خانه‌ای خانوادگی با کانسپت توالی آستانه‌های آرام میان زیست درونی و جهان بیرون؛ تلفیق آجر روشن، قوس‌های کم‌عمق و پرگولای فولادی مشکی، سنگ‌فرش هندسی حیاط و تحلیل کامل بستر شهری (برای آقای تسلیمی، ۱۴۰۱).",
  summaryEn:
    "A family dwelling conceived as a sequence of quiet thresholds between interior life and the outer world—light-toned brick arches, restrained black steel pergola, geometric courtyard paving, and full urban site analysis (For Mr. Taslimi, 1401).",
  challengeFa:
    "برقراری تعادل میان گشودگی بصری و حریم خصوصی در یک بافت مسکونی فشرده، مهار نویز محورهای اصلی مجاور، و حل دقیق جزئیات اجرایی پایه‌های ۴۲ سانتی‌متری آجری–سنگی همراه با هسته سازه‌ای فولادی و عایق حرارتی.",
  challengeEn:
    "Balancing visual openness with domestic privacy inside a compact residential grain, buffering traffic noise from nearby arterial roads, and resolving thermal-break detailing for 42 cm brick-and-stone facade piers.",
  solutionFa:
    "شکل‌دهی جداره بیرونی با پنل‌های طوسی و کورتن و دروازه چوب–برنز به‌عنوان نخستین آستانه، سازمان‌دهی پنج دهانه قوسی ۱۰۷ سانتی‌متری رو به حیاط با پرگولای خطی مشکی، و مستندسازی دقیق شیت‌های A، B01، D02، D03 و D04 از مقیاس ۱:۳۰ تا ۱:۵.",
  solutionEn:
    "Composed a quiet street threshold in grey cladding, weathered Corten, and bronze/timber gate; articulated five 107 cm arched courtyard bays with a black steel pergola; and delivered complete construction sheets A, B01, D02, D03, and D04 (1:30 to 1:5).",
  deliverablesFa:
    "تحلیل بستر شهری، بافت مسکونی، معابر، نور، باد و همجواری فضای سبز (دفترچه PDF و ۵ لایه GIS)\nشیت نمای اصلی و پلان افقی ایوان و حیاط با مدول دهانه‌های ۱۰۷ سانتی‌متری (Sheet A · 1:30)\nجزئیات اجرایی پایه‌های آجری، بلوک‌های سنگی، هسته فولادی ۱۲×۱۲ و عایق XPS (B01 / D02 / D03 / D04)\nرندرهای روز و گرگ‌ومیش حیاط، ایوان سرپوشیده با آشپزخانه فضای باز و دیوار معبر (پلاک ۳/۳)",
  deliverablesEn:
    "Urban context, residential fabric, road hierarchy, solar/wind & green-space site analysis (PDF dossier & 5 GIS layers)\nFront courtyard elevation & horizontal top-view plan at 107 cm modular bay spacing (Sheet A · 1:30)\nConstruction detailing of brick piers, stone plinth blocks, 12×12 cm steel SHS core & XPS insulation (Sheets B01–D04)\nDaylight & dusk architectural visualization of courtyard, covered loggia terrace & street entry wall (No. 3/3)",
  galleryJson: JSON.stringify(HOUSE_OF_SOFT_THRESHOLDS_MONOGRAPH),
  featured: true,
  published: true,
  sortOrder: 1,
};

const NOROUZI_SEED_RECORD = {
  slug: NOROUZI_SLUG,
  titleFa: "ساختمان تجاری آقای نوروزی · آجرکاری پارامتریک با لعاب لاجورد",
  titleEn: "Mr. Norouzi Commercial Building · Lapis-Glazed Parametric Brick",
  discipline: "PARAMETRIC",
  status: "COMPLETED",
  clientFa: "آقای نوروزی",
  clientEn: "Mr. Norouzi",
  locationFa: "دامغان، بلوار امام خمینی (مجاور پارک شهید موسی دشتی)",
  locationEn: "Imam Khomeini Blvd, Damghan",
  year: "۱۳۹۹",
  areaSqm: "۳ تراز (زیرزمین + همکف + بالکن)",
  lodLevel: "BIM + Parametric Facade & Built",
  softwareStack: "Archicad · Rhino · Grasshopper · Enscape · Lumion",
  artworkKey: "grasshopper",
  coverImageUrl: "/assets/portfolio/norouzi-commercial-building/cover.webp",
  summaryFa:
    "طراحی و اجرای بنای تجاری آقای نوروزی در نبش بلوار امام خمینی دامغان در سه تراز (زیرزمین، همکف و بالکن)؛ شاخصه اصلی بنا آجرکاری پارامتریک با لعاب لاجورد در یک کله آجر قزاقی است که از لعاب بقعه شاهرخ میرزا در مجموعه امامزادگان دامغان الهام گرفته شده است.",
  summaryEn:
    "Three-level commercial showroom in Damghan (basement, ground floor & mezzanine balcony) featuring parametric Qazaghi brickwork with lapis-lazuli glaze on a single header face—inspired by the historic Shahrokh Mirza Shrine in the Damghan Imamzadeh complex.",
  challengeFa:
    "خلق یک هویت شهری ماندگار در نبش پرتردد بلوار امام خمینی با الهام از میراث کاشی‌کاری دامغان بدون تقلید سطحی، در کنار سازمان‌دهی نمایشگاه دوطبقه بدون مانع بصری، بالکن نیم‌طبقه (+۲.۵۰) و جزئیات دقیق ریل کرکره‌های امنیتی در دل نمای آجری.",
  challengeEn:
    "Creating a distinctive civic corner landmark rooted in Damghan's glazed-tile heritage without pastiche, while resolving an unobstructed double-height showroom, +2.50 m mezzanine balcony, and concealed roller-shutter tracks inside the masonry envelope.",
  solutionFa:
    "طراحی چیدمان پارامتریک آجر قزاقی با بیرون‌زدگی تدریجی و لعاب لاجورد فقط بر روی یک کله هر آجر، امتداد زبان الگوریتمی به سقف کاذب مکعبی شکل دور ستون مرکزی، و تهیه مجموعه کامل پلان‌ها، نماها، برش‌ها و دیتیل‌های اجرایی (آجر ۳ سم، ملات ۲ سم، سفال ۱۵ سم و تراورتن عباس‌آباد ۲.۵ سم).",
  solutionEn:
    "Parametrically stepped Qazaghi brick relief glazed solely on one header face for dynamic view-dependent cobalt shifts; echoed inside by a stepped cubic ceiling blooming around the central column; backed by full construction drawings and real site execution.",
  deliverablesFa:
    "پلان‌های اجرایی زیرزمین (سرویس و آبدارخانه)، همکف (±0.00) و بالکن نیم‌طبقه (+2.50)\nالگوریتم پارامتریک آجرکاری لعاب‌دار نما و پلان/آکسونومتری سقف مکعبی (RCP +0.45)\nنماهای اصلی، جانبی، شرقی و برش‌های طولی و عرضی تا تراز قرنیز +5.71 متر\nدیتیل‌های اتصال ستون به کرکره (۴۰×۶۰/۴۰×۷۰/۴۰×۸۰) و سنگ تراورتن عباس‌آباد\nرندرهای روز و شب نما، رندرهای داخلی Enscape و مستندسازی عکاسی واقعی از اجرا",
  deliverablesEn:
    "Basement (WC & pantry), ground floor (±0.00) & mezzanine (+2.50) architectural plans\nParametric glazed-brick facade relief & stepped cubic ceiling RCP / 3D wireframe\nMain, side, and east elevations plus longitudinal & cross sections to +5.71 m parapet\nRoller-shutter steel profile junctions (40×60 / 40×70 / 40×80) & travertine jamb details\nDay/night exterior renders, Enscape interior visualizations & built-site photography",
  galleryJson: JSON.stringify(NOROUZI_MONOGRAPH),
  featured: true,
  published: true,
  sortOrder: 2,
};

const LEMON_CAFE_SEED_RECORD = {
  slug: LEMON_CAFE_SLUG,
  titleFa: "فضای نیمه‌باز غربی کافه لیمو · سازه کششی شمسه و باغ ایرانی",
  titleEn: "Lemon Cafe West Pavilion · 8-Point Shamsa Tensile Canopy & Iranian Garden",
  discipline: "PARAMETRIC",
  status: "COMPLETED",
  clientFa: "سرکار خانم عالمی — کافه لیمو",
  clientEn: "Mrs. Alemi — Lemon Cafe",
  locationFa: "باغ ایرانی · جبهه غربی کافه لیمو",
  locationEn: "Iranian Garden · West Terrace, Lemon Cafe",
  year: "۱۴۰۴",
  areaSqm: "۸×۷ متر (۵۶ م² سکو + ۷۶ م² غشا)",
  lodLevel: "Architectural + Tensile Pattern & Furniture Shop (1:10)",
  softwareStack: "Rhino · Grasshopper · AutoCAD · Archicad · Enscape",
  artworkKey: "rhino",
  coverImageUrl: "/assets/portfolio/lemon-cafe-iranian-garden/cover.webp",
  summaryFa:
    "طراحی فضای نیمه‌باز غربی کافه لیمو با کانسپت «تجلی سایه» و الهام از هندسه شمسه هشت‌پر ایرانی و برگ چنار؛ شامل سایه‌بان کششی هشت‌وجهی (اوکولوس نوری مرکزی)، مبلمان اختصاصی بتن و آجر قزاقی و پترن‌های گسترده ساخت کارگاهی.",
  summaryEn:
    "Western semi-open pavilion for Lemon Cafe conceived around 'Manifestation of Shadow'—an 8-panel radial tensile canopy parting into a Persian Shamsa star oculus inspired by Chinar leaf shadows, paired with custom concrete and Qazagi brick furniture.",
  challengeFa:
    "خلق یک فضای نشستن سایه‌دار، سبک و دعوت‌کننده متصل به بنای موجود کافه در بستر باغ ایرانی، به‌گونه‌ای که بدون مسدود کردن دید به درختان چنار، جریان هوا و بازی نور را درون فضای ۵۶ متری سکو کنترل کند.",
  challengeEn:
    "Crafting an airy, light-filtering shaded terrace against the existing cafe volume in an Iranian garden—preserving sightlines to mature plane trees while controlling daylight, wind tension, and seating density across 56 m².",
  solutionFa:
    "طراحی هشت قطعه کششی متقارن با فضای منفی مرکزی شمسه ۸ پر روی هشت تیرک مایل فولادی مشکی، گسترده‌سازی پترن ۱/۴ غشا (۱۹ مترمربع) در Grasshopper، و طراحی دقیق نیمکت‌های ۸۰ و ۱۲۰ سانتی و میز ۶۰×۶۰ از بتن، آجر قزاقی ۲۰×۵×۵ و مش فولادی.",
  solutionEn:
    "Engineered eight symmetrical tensile membrane lobes parting around a central Shamsa oculus supported by converging matte-black steel masts, unfolded 19 m² fabrication quadrants in Grasshopper, and detailed custom concrete/Qazagi-brick benches and tables (1:10).",
  deliverablesFa:
    "کانسپت «تجلی سایه»، دیاگرام شمسه ۸ پر و الگوبرداری از برگ چنار\nپلان بام و مهاربندی کابل‌ها (۸×۷ م)، پلان مبلمان، نماها و برش‌ها تا تراز +۴.۸۰\nشاپ‌دراوینگ نیمکت‌های ۸۰ و ۱۲۰ سانتی، میز ۶۰×۶۰ و چیدمان خوشه‌ها (AIE01–05 · 1:10)\nپترن گسترده کارگاهی ۱/۴ غشای کششی (۱۹ مترمربع) و بازسازی رندرهای روز و شب",
  deliverablesEn:
    "Manifestation of Shadow concept board, 8-point Shamsa & Chinar leaf diagram\nRoof/cable plan (8×7 m), seating plan, elevations & cross-sections to +4.80 m\n1:10 shop drawings for 80/120 cm concrete-brick benches & 60×60 table (AIE01–05)\nUnfolded 1/4 tensile membrane pattern (19 m²) & photoreal day/night CGI suite",
  galleryJson: JSON.stringify(LEMON_CAFE_MONOGRAPH),
  featured: true,
  published: true,
  sortOrder: 3,
};

const AUTO_CHERAGHIAN_SEED_RECORD = {
  slug: AUTO_CHERAGHIAN_SLUG,
  titleFa: "نمایشگاه اتومبیل چراغیان (اتو چراغیان) · طراحی نما، داخل و اجرا",
  titleEn: "Auto Cheraghian Car Showroom · Facade, Interior & Built Execution",
  discipline: "ARCHITECTURE",
  status: "COMPLETED",
  clientFa: "سعید چراغیان",
  clientEn: "Saeed Cheraghian",
  locationFa: "دامغان، استان سمنان",
  locationEn: "Damghan, Semnan Province",
  year: "۱۴۰۲",
  areaSqm: "نما و نمایشگاه تجاری + دک چوبی ۳۲ م²",
  lodLevel: "Phase-2 + Steel Subframe & Built",
  softwareStack: "Archicad · AutoCAD · Rhino · SketchUp · Enscape",
  artworkKey: "autocad",
  coverImageUrl: "/assets/portfolio/auto-cheraghian-showroom/cover.webp",
  summaryFa:
    "طراحی جامع نمای شکسته، دکوراسیون داخلی، نورپردازی خطی سقف و دیوار برند، پترن برش لیزر CNC پنل‌های پانچ ۸۶×۸۶ و تراس آلاچیق ۳۲ مترمربعی نمایشگاه اتومبیل سعید چراغیان (اتو چراغیان) در دامغان — به همراه ۶ عکس واقعی پس از اجرا.",
  summaryEn:
    "Full exterior portal design, interior showroom lighting, CNC 86×86 cm punched facade panels, 3D steel subframe schedule, and 32 m² terrace gazebo for Auto Cheraghian Car Showroom in Damghan — documented with 6 real post-execution photographs.",
  challengeFa:
    "خلق یک ویترین خودرویی متمایز در نبش خیابان شهری با دهانه‌های گسترده بدون ستون مزاحم، هم‌نشینی دقیق پنل‌های مشبک فلزی و ریب‌های ۴×۱۰ سانتی روی پوسته بتن اکسپوز دودی، و کنترل کامل روشنایی سقف برای نمایش تمیز بدنه خودروها.",
  challengeEn:
    "Creating a bold corner automotive showcase with wide unobstructed storefront bays, coordinating 23 laser-cut punched panels and 40×100 mm steel ribs over smoked exposed concrete, and engineering glare-free linear LED ceiling reflections.",
  solutionFa:
    "طراحی قاب شکسته با میکروسمنت و بتن اکسپوز دودی بر روی شاسی زیرکار فولادی (~۴۰۰ متر پروفیل)، جزئیات دقیق ریل کرکره (D-01) و ارتفاع موتور (D-02)، شبکه معلق قاب‌های ۱۲۱۲ و لاینر ۱۲۰۹ دیوار شرقی، به همراه طراحی تراس آلاچیق ۳۲ مترمربع.",
  solutionEn:
    "Engineered a folded microcement and smoked-concrete shell over a ~400 m steel truss subframe, detailed roller-shutter rails (D-01) and motor pockets (D-02), installed suspended 1212 LED frames with triple-line 1209 brand-wall illumination, and designed a 32 m² terrace pergola.",
  deliverablesFa:
    "پلان‌های همکف و اول (A.02 / A.04)، نماهای غربی، شمالی و شمال‌غربی و برش ساختمان (S.01)\nدیتیل‌های فاصله ریل (D-01)، ارتفاع موتور (D-02)، نماسازی (D-07) و پترن پانچ ۸۶×۸۶ CNC\nمدل سه‌بعدی شاسی زیرکار نماسازی میکروسمنت (A.10 / IES-03) و جدول متره و پروفیل‌ها\nنقشه‌های نورپردازی سقف (۱۲۱۲ و ۶۰×۶۰)، دیوار شرقی (۱۲۰۹) و جانمایی آلاچیق ۳۲ متری\n۱۰ رندر سه‌بعدی روز/شب/داخلی/تراس و ۶ عکس واقعی پس از اجرا",
  deliverablesEn:
    "Ground & first floor plans (A.02 / A.04), W/NW/N elevations & building section (S.01)\nRail-gap (D-01), motor-height (D-02), cladding (D-07) & 86×86 cm CNC punch pattern\n3D steel sub-framing truss model (A.10 / IES-03) with full member cut schedule\nCeiling LED grid (1212 & 60×60), east wall lighting (1209) & 32 m² gazebo plan\n10 day/dusk/night/interior/terrace renders plus 6 real post-execution photographs",
  galleryJson: JSON.stringify(AUTO_CHERAGHIAN_MONOGRAPH),
  featured: true,
  published: true,
  sortOrder: 4,
};

const SEED_OFFICE_PROJECTS = [
  IBN_SINA_SEED_RECORD,
  HOUSE_OF_SOFT_THRESHOLDS_SEED_RECORD,
  NOROUZI_SEED_RECORD,
  LEMON_CAFE_SEED_RECORD,
  AUTO_CHERAGHIAN_SEED_RECORD,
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
    sortOrder: 3,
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
    sortOrder: 4,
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
    sortOrder: 5,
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
    sortOrder: 6,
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
    sortOrder: 7,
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
    sortOrder: 8,
  },
];

let seededOnce = false;
let ibnSinaSyncedOnce = false;
let softThresholdsSyncedOnce = false;
let norouziSyncedOnce = false;
let lemonCafeSyncedOnce = false;
let autoCheraghianSyncedOnce = false;

export async function ensureOfficePortfolioSeeded(): Promise<number> {
  if (!ibnSinaSyncedOnce) {
    const existingIbnSina = await db.officeProject.findUnique({
      where: { slug: IBN_SINA_SLUG },
      select: { id: true, galleryJson: true, coverImageUrl: true },
    });
    if (
      !existingIbnSina ||
      existingIbnSina.coverImageUrl !== IBN_SINA_SEED_RECORD.coverImageUrl ||
      existingIbnSina.galleryJson !== IBN_SINA_SEED_RECORD.galleryJson
    ) {
      await db.officeProject.upsert({
        where: { slug: IBN_SINA_SLUG },
        update: {
          ...IBN_SINA_SEED_RECORD,
        },
        create: IBN_SINA_SEED_RECORD,
      });
    }
    ibnSinaSyncedOnce = true;
  }

  if (!softThresholdsSyncedOnce) {
    const existingSoftThresholds = await db.officeProject.findUnique({
      where: { slug: HOUSE_OF_SOFT_THRESHOLDS_SLUG },
      select: { id: true, galleryJson: true, coverImageUrl: true },
    });
    if (
      !existingSoftThresholds ||
      existingSoftThresholds.coverImageUrl !==
        HOUSE_OF_SOFT_THRESHOLDS_SEED_RECORD.coverImageUrl ||
      existingSoftThresholds.galleryJson !==
        HOUSE_OF_SOFT_THRESHOLDS_SEED_RECORD.galleryJson
    ) {
      await db.officeProject.upsert({
        where: { slug: HOUSE_OF_SOFT_THRESHOLDS_SLUG },
        update: {
          ...HOUSE_OF_SOFT_THRESHOLDS_SEED_RECORD,
        },
        create: HOUSE_OF_SOFT_THRESHOLDS_SEED_RECORD,
      });
    }
    softThresholdsSyncedOnce = true;
  }

  if (!norouziSyncedOnce) {
    const existingNorouzi = await db.officeProject.findUnique({
      where: { slug: NOROUZI_SLUG },
      select: { id: true, galleryJson: true, coverImageUrl: true },
    });
    if (
      !existingNorouzi ||
      existingNorouzi.coverImageUrl !== NOROUZI_SEED_RECORD.coverImageUrl ||
      existingNorouzi.galleryJson !== NOROUZI_SEED_RECORD.galleryJson
    ) {
      await db.officeProject.upsert({
        where: { slug: NOROUZI_SLUG },
        update: {
          ...NOROUZI_SEED_RECORD,
        },
        create: NOROUZI_SEED_RECORD,
      });
    }
    norouziSyncedOnce = true;
  }

  if (!lemonCafeSyncedOnce) {
    const existingLemonCafe = await db.officeProject.findUnique({
      where: { slug: LEMON_CAFE_SLUG },
      select: { id: true, galleryJson: true, coverImageUrl: true },
    });
    if (
      !existingLemonCafe ||
      existingLemonCafe.coverImageUrl !== LEMON_CAFE_SEED_RECORD.coverImageUrl ||
      existingLemonCafe.galleryJson !== LEMON_CAFE_SEED_RECORD.galleryJson
    ) {
      await db.officeProject.upsert({
        where: { slug: LEMON_CAFE_SLUG },
        update: {
          ...LEMON_CAFE_SEED_RECORD,
        },
        create: LEMON_CAFE_SEED_RECORD,
      });
    }
    lemonCafeSyncedOnce = true;
  }

  if (!autoCheraghianSyncedOnce) {
    const existingAutoCheraghian = await db.officeProject.findUnique({
      where: { slug: AUTO_CHERAGHIAN_SLUG },
      select: { id: true, galleryJson: true, coverImageUrl: true },
    });
    if (
      !existingAutoCheraghian ||
      existingAutoCheraghian.coverImageUrl !==
        AUTO_CHERAGHIAN_SEED_RECORD.coverImageUrl ||
      existingAutoCheraghian.galleryJson !==
        AUTO_CHERAGHIAN_SEED_RECORD.galleryJson
    ) {
      await db.officeProject.upsert({
        where: { slug: AUTO_CHERAGHIAN_SLUG },
        update: {
          ...AUTO_CHERAGHIAN_SEED_RECORD,
        },
        create: AUTO_CHERAGHIAN_SEED_RECORD,
      });
    }
    autoCheraghianSyncedOnce = true;
  }

  if (seededOnce) {
    const existing = await db.officeProject.count();
    if (existing > 0) return existing;
  }

  const count = await db.officeProject.count();
  if (count > 3) {
    seededOnce = true;
    return count;
  }

  for (const item of SEED_OFFICE_PROJECTS) {
    const isFlagship =
      item.slug === IBN_SINA_SLUG ||
      item.slug === HOUSE_OF_SOFT_THRESHOLDS_SLUG ||
      item.slug === NOROUZI_SLUG ||
      item.slug === LEMON_CAFE_SLUG ||
      item.slug === AUTO_CHERAGHIAN_SLUG;
    await db.officeProject.upsert({
      where: { slug: item.slug },
      update: isFlagship ? item : {},
      create: item,
    });
  }

  seededOnce = true;
  return db.officeProject.count();
}
