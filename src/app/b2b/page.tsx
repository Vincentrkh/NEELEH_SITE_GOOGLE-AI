import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { JsonLd } from "@/components/json-ld";
import { B2bLeadForm } from "@/components/b2b-lead-form";
import { getServerLang } from "@/lib/i18n";
import { localeNumber } from "@/lib/format";
import { buildBreadcrumbSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const fa = lang === "fa";
  const title = fa
    ? "آموزش سازمانی دفاتر معماری و استقرار سیستم BIM و AI | آکادمی نیله"
    : "Corporate Architecture Studio Training & BIM/AI Pilots (B2B) | Neeleh";
  const description = fa
    ? "پایلوت‌های آموزشی اختصاصی برای تیم‌های ۵ تا ۶ نفره دفاتر معماری در موضوعات Revit BIM، نقشه‌کشی فاز ۲، Grasshopper و اتوماسیون هوش مصنوعی."
    : "Tailored 5–6 engineer studio workshops for architecture firms covering Revit BIM standards, Phase-2 documentation, Grasshopper & AI workflow automation.";

  return {
    title,
    description,
    alternates: { canonical: "/b2b/" },
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function B2bPage() {
  const lang = await getServerLang();
  const fa = lang === "fa";

  const packages = fa
    ? [
        {
          tier: "پایلوت ۰۱",
          title: "استانداردسازی BIM و نقشه‌های فاز ۲ دفتر",
          seats: "گروه ۵ تا ۶ مهندس · ۲۴ ساعت",
          desc: "یکدست‌سازی تمپلیت‌های Revit، کدگذاری لایه‌ها، شیت‌بندی استاندارد و رفع تداخل بین معماری و سازه بر روی پروژه زنده دفتر شما.",
          deliverables: [
            "فایل تمپلیت اختصاصی Revit دفتر معماری",
            "چک‌لیست کنترل کیفیت نقشه‌های فاز ۲",
            "آموزش مستقیم روی پرونده جاری شرکت",
          ],
        },
        {
          tier: "پایلوت ۰۲",
          title: "طراحی پارامتریک و جزئیات نما (Rhino & Grasshopper)",
          seats: "گروه ۵ تا ۶ مهندس · ۳۰ ساعت",
          desc: "شکل‌دهی الگوریتمی، تولید شیت‌های برش CNC و دیتیل‌های پیچیده نما و سقف بدون اتلاف وقت دستی.",
          deliverables: [
            "کتابخانه اسکریپت‌های پارامتریک قابل تکرار",
            "مدلسازی تولیدی و جدول قطعات برش",
            "همگام‌سازی مدل راینو با خروجی BIM",
          ],
        },
        {
          tier: "پایلوت ۰۳",
          title: "استقرار جریان کار AI و اتوماسیون دفتر",
          seats: "گروه ۵ تا ۶ مهندس · ۲۰ ساعت",
          desc: "ساخت پایپ‌لاین ایمن رندر و کانسپت (ControlNet)، خودکارسازی جدول‌های متره و دستیارهای دانش فنی ویژه استانداردهای دفتر.",
          deliverables: [
            "جریان کار قفل‌شده از مدل سه‌بعدی به رندر AI",
            "اسکریپت‌های کاهش خطای برآورد و شیت‌بندی",
            "شیوه‌نامه امنیت داده و حریم پروژه‌ها",
          ],
        },
      ]
    : [
        {
          tier: "PILOT 01",
          title: "BIM & Phase-2 Studio Standardization",
          seats: "5–6 engineers · 24 hours",
          desc: "Standardize Revit templates, sheet indexing, and clash-free Phase-2 workflows directly around your studio's active projects.",
          deliverables: [
            "Custom firm-wide Revit template & family taxonomy",
            "Phase-2 QA & national building code checklist",
            "Hands-on mentoring on your active studio files",
          ],
        },
        {
          tier: "PILOT 02",
          title: "Computational Facades & Fabrication (Grasshopper)",
          seats: "5–6 engineers · 30 hours",
          desc: "Parametric geometry rationalizing, panelization schedules, and CNC-ready fabrication drawings integrated with BIM.",
          deliverables: [
            "Reusable Grasshopper definitions library",
            "Automated panelization & fabrication schedules",
            "Bi-directional Rhino-to-Revit workflow",
          ],
        },
        {
          tier: "PILOT 03",
          title: "AI-Native Workflow & Studio Automation",
          seats: "5–6 engineers · 20 hours",
          desc: "Establish geometry-locked AI rendering pipelines, automated BOQ extraction, and private studio standards assistants.",
          deliverables: [
            "ControlNet depth-locked concept & render workflow",
            "Automated sheet/schedule QA scripts",
            "IP & client data confidentiality protocol",
          ],
        },
      ];

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: fa ? "خانه" : "Home", path: "/" },
    { name: fa ? "آموزش سازمانی B2B" : "B2B Studio Training", path: "/b2b/" },
  ]);

  return (
    <PublicShell>
      <JsonLd data={breadcrumbJsonLd} />
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 sm:py-16 space-y-14">
        <header className="space-y-5 border-b border-border pb-10">
          <div className="text-xs font-mono text-muted-foreground">
            {fa ? "آموزش سازمانی و استقرار سیستم (B2B)" : "ARCHITECTURAL FIRMS · B2B PILOTS"}
          </div>
          <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.1] text-balance">
            {fa
              ? "ارتقای فنی تیم‌های معماری با نوبت‌های متمرکز ۵ تا ۶ نفره"
              : "Upskill Architecture Teams in Focused 5–6 Engineer Studio Pilots"}
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-muted-foreground max-w-3xl">
            {fa
              ? "دوره‌های سازمانی نیله به‌جای آموزش‌های عمومی تئوریک، با تکیه بر تک‌مدرس متخصص در نوبت‌های اختصاصی شنبه تا چهارشنبه (۰۸:۳۰ تا ۱۳:۳۰) روی پروژه‌های واقعی دفتر شما پیاده‌سازی می‌شوند."
              : "Designed for architectural practices: intensive Sat–Wed (08:30–13:30) single-instructor sprints built around your studio's live deliverables."}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#b2b-request"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-foreground text-background px-5 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <span>{fa ? "درخواست جلسه و پایلوت سازمانی" : "Book a Studio Pilot"}</span>
              <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </a>
            <Link
              href="/ai-native-architect/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-border px-5 text-sm font-medium hover:bg-secondary transition-colors"
            >
              <span>{fa ? "مطالعه راهنمای معمار عصر AI" : "Read AI-Native Playbook"}</span>
            </Link>
          </div>
        </header>

        {/* 3 Studio Packages */}
        <section className="grid lg:grid-cols-3 gap-5">
          {packages.map((pkg, idx) => (
            <article
              key={idx}
              className="rounded-lg border border-border bg-card p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-mono">{localeNumber(lang, pkg.tier)}</span>
                  <span className="tabular-nums">{pkg.seats}</span>
                </div>
                <h2 className="text-lg font-medium leading-snug">{pkg.title}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{pkg.desc}</p>
              </div>
              <ul className="space-y-2 pt-4 border-t border-border text-xs text-foreground/85">
                {pkg.deliverables.map((d, j) => (
                  <li key={j} className="flex items-start gap-2">
                    <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0 mt-0.5" aria-hidden />
                    <span className="leading-relaxed">{d}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        {/* B2B Pilot Form */}
        <section id="b2b-request" className="scroll-mt-24">
          <B2bLeadForm />
        </section>
      </div>
    </PublicShell>
  );
}
