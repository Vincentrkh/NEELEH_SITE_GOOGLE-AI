/**
 * Seed ۲۷ مقاله تخصصی مرجع‌محور (دوزبانه FA + EN) متناظر با تک‌تک دوره‌های کاتالوگ آکادمی نیله
 * هر مقاله بر کاربرد عملی در معماری و شهرسازی تمرکز دارد و به منابع رسمی، استانداردهای بین‌المللی و مقالات داوری‌شده استناد می‌کند.
 * اجرا: bun scripts/seed-course-articles.ts   (idempotent — بر اساس slug آپسرت می‌کند)
 */
import path from "node:path";
import { PrismaClient } from "@prisma/client";

export type ArticleSeed = {
  slug: string;
  courseSlug: string;
  categorySlug: string;
  tagSlugs: string[];
  featured: boolean;
  readingMins: number;
  title: string;
  titleEn: string;
  excerpt: string;
  excerptEn: string;
  content: string;
  contentEn: string;
};

export const CATEGORIES = [
  { name: "آموزش", nameEn: "Training", slug: "training", description: "راهنماهای کاربردی نرم‌افزارها و روش‌های طراحی در دفتر معماری" },
  { name: "صنعت", nameEn: "Industry", slug: "industry", description: "تحلیل استانداردهای بین‌المللی ساخت، OpenBIM و مدیریت دفتر" },
  { name: "ابزارها", nameEn: "Tools", slug: "tools", description: "بررسی عمیق اکوسیستم Blender، CAD/BIM، پارامتریک و شبیه‌سازی" },
  { name: "هوش مصنوعی", nameEn: "AI", slug: "ai", description: "کاربرد مسئولانه، علمی و کنترل‌پذیر AI در گردش کار معماری" },
];

export const TAGS: Array<[string, string, string]> = [
  ["AutoCAD", "AutoCAD", "autocad"],
  ["GstarCAD", "GstarCAD", "gstarcad"],
  ["نقشه‌کشی اجرایی", "Executive Drafting", "executive-drafting"],
  ["BIM", "BIM", "bim"],
  ["OpenBIM", "OpenBIM", "openbim"],
  ["Revit", "Revit", "revit"],
  ["Blender", "Blender", "blender"],
  ["SketchUp", "SketchUp", "sketchup"],
  ["رندرینگ", "Rendering", "rendering"],
  ["Grasshopper", "Grasshopper", "grasshopper"],
  ["Rhino", "Rhino", "rhino"],
  ["طراحی پارامتریک", "Parametric Design", "parametric-design"],
  ["اقلیم و عملکرد", "Climate & Performance", "climate-performance"],
  ["هوش مصنوعی", "Artificial Intelligence", "artificial-intelligence"],
  ["اتوماسیون", "Automation", "automation"],
  ["Excel", "Excel", "excel"],
  ["متره و برآورد", "Quantity Takeoff", "quantity-takeoff"],
  ["طراحی برای زندگی", "Design for Life", "design-for-life"],
];

