import Link from "next/link";
import { db } from "@/lib/db";
import { getSiteSettings } from "@/lib/settings";
import { LeadForm } from "@/components/lead-form";
import { localeNumber } from "@/lib/format";
import { getServerLang } from "@/lib/i18n";
import { BlockReveal } from "@/components/block-reveal";
import { CalendarDays } from "lucide-react";

export const dynamic = "force-dynamic";

export async function ConsultationSection() {
  const lang = await getServerLang();
  const fa = lang === "fa";
  const settings = await getSiteSettings();
  let leadsCount = 0;
  try {
    leadsCount = await db.lead.count();
  } catch {
    // Fallback gracefully
  }

  const benefits = fa
    ? [
        "بررسی سوابق تحصیلی، پروژه‌ها و نرم‌افزارهای فعلی شما",
        "پیشنهاد دقیق لایه و نقشه راه یادگیری از فاز ۲ تا BIM و AI",
        "اطلاع از ظرفیت واقعی، سرفصل‌ها و تقویم نوبت‌های پیش‌رو",
      ]
    : [
        "Review of your academic background, portfolio, and current tools",
        "Tailored roadmap from Phase-2 drafting through BIM and AI workflows",
        "Direct cohort dates, real seat counts, and syllabus guidance",
      ];

  return (
    <section
      id="consult"
      data-sphere-chapter="consult"
      className="border-t border-border/60 bg-transparent scroll-mt-20"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8 lg:px-12 py-12 sm:py-24">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-16 items-start">
          <BlockReveal>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2 sm:mb-3">
              <span className="font-mono tabular-nums">{fa ? "۰۵" : "05"}</span>
              <span aria-hidden>·</span>
              <span>{fa ? "مشاوره تخصصی رایگان" : "Free academic advising"}</span>
            </div>

            <h2 className="text-2xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.15] mb-4 sm:mb-5 text-balance">
              {fa ? "مسیر خود را با هم بچینیم" : "Plan your learning path together"}
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground max-w-md mb-6 sm:mb-8">
              {fa
                ? "مطمئن نیستید از کجا شروع کنید؟ فرم زیر را پر کنید تا بر اساس رشته و هدف شغلی‌تان، مناسب‌ترین دوره و نوبت را پیشنهاد دهیم."
                : "Not sure which tier matches your learning goals? Leave your background and we will recommend the exact track and upcoming cohort."}
            </p>

            <ul className="space-y-2.5 sm:space-y-3 text-sm text-muted-foreground mb-6 sm:mb-8">
              {benefits.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 size-1.5 rounded-full bg-foreground shrink-0" aria-hidden />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:pt-6 sm:border-t sm:border-border mb-5 sm:mb-6">
              <div className="rounded-2xl sm:rounded-none border border-border sm:border-0 bg-card/85 sm:bg-transparent p-4 sm:p-0">
                <div className="text-2xl sm:text-3xl font-medium tabular-nums">
                  {localeNumber(lang, 300 + leadsCount)}+
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {fa ? "نفر از مشاوره استفاده کرده‌اند" : "learners advised"}
                </div>
              </div>
              <div className="rounded-2xl sm:rounded-none border border-border sm:border-0 bg-card/85 sm:bg-transparent p-4 sm:p-0">
                <div className="text-2xl sm:text-3xl font-medium tabular-nums">
                  {localeNumber(lang, settings["stats.years"])}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {fa ? "سال تجربه آموزشی و حرفه‌ای" : "years of teaching & practice"}
                </div>
              </div>
            </div>

            <Link
              href="/calendar"
              className="w-full sm:w-auto inline-flex min-h-[48px] sm:min-h-[42px] items-center justify-center gap-2 rounded-xl sm:rounded-md border border-border bg-card/80 sm:bg-transparent px-4 py-2 text-xs font-medium text-foreground hover:bg-secondary/60 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <CalendarDays className="size-4" aria-hidden />
              <span>{fa ? "مشاهده تقویم کلاس‌های پیش‌رو" : "View upcoming cohort calendar"}</span>
            </Link>
          </BlockReveal>

          <BlockReveal delay={0.1}>
            <LeadForm />
          </BlockReveal>
        </div>
      </div>
    </section>
  );
}
