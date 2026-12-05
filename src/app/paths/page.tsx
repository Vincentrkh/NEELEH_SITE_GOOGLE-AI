import Link from "next/link";
import { db } from "@/lib/db";
import { localeNumber, localePrice } from "@/lib/format";
import { getServerLang } from "@/lib/i18n";
import { pickString } from "@/lib/content";
import { Reveal } from "@/lib/motion-effects";
import { OfficePageShell, PublicShell } from "@/components/public-shell";
import { ThemedSvgImg } from "@/components/themed-svg-img";
import { resolveCourseCoverUrl } from "@/lib/course-cover";
import { getSkin } from "@/lib/skin";
import { TmPaths } from "@/components/tm/tm-paths";

export const dynamic = "force-dynamic";

export default async function PathsPage() {
  const lang = await getServerLang();
  const skin = await getSkin();

  const courses = await db.course.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true, slug: true, title: true, titleEn: true, tier: true,
      category: true, description: true, descriptionEn: true,
      durationHrs: true, price: true, bannerUrl: true,
    },
  });

  const localizedCourses = courses.map((c) => ({
    ...c,
    title: pickString(lang, c.title, c.titleEn),
    description: pickString(lang, c.description, c.descriptionEn),
  }));

  const isOffice = skin === "tresmares";

  const paths = [
    {
      key: "BEGINNER",
      title: isOffice
        ? lang === "fa" ? "گردش‌کار فاز ۲ و مستندات اجرایی" : "Phase-2 & Construction Docs Workflow"
        : lang === "fa" ? "مسیر ورود به بازار کار" : "Career-entry path",
      subtitle: isOffice
        ? lang === "fa" ? "استاندارد ترسیم دقیق و تحویل کارگاهی" : "Drawing precision and site-ready documentation"
        : lang === "fa" ? "از دانشجو به نیروی آماده‌ی استخدام" : "From student to hire-ready",
      description: isOffice
        ? lang === "fa"
          ? "لایه پایه دفتر نیله برای استانداردسازی نقشه‌های اجرایی، دیتیل‌های فاز ۲، مدل‌سازی اولیه و آماده‌سازی اسناد قابل اجرا در کارگاه."
          : "Neeleh Office's foundational studio workflow covering municipal codes, Phase-2 construction drawings, and initial BIM modeling."
        : lang === "fa"
          ? "این مسیر برای کسانی است که تازه شروع کرده‌اند. پس از تکمیل این دوره‌ها، می‌توانید در یک دفتر معماری به‌عنوان نقشه‌کش یا طراح شروع به کار کنید."
          : "For those just starting out. After completing these courses you can apply for junior roles at an architecture office.",
      duration: lang === "fa" ? "۸۰-۱۳۶ ساعت" : "80–136 hours",
      outcome: isOffice
        ? lang === "fa" ? "اسناد اجرایی فاز ۲ و مدل استاندارد دفتر" : "Verified Phase-2 drawing sets & BIM base models"
        : lang === "fa" ? "آمادگی کامل برای استخدام در دفتر معماری" : "Fully prepared for employment at an architecture office",
      courses: localizedCourses.filter((c) => c.tier === "BEGINNER"),
      color: "emerald",
    },
    {
      key: "INTERMEDIATE",
      title: isOffice
        ? lang === "fa" ? "مهندسی BIM، مدلسازی و رندرینگ" : "BIM Coordination & Visualization"
        : lang === "fa" ? "مسیر توسعه‌ی مهارت" : "Skill-development path",
      subtitle: isOffice
        ? lang === "fa" ? "هماهنگی سه‌بعدی، متره و ارائه حرفه‌ای" : "3D coordination, quantity takeoff & rendering"
        : lang === "fa" ? "از نقشه‌کش به متخصص مدلسازی و رندر" : "From draftsman to modeling & render specialist",
      description: isOffice
        ? lang === "fa"
          ? "ساختار میانی دفتر نیله برای هماهنگی مدل‌های معماری و سازه، استخراج دقیق مقادیر و رندرینگ رئال پروژه‌ها."
          : "Studio coordination workflows uniting architectural BIM geometry, automated quantity schedules, and high-fidelity architectural rendering."
        : lang === "fa"
          ? "پس از تسلط بر ابزارهای پایه، این مسیر شما را به متخصص رندرینگ، مدلسازی پیشرفته و مدیریت دفتر تبدیل می‌کند."
          : "Once you master the basics, this path takes you to advanced modeling, rendering and project workflows.",
      duration: lang === "fa" ? "۱۰۰-۱۳۶ ساعت" : "100–136 hours",
      outcome: isOffice
        ? lang === "fa" ? "مدل هماهنگ‌شده BIM، برآورد و رندرینگ" : "Coordinated BIM deliverables, takeoffs & visuals"
        : lang === "fa" ? "تخصص در مدلسازی پیشرفته، رندر و متره" : "Specialization in advanced modeling, rendering and quantity takeoff",
      courses: localizedCourses.filter((c) => c.tier === "INTERMEDIATE"),
      color: "amber",
    },
    {
      key: "PRO",
      title: isOffice
        ? lang === "fa" ? "طراحی محاسباتی و اتوماسیون AI" : "Computational Design & AI Automation"
        : lang === "fa" ? "مسیر متخصص پیشرفته" : "Advanced specialist path",
      subtitle: isOffice
        ? lang === "fa" ? "پارامتریک گرس‌هاپر و سیستم‌های هوشمند" : "Grasshopper algorithms & AI pipelines"
        : lang === "fa" ? "طراحی محاسباتی، اتوماسیون و هوش مصنوعی" : "Computational design, automation & AI",
      description: isOffice
        ? lang === "fa"
          ? "سیستم‌های پیشرفته دفتر نیله برای فرم‌یابی پارامتریک، اسکریپت‌نویسی فرآیندهای BIM و پیاده‌سازی دستیارهای هوش مصنوعی در طراحی."
          : "Advanced studio engineering for parametric façade systems, automated BIM scripts, and AI-assisted architectural workflows."
        : lang === "fa"
          ? "این مسیر برای کسانی است که می‌خواهند در لبه‌ی تکنولوژی معماری بایستند — از طراحی پارامتریک تا AI Agent."
          : "For those who want to work at the edge of architectural technology — from parametric design to AI-assisted workflows.",
      duration: lang === "fa" ? "۱۳۲ ساعت" : "132 hours",
      outcome: isOffice
        ? lang === "fa" ? "سیستم‌های پارامتریک و اتوماسیون دفتر" : "Parametric systems & automated studio pipelines"
        : lang === "fa" ? "تخصص در طراحی محاسباتی و AI در معماری" : "Specialization in computational design and AI in architecture",
      courses: localizedCourses.filter((c) => c.tier === "PRO"),
      color: "rose",
    },
  ];

  if (skin === "tresmares") {
    const officeDeliveryByKey: Record<
      string,
      {
        duration: string;
        outcome: string;
        protocol: string;
        stages: {
          step: string;
          artworkKey: string;
          title: string;
          method: string;
          phaseLabel: string;
          deliverableFormat: string;
        }[];
      }
    > = {
      BEGINNER: {
        duration: lang === "fa" ? "فاز ۱ و ۲ · تحویل کارگاهی" : "Phase 1–2 · Site-Ready",
        outcome:
          lang === "fa"
            ? "ست کامل نقشه‌های فاز ۲ (DWG/PDF)، آلبوم دیتیل‌های ساخت و دفترچه مشخصات"
            : "Complete Phase-2 DWG/PDF sheet sets, construction details, and technical specs",
        protocol:
          lang === "fa"
            ? "لایه‌بندی استاندارد، کنترل تداخل رشته‌ها و تایید ۳ مرحله‌ای"
            : "Standardized layering, cross-discipline check & 3-gate QA",
        stages: [
          {
            step: "01",
            artworkKey: "autocad",
            title:
              lang === "fa"
                ? "برداشت وضع موجود و تطبیق ضوابط طراحی"
                : "Site Survey & Code Compliance Alignment",
            method:
              lang === "fa"
                ? "تبدیل کروکی، نقشه UTM و ضوابط مبحث ۳ و ۴ به بیس‌پلان دقیق و آکس‌بندی مرجع جهت شروع طراحی."
                : "Translating site boundaries, UTM surveys, and building codes into a verified base plan and grid.",
            phaseLabel: lang === "fa" ? "گام ۱ · فاز صفر و ۱" : "Step 1 · Phase 0–1",
            deliverableFormat: "DWG / PDF",
          },
          {
            step: "02",
            artworkKey: "sketchup",
            title:
              lang === "fa"
                ? "مدل‌سازی حجمی و پرزانته کانسپت برای کارفرما"
                : "Massing Study & Client Concept Presentation",
            method:
              lang === "fa"
                ? "تست تناسبات، نورگیری و برش‌های دیاگرامی در مدل سه‌بعدی تعاملی برای بررسی و تایید کارفرما."
                : "Evaluating proportions, daylight, and architectural sections through live 3D walkthroughs for client sign-off.",
            phaseLabel: lang === "fa" ? "گام ۲ · تایید طرح" : "Step 2 · Concept",
            deliverableFormat: "SKP / Views",
          },
          {
            step: "03",
            artworkKey: "autocad",
            title:
              lang === "fa"
                ? "تدوین نقشه‌های فاز ۲، بزرگنمایی و دیتیل‌های اجرایی"
                : "Phase-2 Construction Sheets & Architectural Details",
            method:
              lang === "fa"
                ? "ترسیم پلان‌های اندازه‌گذاری، کد ارتفاعی، تیپ‌بندی بازشوها، وال‌سکشن نما و جزئیات نازک‌کاری قابل اجرا."
                : "Drafting dimensioned plans, elevation datums, door/window schedules, wall sections, and finishing details.",
            phaseLabel: lang === "fa" ? "گام ۳ · اسناد ساخت" : "Step 3 · Phase 2",
            deliverableFormat: "Sheet Set",
          },
          {
            step: "04",
            artworkKey: "revit",
            title:
              lang === "fa"
                ? "کنترل کیفی (QA/QC) و تحویل پکیج نهایی کارگاه"
                : "QA/QC Review & Final Site Package Handover",
            method:
              lang === "fa"
                ? "انطباق نقشه‌های معماری با سازه و تاسیسات، پلات تست مقیاس‌پذیر و ارائه آرشیو دیجیتال به تیم اجرا."
                : "Coordinating architecture against structural/MEP sheets with print-ready plotting and native archive delivery.",
            phaseLabel: lang === "fa" ? "گام ۴ · تحویل نهایی" : "Step 4 · Handover",
            deliverableFormat: "Site Pack",
          },
        ],
      },
      INTERMEDIATE: {
        duration: lang === "fa" ? "BIM LOD 350 · هماهنگی و پرزانته" : "BIM LOD 350 · Visual & Data",
        outcome:
          lang === "fa"
            ? "مدل هماهنگ‌شده BIM، گزارش تداخل (Clash)، جدول متره و پکیج رندر رئال"
            : "Federated BIM model, clash reports, BOQ schedules, and photoreal presentation",
        protocol:
          lang === "fa"
            ? "استاندارد ISO 19650 · تک‌منبع حقیقت (SSOT) و شیت‌بندی خودکار"
            : "ISO 19650 · Single Source of Truth & automated sheet extraction",
        stages: [
          {
            step: "01",
            artworkKey: "revit",
            title:
              lang === "fa"
                ? "مدلسازی فدره معماری، سازه و تاسیسات (LOD 300–350)"
                : "Federated Architecture, Structure & MEP Modeling",
            method:
              lang === "fa"
                ? "ساخت مدل مرکزی Revit با فمیلی‌های دقیق پروژه و تعریف Worksetها برای هماهنگی هم‌زمان تیم‌های فنی."
                : "Building a central Revit model with custom parametric families and structured worksets for team coordination.",
            phaseLabel: lang === "fa" ? "گام ۱ · هسته BIM" : "Step 1 · BIM Core",
            deliverableFormat: "RVT / IFC",
          },
          {
            step: "02",
            artworkKey: "revit",
            title:
              lang === "fa"
                ? "کشف تداخل (Clash Detection) و ارائه گزارش اصلاحات"
                : "Clash Detection & Cross-Discipline Resolution",
            method:
              lang === "fa"
                ? "شناسایی تداخل‌های سازه و تاسیسات پیش از عملیات کارگاهی و ارائه گزارش مصور به ناظر و مجری."
                : "Detecting MEP/structural conflicts prior to site execution and issuing visual resolution matrices.",
            phaseLabel: lang === "fa" ? "گام ۲ · رفع تداخل" : "Step 2 · Clashes",
            deliverableFormat: "BCF / Report",
          },
          {
            step: "03",
            artworkKey: "excel",
            title:
              lang === "fa"
                ? "استخراج هوشمند متره، لیست‌وفر و برآورد هزینه (5D)"
                : "Automated Quantity Takeoff & 5D Cost Schedules",
            method:
              lang === "fa"
                ? "خروجی مستقیم احجام مصالح، سطوح و فهرست‌بها از مدل BIM و ارائه داشبورد شفاف برآورد به کارفرما."
                : "Extracting live material quantities, areas, and cost breakdowns directly from the BIM database.",
            phaseLabel: lang === "fa" ? "گام ۳ · برآورد پروژه" : "Step 3 · 5D BOQ",
            deliverableFormat: "BOQ / XLSX",
          },
          {
            step: "04",
            artworkKey: "render",
            title:
              lang === "fa"
                ? "نورپردازی، رندرینگ رئال و ارائه تور تعاملی فضا"
                : "Photoreal Rendering & Interactive Client Walkthrough",
            method:
              lang === "fa"
                ? "تولید تصاویر متریال‌محور، انیمیشن پرزانته و خروجی تور مجازی جهت لمس دقیق فضا پیش از ساخت."
                : "Delivering lighting-calibrated stills, walkthrough animations, and real-time VR/EXE presentations.",
            phaseLabel: lang === "fa" ? "گام ۴ · پرزانته رئال" : "Step 4 · Visuals",
            deliverableFormat: "4K / VR Tour",
          },
        ],
      },
      PRO: {
        duration: lang === "fa" ? "پارامتریک و AI · ساخت دیجیتال" : "Parametric & AI · Fabrication",
        outcome:
          lang === "fa"
            ? "الگوریتم نما، فایل‌های ساخت کارخانه‌ای (CNC/GFRC)، شاپ‌دراوینگ و ابزار AI"
            : "Parametric façade definitions, CNC/GFRC shop drawings, and AI automation pipelines",
        protocol:
          lang === "fa"
            ? "هندسه دقیق NURBS · تولید خودکار قطعات و اتصال زنده به BIM"
            : "NURBS rationalization · Automated fabrication & live BIM sync",
        stages: [
          {
            step: "01",
            artworkKey: "ai-bim",
            title:
              lang === "fa"
                ? "کاوش سریع فرم و تست سناریوهای فضایی با هوش مصنوعی"
                : "Rapid Concept Exploration & AI Spatial Studies",
            method:
              lang === "fa"
                ? "تولید و مقایسه گزینه‌های متعدد پلان، پوسته نما و اتمسفر نوری در جلسات کارفرما پیش از مدلسازی نهایی."
                : "Generating and evaluating façade, massing, and lighting alternatives live with stakeholders.",
            phaseLabel: lang === "fa" ? "گام ۱ · ایده و AI" : "Step 1 · AI Ideation",
            deliverableFormat: "AI Studies",
          },
          {
            step: "02",
            artworkKey: "rhino",
            title:
              lang === "fa"
                ? "مدل‌سازی سطوح آزاد (NURBS) و بهینه‌سازی هندسی"
                : "NURBS Surface Modeling & Geometric Rationalization",
            method:
              lang === "fa"
                ? "تبدیل فرم‌های پیچیده معماری به پوسته‌های قابل اجرا با تحلیل انحنا، پرت مصالح و زاویه تابش خورشید."
                : "Rationalizing complex curvature into buildable modules guided by solar and material constraints.",
            phaseLabel: lang === "fa" ? "گام ۲ · مهندسی فرم" : "Step 2 · NURBS",
            deliverableFormat: "3DM / Analysis",
          },
          {
            step: "03",
            artworkKey: "grasshopper",
            title:
              lang === "fa"
                ? "پنل‌بندی پارامتریک و شاپ‌دراوینگ ساخت (GFRC / آجر)"
                : "Parametric Panelization & Fabrication Shop Drawings",
            method:
              lang === "fa"
                ? "شماره‌گذاری خودکار تک‌تک قطعات، تولید نقشه‌های برش CNC و ارائه لیست کامل مونتاژ به کارخانه و کارگاه."
                : "Auto-tagging every facade panel and exporting CNC/laser cut sheets plus assembly schedules.",
            phaseLabel: lang === "fa" ? "گام ۳ · شاپ‌دراوینگ" : "Step 3 · Fabrication",
            deliverableFormat: "DXF / NC / PDF",
          },
          {
            step: "04",
            artworkKey: "automation",
            title:
              lang === "fa"
                ? "اتصال زنده به BIM و اتوماسیون مستندسازی و گزارش"
                : "Live BIM Synchronization & Documentation Automation",
            method:
              lang === "fa"
                ? "انتقال خودکار هندسه و پارامترها به Revit با Dynamo و Python و تحویل آرشیو یکپارچه بهره‌برداری پروژه."
                : "Streaming parametric geometry and metadata into Revit via Dynamo/Python for unified handover.",
            phaseLabel: lang === "fa" ? "گام ۴ · تحویل هوشمند" : "Step 4 · Pipeline",
            deliverableFormat: "Dynamo / Py",
          },
        ],
      },
    };

    return (
      <OfficePageShell>
        <TmPaths
          paths={paths.map((p, idx) => {
            const delivery = officeDeliveryByKey[p.key] ?? officeDeliveryByKey.BEGINNER;
            return {
              key: p.key,
              index: String(idx + 1).padStart(2, "0"),
              title: p.title,
              subtitle: p.subtitle,
              description: p.description,
              duration: delivery.duration,
              outcome: delivery.outcome,
              protocol: delivery.protocol,
              stages: delivery.stages,
              courses: p.courses.map((c) => ({
                id: c.id,
                slug: c.slug,
                title: c.title,
                description: c.description,
                durationHrs: c.durationHrs,
                price: c.price,
              })),
            };
          })}
        />
      </OfficePageShell>
    );
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="mb-12">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-3">
            [{lang === "fa" ? " مسیر یادگیری " : " Learning paths "}]
          </p>
          <h1 className="text-4xl sm:text-6xl font-medium tracking-[-0.04em] leading-[0.95]">
            {lang === "fa" ? "کدام مسیر" : "Which path"}
            <br />
            {lang === "fa" ? "برای شماست؟" : "is yours?"}
          </h1>
          <p className="mt-6 text-base sm:text-lg leading-relaxed text-muted-foreground max-w-xl">
            {lang === "fa"
              ? "سه مسیر شغلی — از ورود به بازار کار تا تخصص در AI معماری. مسیر خود را انتخاب کنید، دوره‌ها به ترتیب اولویت چیده شده‌اند."
              : "Three career paths — from entering the job market to specializing in AI in architecture. Choose your path; courses are listed in priority order."}
          </p>
        </div>

        <div className="space-y-12">
          {paths.map((path, pi) => (
            <Reveal key={path.key} delay={pi * 150}>
              <section className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="p-6 sm:p-8 border-b border-border">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] ${
                            path.color === "emerald"
                              ? "border-emerald-500/40 text-emerald-700 bg-emerald-50"
                              : path.color === "amber"
                                ? "border-amber-500/40 text-amber-700 bg-amber-50"
                                : "border-rose-500/40 text-rose-700 bg-rose-50"
                          }`}
                        >
                          {lang === "fa"
                            ? `مسیر ${localeNumber(lang, pi + 1)}`
                            : `Path ${localeNumber(lang, pi + 1)}`}
                        </span>
                        <span className="text-xs text-muted-foreground">{path.duration}</span>
                      </div>
                      <h2 className="text-2xl font-medium">{path.title}</h2>
                      <p className="text-sm text-muted-foreground mt-1">{path.subtitle}</p>
                      <p className="text-sm text-muted-foreground/80 mt-3 leading-relaxed max-w-2xl">
                        {path.description}
                      </p>
                    </div>
                    <div className="text-end flex-shrink-0">
                      <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                        {lang === "fa" ? "خروجی" : "Outcome"}
                      </p>
                      <p className="text-sm font-medium mt-1 max-w-[200px]">{path.outcome}</p>
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-border">
                  {path.courses.map((c, ci) => (
                    <Link
                      key={c.id}
                      href={`/courses/${c.slug}`}
                      className="group flex items-center gap-4 p-5 hover:bg-foreground/[0.02] transition-colors"
                    >
                      <div className="hidden sm:block w-32 aspect-[1200/660] flex-shrink-0 overflow-hidden rounded border border-border/60 bg-[#F6F4EF] dark:bg-[#17191E]">
                        <ThemedSvgImg
                          src={resolveCourseCoverUrl(c)}
                          alt={c.title}
                          referrerPolicy="no-referrer"
                          className="size-full object-contain"
                        />
                      </div>
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className="text-xs font-mono text-muted-foreground/50 tabular-nums">
                          {localeNumber(lang, ci + 1).padStart(2, lang === "fa" ? "۰" : "0")}
                        </span>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-sm group-hover:text-foreground transition-colors truncate">
                            <bdi>{c.title}</bdi>
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                            {c.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-shrink-0">
                        <span>
                          {localeNumber(lang, c.durationHrs)} {lang === "fa" ? "ساعت" : "hours"}
                        </span>
                        {c.price > 0 && (
                          <span className="font-medium text-foreground/80">
                            {localePrice(lang, c.price)}
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