export const COURSE_ARTICLES: ArticleSeed[] = [
  {
    slug: "architecture-for-life-workflow",
    courseSlug: "architecture-for-life-studio",
    categorySlug: "industry",
    tagSlugs: ["design-for-life", "climate-performance"],
    featured: true,
    readingMins: 8,
    title: "معماری برای زندگی: چگونه بستر، نور و ریتم روزانه پیش از انتخاب نرم‌افزار فضا را می‌سازند",
    titleEn: "Architecture for Life: How Site Context, Daylight, and Daily Rituals Shape Space Before Software",
    excerpt: "شروع طراحی از دستورهای نرم‌افزار یکی از ریشه‌های فضاهای بی‌هویت است. چارچوب طراحی استودیویی بر مبنای آفتاب، باد، مقیاس انسانی و قابلیت ساخت.",
    excerptEn: "Starting design from software commands produces placeless geometry. A studio framework anchored in solar geometry, microclimate, human scale, and buildability.",
    content: `در بسیاری از استودیوها، پیش از آنکه بستر محله، جهت تابش خورشید و عادت‌های واقعی ساکنان خوانده شود، فرم حجم در نرم‌افزار سه‌بعدی اکسترود می‌شود. نتیجه این عجله، ساختمان‌هایی است که در رندر زیبا و در زیست روزمره خسته‌کننده یا پرمصرف‌اند.

## ۱. خوانش بستر به‌عنوان نخستین مدرک طراحی

برداشت سایت تنها ثبت ابعاد زمین نیست؛ شامل خط آسمان همسایگان، مسیر حرکت پیاده، منابع مزاحم صدا، باد غالب فصلی و نقاطی است که دید خصوصی خانه را تهدید یا تقویت می‌کنند. ثبت این لایه‌ها روی مقطع سایت، نخستین تصمیم کالبدی را روشن می‌سازد.

## ۲. نور روز و آسایش حرارتی به‌مثابه سازنده پلان

بر اساس استاندارد اروپایی روشنایی روز در ساختمان‌ها (EN 17037) و معیارهای آسایش حرارتی ASHRAE 55، عمق اتاق، ارتفاع نعل‌درگاه پنجره و جایگاه حیاط مرکزی مستقیماً کیفیت روانی و مصرف انرژی را تعیین می‌کنند. زون‌بندی فضاهای پرنور (نشیمن و کار) در جبهه جنوب/شرق و قراردادن فضاهای خدماتی به‌عنوان بافر حرارتی در جبهه‌های نامساعد، پیش از هر ابزار دیجیتال قابل آزمودن است.

- تناسب‌گیری حیاط و نیم‌سایه ایوان برای پیوند درون و بیرون
- پیش‌بینی تغییر کاربری اتاق‌ها در چرخه زندگی خانواده (تطبیق‌پذیری)
- کنترل خیرگی (Glare) بدون بستن کامل چشم‌انداز

> فرم معماری زمانی معنادار است که یک روز کامل زندگی انسان در آن بدون اصطحکاک جریان یابد.

## کاربرد مستقیم در استودیوی نیله

در دوره «استودیوی طراحی معماری برای زندگی»، هنرجو بدون وابستگی به ابزار خاص، یک خانه کامل را از بریف و برداشت سایت تا پلان، مقطع اقلیمی و سناریوی زیست طراحی و دفاع می‌کند تا سپس هر نرم‌افزار (Blender، Revit یا Rhino) در خدمت تصمیم او قرار گیرد.

## منابع مرجع و استانداردها

- [استاندارد بین‌المللی روشنایی روز در ساختمان — EN 17037 (CEN / VELUX Daylight Reference)](https://www.velux.com/what-we-do/research-and-knowledge/deic-basic-book/daylight/daylight-requirements-in-building-codes)
- [استاندارد آسایش حرارتی محیط‌های انسانی — ASHRAE Standard 55](https://www.ashrae.org/technical-resources/bookstore/standard-55-thermal-environmental-conditions-for-human-occupancy)
- [چارچوب مراحل طراحی و کاربری پروژه — RIBA Plan of Work](https://www.architecture.com/knowledge-and-resources/resources-landing-page/riba-plan-of-work)`,
    contentEn: `In many design studios, architectural massing is extruded inside 3D software before neighborhood context, solar path, and real occupant routines are ever understood. The outcome looks polished in isolation yet underperforms in everyday life.

## 1. Site Reading as the First Design Document

Site analysis goes far beyond boundary dimensions: it captures neighboring rooflines, pedestrian approaches, noise vectors, seasonal prevailing winds, and privacy sightlines. Recording these layers directly across site sections anchors early spatial decisions.

## 2. Daylight and Thermal Comfort as Plan Makers

Grounded in European daylighting guidance (EN 17037) and ASHRAE Standard 55 thermal comfort envelopes, room depth, window head height, and courtyard proportions govern both occupant well-being and operational energy. Placing active living zones toward controlled solar exposures while positioning service cores as thermal buffers precedes any software choice.

- Sizing transitional porches and courtyards for indoor–outdoor continuity
- Designing adaptable room bays for evolving family stages
- Controlling glare without sacrificing exterior views

> Architectural form earns value when an entire day of human life flows through it effortlessly.

## Studio Application

In Neeleh's Architecture for Life Studio, participants design and defend a residential house from brief and site reading to climatic sections—turning tools like Blender, Revit, or Rhino into instruments of architectural intent rather than guesswork.

## Authoritative References

- [Daylight Requirements & EN 17037 Overview](https://www.velux.com/what-we-do/research-and-knowledge/deic-basic-book/daylight/daylight-requirements-in-building-codes)
- [ASHRAE Standard 55 — Thermal Environmental Conditions](https://www.ashrae.org/technical-resources/bookstore/standard-55-thermal-environmental-conditions-for-human-occupancy)
- [RIBA Plan of Work Stages](https://www.architecture.com/knowledge-and-resources/resources-landing-page/riba-plan-of-work)`,
  },
  {
    slug: "executive-drafting-mistakes",
    courseSlug: "autocad-phase2",
    categorySlug: "training",
    tagSlugs: ["autocad", "gstarcad", "executive-drafting"],
    featured: true,
    readingMins: 7,
    title: "هفت اشتباه رایج در نقشه‌کشی اجرایی CAD و استاندارد ISO 13567 برای دفاتر معماری",
    titleEn: "Seven CAD Construction-Drawing Mistakes & ISO 13567 Layer Standards for Architecture Offices",
    excerpt: "بیشتر برگشت‌های کارگاهی از بی‌دقتی لایه‌بندی، ابعاد غیراسوشیتیو و نبود قرارداد نام‌گذاری می‌آید. استاندارد عملی AutoCAD / GstarCAD برای فاز دو.",
    excerptEn: "Most site rework stems from chaotic layering, non-associative dimensions, and broken Xrefs. Practical AutoCAD & GstarCAD Phase-2 discipline.",
    content: `نقشه اجرایی آخرین ایستگاه اصلاح خطا پیش از کارگاه است. بعد از صدور نقشه به پیمانکار، هر ناسازگاری خطی مستقیماً به تاخیر اجرایی و هزینه تبدیل می‌شود.

## ۱. استاندارد نام‌گذاری لایه (بر پایه منطق ISO 13567 و AIA)

وقتی هر ترسیم‌کار لایه‌های دلخواه خود را می‌سازد، فایل تجمیعی پروژه قفل می‌شود. استاندارد سه‌بخشی لایه‌ها (رشته-عنصر-وضعیت مثل \`A-WALL-FULL\`) و کنترل فایل قالب DWT از روز اول، تضمینی برای خوانایی چاپ با جدول‌های CTB/STB است.

## ۲. شش خطای پرتکرار کارگاهی و راه‌حل فنی

- مقیاس چشمی بدون Object Snap فعال که درزهای اجرایی ۷ سانتی‌متری می‌سازد
- شکستن پیوند ابعادگذاری (Non-associative Dimensions) یا تایپ عدد دستی بدون علامت N.T.S
- نبود مقیاس Annotative واحد برای متن و تگ در ویوپورت‌های ۱:۵۰ و ۱:۱۰۰
- درج Xref به‌صورت Attachment به‌جای Overlay که حلقه ارجاعی (Circular Reference) می‌سازد
- کپی‌کردن دیتیل پروژه قبلی بدون تطبیق ماژول، عایق حرارتی و کف‌سازی این پروژه
- نداشتن Sheet Set Manager و کنترل نسخه (Revision Cloud & Transmittal Log)

> نقشه اجرایی سند حقوقی است؛ هر خط آن در کارگاه به مترمربع مصالح و ساعت کار ترجمه می‌شود.

## کاربرد در دوره AutoCAD معماری نیله

در دوره «AutoCAD معماری»، کل این ساختار در سه سطح از ترسیم دقیق پلان تا ساخت Dynamic Blocks، Xref چندرشته‌ای، Sheet Set و اسکریپت‌های چاپ خودکار تمرین می‌شود.

## منابع مرجع و استانداردها

- [Autodesk AutoCAD Documentation — Dynamic Blocks, Xrefs & Sheet Sets](https://help.autodesk.com/view/ACD/2025/ENU/)
- [ISO 13567-1: Organization and Naming of CAD Layers](https://www.iso.org/standard/65656.html)`,
    contentEn: `Construction documents represent the final checkpoint before materials are ordered and concrete is poured. Once drawings reach site, geometric ambiguity immediately translates into rework and cost claims.

## 1. Disciplined Layer Naming (ISO 13567 / AIA Logic)

Ad-hoc layers break multi-person drafting teams. Establishing a structured \`Discipline-Element-Status\` convention (such as \`A-WALL-FULL\`) inside a locked office DWT template guarantees consistent CTB/STB plot weights across every sheet.

## 2. Six High-Cost Drafting Mistakes to Eliminate

- Eyeballing intersections instead of strict running Object Snaps
- Overriding associative dimensions manually instead of fixing model geometry
- Ignoring Annotative Scaling across 1:50 and 1:100 paper-space viewports
- Attaching nested Xrefs instead of Overlay mode, causing circular dependency bloat
- Blindly pasting legacy details without checking thermal insulation and slab build-ups
- Managing sheets manually instead of Sheet Set Manager and structured revision logs

> A construction drawing is a legal instrument: every misplaced line becomes real material and labor on site.

## Course Integration

In Neeleh's Architectural AutoCAD track, students build a complete office DWT template, parametric Dynamic Blocks, coordinated Xrefs, and automated Sheet Set PDF packages from residential plans through Phase-2 working drawings.

## Authoritative References

- [Autodesk AutoCAD Official Help — Sheet Sets, Dynamic Blocks & Xrefs](https://help.autodesk.com/view/ACD/2025/ENU/)
- [ISO 13567-1 — Technical Product Documentation: Organization of CAD Layers](https://www.iso.org/standard/65656.html)`,
  },
  {
    slug: "phase2-detailing-construction-qa",
    courseSlug: "phase2-working-drawings",
    categorySlug: "training",
    tagSlugs: ["executive-drafting"],
    featured: false,
    readingMins: 8,
    title: "نقشه‌های اجرایی فاز دو: پل میان ایده طراحی و واقعیت کارگاه ساختمانی",
    titleEn: "Phase-2 Working Drawings: Bridging Design Intent and Buildability on Site",
    excerpt: "تفاوت ترسیم صرف با تفکر اجرایی در فهم عایق‌کاری، پل حرارتی، تراز کف تمام‌شده و هماهنگی معماری با سازه و تاسیسات است.",
    excerptEn: "The gap between drafting lines and engineering buildability lies in thermal envelopes, waterproofing continuity, finished floor datums, and MEP shaft coordination.",
    content: `بسیاری از فارغ‌التحصیلان معماری ابزار ترسیم را می‌شناسند اما هنگام تهیه نقشه‌های فاز دو، نمی‌دانند لایه‌بندی واقعی یک دست‌انداز بام (Parapet)، درز انبساط، یا محل عبور لوله تاسیساتی از سقف کاذب دقیقاً چگونه اجرا می‌شود.

## ۱. پیوستگی لایه‌های عایق رطوبتی و حرارتی

در بزرگ‌نمایی ۱:۵ و ۱:۱۰، قلم طراحی باید ضخامت واقعی هر مصالح را بشناسد: قیرگونی یا غشای پلیمری بدون قطع‌شدن در کنج دست‌انداز، فلاشینگ فلزی با آبچکان (Drip Edge)، و عایق حرارتی پیوسته برای حذف پل حرارتی در تراز دال‌ها.

## ۲. هماهنگی سه‌گانه معماری، سازه و تاسیسات

- تطبیق تراز کف تمام‌شده (FFL) و کف سازه‌ای (SSL) در فضاهای تر و خشک
- کنترل بازشوها در همجواری ستون‌ها و بادبندها پیش از شاپ‌دراوینگ کارخانه
- ارتفاع‌سنجی سقف کاذب برای عبور کانال هوا و شیب‌بندی فاضلاب
- تکمیل جداول دقیق در، پنجره، نازک‌کاری و کدگذاری تیپ‌ها مطابق با برآورد مصالح

> دیتیل اجرایی خوب نه فقط زیباست، بلکه پیمانکار را از پرسش تلفنی و تصمیم‌گیری سلیقه‌ای در کارگاه بی‌نیاز می‌کند.

## کاربرد در دوره فاز دو و نقشه‌های اجرایی نیله

این دوره به‌صورت مستقل از یک نرم‌افزار خاص (Tool-Agnostic) برگزار می‌شود تا معمار با منطق ساخت، ضوابط ایمنی و دسترس‌پذیری و چک‌لیست کنترل کیفیت دفتر فنی مسلط شود.

## منابع مرجع و استانداردها

- [مقررات ملی ساختمان ایران — مبحث ۴ (الزامات عمومی ساختمان) و مبحث ۱۹ (صرفه‌جویی در مصرف انرژی)](https://inbr.ir/)
- [Chartered Institute of Architectural Technologists (CIAT) — Technical Detailing & Buildability](https://architecturaltechnology.com/)`,
    contentEn: `Many graduates know CAD commands fluently yet freeze when asked to draw a 1:5 roof parapet flashing detail, acoustic wet-room threshold, or suspended ceiling MEP clearance section.

## 1. Continuity of Waterproofing and Thermal Envelopes

At construction detail scales (1:5 and 1:10), every stroke represents real thickness and assembly sequence: uninterrupted waterproofing membranes wrapped up parapet upstands, metal coping with outward drip edges, and continuous insulation bridging slab-edge thermal paths.

## 2. Architecture–Structure–MEP Coordination Checks

- Aligning Finished Floor Levels (FFL) against Structural Slab Levels (SSL) in wet vs. dry rooms
- Verifying window/door rough openings against shear walls and steel bracing
- Budgeting plenum depth inside suspended ceilings for ductwork and sloped drainage runs
- Synchronizing door, window, and finish schedules cleanly with BOQ takeoffs

> A reliable working drawing answers contractor questions before they turn into site phone calls.

## Studio Application

Neeleh's tool-agnostic Phase-2 Working Drawings course builds practical construction engineering judgment across envelope details, stairs, wet zones, and tender QA checklists.

## Authoritative References

- [National Building Regulations of Iran — Sections 4 & 19](https://inbr.ir/)
- [CIAT Architectural Technology Standards](https://architecturaltechnology.com/)`,
  },
  {
    slug: "bim-revit-primer",
    courseSlug: "revit-bim",
    categorySlug: "industry",
    tagSlugs: ["bim", "revit", "openbim"],
    featured: true,
    readingMins: 7,
    title: "BIM و Revit در دفتر معماری: از پارامتریک بودن فمیلی‌ها تا هم‌رسانی داده در ISO 19650",
    titleEn: "BIM & Revit in Practice: From Parametric Families to Data-Driven Delivery under ISO 19650",
    excerpt: "مدل‌سازی اطلاعات ساختمان یعنی یکپارچه‌سازی هندسه، داده، جداول متره و استاندارد همکاری تیمی. راهنمای علمی حرکت از مدل منفرد به گردش‌کار هوشمند Revit.",
    excerptEn: "Building Information Modeling unifies geometry, metadata, live schedules, and team coordination. Practical guide to moving beyond 3D drafting in Revit.",
    content: `در سال‌های اخیر بسیاری از دفاتر از CAD به Revit کوچ کرده‌اند، اما گاهی از Revit دقیقاً مانند یک «اتوکد سه‌بعدی» استفاده می‌کنند: آبجکت‌های بدون داده، خطوط جزئیات روی‌هم‌افتاده و جداول دستی خارج از مدل. قدرت واقعی BIM زمانی آغاز می‌شود که مدل به‌عنوان «منبع واحد حقیقت» (Single Source of Truth) عمل کند.

## ۱. منطق فمیلی‌ها و Shared Parameters

در Revit، قلب سیستم ساخت Familyهای تمیز با Reference Plane و قیدهای ابعادی منطقی است. تعریف پارامترهای مشترک (Shared Parameters) باعث می‌شود اطلاعات هر در، پنجره و دیوار نه‌تنها در Tag نقشه خوانده شود، بلکه به‌طور مستقیم وارد Scheduleها و خروجی OpenBIM IFC گردد.

## ۲. همگام‌سازی داده، View Template و AI در Revit نوین

مستندات رسمی Autodesk در نسخه‌های متاخر Revit نشان می‌دهد پیوند داده مدل با ابزارهای تحلیلی، Generative Design و قابلیت‌های کمکی مانند Autodesk Assistant تنها زمانی نتیجه معتبر می‌دهند که Worksharing، سطح جزئیات (LOD) و ساختار اطلاعاتی پروژه استاندارد شده باشد.

- کنترل ظاهر شیت‌ها در سراسر پروژه با View Templates
- جداسازی مدل معماری، سازه و تاسیسات با Worksets و Coordinates مشترک
- بررسی منظم Warning Audit برای جلوگیری از کندی مدل در فاز دو

> BIM یعنی هر عنصر ساختمان یک رکورد داده دقیق است که هندسه تنها یکی از نماهای آن به‌شمار می‌آید.

## کاربرد در دوره Revit Architecture نیله

در دوره محوری Revit نیله، هنرجو از سطح مبتدی تا ایجاد Template اختصاصی دفتر، فمیلی‌های پارامتریک فرمول‌دار، Worksharing چندرشته‌ای و خروجی استاندارد IFC 4.3 پیش می‌رود.

## منابع مرجع و استانداردها

- [Autodesk Support — What AI Features Are Available in Revit?](https://www.autodesk.com/support/technical/article/caas/sfdcarticles/sfdcarticles/What-AI-features-are-available-in-Revit.html)
- [Autodesk University — Revit AI, Data and Connected Workflows](https://www.autodesk.com/autodesk-university/class/Whats-New-in-Revit-2027-AI-Data-and-Connected-Workflows-2026)
- [ISO 19650-1 — Information Management Using BIM](https://www.iso.org/standard/68078.html)`,
    contentEn: `Many offices adopt Revit only to treat it as 3D CAD—stacking uncoordinated model lines on top of generic boxes while typing door schedules separately in spreadsheets. True BIM begins when the model acts as a Single Source of Truth.

## 1. Parametric Families & Shared Parameters

Clean Revit architecture rests on properly constrained Families driven by Reference Planes and Shared Parameters. When attributes carry consistent GUIDs, every change updates plans, sections, tags, live BOQ schedules, and IFC exports simultaneously.

## 2. View Templates, Worksharing & Modern Connected Revit

Official Autodesk documentation highlights how Generative Design, cloud analytics, and assistant tools deliver reliable value only when underlying Worksets, shared coordinates, and LOD discipline are already clean.

- Controlling graphic consistency across dozens of sheets via View Templates
- Linking Structural and MEP disciplines via shared coordinate origins
- Running systematic Warning Audits to protect performance in Phase-2 documentation

> BIM means every building element is a structured data record where 3D geometry is simply one view of the underlying truth.

## Course Integration

Neeleh's flagship 3-tier Revit Architecture curriculum guides architects from clean residential modeling through conditional formula Families, studio Templates, Worksharing, and IFC 4.3 delivery.

## Authoritative References

- [Autodesk — AI Features in Revit Support Reference](https://www.autodesk.com/support/technical/article/caas/sfdcarticles/sfdcarticles/What-AI-features-are-available-in-Revit.html)
- [Autodesk University — AI, Data and Connected Workflows in Revit](https://www.autodesk.com/autodesk-university/class/Whats-New-in-Revit-2027-AI-Data-and-Connected-Workflows-2026)
- [ISO 19650-1 — Organization of Information Using BIM](https://www.iso.org/standard/68078.html)`,
  },
  {
    slug: "openbim-ifc-ids-bcf-workflow",
    courseSlug: "openbim-qa-control",
    categorySlug: "industry",
    tagSlugs: ["openbim", "bim", "automation"],
    featured: true,
    readingMins: 9,
    title: "OpenBIM، استاندارد IDS 1.0 و چرخه BCF: کنترل کیفیت هوشمند و مستقل از نرم‌افزار",
    titleEn: "OpenBIM, IDS 1.0 & BCF Coordination: Vendor-Neutral QA/QC Beyond Single Tools",
    excerpt: "چرا مهارت هماهنگی در معماری دیگر محدود به یک نرم‌افزار نیست؟ بررسی دقیق استانداردهای رسمی IFC 4.3، IDS 1.0، BCF و Bonsai/IfcOpenShell.",
    excerptEn: "Why BIM coordination is outgrowing proprietary software lock-in. Deep dive into buildingSMART IFC 4.3, machine-readable IDS 1.0 audits, BCF issues, and Bonsai.",
    content: `وابستگی کامل هماهنگی پروژه‌ها به فرمت‌های بسته یک شرکت خاص، دفاتر معماری را هنگام همکاری با مشاوران سازه و تاسیسات دچار گسست داده می‌کند. رویکرد OpenBIM بر پایه استانداردهای buildingSMART International راهکار ماندگار و بین‌المللی این چالش است.

## ۱. مثلث طلایی OpenBIM: IFC، IDS و BCF

- **IFC (Industry Foundation Classes):** زبان مشترک تبادل هندسه و فراداده ساختمان بدون قفل‌شدن به Revit یا Archicad
- **IDS 1.0 (Information Delivery Specification):** استاندارد ماشین‌خوان مصوب ۲۰۲۴ که دقیقاً مشخص می‌کند هر کلاس IFC چه Property Setهایی باید داشته باشد تا به‌صورت خودکار ممیزی شود
- **BCF (BIM Collaboration Format):** فرمت سبک و باز ثبت Issueها، زاویه دوربین و وضعیت رفع تداخل میان تیم‌ها در openCDE

## ۲. نقش Bonsai / IfcOpenShell و هوش مصنوعی نظارت‌پذیر

با ابزارهای متن‌باز مانند Bonsai (مبتنی بر IfcOpenShell در محیط Blender)، مهندس BIM می‌تواند فایل‌های IFC را مستقیماً بازرسی و ویرایش کند. در گام کنترل کیفیت هوشمند، AI برای خوشه‌بندی خطاهای پرتکرار BCF و پیش‌نویس خلاصه گزارش BEP به‌کار می‌رود، اما تایید نهایی همواره با مهندس مسئول است.

> مدل بدون استاندارد تبادل داده، صرفاً یک مجسمه سنگین دیجیتال است.

## کاربرد در دوره OpenBIM نیله

این دوره جایگزین ابزارمحوری قدیمی شده است تا معماران و مدیران BIM بتوانند بسته IFC چندرشته‌ای، فایل قوانین IDS، گزارش تداخل BCF و BEP کامل پروژه را در هر محیطی تولید و دفاع کنند.

## منابع مرجع و استانداردها

- [buildingSMART — Information Delivery Specification (IDS 1.0)](https://www.buildingsmart.org/standards/bsi-standards/information-delivery-specification-ids/)
- [buildingSMART — Industry Foundation Classes (IFC)](https://www.buildingsmart.org/standards/bsi-standards/industry-foundation-classes/)
- [buildingSMART — BIM Collaboration Format (BCF)](https://www.buildingsmart.org/standards/bsi-standards/bim-collaboration-format/)
- [buildingSMART Technical Standards & openCDE](https://technical.buildingsmart.org/)
- [Bonsai / IfcOpenShell Official Studio Documentation](https://docs.bonsaibim.org/studio/)`,
    contentEn: `Relying exclusively on proprietary single-vendor formats creates painful data bottlenecks whenever architects coordinate with structural and MEP consultants using diverse toolchains. buildingSMART International's OpenBIM ecosystem provides an enduring, software-independent alternative.

## 1. The OpenBIM Triad: IFC, IDS 1.0 & BCF

- **IFC (Industry Foundation Classes):** Neutral schema carrying both geometry and rich building semantics across Revit, Archicad, Rhino, and Blender
- **IDS 1.0 (Information Delivery Specification):** Formal machine-readable contract specifying required properties, classifications, and materials for automated model validation
- **BCF (BIM Collaboration Format):** Lightweight issue-tracking standard syncing camera viewpoints, flagged elements, and resolution status across openCDE teams

## 2. Bonsai (IfcOpenShell) & Auditable AI Summarization

Open-source Bonsai Studio lets BIM leads inspect and author native IFC elements directly inside Blender. Applied AI augments this pipeline by summarizing long BCF logs, clustering recurring clash categories, and drafting BEP compliance digests under human sign-off.

> A 3D model without open, machine-checkable data rules is simply a heavy digital sculpture.

## Course Integration

Neeleh's OpenBIM & Intelligent Model QA course trains BIM coordinators and consulting offices to author IDS rules, audit federated IFC models, manage BCF cycles, and align BEPs with ISO 19650.

## Authoritative References

- [buildingSMART International — Information Delivery Specification (IDS)](https://www.buildingsmart.org/standards/bsi-standards/information-delivery-specification-ids/)
- [buildingSMART — Industry Foundation Classes (IFC)](https://www.buildingsmart.org/standards/bsi-standards/industry-foundation-classes/)
- [buildingSMART — BIM Collaboration Format (BCF)](https://www.buildingsmart.org/standards/bsi-standards/bim-collaboration-format/)
- [buildingSMART Technical — IFC, BCF, IDS & openCDE](https://technical.buildingsmart.org/)
- [Bonsai / IfcOpenShell Official Documentation](https://docs.bonsaibim.org/studio/)`,
  },
  {
    slug: "revit-structure-rebar-coordination",
    courseSlug: "revit-structure",
    categorySlug: "training",
    tagSlugs: ["bim", "revit"],
    featured: false,
    readingMins: 6,
    title: "BIM سازه با Revit Structure: هماهنگی معماری و سازه از ستون‌گذاری تا آرماتور و شاپ‌دراوینگ",
    titleEn: "Structural BIM with Revit Structure: Framing, Rebar Detailing & Cross-Discipline Coordination",
    excerpt: "مدل‌سازی دقیق اسکلت بتنی و فولادی، تعریف Rebar Sets، کنترل تداخل با Copy/Monitor و تولید مستقیم شاپ‌دراوینگ و متره فولاد.",
    excerptEn: "Modeling concrete and steel frames, parametric Rebar Sets, Copy/Monitor architectural coordination, and shop drawing extraction in Revit Structure.",
    content: `اختلاف میان موقعیت ستون‌های معماری و پلان‌های محاسباتی سازه یکی از پرهزینه‌ترین تعارض‌های کارگاه است. استفاده از محیط یکپارچه Revit Structure این شکاف را با پیوند زنده مدل‌ها از بین می‌برد.

## ۱. هماهنگی شبکه آکس‌ها با Copy/Monitor

با لینک‌کردن فایل معماری و اجرای Copy/Monitor روی ترازها و محورهای سازه‌ای، هر جابه‌جایی در معماری بلافاصله در مدل سازه اخطار Coordinates و Coordination Review صادر می‌کند و مانع برون‌زدگی ستون داخل بازشوها می‌شود.

## ۲. آرماتورگذاری سه‌بعدی، Rebar Schedule و خروجی IFC

- مدل‌سازی دقیق خاموت، آرماتور طولی و وصله در محل گره‌های پرتراکم تیر-ستون
- استخراج مستقیم لیست‌وفر (Bar Bending Schedule) برای برآورد دقیق وزن میلگرد
- تولید شیت‌های Enlarged Structural Details و خروجی استاندارد IFC 4.3 برای پیمانکاران اجرا

## منابع مرجع و استانداردها

- [Autodesk Revit Structural Modeling & Rebar Documentation](https://help.autodesk.com/view/RVT/2025/ENU/?guid=GUID-68757653-387A-4536-A59F-D8040C6CE7A5)
- [buildingSMART IFC Structural Analytical & Physical Alignment](https://technical.buildingsmart.org/)`,
    contentEn: `Misaligned structural columns and architectural partitions remain one of the highest-cost surprises on construction sites. Revit Structure bridges design and execution through live model coordination.

## 1. Grid & Level Governance via Copy/Monitor

By linking the architectural Revit model and applying Copy/Monitor to datums and structural grids, any architectural shift automatically triggers Coordination Review alerts before rebar shop drawings go to fabrication.

## 2. 3D Rebar Modeling, Bar Schedules & OpenBIM Handoff

- Detailing dense beam-column joint stirrups and lap splices in 3D to prevent field congestion
- Generating automated Bar Bending Schedules directly tied to modeled Rebar Sets
- Issuing coordinated Structural Shop Drawings and IFC 4.3 exports for construction QA

## Authoritative References

- [Autodesk Revit Structure Official Documentation](https://help.autodesk.com/view/RVT/2025/ENU/?guid=GUID-68757653-387A-4536-A59F-D8040C6CE7A5)
- [buildingSMART Technical Standards](https://technical.buildingsmart.org/)`,
  },
  {
    slug: "dynamo-revit-office-automation",
    courseSlug: "dynamo-revit",
    categorySlug: "tools",
    tagSlugs: ["bim", "revit", "automation", "excel"],
    featured: false,
    readingMins: 7,
    title: "اتوماسیون Revit با Dynamo و Python: حذف کارهای تکراری شیت‌بندی و ممیزی داده",
    titleEn: "Automating Revit with Dynamo & Python: Batch Sheets, Excel Sync, and QA Auditing",
    excerpt: "چگونه گراف‌های بصری Dynamo و گره‌های Python در Revit API ساعت‌ها کار تکراری تغییر نام شیت‌ها، همگام‌سازی اکسل و ممیزی مدل را به چند ثانیه کاهش می‌دهند.",
    excerptEn: "Turn repetitive view creation, parameter renaming, and Excel room-data sync into reliable, one-click Dynamo and Python API workflows.",
    content: `در پروژه‌های واقعی، یک معمار بخش بزرگی از زمان فاز دو را صرف کارهای مکانیکی مثل ساخت ده‌ها شیت تکراری، تطبیق نام فضاها با جدول نازک‌کاری اکسل، یا چک‌کردن پرشدن کد پارامترها می‌کند. Dynamo زبان بصری ساخت گردش‌کارهای تکرارپذیر روی هسته Revit است.

## ۱. تبادل دوطرفه داده میان Revit و Excel/CSV

به‌جای کپی دستی داده‌های جدول در برگه‌های اکسل، گراف Dynamo می‌تواند تمام اتاق‌ها یا درها را استخراج کند، تغییرات مهندسی مدیر فنی یا کارفرما را از فایل CSV/Excel بخواند و تنها در همان پارامترهای مجاز بنشیند.

## ۲. از List Logic تا Python Node و Revit API

- استفاده از List.FilterByBoolMask برای فیلتر دقیق عناصر بدون تخریب مدل
- نوشتن اسکریپت‌های سبک Python Node با مدیریت Transaction برای کنترل خطا
- بسته‌بندی ابزارهای دفتر در قالب Custom Nodes همراه با مستندسازی نسخه‌ها

> هدف اتوماسیون حذف خلاقیت معمار نیست؛ آزادسازی زمان او از کارهای ماشینی است.

## منابع مرجع و استانداردها

- [Dynamo Primer & Official Visual Programming Guide](https://primer.dynamobim.org/)
- [Autodesk Revit API & Python Scripting Reference](https://help.autodesk.com/view/RVT/2025/ENU/)`,
    contentEn: `During Phase-2 delivery, teams routinely lose hours to mechanical chores—duplicating dozens of sheets, checking room codes, or copying finish data back and forth with Excel. Dynamo introduces visual automation directly over Revit's parametric database.

## 1. Reliable Bidirectional Revit ↔ Excel/CSV Sync

Instead of manual spreadsheet copy-paste errors, a structured Dynamo graph exports element parameters cleanly, validates engineering updates from Excel or CSV tables, and writes back only verified fields.

## 2. Scaling Beyond Nodes with Python & Revit API

- Filtering large category sets cleanly via List.FilterByBoolMask
- Wrapping safe Transaction blocks inside custom Python Nodes for error resilience
- Packaging documented studio QA/QC graphs for safe office-wide reuse

## Authoritative References

- [Official Dynamo Primer](https://primer.dynamobim.org/)
- [Autodesk Revit API Reference](https://help.autodesk.com/view/RVT/2025/ENU/)`,
  },
  {
    slug: "archicad-complex-profiles-teamwork",
    courseSlug: "archicad-bim",
    categorySlug: "tools",
    tagSlugs: ["bim", "openbim"],
    featured: false,
    readingMins: 6,
    title: "چابکی معماری در Archicad: از پروفیل‌های مرکب و جداول تعاملی تا BIMcloud Teamwork",
    titleEn: "Agile Architectural BIM in Archicad: Complex Profiles, Interactive Schedules & Teamwork",
    excerpt: "آشنایی با توانمندی‌های طراحی‌محور Archicad برای دفاتر معماری: مدل‌سازی لایه‌ای واقعی با Complex Profiles و همکاری تیمی روان.",
    excerptEn: "Why studio-led practices rely on Archicad: multi-skin Complex Profiles, graphic overrides, Interactive Schedules, and seamless IFC/BCF interoperability.",
    content: `برای بسیاری از دفاتر طراحی، Archicad به دلیل سرعت بصری در مدل‌سازی پلان و برش، انعطاف در Graphic Overrides و سبک‌بودن محیط کار، یک جایگزین جدی در اکوسیستم BIM به‌شمار می‌آید.

## ۱. Complex Profiles و ساختمان‌های چندلایه

با تعریف پروفیل‌های مرکب پارامتریک، دیوارها، قرنیزها، دست‌انداز بام و تیرهای شیبدار با مصالح واقعی و اولویت اتصال (Building Material Intersection Priority) ترسیم می‌شوند و در مقاطع فاز دو مستقیماً خوانا هستند.

## ۲. Interactive Schedules، Teamwork و تبادل IFC با تیم‌های Revit

- تغییر مستقیم مشخصات در و پنجره از داخل جدول تعاملی دوطرفه
- همکاری هم‌زمان تیم روی یک پروژه از طریق Hotlink Modules و BIMcloud
- تنظیم دقیق Translatorهای IFC و BCF برای تبادل بی‌خطا با مشاوران کاربر Revit

## منابع مرجع و استانداردها

- [Graphisoft Archicad Official User Guide — Complex Profiles & Teamwork](https://help.graphisoft.com/AC/28/INT/)
- [buildingSMART OpenBIM Interoperability with Archicad](https://www.buildingsmart.org/standards/bsi-standards/industry-foundation-classes/)`,
    contentEn: `For design-driven architecture studios, Graphisoft Archicad stands out for fast conceptual-to-detailed iteration, clean Graphic Overrides, and lightweight project files.

## 1. Constructible Layers via Complex Profiles

Using parametric Complex Profiles with material intersection priorities, walls, parapets, sills, and composite roofs automatically clean up in both 3D views and Phase-2 construction sections.

## 2. Interactive Schedules, BIMcloud Teamwork & OpenBIM

- Two-way editing directly inside Interactive Door/Window Schedules
- Modular multi-unit coordination with Hotlink Modules and BIMcloud Teamwork
- Tuned IFC & BCF Translators for smooth exchange alongside Revit consultants

## Authoritative References

- [Graphisoft Archicad Reference Guide](https://help.graphisoft.com/AC/28/INT/)
- [buildingSMART IFC Exchange Standards](https://www.buildingsmart.org/standards/bsi-standards/industry-foundation-classes/)`,
  },
  {
    slug: "interior-architecture-ergonomics-millwork",
    courseSlug: "interior-design",
    categorySlug: "training",
    tagSlugs: ["design-for-life", "executive-drafting"],
    featured: false,
    readingMins: 7,
    title: "معماری داخلی فراتر از دکوراسیون: ارگونومی، لایه‌بندی نور و دیتیل اجرایی نجاری و سقف",
    titleEn: "Interior Architecture Beyond Decoration: Ergonomics, Layered Lighting & Millwork Detailing",
    excerpt: "چگونه یک طراحی داخلی زیبا را از حد مودبورد به نقشه‌های قابل ساخت کابینت، نورپردازی لایه‌ای و برآورد واقعی مصالح برسانیم.",
    excerptEn: "Transforming interior concepts from moodboards into ergonomic spatial plans, layered lighting scenarios, bespoke cabinetry shop details, and BOQ clarity.",
    content: `طراحی داخلی حرفه‌ای با چیدن مبل و انتخاب رنگ پرده آغاز نمی‌شود؛ بلکه با خوانش دقیق سبک زندگی ساکنان، مسیرهای حرکتی بدون برخورد و مدیریت بودجه شروع می‌شود.

## ۱. ارگونومی حرکت و مثلث‌های عملکردی فضا

حفظ راهروهای استاندارد ۹۰ تا ۱۱۰ سانتی‌متری، ارگونومی میز کار و آشپزخانه، ارتفاع مناسب کلید و پریز و دسترسی نگهداری تأسیسات، پایه رضایت درازمدت کاربر است.

## ۲. طراحی سه لایه نور و دیتیل ساخت (Millwork)

- تفکیک نور عمومی (Ambient)، نور وظیفه‌ای (Task) روی سطوح کار و نور تاکیدی (Accent) بر اساس دمای رنگ (CCT) و شاخص نمود رنگ (CRI ≥ 90)
- ترسیم نقشه‌های شاپ‌دراوینگ کمدها و کابینت‌ها با محاسبه یراق‌آلات، درز انبساط چوب و تهویه لوازم توکار
- اتصال لیست متریال (Finish & Hardware Schedule) به برآورد هزینه واقعی پروژه

## منابع مرجع و استانداردها

- [IES Lighting Handbook & Architectural Layering Principles](https://www.ies.org/)
- [Neufert Architects' Data — Interior Ergonomics & Clearance Standards](https://www.wiley.com/en-us/Architects%27+Data%2C+5th+Edition-p-9781119284352)`,
    contentEn: `Professional interior architecture goes far deeper than styling furniture and accent cushions: it solves circulation friction, acoustic and visual comfort, lighting performance, and workshop buildability.

## 1. Human Ergonomics & Circulation Clearances

Sizing 90–110 cm primary circulation paths, ergonomic kitchen work zones, accessible joinery heights, and concealed service hatches prevents daily frustration.

## 2. Three-Layer Lighting & Shop-Ready Millwork Detailing

- Balancing Ambient, Task, and Accent luminaires using calibrated CCT and high CRI (≥ 90) metrics
- Drawing custom cabinetry and ceiling shop details with real hardware tolerances and ventilation gaps
- Linking Finish and Hardware Schedules directly to transparent client budgets

## Authoritative References

- [Illuminating Engineering Society (IES) Lighting Standards](https://www.ies.org/)
- [Neufert Architects' Data — Spatial & Ergonomic Dimensions](https://www.wiley.com/en-us/Architects%27+Data%2C+5th+Edition-p-9781119284352)`,
  },
  {
    slug: "bioclimatic-passive-comfort-architecture",
    courseSlug: "climate-comfort-sustainable-design",
    categorySlug: "industry",
    tagSlugs: ["climate-performance", "design-for-life"],
    featured: false,
    readingMins: 8,
    title: "طراحی اقلیمی و آسایش غیرفعال: ترجمه داده‌های آب‌وهوا به سایه، تهویه و مصالح معماری",
    titleEn: "Bioclimatic & Passive Comfort Architecture: Translating Weather Data into Form and Envelope",
    excerpt: "چطور پیش از اتکا به تجهیزات مکانیکی پرمصرف، جهت‌گیری ساختمان، عمق سایه‌بان، تهویه دودکشی و جرم حرارتی را با اقلیم ایران هماهنگ کنیم.",
    excerptEn: "Reducing mechanical cooling/heating loads through solar-tuned orientation, dynamic overhang geometry, stack ventilation, and regional thermal mass.",
    content: `در اقلیم‌های متنوع ایران، کپی‌کردن نماهای تمام‌شیشه بدون محاسبه تابش خورشید، ساختمان‌ها را به گلخانه‌های نیازمند چیلرهای سنگین تبدیل کرده است. معماری پایدار با طراحی غیرفعال (Passive Design) آغاز می‌شود.

## ۱. خوانش نمودار سایکرومتریک و مسیر خورشید

تحلیل دما، رطوبت نسبی، باد غالب و زوایای تابش زمستان و تابستان نشان می‌دهد در چه ماه‌هایی به جرم حرارتی (Thermal Mass)، تبخیر خنک‌کننده یا تهویه طبیعی نیازمندیم. برای جبهه جنوب، یک سایه‌بان افقی حساب‌شده آفتاب تند ۷۶ درجه تابستان را مسدود و نور ۳۱ درجه زمستان را جذب می‌کند.

## ۲. تهویه متقاطع، دودکشی و کاهش کربن نهفته

- ایجاد اختلاف ارتفاع ورودی باد خنک و خروجی هوای گرم در سقف (Stack Effect)
- انتخاب مصالح بومی کم‌کربن (آجر، سنگ، عایق‌های بازیافتی) در کنار پنجره‌های با ضریب U و SHGC مناسب

## منابع مرجع و استانداردها

- [ASHRAE Standard 55 & Bioclimatic Chart Methodology](https://www.ashrae.org/technical-resources/bookstore/standard-55-thermal-environmental-conditions-for-human-occupancy)
- [Ladybug Tools — Open Climate & Solar Fundamentals](https://www.ladybug.tools/)`,
    contentEn: `Across Iran's diverse climates, copying unshaded glass curtain walls turns buildings into energy-hungry greenhouses. Resilient sustainable design begins with passive architecture before sizing mechanical equipment.

## 1. Psychrometric Charts & Solar Geometry

Reading seasonal temperature, humidity, wind roses, and solar altitude separates months requiring thermal mass or evaporative cooling from those needing winter solar gain. A calibrated south overhang blocks steep summer sun while admitting low winter daylight.

## 2. Cross/Stack Ventilation & Low-Carbon Material Envelopes

- Harnessing vertical thermal buoyancy (Stack Effect) to exhaust warm indoor air naturally
- Specifying durable regional materials with calibrated U-values and SHGC glazing ratios

## Authoritative References

- [ASHRAE Standard 55 — Thermal Comfort Methodology](https://www.ashrae.org/technical-resources/bookstore/standard-55-thermal-environmental-conditions-for-human-occupancy)
- [Ladybug Tools Climate Reference](https://www.ladybug.tools/)`,
  },
  {
    slug: "landscape-green-infrastructure-microclimate",
    courseSlug: "landscape-outdoor-design",
    categorySlug: "industry",
    tagSlugs: ["climate-performance", "design-for-life"],
    featured: false,
    readingMins: 7,
    title: "طراحی منظر و زیرساخت سبز: کنترل میکرواقلیم، مدیریت آب باران و کاشت کم‌آب‌بر",
    titleEn: "Landscape Architecture & Green Infrastructure: Microclimate, Stormwater Swales & Xeric Planting",
    excerpt: "منظر معماری صرفاً چمن‌کاری تزئینی نیست؛ طراحی توپوگرافی، سایه‌اندازی تاج درختان، باغچه بارانی (Bioswale) و مسیرهای انسانی کم‌هزینه است.",
    excerptEn: "Moving beyond decorative lawns toward resilient grading, canopy shade modeling, stormwater bioswales, and drought-adapted native planting.",
    content: `در اقلیم خشک و نیمه‌خشک، نگهداری فضاهای باز پرمصرف آب با چمن‌های وارداتی هم پرهزینه است و هم ناپایدار. طراحی منظر معاصر، فضای باز را به عنوان یک سیستم اکولوژیک و خنک‌کننده می‌بیند.

## ۱. مدیریت آب روان و کفسازی نفوذپذیر

با شیب‌بندی حساب‌شده (Grading) و هدایت آب باران به گودال‌های نفوذی کاشته‌شده (Bioswale)، رواناب به‌جای هدررفتن در جوی خیابان، ریشه درختان سایه‌انداز حیاط را تغذیه می‌کند.

## ۲. سایه‌اندازی زیستی و کاهش جزیره گرمایی

- استفاده از گونه‌های بومی خزان‌دار در جبهه جنوب برای سایه تابستانی و آفتاب زمستانی
- کاهش سطوح آسفالت و سنگ تیره برای افت محسوس دمای حیاط در شب‌های تابستان
- طراحی سطوح مکث، آب‌نما و نورپردازی کم‌مصرف با توجه به هزینه نگهداری بلندمدت

## منابع مرجع و استانداردها

- [ASLA — Sustainable Landscape Design & Green Infrastructure Guides](https://www.asla.org/sustainablelandscapes/)
- [SITES Rating System — Water & Soil Conservation Reference](https://www.sustainablesites.org/)`,
    contentEn: `In arid and semi-arid regions, water-intensive decorative lawns quickly become unsustainable liabilities. Contemporary landscape architecture designs outdoor spaces as living microclimatic infrastructure.

## 1. Grading, Permeable Paving & Stormwater Bioswales

Careful contour grading channels seasonal rainwater into vegetated bioswales rather than storm drains—recharging courtyard soil moisture and supporting resilient shade trees.

## 2. Canopy Shade & Urban Heat Mitigation

- Planting deciduous native trees along southern/western edges for summer cooling and winter warmth
- Replacing heat-retaining dark paving with permeable light stone and shaded seating alcoves

## Authoritative References

- [ASLA Sustainable Landscapes Guides](https://www.asla.org/sustainablelandscapes/)
- [SITES Landscape Sustainability Rating System](https://www.sustainablesites.org/)`,
  },
  {
    slug: "human-scale-urban-public-spaces",
    courseSlug: "urban-design-public-spaces",
    categorySlug: "industry",
    tagSlugs: ["design-for-life"],
    featured: false,
    readingMins: 7,
    title: "طراحی فضاهای عمومی انسان‌محور: خوانایی مسیر، دسترسی فراگیر و زندگی اجتماعی شهر",
    titleEn: "Human-Scale Urban Public Spaces: Walkability, Universal Accessibility & Social Life",
    excerpt: "اصول عملی بازآفرینی پلازاها و پیاده‌راه‌ها بر اساس مشاهده رفتار شهروندان، مقیاس جداره‌های فعال، رمپ‌های فراگیر و ایمنی شبانه.",
    excerptEn: "Observing pedestrian behavior, active street edges, 1:12 universal ramps, microclimatic shade, and night lighting to design inclusive urban places.",
    content: `فضاهای عمومی موفق نه با الگوهای هندسی انتزاعی از نمای هوایی، بلکه در تراز چشم عابر پیاده و از دل مشاهده رفتار واقعی مردم شکل می‌گیرند.

## ۱. دوازده معیار کیفیت مکان در تراز انسانی

بر مبنای پژوهش‌های یان گل (Jan Gehl) و منشورهای فضای عمومی معاصر، امنیت تردد در شب، دسترس‌پذیری کامل برای سالمندان و توان‌یابان (شیب حداکثر ۱:۱۲ و خط بساوایی)، فرصت توقف و نشستن در سایه و پیوستگی جداره تجاری/فرهنگی فعال، معیار زنده بودن یک میدان است.

## ۲. از برداشت میدانی تا مقطع طراحی خیابان

- ثبت نقشه‌های حرکت و توقف عابران (Behavioral Mapping) در ساعات مختلف روز
- تنظیم نسبت ارتفاع جداره به عرض معبر برای حس محصوریت دلپذیر و ورود نور

## منابع مرجع و استانداردها

- [Gehl Institute / Public Space Public Life Quality Assessment Tools](https://www.gehlpeople.com/tools/)
- [UN-Habitat — Global Public Space Programme & Inclusive Cities](https://unhabitat.org/topic/public-space)`,
    contentEn: `Thriving public plazas are rarely born from abstract bird's-eye geometry—they succeed at eye level by supporting daily pedestrian movement, social pause, and universal dignity.

## 1. Eye-Level Quality & Universal Accessibility

Building on public-life observation frameworks, vibrant streets combine safe nighttime illumination, step-free 1:12 accessibility ramps, tactile paving, shaded seating, and active ground-floor frontages.

## 2. From Behavioral Mapping to Street Sections

- Mapping desire lines and gathering edges across morning, noon, and evening cycles
- Calibrating building height-to-street width ratios for human enclosure and winter sun

## Authoritative References

- [Gehl Public Space Assessment Tools](https://www.gehlpeople.com/tools/)
- [UN-Habitat Public Space Guidelines](https://unhabitat.org/topic/public-space)`,
  },
  {
    slug: "heritage-adaptive-reuse-conservation",
    courseSlug: "heritage-adaptive-reuse",
    categorySlug: "industry",
    tagSlugs: ["design-for-life", "executive-drafting"],
    featured: false,
    readingMins: 8,
    title: "مرمت و بازآفرینی تطبیقی بناهای تاریخی: از منشور ونیز تا مداخله برگشت‌پذیر",
    titleEn: "Architectural Heritage & Adaptive Reuse: From the Venice Charter to Reversible Interventions",
    excerpt: "چگونه بناهای ارزشمند موجود را بدون آسیب به اصالت تاریخی و با استفاده از ساختارهای سبک و برگشت‌پذیر برای کاربری فرهنگی/اجتماعی امروز احیا کنیم.",
    excerptEn: "Diagnosing historic fabric and moisture pathology to insert light, reversible contemporary structures grounded in Venice and Burra conservation charters.",
    content: `بازآفرینی تطبیقی (Adaptive Reuse) نه‌تنها میراث فرهنگی و حافظه شهر را زنده نگه می‌دارد، بلکه با حفظ انرژی نهفته سازه موجود، یکی از پایدارترین راهکارهای معماری معاصر است.

## ۱. شناخت ارزش، آسیب‌شناسی و اصالت بنا

پیش از هر طراحی مداخله، مستندنگاری هندسی دقیق، تحلیل رطوبت صعودی در پای دیوارها، خوانش ترک‌های سازه‌ای طاق و قوس و تفکیک بخش‌های اصیل از الحاقات ناهمگون ضروری است.

## ۲. اصول منشور ونیز و منشور بورا در مداخله امروزی

- تمایز صادقانه مداخله جدید از بافت تاریخی به‌جای جعل تاریخی (Non-imitating)
- طراحی سازه‌های مستقل و برگشت‌پذیر (مانند نیم‌طبقه یا سایه‌بان فولادی سبک بدون درگیری مخرب با آجر تاریخی)
- استفاده از ملات‌های همخوان آهکی به‌جای سیمان پرتلند نفوذناپذیر در جداره‌های سنتی

## منابع مرجع و استانداردها

- [ICOMOS — International Charter for the Conservation and Restoration (Venice Charter)](https://www.icomos.org/en/participer/179-articles-en-francais/ressources/charters-and-standards/157-the-venice-charter)
- [Australia ICOMOS — The Burra Charter for Places of Cultural Significance](https://australia.icomos.org/publications/burra-charter-practice-notes/)`,
    contentEn: `Adaptive reuse protects urban memory while preserving the immense embodied carbon of existing historic structures. Successful conservation balances respect for heritage fabric with vibrant contemporary life.

## 1. Value Assessment & Pathology Diagnosis

Before designing any new program, architects document vault and masonry geometry, trace rising capillary damp, interpret structural cracks, and distinguish authentic historic phases from later ad-hoc alterations.

## 2. Reversible Interventions Under Venice & Burra Charters

- Ensuring contemporary additions read honestly without mimicking fake historic ornament
- Designing reversible lightweight steel mezzanines or pavilions isolated from load-bearing masonry
- Specifying vapor-permeable lime mortars rather than destructive Portland cement repairs

## Authoritative References

- [ICOMOS Venice Charter](https://www.icomos.org/en/participer/179-articles-en-francais/ressources/charters-and-standards/157-the-venice-charter)
- [Australia ICOMOS Burra Charter](https://australia.icomos.org/publications/burra-charter-practice-notes/)`,
  },
  {
    slug: "sketchup-fast-workflow",
    courseSlug: "sketchup-modeling",
    categorySlug: "training",
    tagSlugs: ["sketchup", "rendering"],
    featured: false,
    readingMins: 6,
    title: "مدل‌سازی سریع و تمیز در SketchUp: نظم Outliner، حجم‌پردازی اقلیمی و خروجی LayOut",
    titleEn: "Clean Rapid Architectural Modeling in SketchUp: Outliner Discipline, Sun Studies & LayOut",
    excerpt: "تفاوت مدل سبک و آماده رندر یا انتقال به Blender با فایل‌های قفل‌شده SketchUp در سه قاعده ساخت کامپوننت، تمیزکاری مش و شیت‌بندی دقیق LayOut.",
    excerptEn: "Keeping SketchUp lightning-fast from early DWG massing through clean Component hierarchies, shadow studies, and vector 2D LayOut packages.",
    content: `SketchUp همچنان یکی از سریع‌ترین ابزارها برای آزمودن حجم اولیه، تراز دید حیاط و نمایش نسبت‌های فضایی به کارفرما است؛ به شرط آنکه از دقیقه اول نظم هندسی آن رعایت شود.

## ۱. انضباط Group و Component به‌جای هندسه چسبیده

هندسه آزاد بدون Group در SketchUp مثل سیمان خیس به هم می‌چسبد و اصلاح حجم را ناممکن می‌کند. سازمان‌دهی درخت Outliner و نام‌گذاری Tags بر پایه طبقه و عنصر، مدل را برای انتقال تمیز به Blender یا موتورهای رندر آماده نگه می‌دارد.

## ۲. استفاده معماری از Shadow Study و LayOut

- تنظیم دقیق مختصات جغرافیایی (Geo-location) و جهت شمال پروژه برای بررسی سایه‌بندی ساعت به ساعت
- تبدیل مستقیم Scenes با سبک خطی برداری به نقشه‌های مقیاس‌دار پلان، نما و مقطع در LayOut

## منابع مرجع و استانداردها

- [Trimble SketchUp & LayOut Official Help Center](https://help.sketchup.com/en)
- [SketchUp Geo-location & Solar Shadow Modeling Docs](https://help.sketchup.com/en/sketchup/casting-real-world-shadows)`,
    contentEn: `SketchUp remains an unmatched tool for testing architectural massing, courtyard sightlines, and client spatial intuition—provided geometric hygiene starts from line one.

## 1. Outliner & Component Discipline

Loose, ungrouped faces fuse together destructively. Grouping every structural wall, slab, and repeating component inside a clean Outliner tree keeps scenes nimble for sunlight testing and clean export into Blender or Lumion.

## 2. Real-World Sun Studies & Scaled LayOut Sheets

- Geo-locating the site accurately to verify seasonal shading across courtyards and openings
- Sending vector-rendered Scenes into LayOut for crisp dimensioned plans, elevations, and sections

## Authoritative References

- [Trimble SketchUp & LayOut Official Documentation](https://help.sketchup.com/en)
- [SketchUp Solar Shadow Modeling Guide](https://help.sketchup.com/en/sketchup/casting-real-world-shadows)`,
  },
  {
    slug: "blender-open-source-architecture-pipeline",
    courseSlug: "blender-architecture",
    categorySlug: "tools",
    tagSlugs: ["blender", "openbim", "rendering", "parametric-design"],
    featured: true,
    readingMins: 10,
    title: "خط تولید یکپارچه معماری در Blender 5.2 LTS: از مدل دقیق و Geometry Nodes تا Cycles، Bonsai OpenBIM و AI",
    titleEn: "Integrated Open-Source Architecture Pipeline in Blender 5.2 LTS: Cycles, Geometry Nodes, Bonsai IFC & bpy",
    excerpt: "چرا بلندر به ستون فقرات استودیویی آکادمی نیله تبدیل شد؟ تحلیل جامع چرخه پایدار ۵.۲ LTS، قابلیت‌های ۵.۳، رندرینگ فیزیکی و اتصال مستقیم به IFC و ComfyUI.",
    excerptEn: "Why Blender serves as Neeleh Academy's strategic spatial backbone: Blender 5.2 LTS & 5.3, Geometry Nodes facades, Cycles/EEVEE PBR lighting, Compositor, Bonsai OpenBIM, and Python.",
    content: `تا دیروز، دفاتر معماری برای مدل‌سازی آزاد، رندرینگ فیزیکی، انیمیشن، طراحی الگوریتمیک و خروجی OpenBIM ناچار به نصب و پرداخت هزینه پنج نرم‌افزار مجزا و درگیری همیشگی با تبدیل فایل بودند. امروز اکوسیستم متن‌باز **Blender** این شکاف را با کیفیت تولید استودیویی پر کرده است.

## ۱. انتخاب نسخه پایدار آموزشی: Blender 5.2 LTS و چشم‌انداز ۵.۳

بر اساس سیاست رسمی انتشار بنیاد Blender، نسخه **Blender 5.2 LTS** (منتشرشده با پشتیبانی بلندمدت تا جولای ۲۰۲۸) بستر مطمئن و پایدار پروژه‌های استودیویی است، در حالی که امکانات جدید **Blender 5.3** مانند بهبودهای Gaussian Splats، شتاب‌دهی Geometry Nodes، بهینه‌سازی Cycles/EEVEE و Video Sequencer افق تولید محتوای فضایی را گسترش می‌دهند.

## ۲. چهار ستون معماری در Blender مدرن

- **مدل‌سازی دقیق و Geometry Nodes:** ایجاد دارایی‌های پارامتریک قابل استفاده مجدد برای لوور نما، پله، نرده و چیدمان سایت بدون کدنویسی پیچیده
- **رندرینگ فیزیکی Cycles و پیش‌نمایش آنی EEVEE:** تنظیم متریال Principled BSDF، نور آسمان فیزیکی (Nishita)، مدیریت رنگ AGX و کاهش زمان رندر برای ددلاین دفاتر
- **Compositor و Python API (bpy):** اصلاح رنگ غیرمخرب، افزودن پاس‌های مه و عمق میدان درون خود نرم‌افزار و خودکارسازی صحنه‌آرایی با اسکریپت‌های \`bpy\`
- **اتصال به OpenBIM از طریق Bonsai (IfcOpenShell):** امکان وارد کردن، ممیزی و مدل‌سازی بومی کلاس‌های IFC در کنار محیط مدل‌سازی Blender

> Blender نه یک جایگزین سطحی برای BIM است و نه صرفاً نرم‌افزار انیمیشن؛ بلکه کارگاه مرکزی تجسم، طراحی مولد و اتصال OpenBIM/AI معمار معاصر است.

## کاربرد در دوره محوری ۱۲ ماژولی Blender نیله

این دوره به‌صورت گام‌به‌گام طی ۱۲ ماژول، معمار را از صفرِ ناوبری و واردکردن DWG تا تحویل یک خانه کامل با Asset Library اختصاصی، شیدرهای PBR، گراف Geometry Nodes، خروجی IFC و پل اتصال کنترل‌شده به ComfyUI می‌رساند.

## منابع مرجع و مستندات رسمی

- [Blender Releases & Version Policy](https://www.blender.org/releases/)
- [Blender 5.2 LTS Official Release Notes](https://www.blender.org/releases/5-2/)
- [Blender 5.3 Release Notes (Gaussian Splats, Cycles, Geometry Nodes, VSE)](https://www.blender.org/releases/5-3/)
- [Blender 5.2 Geometry Nodes Manual](https://docs.blender.org/manual/en/5.2/modeling/geometry_nodes/index.html)
- [Blender 5.2 Render Engines Manual (Cycles & EEVEE)](https://docs.blender.org/manual/en/5.2/render/render_engines.html)
- [Blender 5.2 Compositor Manual](https://docs.blender.org/manual/en/5.2/compositing/usage.html)
- [Blender Python API (bpy) Documentation](https://docs.blender.org/api/current/)
- [Bonsai / IfcOpenShell OpenBIM Documentation](https://docs.bonsaibim.org/studio/)`,
    contentEn: `For decades, architectural studios were forced to juggle five separate proprietary licenses—one tool for massing, another for rendering, another for parametric paneling, and yet another for BIM visualization—losing fidelity at every file export. Today, the open-source **Blender** ecosystem bridges that gap cleanly.

## 1. Studio Stability: Blender 5.2 LTS & 5.3 Advancements

Following the Blender Foundation's official release lifecycle, **Blender 5.2 LTS** (supported long-term through July 2028) gives studios rock-solid production stability, while **Blender 5.3** pushes spatial production forward with Gaussian Splats, Geometry Nodes performance gains, Cycles/EEVEE refinements, and Video Sequencer enhancements.

## 2. Four Architectural Pillars in Modern Blender

- **Precision Modeling & Geometry Nodes:** Building parametric facades, louvers, stairs, and modular Asset Libraries non-destructively
- **Physical Cycles & Real-Time EEVEE Rendering:** Tuning Principled BSDF materials, Nishita sky lighting, and AgX color management for crisp architectural realism
- **Non-Destructive Compositor & Python API (bpy):** Performing multi-pass glare, mist, and grading directly inside Blender while automating repetitive scene prep via \`bpy\` scripts
- **Native OpenBIM via Bonsai (IfcOpenShell):** Inspecting and editing true IFC 4.3 classes as an architectural complement to Revit and Archicad

> Blender is neither a replacement for core BIM authoring nor mere animation software—it is the contemporary architect's open hub for spatial modeling, generative logic, Cycles visualization, and AI/OpenBIM bridges.

## Course Integration

Neeleh's 12-module flagship Blender Architecture track takes learners from DWG import and modeling hygiene through procedural Geometry Nodes assets, Cycles/EEVEE lighting, Bonsai IFC exchange, bpy scripting, and controlled ComfyUI workflows.

## Authoritative References

- [Blender Foundation Releases Policy](https://www.blender.org/releases/)
- [Blender 5.2 LTS Release Notes](https://www.blender.org/releases/5-2/)
- [Blender 5.3 Release Notes](https://www.blender.org/releases/5-3/)
- [Blender 5.2 Geometry Nodes Manual](https://docs.blender.org/manual/en/5.2/modeling/geometry_nodes/index.html)
- [Blender 5.2 Render Engines Manual](https://docs.blender.org/manual/en/5.2/render/render_engines.html)
- [Blender 5.2 Compositor Manual](https://docs.blender.org/manual/en/5.2/compositing/usage.html)
- [Blender Python API Documentation](https://docs.blender.org/api/current/)
- [Bonsai Studio / IfcOpenShell Documentation](https://docs.bonsaibim.org/studio/)`,
  },
  {
    slug: "migrating-3dsmax-vray-to-blender-cycles",
    courseSlug: "max-vray-to-blender-workshop",
    categorySlug: "tools",
    tagSlugs: ["blender", "rendering"],
    featured: false,
    readingMins: 6,
    title: "راهنمای فنی مهاجرت پروژه‌های 3ds Max و V-Ray به Blender Cycles بدون افت کیفیت",
    titleEn: "Migrating Legacy 3ds Max & V-Ray Architectural Scenes cleanly to Blender Cycles",
    excerpt: "چک‌لیست عملی تبدیل آرشیوهای قدیمی MAX/VRayMtl به ساختار استاندارد Principled BSDF، مدیریت تکسچرهای گمشده و کالیبراسیون نور در Cycles.",
    excerptEn: "Step-by-step migration playbook: auditing modifiers, translating FBX/USD/glTF assets, rebuilding VRayMtl shaders in Principled BSDF, and matching light balance.",
    content: `دفاتر باسابقه معماری گنجینه‌ای از پروژه‌ها، مبلمان و صحنه‌های قدیمی در فرمت 3ds Max و V-Ray دارند و نمی‌خواهند با مهاجرت به خط تولید Blender این سرمایه را از دست بدهند. انتقال اصولی، یک پروتکل شفاف فنی دارد.

## ۱. ممیزی و آماده‌سازی صحنه مبدأ پیش از Export

Modifierهای اختصاصی (مانند برخی پلاگین‌های پارچه‌سازی یا اسکتر) باید پیش از خروجی Bake/Collapse شوند. واحد اندازه‌گیری و مقیاس (Metric Centimeters/Meters) پیش از ذخیره FBX یا USD یکسان‌سازی و مسیر تمام بافت‌ها (Asset Tracking) جمع‌آوری می‌شود.

## ۲. بازسازی منطق متریال و نور در Cycles

- ترجمه کانال‌های Diffuse، Roughness و Normal از VRayMtl به گره‌های **Principled BSDF** در Blender
- جایگزینی VRaySun & Sky با سیستم **Nishita Physical Sky** و کالیبراسیون Exposure با مدیریت رنگ AgX
- استفاده از Portal Lights و Denoiser برای رسیدن به هم‌ارزی کیفی با سرعت رندر بالاتر

## منابع مرجع و استانداردها

- [Blender 5.2 Render Engines & Cycles Principled BSDF Reference](https://docs.blender.org/manual/en/5.2/render/render_engines.html)
- [Blender USD / FBX Scene Import & Asset Pipeline Documentation](https://docs.blender.org/manual/en/5.2/files/import_export.html)`,
    contentEn: `Established architecture offices hold years of curated furniture libraries and past projects in 3ds Max and V-Ray. Moving to an open Blender pipeline doesn't mean abandoning those assets—provided migration follows a clean technical checklist.

## 1. Auditing & Preparing Legacy Source Scenes

Proprietary modifiers and third-party scatters must be collapsed cleanly, scene units unified to real-world meters, and scattered texture maps consolidated prior to FBX, glTF, or USD export.

## 2. Translating Shaders & Lighting into Cycles

- Mapping Diffuse, Roughness, Metallic, and Normal inputs from legacy VRayMtl slots into Blender's Principled BSDF
- Replacing VRaySun/Sky rigs with calibrated Nishita Physical Sky and AgX color management
- Matching contrast, glass refraction, and IES profiles across benchmark test renders

## Authoritative References

- [Blender 5.2 Render Engines Manual](https://docs.blender.org/manual/en/5.2/render/render_engines.html)
- [Blender 5.2 Scene Import/Export Docs](https://docs.blender.org/manual/en/5.2/files/import_export.html)`,
  },
  {
    slug: "ladybug-honeybee-building-performance",
    courseSlug: "building-performance-simulation",
    categorySlug: "tools",
    tagSlugs: ["climate-performance", "grasshopper", "rhino"],
    featured: false,
    readingMins: 9,
    title: "شبیه‌سازی علمی عملکرد ساختمان با Ladybug و Honeybee: نور روز، انرژی و کربن عملیاتی",
    titleEn: "Building Performance Simulation with Ladybug & Honeybee: Radiance Daylight, EnergyPlus & Carbon",
    excerpt: "جایگزینی حدس‌های تزئینی با تحلیل عددی تابش خورشید، استاندارد نور روز Radiance (sDA/ASE)، مدل انرژی EnergyPlus و سنجش کربن ساختمان.",
    excerptEn: "Replacing guesswork with reproducible EPW solar studies, Radiance sDA/ASE daylighting, OpenStudio/EnergyPlus EUI modeling, and embodied carbon evaluation.",
    content: `ادعای «ساختمان سبز» بدون اعداد قابل سنجش صرفاً یک برچسب تبلیغاتی است. اکوسیستم **Ladybug Tools** و **Honeybee** معمار را مستقیماً به موتورهای معتبر علمی **Radiance** و **OpenStudio / EnergyPlus** متصل می‌کند.

## ۱. تحلیل اولیه سایت با Ladybug

با بارگذاری فایل آب‌وهوای ساعتی (EPW) منطقه، میزان تابش دریافتی نماها (Incident Radiation)، ساعت‌های آفتاب‌پذیری حیاط و بادغالب قبل از نهایی‌شدن حجم سنجیده می‌شود تا فرم بر پایه شواهد شکل بگیرد.

## ۲. نور روز و مدل انرژی در Honeybee و کربن در Autodesk Insight

- محاسبه شاخص‌های استاندارد روشنایی روز مانند Spatial Daylight Autonomy (sDA) و Annual Sunlight Exposure (ASE) با موتور Radiance
- شبیه‌سازی مصرف انرژی سالانه گرمایش، سرمایش و روشنایی (EUI kWh/m²·yr) با EnergyPlus
- بررسی کربن عملیاتی و نهفته و مقایسه دقیق دو گزینه طراحی (همراه با مستندسازی فرض‌ها و امکان استفاده از تحلیلگر متن AI برای خلاصه‌سازی گزارش بدون دستکاری اعداد شبیه‌سازی)

## منابع مرجع و استانداردها

- [Ladybug Tools Official Documentation](https://www.ladybug.tools/)
- [Honeybee Documentation (Radiance & OpenStudio/EnergyPlus)](https://www.ladybug.tools/honeybee.html)
- [Autodesk Insight / Carbon Analysis Official Reference](https://www.autodesk.com/products/insight/overview/)`,
    contentEn: `Claiming a design is sustainable without quantitative verification is empty marketing. **Ladybug Tools** and **Honeybee** connect architectural geometry straight to validated physics engines **Radiance** and **OpenStudio / EnergyPlus**.

## 1. Climate & Solar Envelope Diagnostics with Ladybug

Loading local EPW hourly weather files allows designers to test roof solar yield, facade heat load, and courtyard sun-hours directly inside their geometric workflow.

## 2. Radiance Daylight, EnergyPlus EUI & Carbon Trade-Offs

- Measuring Spatial Daylight Autonomy (sDA) and Annual Sunlight Exposure (ASE) against EN 17037 / IES metrics
- Comparing annual Energy Use Intensity (kWh/m²·yr) across glazing ratios and shading depths
- Evaluating embodied and operational carbon via Autodesk Insight and open open-source alternatives while strictly citing simulation assumptions

## Authoritative References

- [Ladybug Tools Official Documentation](https://www.ladybug.tools/)
- [Honeybee (Radiance & EnergyPlus) Documentation](https://www.ladybug.tools/honeybee.html)
- [Autodesk Insight Carbon Analysis Overview](https://www.autodesk.com/products/insight/overview/)`,
  },
  {
    slug: "ai-concept-studio-comfyui-control",
    courseSlug: "ai-concept-studio",
    categorySlug: "ai",
    tagSlugs: ["artificial-intelligence", "rendering", "design-for-life"],
    featured: true,
    readingMins: 8,
    title: "استودیوی کانسپت معماری با هوش مصنوعی و ComfyUI: از تولید تصادفی تا کنترل هندسی و پژوهش داوری‌شده",
    titleEn: "AI Architectural Concept Studio: ComfyUI Geometry Control, Evidence from 2026 Research & 3D Round-Trip",
    excerpt: "تصویر هوش مصنوعی به‌تنهایی خروجی معماری نیست. یادگیری کنترل Depth/Sketch در ComfyUI، ماتریس تصمیم کانسپت و بازگردانی به مدل سه‌بعدی قابل ویرایش.",
    excerptEn: "Why raw AI renders aren't architectural deliverables. Structuring versioned ComfyUI depth/sketch workflows, comparative evaluation, and round-trip modeling.",
    content: `مقالات پژوهشی منتشرشده در سال ۲۰۲۶ (از جمله مرور ساختاریافته *Buildings MDPI* و مطالعه تجربی *Computers and Education: AI*) یک نکته کلیدی را هشدار می‌دهند: اگر طراح بدون چارچوب سنجش هندسی، کنترل پذیری و قضاوت انسانی به ابزارهای مولد تکیه کند، خطاهای فضایی پنهان شده و بار شناختی یا توهم کیفیت افزایش می‌یابد.

## ۱. از پرامپت متنی رها تا Workflow گره‌ای و نسخه‌پذیر در ComfyUI

در سطح استودیویی، به‌جای تایپ پرامپت‌های شانسی، از ساختار گره‌ای **ComfyUI** با ورودی اسکچ، نقشه Depth یا خط پرسپکتیو استفاده می‌کنیم. این کار امکان تکرارپذیری (Seed Lock)، ثبت دقیق پارامترها و تغییر کنترل‌شده متریال و نور را بدون فروریختن تناسبات ساختمان فراهم می‌آورد.

## ۲. حلقه بازگشت به مدل قابل ویرایش (Round-Trip)

- تولید ۳ گزینه متمایز متناسب با بریف کاربر و بستر سایت (نه ده‌ها تصویر زیبا اما بی‌ربط)
- امتیازدهی در ماتریس تصمیم بر پایه نور، سیرکولاسیون و قابلیت ساخت
- بازسازی گزینه منتخب در مدل قابل ویرایش (SketchUp، Blender یا Revit و بررسی سریع با ابزارهای رندر در لحظه مثل Enscape در صورت دسترسی)

> تصویر تولیدشده توسط AI آغاز گفتگوی طراحی است، نه پایان مسئولیت مهندسی معمار.

## منابع مرجع و پژوهش‌های علمی

- [ComfyUI Official Documentation (Comfy-Org)](https://github.com/Comfy-Org/docs/blob/main/index.mdx)
- [Generative AI in Architectural Conceptual Design: A Structured Scoping Review (Buildings MDPI, 2026)](https://www.mdpi.com/2075-5309/16/14/2882)
- [Generative AI-Assisted Workflows in Architectural Conceptual Design (Computers and Education: AI, 2026)](https://doi.org/10.1016/j.caeai.2026.100682)`,
    contentEn: `Peer-reviewed architecture research published in 2026—including structured scoping reviews in *Buildings (MDPI)* and empirical studio trials in *Computers and Education: Artificial Intelligence*—raises a clear caution: ungrounded generative image tools introduce severe spatial hallucinations, weak editability, and distorted creative confidence unless governed by rigorous architectural review.

## 1. Beyond Prompt Roulette: Versioned ComfyUI Pipelines

Instead of opaque web generators, professional concept workflows lock composition, window proportions, and massing cues using node-based **ComfyUI** pipelines driven by depth maps, linework, and reproducible seeds.

## 2. The Mandatory 3D Round-Trip

- Generating three brief-anchored spatial options rather than random visual noise
- Scoring candidates against daylight, circulation, and site fit inside a structured decision matrix
- Rebuilding the winning option back into editable 3D geometry (Blender, SketchUp, or Revit/Enscape review) to verify real-world scale

> An AI-generated image is a hypothesis for spatial critique—never an architectural deliverable on its own.

## Authoritative References

- [ComfyUI Official Documentation](https://github.com/Comfy-Org/docs/blob/main/index.mdx)
- [Buildings (MDPI, 2026) — Generative AI in Architectural Conceptual Design: Scoping Review](https://www.mdpi.com/2075-5309/16/14/2882)
- [Computers & Education: AI (2026) — Generative AI-Assisted Studio Workflows](https://doi.org/10.1016/j.caeai.2026.100682)`,
  },
  {
    slug: "lumion-landscape-lighting-storytelling",
    courseSlug: "lumion-rendering",
    categorySlug: "tools",
    tagSlugs: ["rendering", "sketchup", "revit"],
    featured: false,
    readingMins: 6,
    title: "تجسم سریع محوطه و معماری در Lumion: همگام‌سازی LiveSync، کاشت طبیعی و تور ۳۶۰",
    titleEn: "Rapid Landscape & Exterior Visualization in Lumion: LiveSync, Real Skies & 360 VR Storytelling",
    excerpt: "چگونه مدل‌های Revit، SketchUp و Rhino را با مقیاس دقیق به Lumion ببریم و فضای سبز زنده، آسمان فیزیکی و انیمیشن پیوسته بسازیم.",
    excerptEn: "Connecting Revit, SketchUp, and Rhino models cleanly into Lumion for terrain landscaping, Real Skies lighting, walkthrough camera choreography, and VR panoramas.",
    content: `در پروژه‌های ویلایی، محوطه‌سازی و مجموعه‌های مسکونی، کارفرما پیش از ساخت نیاز دارد رابطه بنا با درختان، مسیر حرکت، نور غروب و آب‌نما را لمس کند. Lumion به دلیل کتابخانه گسترده گیاهان و همگام‌سازی سریع، زمان رسیدن به پیش‌نمایش محوطه را به‌شدت کاهش می‌دهد.

## ۱. تنظیم مقیاس، LiveSync و عمق متریال محوطه

هنگام اتصال LiveSync از Revit یا SketchUp، کنترل واحدهای مرجع و فعال‌کردن Displacement و Weathering روی سنگ، آجر و کفسازی محوطه از مصنوعی شدن سطوح جلوگیری می‌کند.

## ۲. کارگردانی دوربین، Real Skies و خروجی ۳۶۰ درجه

- چیدمان گونه‌های گیاهی با تنوع مقیاس و چرخش غیرتکراری (Mass Placement & Scatter)
- ترکیب نور طبیعی Real Skies با دوربین با فاصله کانونی معماری (۲۴ تا ۳۵ میلی‌متر و تصحیح خطوط عمودی Two-Point Perspective)
- تحویل ویدئوی پیوسته حرکت بین فضای بیرونی و داخلی همراه با پانورامای ۳۶۰ درجه

## منابع مرجع و استانداردها

- [Lumion Official Knowledge Base & LiveSync Documentation](https://support.lumion.com/hc/en-us)
- [Lumion Architectural Photography & Two-Point Perspective Guide](https://lumion.com/blog/)`,
    contentEn: `For residential estates, landscape proposals, and hospitality complexes, clients must feel how architecture integrates with planting, water, and daylight before excavation begins. Lumion excels at turning raw BIM or SketchUp geometry into fast exterior storytelling.

## 1. Scale Hygiene, LiveSync & Surface Relief

Keeping unit scaling accurate across LiveSync links while layering displacement maps and subtle edge weathering prevents flat, plastic exterior renders.

## 2. Architectural Framing, Natural Scattering & VR Walkthroughs

- Distributing varied plant species organically along site contours without artificial repetition
- Pairing Real Skies atmospheric lighting with calibrated 24–35mm Two-Point Perspective framing
- Exporting fluid walkthrough clips alongside lightweight 360 VR client review panoramas

## Authoritative References

- [Lumion Official Knowledge Base](https://support.lumion.com/hc/en-us)`,
  },
  {
    slug: "ai-architectural-cinema-continuity",
    courseSlug: "ai-architectural-cinema",
    categorySlug: "ai",
    tagSlugs: ["blender", "artificial-intelligence", "rendering"],
    featured: false,
    readingMins: 7,
    title: "روایت سینمایی و ویدئوی معماری با AI و Blender VSE: کنترل تداوم نما و پرهیز از اعوجاج فضایی",
    titleEn: "AI Architectural Cinema: Spatial Storyboarding, Shot Continuity & Blender VSE Post-Production",
    excerpt: "تولید فیلم کوتاه ۳۰ تا ۶۰ ثانیه‌ای معماری نیازمند استوری‌بورد، زبان دوربین، ترکیب رندر کلیدی با Image-to-Video و ممیزی صحت هندسی در تدوین است.",
    excerptEn: "Directing coherent 30–60s architectural films using storyboards, keyframe-anchored Image-to-Video, Blender VSE editing, and strict spatial fidelity checks.",
    content: `بسیاری از ویدئوهای تولیدشده با ابزارهای Image-to-Video امروزی تنها چند ثانیه چشمگیرند و در پلان بعدی دیوارها جابه‌جا شده، پنجره‌ها تغییر فرم می‌دهند و هویت پروژه مخدوش می‌شود. تفاوت «انیمیشن سرگرم‌کننده» و «فیلم قابل ارائه معماری» در مهندسی پیوستگی (Continuity) است.

## ۱. زبان دوربین معماری و مهندسی Storyboard

پیش از رندر یا تولید فریم، استوری‌بورد و Shot List مشخص می‌کنند هر نما چه حس فضایی (آستانه ورود، ارتفاع سقف، تابش نور روی بافت دیوار) را روایت می‌کند تا حرکت دوربین بی‌هدف نباشد.

## ۲. ترکیب فریم کلیدی دقیق با Image-to-Video و تدوین در Blender 5.3 VSE

- استفاده از فریم‌های مبدأ استخراج‌شده از مدل دقیق سه‌بعدی (Blender/Lumion) به‌عنوان Keyframe مرجع در موتورهای ویدئوی مولد
- کنترل تداوم متریال، مقیاس مبلمان و ریتم حرکت در تدوین‌گر غیرخطی **Blender Video Sequencer (VSE)**
- ممیزی QA نهایی هر نما در برابر پلان مصوب برای حذف خطاهای هندسی پیش از ارسال به کارفرما

## منابع مرجع و استانداردها

- [Blender 5.3 Video Sequencer (VSE) & Compositor Release Notes](https://www.blender.org/releases/5-3/)
- [ComfyUI Official Video & Conditioning Workflow Docs](https://github.com/Comfy-Org/docs/blob/main/index.mdx)
- [Buildings (MDPI, 2026) — Architectural Validity & Human Accountability in GenAI](https://www.mdpi.com/2075-5309/16/14/2882)`,
    contentEn: `Raw AI video clips often dazzle for three seconds before windows warp and walls melt out of alignment. Professional architectural storytelling demands spatial fidelity across every cut.

## 1. Storyboard & Camera Language First

Before generating a frame, a shot list defines what architectural quality each sequence reveals—street approach, threshold compression, vertical atrium light, or evening warmth—keeping camera pans purposeful.

## 2. Keyframe Anchoring & Editing in Blender VSE

- Extracting geometrically accurate start/end keyframes from 3D models to anchor Image-to-Video motion
- Assembling sound design, color matching, and pacing inside Blender's Video Sequencer (VSE)
- Auditing every cut against approved floor plans so distorted AI artifacts never slip into client films

## Authoritative References

- [Blender 5.3 VSE & Release Notes](https://www.blender.org/releases/5-3/)
- [ComfyUI Documentation](https://github.com/Comfy-Org/docs/blob/main/index.mdx)
- [Buildings (MDPI, 2026) Scoping Review](https://www.mdpi.com/2075-5309/16/14/2882)`,
  },
  {
    slug: "photoshop-architectural-postproduction-boards",
    courseSlug: "photoshop-architecture",
    categorySlug: "training",
    tagSlugs: ["rendering", "executive-drafting"],
    featured: false,
    readingMins: 6,
    title: "پست‌پروداکشن رندر و گرافیک شیت معماری در Photoshop: گردش‌کار غیرمخرب و سلسله‌مراتب بصری",
    titleEn: "Architectural Post-Production & Presentation Boards in Photoshop: Non-Destructive Workflows",
    excerpt: "چگونه بدون تخریب فایل اصلی، کنتراست نوری رندرها را اصلاح کنیم، پلان و دیاگرام‌های گویا بسازیم و قالب شیت مسابقه و پورتفولیو طراحی کنیم.",
    excerptEn: "Retouching architectural renders non-destructively via Adjustment Layers, Masks, styled 2D plans, analytical diagrams, and reusable Smart Object portfolio boards.",
    content: `حتی بهترین خروجی موتورهای Cycles یا V-Ray برای نشستن روی شیت مسابقه یا پورتفولیو نیازمند اصلاح رنگی یکپارچه، تنظیم کنتراست اتمسفریک و همراهی با دیاگرام‌ها و نقشه‌های خوانا است.

## ۱. قانون طلایی ویرایش غیرمخرب (Non-Destructive)

تکیه بر پاک‌کن یا تغییرات مستقیم روی لایه پس‌زمینه مسیر بازگشت را می‌بندد. کار حرفه‌ای با **Adjustment Layers (Curves, Color Balance, Selective Color)**، **Layer Masks** و **Smart Objects** انجام می‌شود تا پس از جایگزینی رندر جدید، تمام تنظیمات نوری و متن‌های شیت خودکار اعمال شوند.

## ۲. گرافیک پلان، مقطع و ساختار شیت ارائه

- تبدیل خروجی خطی CAD/BIM به پلان‌ها و مقاطع رنگی با سلسله‌مراتب سایه و متریال
- ادغام طبیعی پوشش گیاهی، فیگورهای انسانی با سایه درست و تغییر وضعیت Day-to-Night
- ساخت گرید تایپوگرافی استاندارد برای شیت‌های استودیو و پورتفولیو با Actions و Export Presets

## منابع مرجع و استانداردها

- [Adobe Photoshop User Guide — Adjustment Layers, Masks & Smart Objects](https://helpx.adobe.com/photoshop/user-guide.html)`,
    contentEn: `Even well-lit Cycles or V-Ray renders gain immense clarity when paired with cohesive color grading, atmospheric depth, and sharp diagrammatic storytelling on presentation boards.

## 1. Non-Destructive Discipline

Replacing raw erasers with Layer Masks, Curves/Color Balance Adjustment Layers, and linked Smart Objects means a revised render dropped into your board inherits every mask, sky gradient, and typography rule instantly.

## 2. Diagrammatic Plans, Sections & Portfolio Grids

- Styling vector CAD/BIM linework into legible graphic plans and sectional climate diagrams
- Matching entourage lighting, grounded shadows, and consistent grid hierarchy across multi-page competition boards

## Authoritative References

- [Adobe Photoshop Official User Guide](https://helpx.adobe.com/photoshop/user-guide.html)`,
  },
  {
    slug: "rhino-nurbs-visualarq-fabrication",
    courseSlug: "rhino-nurbs",
    categorySlug: "tools",
    tagSlugs: ["rhino", "bim", "parametric-design"],
    featured: true,
    readingMins: 8,
    title: "مدل‌سازی دقیق NURBS و SubD در Rhino به همراه VisualARQ BIM و آماده‌سازی ساخت دیجیتال",
    titleEn: "Precision NURBS, SubD & VisualARQ BIM in Rhino: From Freeform Shells to Digital Fabrication",
    excerpt: "قدرت واقعی Rhino در کنترل ریاضی انحناها (G2 Continuity)، تبدیل تمیز به نقشه‌های Make2D، مدل‌سازی BIM با VisualARQ و گسترده کردن قطعات Unroll.",
    excerptEn: "Mastering mathematical G2 surface continuity, SubD organic massing, Make2D sheet drawings, VisualARQ IFC modeling, and unrolled CNC/laser fabrication packs.",
    content: `زمانی که پروژه از سطوح متعامد فراتر رفته و وارد پوسته‌های دوگانه منحنی، سقف‌های آزاد یا جزئیات خاص نما می‌شود، دقت ریاضی **NURBS** در Rhino بی‌رقیب است.

## ۱. پیوستگی انحنا (G1/G2)، SubD و مستندسازی Make2D

تشخیص درست میان دقت ریاضی NURBS برای سازه‌های مهندسی و نرمی ارگانیک ابزارهای **SubD** در مراحل فرم‌یابی اولیه، با ابزارهای تحلیل Zebra و Gaussian Curvature تضمین می‌شود که پوسته قابل ساخت و بدون چروک ناخواسته است.

## ۲. پل میان هندسه آزاد، VisualARQ BIM و ساخت کارگاهی

- تبدیل المان‌های فرم‌یافته به آبجکت‌های هوشمند معماری (دیوار، سقف و جدول بازشو) و خروجی استاندارد **IFC** با افزونه **VisualARQ**
- بازکردن سطوح (Unroll Surface)، برچسب‌گذاری قطعات و چیدمان بهینه ورق (Nesting) برای برش لیزر و CNC

## منابع مرجع و استانداردها

- [McNeel Rhino 8 Official User Guide — NURBS & SubD Modeling](https://docs.rhino3d.com/rhino/8/help/en-us/index.htm)
- [VisualARQ — Flexible BIM & IFC Features for Rhino](https://www.visualarq.com/features/bim/)`,
    contentEn: `When projects step beyond orthogonal boxes into doubly curved shells, sculptural canopies, and custom facade panels, Rhino's mathematical NURBS precision shines.

## 1. G2 Curvature Continuity, SubD & Make2D Drawings

Pairing flexible SubD organic sculpting with Zebra and Gaussian curvature analysis verifies buildable smoothness before generating crisp vector Make2D plans, elevations, and detail views.

## 2. Bridging Freeform Design to VisualARQ BIM & Fabrication

- Adding IFC classes, doors, walls, and schedules directly inside Rhino via VisualARQ
- Unrolling developable shell strips with automated numbering and sheet nesting for laser/CNC workshops

## Authoritative References

- [McNeel Rhino Official Help](https://docs.rhino3d.com/rhino/8/help/en-us/index.htm)
- [VisualARQ BIM & IFC Overview](https://www.visualarq.com/features/bim/)`,
  },
  {
    slug: "grasshopper-facade-patterns",
    courseSlug: "grasshopper-parametric",
    categorySlug: "training",
    tagSlugs: ["grasshopper", "rhino", "parametric-design"],
    featured: true,
    readingMins: 8,
    title: "طراحی پارامتریک و الگوریتمیک در Grasshopper: از مدیریت Data Trees تا منطق ساخت و بهینه‌سازی",
    titleEn: "Parametric Architecture with Grasshopper: Data Trees, Rationalized Paneling & Optimization",
    excerpt: "تفاوت اسکریپت تزئینی با سیستم پارامتریک مهندسی در منطق Data Tree، پنل‌بندی قابل ساخت کارگاهی و بهینه‌سازی نور و دید است.",
    excerptEn: "Separating decorative scripts from buildable parametric systems via explicit Data Trees, modular rationalization, daylight evaluation, and reusable Clusters.",
    content: `کارفرما وسط جلسه می‌گوید: «می‌شود زاویه لوورهای نمای غربی را بر اساس تابش ساعت ۴ عصر کم‌وزیاد کرد و هم‌زمان تعداد قالب‌های یکتا را زیر ۵ نوع نگه داشت؟» در روش ترسیمی دستی، این یعنی روزها کار دوباره؛ در **Grasshopper** یعنی ساخت یک الگوریتم قابل دفاع.

## ۱. قلب تفکر الگوریتمیک: درک عمیق Data Trees

بیشتر سردرگمی‌های مبتدیان در Grasshopper نه از ضعف هندسه، بلکه از نشناختن ساختار درختی داده‌ها (Branch و Path و Graft/Flatten) ناشی می‌شود. کنترل دقیق داده‌ها امکان ارتباط چنددهه لوور با سطوح مجاور و لیست‌کردن ابعاد تک‌تک قطعات را می‌دهد.

## ۲. از الگوی Attractor تا استاندارد کارگاه و بهینه‌سازی

- تعریف میدان‌های جذب (Point/Curve Attractors) و تحلیل بازشوها متناسب با مسیر خورشید و دید
- عقلانی‌سازی پنل‌ها (Rationalization) با پکیج‌هایی مانند WeaverBird و ابزارهای Nesting برای محدودکردن تنوع قطعات ساخت
- بسته‌بندی بخش‌های تکرارشونده در قالب **Clusters** مستند برای استفاده در تمام پروژه‌های دفتر

## منابع مرجع و استانداردها

- [Grasshopper Algorithmic Modeling & Data Tree Primer](https://developer.rhino3d.com/guides/grasshopper/)
- [McNeel Grasshopper Component & Optimization Ecosystem](https://www.grasshopper3d.com/)`,
    contentEn: `Mid-meeting, a client asks: "Can we tune the west facade louver rotation for late-afternoon glare while keeping unique fabrication panel families under five types?" Manually, that means starting over. In **Grasshopper**, it is an adjustable algorithm.

## 1. Data Trees: The Spine of Parametric Control

Most parametric bottlenecks trace back to uncoordinated lists rather than geometry. Mastering tree branches, paths, Graft, Flatten, and Trim turns sprawling scripts into auditable component systems.

## 2. Rationalized Fabrication & Multi-Objective Optimization

- Driving facade apertures via solar attractors, sightlines, and structural module grids
- Rationalizing unique curved panels into constructible family groups with WeaverBird and nesting workflows
- Documenting reusable studio tools as clean, labeled Grasshopper Clusters

## Authoritative References

- [McNeel Developer Grasshopper Guides](https://developer.rhino3d.com/guides/grasshopper/)
- [Grasshopper Algorithmic Design Community & Reference](https://www.grasshopper3d.com/)`,
  },
  {
    slug: "ai-in-architecture-office",
    courseSlug: "ai-architecture",
    categorySlug: "ai",
    tagSlugs: ["artificial-intelligence", "automation"],
    featured: true,
    readingMins: 9,
    title: "AI for Architects: راهنمای واقعی کار با هوش مصنوعی، Agentهای محدود، MCP و کنترل انسانی در دفتر معماری",
    titleEn: "AI for Architects: Grounded Prompting, Bounded Agents, API/MCP & Human Accountability in Practice",
    excerpt: "فراتر از شعار و تیترهای زرد: چگونه با ابزارهای AI پژوهش معماری را تسریع کنیم، Agent محدود با نقطه تأیید انسانی بسازیم و ریسک خطا و حریم خصوصی را مهار کنیم.",
    excerptEn: "Separating engineering value from AI hype: verifiable research synthesis, node workflows, bounded API/MCP agents with mandatory human sign-off, and privacy governance.",
    content: `بحث‌های پرهیاهوی «آیا هوش مصنوعی جایگزین معمار می‌شود» کمکی به بهره‌وری امروز دفتر نمی‌کند. پرسش حرفه‌ای و مستند این است: **کدام بخش از گردش‌کار دفتر را می‌توان با نرخ خطای قابل کنترل و نظارت انسانی به ماشین سپرد؟**

## ۱. مرز میان قابلیت اعلام‌شده و واقعیت کاربردی (شواهد ۲۰۲۶)

مطالعات جدید از جمله بررسی *Buildings MDPI* (۲۰۲۶) و اطلاعیه اکوسیستم‌های ابری نشان می‌دهند گرچه مدل‌های مولد و عامل‌های هوشمند (Agentic AI) در پژوهش، تلخیص بریف و آماده‌سازی پیش‌نویس مدارک سرعت بالایی دارند، اما خطای توهم ابعادی، نقض کپی‌رایت یا ارسال داده‌های محرمانه پروژه بدون مرز مشخص دسترسی، ریسک حقوقی مستقیم ایجاد می‌کند.

## ۲. طراحی Agent محدود با اتصال API / MCP و حلقه تایید انسانی (Human-in-the-Loop)

- **تفکیک چت‌بات آزاد از Agent ابزارمند:** تعریف دقیق مجوز خواندن/نوشتن فایل در گردش‌کارهایی مانند ComfyUI یا اتصالات MCP و Webhook
- **ایستگاه توقف اجباری انسان (Human Gate):** هیچ خروجی خودکار AI حق تغییر مستقیم در مدل BIM مصوب، صورت‌وضعیت مالی یا مدارک کارگاهی بدون بررسی و امضای مهندس را ندارد
- **پروتکل حریم خصوصی و افشای AI:** تدوین چک‌لیست پاک‌سازی نام کارفرما و داده‌های حساس پیش از پردازش

> هوش مصنوعی جای قضاوت معماری را نمی‌گیرد؛ خستگی کارهای تکراری را برمی‌دارد تا معمار فرصت بیشتری برای تصمیم‌گیری اصیل داشته باشد.

## منابع مرجع و پژوهش‌ها

- [Comfy-Org Official Documentation — Node Workflows & MCP/Agent Connections](https://github.com/Comfy-Org/docs/blob/main/index.mdx)
- [Buildings (MDPI, 2026) — Generative AI in Architectural Conceptual Design: Scoping Review](https://www.mdpi.com/2075-5309/16/14/2882)
- [Computers and Education: AI (2026) — Performance & Cognitive Load Study](https://doi.org/10.1016/j.caeai.2026.100682)
- [Autodesk Official Release — Agentic AI in Industry Clouds (Product Context)](https://investors.autodesk.com/news-releases/news-release-details/autodesk-advances-agentic-ai-its-three-industry-clouds)`,
    contentEn: `Headline debates over whether AI will replace architects solve nothing for Monday morning studio deadlines. The real engineering question is concrete: **which repetitive studio workflows can be delegated to AI under verifiable boundaries and human accountability?**

## 1. Separating Marketing Hype from Research Evidence

2026 peer-reviewed studies in *Buildings (MDPI)* and *Computers and Education: Artificial Intelligence* show clearly that while LLMs and Agentic workflows speed up brief synthesis, tender indexing, and iteration, unverified outputs still hallucinate dimensions, invent code citations, and introduce client-confidentiality exposure.

## 2. Engineering Bounded Agents with API/MCP & Human Gates

- **Scoped Tool Permissions:** Connecting APIs, Webhooks, and MCP servers with read-only research scopes before proposing any file mutations
- **Mandatory Human Sign-Off Gates:** Requiring licensed architectural approval before any AI-drafted summary touches BIM parameters, BOQ numbers, or issued client documents
- **Privacy & Disclosure Protocols:** Stripping proprietary project identifiers and logging AI assistance transparently

> AI does not replace architectural judgment; it absorbs repetitive friction so architects can protect time for spatial craft.

## Authoritative References

- [ComfyUI Official Documentation (Workflows & Agent/MCP Integrations)](https://github.com/Comfy-Org/docs/blob/main/index.mdx)
- [Buildings (MDPI, 2026) — Structured Scoping Review](https://www.mdpi.com/2075-5309/16/14/2882)
- [Computers & Education: AI (2026) — Empirical Study](https://doi.org/10.1016/j.caeai.2026.100682)
- [Autodesk — Agentic AI Industry Clouds Context](https://investors.autodesk.com/news-releases/news-release-details/autodesk-advances-agentic-ai-its-three-industry-clouds)`,
  },
  {
    slug: "architecture-studio-scope-risk-delivery",
    courseSlug: "architecture-office-management",
    categorySlug: "industry",
    tagSlugs: ["executive-drafting", "design-for-life"],
    featured: false,
    readingMins: 7,
    title: "مدیریت حرفه‌ای دفتر معماری: کنترل دامنه خدمات (Scope)، زمان‌بندی WBS و مهار تغییرات کارفرما",
    titleEn: "Architecture Studio Practice: Governance of Briefs, Fees, WBS Schedules & Scope Creep",
    excerpt: "چرا بسیاری از دفاتر با وجود کیفیت بالای طراحی متضرر می‌شوند؟ نظام عملی قیمت‌گذاری شفاف، تعریف مراحل تحویل و مدیریت Change Order.",
    excerptEn: "Why talented design studios still struggle financially: structuring client briefs, RIBA-aligned phase gates, WBS timelines, and disciplined Change-Order logs.",
    content: `بسیاری از دفاتر جوان معماری کیفیت طراحی بالایی دارند اما به دلیل نبود ساختار قراردادی روشن، تغییرات بی‌پایان و رایگان کارفرما (Scope Creep) تمام حاشیه سود پروژه را می‌بلعد.

## ۱. شفاف‌سازی بریف، فازبندی تحویل و پیشنهاد قیمت واقعی

تعریف دقیق مرزهای فاز کانسپت، طراحی تفصیلی، نقشه‌های اجرایی فاز دو و نظارت بر اساس ساختار استانداردهایی مثل **RIBA Plan of Work**، جلوی توقعات مبهم در میانه راه را می‌گیرد و مبنای قیمت‌گذاری بر اساس ساعت‌نفر واقعی است.

## ۲. ساختار شکست کار (WBS)، گزارش ریسک و Change Order

- تعیین نقاط تایید مکتوب کارفرما (Sign-off Gates) در پایان هر فاز پیش از شروع فاز بعدی
- ثبت رسمی درخواست‌های تغییر خارج از دامنه قرارداد به‌همراه اثر زمانی و مالی آن
- آرشیو سازمان‌یافته صورتجلسات، مکاتبات و نسخه‌های نقشه در یک محیط منظم تحویل

## منابع مرجع و استانداردها

- [RIBA Plan of Work 2020 — Stage Gates & Architectural Scope Governance](https://www.architecture.com/knowledge-and-resources/resources-landing-page/riba-plan-of-work)
- [AIA Guide to Managing Scope Creep & Architectural Delivery](https://www.aia.org/resource-center/best-practices)`,
    contentEn: `Countless talented architecture offices lose profitability not from poor design, but from unpriced revisions and vague phase boundaries—classic Scope Creep.

## 1. Clear Phase Gates & Honest Fee Structuring

Defining deliverables cleanly across Concept, Schematic, Developed Design, Phase-2 Construction Documents, and Site Supervision—aligned with frameworks like **RIBA Plan of Work**—sets transparent client expectations from day one.

## 2. WBS Timelines & Change-Order Discipline

- Establishing written client Sign-Off Gates before advancing to downstream detailing
- Logging out-of-scope revision requests formally with schedule and fee impacts
- Maintaining clean transmittals and decision records across multi-consultant deliveries

## Authoritative References

- [RIBA Plan of Work — Stage Gates Overview](https://www.architecture.com/knowledge-and-resources/resources-landing-page/riba-plan-of-work)
- [AIA Best Practices — Scope & Delivery Management](https://www.aia.org/resource-center/best-practices)`,
  },
  {
    slug: "smart-quantity-takeoff-excel",
    courseSlug: "excel-smart-takeoff",
    categorySlug: "tools",
    tagSlugs: ["excel", "quantity-takeoff", "bim"],
    featured: false,
    readingMins: 6,
    title: "اکسل هوشمند و متره متصل به BIM: معماری سه‌لایه BOQ و حذف عددگذاری دستی",
    titleEn: "Smart Excel Takeoff Connected to BIM: 3-Layer BOQ Architecture & Error-Free Cost Dashboards",
    excerpt: "ساختار استاندارد تفکیک داده خام از فرمول و گزارش نهایی، و پیوند خودکار خروجی جداول Revit/Archicad و Dynamo به برآورد هزینه.",
    excerptEn: "Structuring dynamic 3-layer BOQ workbooks wired straight into Revit/Archicad schedules and Dynamo exports using Power Query, SUMIFS, and XLOOKUP.",
    content: `فایل‌های اکسل در بسیاری از دفاتر معماری شلوغ‌ترین و پرخطاترین اسناد پروژه‌اند؛ کافی است یک عدد ضریب وسط فرمول تایپ شده باشد تا کل صورت‌وضعیت از اعتبار بیفتد.

## ۱. معماری سه‌لایه و قوانین طلایی متره‌نویسی

یک فایل متره حرفه‌ای سه لایه کاملاً تفکیک‌شده دارد: برگه ورودی داده خام (Import مستقیم از نقشه یا Schedule)، برگه محاسبات مرکزی با فرمول‌های SUMIFS / XLOOKUP و ارجاع به جدول فهرست بهای واحد، و برگه گزارش‌های خلاصه و صورت‌وضعیت با PivotTable.

## ۲. اتصال مستقیم به اکوسیستم BIM و Dynamo

- پاک‌سازی و استانداردسازی خروجی CSV / Excel جدول درها، پنجره‌ها و مصالح از Revit یا Archicad با **Power Query**
- هماهنگی ستون‌ها با گراف‌های Dynamo برای به‌روزرسانی آنی برآورد هزینه هنگام تغییر طراحی

## منابع مرجع و استانداردها

- [Microsoft Excel Power Query, SUMIFS & XLOOKUP Official Reference](https://support.microsoft.com/en-us/excel)
- [RICS NRM (New Rules of Measurement) — Structured Cost Estimating](https://www.rics.org/profession-standards/rics-standards-and-guidance/sector-standards/construction-standards/nrm)`,
    contentEn: `In most architecture practices, Excel spreadsheets are simultaneously the most relied-upon and most fragile financial documents. One hard-coded multiplier buried inside a formula can silently break an entire cost tender.

## 1. The Three-Layer Takeoff Discipline

Audit-ready quantity workbooks strictly isolate three layers: raw imported geometry/schedule data, a centralized formula sheet driven by SUMIFS/XLOOKUP unit-rate tables, and dynamic PivotTable client summaries.

## 2. Live BIM Schedule & Dynamo Integration

- Cleaning and refreshing raw CSV/Excel outputs exported from Revit/Archicad Schedules via Power Query
- Structuring bidirectional columns ready for Dynamo synchronization as design revisions unfold

## Authoritative References

- [Microsoft Excel Official Functions & Power Query Reference](https://support.microsoft.com/en-us/excel)
- [RICS New Rules of Measurement (NRM)](https://www.rics.org/profession-standards/rics-standards-and-guidance/sector-standards/construction-standards/nrm)`,
  },
  {
    slug: "office-b2b-bim-cad-standardization",
    courseSlug: "b2b-automation",
    categorySlug: "industry",
    tagSlugs: ["automation", "bim", "openbim", "autocad"],
    featured: false,
    readingMins: 8,
    title: "استانداردسازی B2B و اتوماسیون دفتر معماری: هم‌افزایی CAD، Revit، OpenBIM و AI",
    titleEn: "B2B Studio Standardization & Workflow Automation: Unifying CAD, Revit, OpenBIM & AI",
    excerpt: "تبدیل دانش پراکنده افراد در دفتر معماری به استاندارد سازمانی تکرارپذیر: از DWT و Template رویت تا اسکریپت‌های Dynamo QA و چک‌لیست OpenBIM.",
    excerptEn: "Turning ad-hoc individual habits into durable studio infrastructure: unified CAD DWTs, Revit Templates, Dynamo QA/QC audits, OpenBIM IDS checks, and governed AI.",
    content: `وقتی در یک دفتر معماری ده کارشناس هر کدام تنظیمات چاپ، لایه‌ها، نام‌گذاری فایل و ابزار هوش مصنوعی خودشان را به‌کار می‌برند، با خروج هر فرد بخشی از سرمایه فنی دفتر از بین می‌رود و هماهنگی پروژه‌ها کند می‌شود.

## ۱. یکسان‌سازی پایه‌های ترسیم و مدل‌سازی دفتر

استاندارد سازمانی با فایل‌های پایه مشترک آغاز می‌شود: قالب DWT و Sheet Set برای نقشه‌های دوبعدی، Template و Shared Parameters واحد در Revit، و کدگذاری یکتا برای مدارک در محیط مشترک داده (CDE).

## ۲. اتوماسیون کنترل کیفیت (QA/QC)، OpenBIM و دستیار داخلی AI

- اجرای دسته‌جمعی اسکریپت‌های Dynamo برای بررسی نام‌گذاری، پاک‌سازی مدل و تطبیق شیت‌ها پیش از ارسال کارگاهی
- ممیزی خودکار خروجی‌های IFC با قوانین IDS 1.0 و مدیریت Issueها در چرخه BCF
- استقرار کتابخانه پرامپت و دستیار مستندسازی محدود با حریم خصوصی بسته برای تیم دفتر

## منابع مرجع و استانداردها

- [ISO 19650-2 — Delivery Phase of Assets & CDE Governance](https://www.iso.org/standard/68080.html)
- [buildingSMART IDS & BCF Technical Standards](https://technical.buildingsmart.org/)
- [Dynamo & Autodesk Automation Best Practices](https://primer.dynamobim.org/)`,
    contentEn: `When ten architects in the same office each invent their own layer names, plot tables, parameter conventions, and ad-hoc AI prompts, institutional knowledge walks out the door whenever staff rotate.

## 1. Unified Studio Foundations

Resilient B2B practices standardize templates before writing scripts: locked AutoCAD DWT & Sheet Sets, shared Revit Templates with consistent Shared Parameters, and clear CDE document naming aligned with ISO 19650.

## 2. Automated QA Audits, OpenBIM Gates & Studio AI Playbooks

- Running batch Dynamo naming and parameter audits prior to every weekly issue
- Validating multi-discipline IFC deliveries automatically against IDS 1.0 and BCF issue logs
- Governing studio Prompt Libraries with strict client confidentiality guardrails

## Authoritative References

- [ISO 19650-2 — Asset Delivery Phase Standards](https://www.iso.org/standard/68080.html)
- [buildingSMART Technical Standards (IDS & BCF)](https://technical.buildingsmart.org/)
- [Dynamo Visual Automation Guide](https://primer.dynamobim.org/)`,
  },
];

