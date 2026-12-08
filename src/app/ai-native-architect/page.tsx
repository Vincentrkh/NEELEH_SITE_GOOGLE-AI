import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Layers, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { JsonLd } from "@/components/json-ld";
import { AiNativeGuideForm } from "@/components/ai-native-guide-client";
import { getServerLang } from "@/lib/i18n";
import { localeNumber } from "@/lib/format";
import { buildBreadcrumbSchema, buildFaqSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const fa = lang === "fa";
  const title = fa
    ? "راهنمای جامع معمار عصر هوش مصنوعی (AI-Native Architect) | آکادمی نیله"
    : "AI-Native Architect Playbook: AI + BIM Workflows | Neeleh Academy";
  const description = fa
    ? "نقشه راه ۶ مرحله‌ای ترکیب هوش مصنوعی، مدلسازی BIM در Revit، مهندسی پرامپت معماری، اتوماسیون Grasshopper و ممیزی فنی پروژه‌ها."
    : "6-chapter engineering blueprint uniting generative AI concepting, Revit BIM workflows, ControlNet constraints, Grasshopper automation, and studio career paths.";

  return {
    title,
    description,
    alternates: { canonical: "/ai-native-architect/" },
    openGraph: { title, description, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function AiNativeArchitectPage() {
  const lang = await getServerLang();
  const fa = lang === "fa";

  const chapters = fa
    ? [
        {
          title: "فصل اول · ایده و کانسپت معماری با هوش مصنوعی",
          summary:
            "استفاده هدفمند از مدل‌های مولد تصویر و حجم برای تولید گزینه‌های توده‌گذاری، مطالعه نورگیری و نسبت‌های نما بدون رها کردن منطق پلان و ضوابط سایت.",
          points: [
            "ترجمه بریف کارفرما به پرامپت‌های ساختاریافته بر پایه مصالح و اقلیم",
            "کنترل نسبت بازشوها و ریتم سازه پیش از ورود به مدلسازی سنگین",
          ],
        },
        {
          title: "فصل دوم · همگام‌سازی هوش مصنوعی و BIM (Revit & OpenBIM)",
          summary:
            "اتصال تصاویر و اسکیس‌های مفهومی به محیط واقعی مدلسازی اطلاعات ساختمان (BIM)؛ جایی که دیوارها، فمیلی‌ها، طبقات و متره دقیق اهمیت پیدا می‌کنند.",
          points: [
            "ساخت اسکریپت‌های کمکی Dynamo و IfcOpenShell برای چیدمان و برآورد سریع",
            "حفظ استاندارد LOD 200–350 در خروجی‌های اجرایی و شیت‌بندی فاز ۲",
          ],
        },
        {
          title: "فصل سوم · مهندسی پرامپت و کنترل هندسه (ControlNet & Depth)",
          summary:
            "پایان دادن به خروجی‌های تصادفی و غیرقابل ساخت با اعمال ماسک‌های عمق، خطوط اتوکد، پرسپکتیو راینو و پرسپکتیوهای واقعی پروژه.",
          points: [
            "خروجی گرفتن مستقیم از مدل سه‌بعدی Rhino / Revit برای هدایت دقیق رندر AI",
            "کالیبراسیون مصالح بومی و جزئیات اجرایی قابل تهیه در بازار ایران",
          ],
        },
        {
          title: "فصل چهارم · اتوماسیون جریان کار دفاتر معماری",
          summary:
            "حذف خطاهای دستی و زمان‌های مرده در شیت‌بندی، متره اکسل، نام‌گذاری مدارک و پاسخ‌گویی به تغییرات مکرر کارفرما با پایپ‌لاین‌های خودکار.",
          points: [
            "خودکارسازی جدول نازک‌کاری، لیست در و پنجره و کنترل مدارک فاز ۲",
            "طراحی دستیارهای هوش مصنوعی اختصاصی برای چک‌لیست‌های ضوابط دفتر",
          ],
        },
        {
          title: "فصل پنجم · ارزیابی انتقادی و محدودیت‌های سازه‌ای و مقررات",
          summary:
            "تمیز دادن تصاویر پرزرق‌وبرق از معماری واقعی: ممیزی دهانه‌های سازه‌ای، درز انقطاع، مبحث سوم و نوزدهم مقررات ملی و اقتصاد ساخت.",
          points: [
            "چک‌لیست راستی‌آزمایی هندسه پیشنهادی AI پیش از ارائه به کارفرما",
            "مدیریت ریسک مالکیت داده و محرمانگی اسناد پروژه‌های خصوصی",
          ],
        },
        {
          title: "فصل ششم · نقشه راه شغلی در نوبت‌های ۵ تا ۶ نفره آکادمی نیله",
          summary:
            "مسیر گام‌به‌گام تبدیل شدن از اپراتور ترسیم به طراح سیستم‌محور در کلاس‌های کوچک شنبه تا چهارشنبه (۰۸:۳۰ تا ۱۳:۳۰) زیر نظر یک مدرس متخصص.",
          points: [
            "شروع از پایه محکم فاز ۲ و BIM و صعود مرحله‌به‌مرحله به Grasshopper و AI",
            "تحویل پروژه واقعی پورتفولیو برای ورود به دفاتر معماری یا پروژه B2B",
          ],
        },
      ]
    : [
        {
          title: "Chapter 1 · Architectural Concepting with Generative AI",
          summary:
            "Using generative models intentionally for massing alternatives, daylight studies, and tectonic rhythms without abandoning real site setbacks.",
          points: [
            "Translating client briefs into structured climate- and material-aware prompts",
            "Evaluating glazing ratios before heavy 3D modeling begins",
          ],
        },
        {
          title: "Chapter 2 · Uniting AI Workflows with BIM (Revit & OpenBIM)",
          summary:
            "Bridging early visual exploration into disciplined BIM environments where wall assemblies, families, phasing, and accurate BOQ takeoffs matter.",
          points: [
            "Dynamo & IfcOpenShell helpers for rapid element tagging and validation",
            "Maintaining LOD 200–350 fidelity through Phase-2 sheet production",
          ],
        },
        {
          title: "Chapter 3 · Prompt Engineering & Geometry Locks (ControlNet)",
          summary:
            "Eliminating hallucinated structural geometry by anchoring AI passes with depth maps, CAD linework, and Rhino/Revit camera views.",
          points: [
            "Exporting clean wireframe & depth passes directly from studio models",
            "Calibrating realistic facade materials and buildable joinery",
          ],
        },
        {
          title: "Chapter 4 · Office Workflow Automation & Scripting",
          summary:
            "Eliminating repetitive sheet indexing, door/window schedule updates, and revision cycles with deterministic Python, Grasshopper, and AI hooks.",
          points: [
            "Automated Excel/BOQ quantity extraction and QA checks",
            "Internal knowledge assistants aligned with firm drafting standards",
          ],
        },
        {
          title: "Chapter 5 · Critical Engineering & Code Feasibility Audits",
          summary:
            "Distinguishing glossy visuals from constructible buildings: auditing structural spans, egress codes, energy performance, and cost ceilings.",
          points: [
            "Pre-client validation checklist for AI-assisted architectural concepts",
            "Client data privacy and intellectual property hygiene in practice",
          ],
        },
        {
          title: "Chapter 6 · Career Roadmap in Neeleh's 5–6 Seat Studio Cohorts",
          summary:
            "Structured progression from drafting operator to systems-driven architect inside intimate Sat–Wed (08:30–13:30) workshops led by one principal instructor.",
          points: [
            "Solid Phase-2 & BIM foundations before advancing to Grasshopper and AI",
            "Portfolio-ready deliverables calibrated for local and international studios",
          ],
        },
      ];

  const faqs = fa
    ? [
        {
          q: "آیا برای ورود به مسیر هوش مصنوعی در معماری باید برنامه‌نویسی بلد باشم؟",
          a: "خیر. در لایه ۱ و ۲ تمرکز بر درک منطق نقشه‌کشی، BIM و پرامپت‌نویسی ساختاریافته است و اسکریپت‌نویسی سبک در لایه ۳ به‌صورت گام‌به‌گام آموزش داده می‌شود.",
        },
        {
          q: "کلاس‌های آکادمی نیله در چه روزها و ظرفیتی برگزار می‌شوند؟",
          a: "تمامی دوره‌های تخصصی روزهای شنبه تا چهارشنبه بین ساعت ۰۸:۳۰ تا ۱۳:۳۰، با تک‌مدرس تخصصی، یک فضای آموزشی متمرکز و ظرفیت محدود ۵ تا ۶ نفر برگزار می‌شوند.",
        },
        {
          q: "تفاوت آموزش هوش مصنوعی در آکادمی نیله با آموزش‌های عمومی چیست؟",
          a: "به‌جای تولید تصویرهای تخیلی و غیرقابل اجرا، تمامی تمرین‌ها به خروجی‌های مهندسی، استاندارد IFC/BIM، نقشه‌های فاز ۲ و کنترل واقعی پروژه گره خورده‌اند.",
        },
        {
          q: "آیا دفاتر معماری می‌توانند تیم خود را به‌صورت اختصاصی آموزش دهند؟",
          a: "بله، از طریق صفحه آموزش سازمانی B2B می‌توانید دوره اختصاصی ۵ تا ۶ نفره متناسب با پروژه‌های دفتر خود رزرو کنید.",
        },
      ]
    : [
        {
          q: "Do I need programming experience before starting the AI architecture track?",
          a: "No. Tiers 1 and 2 establish solid Phase-2 drafting, Revit BIM, and geometry-locked AI workflows before lightweight scripting is introduced step by step in Tier 3.",
        },
        {
          q: "What is the class schedule and group capacity?",
          a: "Cohorts run Saturday to Wednesday between 08:30 and 13:30 in a dedicated single studio space with one lead instructor and strictly 5–6 seats per class.",
        },
        {
          q: "How does Neeleh differ from generic AI image-generation tutorials?",
          a: "Rather than generating unbuildable visuals, every exercise ties directly back to BIM coordination, IFC standards, Phase-2 documentation, and constructibility audits.",
        },
        {
          q: "Can architectural firms enroll an entire studio team?",
          a: "Yes. Through our B2B program you can book dedicated 5–6 engineer pilot sprints tailored to your studio's live projects.",
        },
      ];

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: fa ? "خانه" : "Home", path: "/" },
    { name: fa ? "معمار عصر هوش مصنوعی" : "AI-Native Architect", path: "/ai-native-architect/" },
  ]);
  const faqJsonLd = buildFaqSchema(faqs);

  return (
    <PublicShell>
      <JsonLd data={[breadcrumbJsonLd, faqJsonLd]} />
      <div className="mx-auto max-w-[1140px] px-5 sm:px-8 py-12 sm:py-16 space-y-14">
        {/* Hero Header */}
        <header className="space-y-5 border-b border-border pb-10">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="size-3.5" aria-hidden />
            <span>{fa ? "راهنمای جامع · ۶ فصل اجرایی" : "Pillar Playbook · 6 Chapters"}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.1] text-balance">
            {fa
              ? "معمار عصر هوش مصنوعی: از ایده مولد تا سیستم‌های BIM و اجرای واقعی"
              : "The AI-Native Architect: From Generative Concept to Real BIM Delivery"}
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-muted-foreground max-w-3xl">
            {fa
              ? "چارچوب عملی آکادمی و دفتر معماری نیله برای معمارانی که می‌خواهند هوش مصنوعی را به‌جای جایگزینی تفکر مهندسی، به اهرم سرعت و دقت در Revit، Rhino و مستندسازی فاز ۲ تبدیل کنند."
              : "Neeleh Academy's practical blueprint for architects integrating generative AI into Revit BIM, computational geometry, and studio-grade documentation."}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#download-guide"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-foreground text-background px-5 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <span>{fa ? "دانلود نسخه PDF رایگان" : "Get Free PDF Playbook"}</span>
              <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </a>
            <Link
              href="/courses/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-border px-5 text-sm font-medium hover:bg-secondary transition-colors"
            >
              <Layers className="size-4" aria-hidden />
              <span>{fa ? "مشاهده دوره‌های مرتبط" : "Browse Related Courses"}</span>
            </Link>
          </div>
        </header>

        {/* 6 Structured Chapters */}
        <section className="space-y-6" aria-label={fa ? "فصل‌های راهنما" : "Playbook chapters"}>
          <div className="grid md:grid-cols-2 gap-5">
            {chapters.map((ch, idx) => (
              <article
                key={idx}
                className="rounded-lg border border-border bg-card p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="text-xs font-mono text-muted-foreground tabular-nums">
                    {localeNumber(lang, String(idx + 1).padStart(2, "0"))}
                  </div>
                  <h2 className="text-lg font-medium leading-snug">{ch.title}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">{ch.summary}</p>
                </div>
                <ul className="space-y-1.5 pt-3 border-t border-border text-xs text-foreground/85">
                  {ch.points.map((pt, j) => (
                    <li key={j} className="flex items-start gap-2">
                      <span className="text-muted-foreground mt-0.5">—</span>
                      <span className="leading-relaxed">{pt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Gated PDF Lead Magnet */}
        <section id="download-guide" className="scroll-mt-24">
          <AiNativeGuideForm />
        </section>

        {/* FAQ Accordion */}
        <section className="space-y-5 pt-4 border-t border-border">
          <h2 className="text-xl sm:text-2xl font-medium">
            {fa ? "پرسش‌های پرتکرار" : "Frequently Asked Questions"}
          </h2>
          <div className="divide-y divide-border rounded-lg border border-border bg-card">
            {faqs.map((item, idx) => (
              <details key={idx} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-foreground">
                  <span>{item.q}</span>
                  <span className="text-muted-foreground group-open:rotate-45 transition-transform text-lg leading-none">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