export const STATIC_PAGES = [
  {
    slug: "about",
    title: "درباره آکادمی نیله",
    titleEn: "About Neeleh Academy",
    showInMenu: true,
    excerpt: "آکادمی تخصصی آموزش معماری برای زندگی، Blender-first، OpenBIM و هوش مصنوعی در معماری.",
    content: `آکادمی نیله برای بستن فاصله میان آموزش ابزارمحور نرم‌افزارها و واقعیت مهندسی دفاتر معماری شکل گرفته است.\n\n## رویکرد آموزشی نیله: Blender-first و AI-Ready\n\nتمام ۲۷ دوره نیله در شش مسیر تخصصی (معماری و زندگی، ترسیم فنی، BIM و OpenBIM، Blender و تجسم، طراحی محاسباتی، و مدیریت پروژه) از تصمیم معماری آغاز می‌شوند و به پروژه قابل دفاع و استاندارد دفتر می‌رسند.\n\n> ما فقط کلیدهای نرم‌افزار یاد نمی‌دهیم؛ شایستگی ماندگار طراحی، داده، عملکرد و تحویل حرفه‌ای می‌آموزیم.`,
    contentEn: `Neeleh Academy bridges the gap between fragmented software tutorials and real architectural studio practice.\n\n## Neeleh's Approach: Architecture for Life, Blender-First & AI-Ready\n\nAcross 27 structured courses in 6 tracks (Architecture & Context, Technical Documentation, BIM & OpenBIM, Blender & Visualization, Computational Design, and Practice Management), every module begins with architectural intent and finishes with an auditable deliverable.\n\n> Tools evolve; architectural thinking, clean data, and buildable rigor endure.`,
  },
  {
    slug: "terms",
    title: "قوانین و مقررات ثبت‌نام",
    titleEn: "Registration Terms & Conditions",
    showInMenu: false,
    excerpt: "شرایط ثبت‌نام، لغو و جابه‌جایی دوره‌ها و مقررات کلاس‌های آکادمی نیله.",
    content: `ثبت‌نام در دوره‌های آکادمی نیله به معنای پذیرش شرایط شفاف زیر است:\n\n- ظرفیت هر کارگاه محدود به ۵ تا ۶ هنرجوست و پس از تایید کارشناس قطعی می‌شود.\n- امکان لغو تا یک هفته پیش از شروع دوره با بازگشت کامل وجه فراهم است.\n- دسترسی به فایل‌های تمرین، پروژه‌های الگو و ویدئوهای مرور در پنل هنرجو محفوظ می‌ماند.`,
    contentEn: `Enrolling at Neeleh Academy follows transparent terms:\n\n- Each cohort is capped at 5–6 seats and finalized upon advisor confirmation.\n- Full refunds apply for cancellations up to 7 days before cohort start.\n- Exercise files, templates, and recorded session archives remain accessible in your student portal.`,
  },
  {
    slug: "faq",
    title: "سوالات متداول",
    titleEn: "Frequently Asked Questions",
    showInMenu: false,
    excerpt: "پاسخ پرسش‌های متداول درباره مسیرهای جدید Blender، OpenBIM، پیش‌نیازها و گواهی پایان دوره.",
    content: `## آیا برای دوره‌های جدید پیش‌نیاز نرم‌افزاری لازم است؟\n\nدوره‌های استودیویی (مانند معماری برای زندگی، طراحی داخلی و اقلیم) و سطح اول دوره‌های تخصصی از پایه آغاز می‌شوند و پیش‌نیاز در صفحه هر دوره به‌دقت ذکر شده است.\n\n## چرا جایگاه ویژه‌ای به Blender و OpenBIM داده شده است؟\n\nبه دلیل استقلال از قفل نرم‌افزارهای بسته، امکان اجرای تمام زنجیره مدل‌سازی تا Geometry Nodes، Cycles و IFC در یک بستر رایگان و حرفه‌ای.`,
    contentEn: `## Do I need prior software knowledge?\n\nOur foundational studio courses and Tier-1 technical courses start from zero, with exact prerequisites stated on every course page.\n\n## Why does Neeleh emphasize Blender and OpenBIM?\n\nTo free architects from proprietary lock-in while unifying modeling, Geometry Nodes, Cycles lighting, Python scripting, and open IFC/IDS/BCF coordination.`,
  },
];

async function main() {
  const db = new PrismaClient();
  try {
    console.log("🌱 شروع seed ۲۷ مقاله تخصصی مرجع‌محور (FA + EN)...\n");

  const admin = await db.user.findFirst({ orderBy: { createdAt: "asc" } });
  if (!admin) {
    throw new Error("No admin user found — run `bun scripts/seed.ts` first.");
  }

  // Categories
  const catMap = new Map<string, string>();
  for (const c of CATEGORIES) {
    const row = await db.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, nameEn: c.nameEn, description: c.description },
      create: c,
    });
    catMap.set(c.slug, row.id);
  }

  // Tags
  const tagMap = new Map<string, string>();
  for (const [name, nameEn, slug] of TAGS) {
    const row = await db.tag.upsert({
      where: { slug },
      update: { name, nameEn },
      create: { name, nameEn, slug },
    });
    tagMap.set(slug, row.id);
  }

  let created = 0;
  let updated = 0;

  for (const article of COURSE_ARTICLES) {
    const coverUrl = `/images/courses/${article.courseSlug}.svg`;
    const categoryId = catMap.get(article.categorySlug);
    const validTagIds = article.tagSlugs
      .map((s) => tagMap.get(s))
      .filter((id): id is string => Boolean(id));

    const existing = await db.post.findUnique({ where: { slug: article.slug } });
    if (existing) {
      await db.postCategory.deleteMany({ where: { postId: existing.id } });
      await db.postTag.deleteMany({ where: { postId: existing.id } });
      await db.post.update({
        where: { id: existing.id },
        data: {
          title: article.title,
          titleEn: article.titleEn,
          excerpt: article.excerpt,
          excerptEn: article.excerptEn,
          content: article.content,
          contentEn: article.contentEn,
          coverUrl,
          status: "PUBLISHED",
          featured: article.featured,
          readingMins: article.readingMins,
          publishedAt: existing.publishedAt ?? new Date(),
          categories: categoryId ? { create: [{ categoryId }] } : undefined,
          tags: validTagIds.length
            ? { create: validTagIds.map((tagId) => ({ tagId })) }
            : undefined,
        },
      });
      updated++;
      console.log(`  ↻ مقاله آپدیت شد: ${article.slug}`);
    } else {
      await db.post.create({
        data: {
          slug: article.slug,
          title: article.title,
          titleEn: article.titleEn,
          excerpt: article.excerpt,
          excerptEn: article.excerptEn,
          content: article.content,
          contentEn: article.contentEn,
          coverUrl,
          status: "PUBLISHED",
          featured: article.featured,
          readingMins: article.readingMins,
          authorId: admin.id,
          publishedAt: new Date(),
          categories: categoryId ? { create: [{ categoryId }] } : undefined,
          tags: validTagIds.length
            ? { create: validTagIds.map((tagId) => ({ tagId })) }
            : undefined,
        },
      });
      created++;
      console.log(`  ✓ مقاله ساخته شد: ${article.slug}`);
    }
  }

  // Static pages (About, Terms, FAQ) — ensure bilingual & up-to-date
  for (const pg of STATIC_PAGES) {
    await db.staticPage.upsert({
      where: { slug: pg.slug },
      update: {
        title: pg.title,
        titleEn: pg.titleEn,
        excerpt: pg.excerpt,
        content: pg.content,
        contentEn: pg.contentEn,
        showInMenu: pg.showInMenu,
        status: "PUBLISHED",
      },
      create: {
        slug: pg.slug,
        title: pg.title,
        titleEn: pg.titleEn,
        excerpt: pg.excerpt,
        content: pg.content,
        contentEn: pg.contentEn,
        showInMenu: pg.showInMenu,
        status: "PUBLISHED",
      },
    });
  }

  console.log(`\n✅ seed بلاگ کامل شد: ${created} مقاله ساخته، ${updated} مقاله آپدیت شد (مجموع ${COURSE_ARTICLES.length} مقاله).`);
  } finally {
    await db.$disconnect();
  }
}

if (path.basename(process.argv[1] || "") === "seed-course-articles.ts") {
  main().catch((e) => {
    console.error("seed articles error:", e);
    process.exit(1);
  });
}
