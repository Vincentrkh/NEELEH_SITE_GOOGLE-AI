import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { StaticCmsPage } from "@/components/static-cms-page";
import { getServerLang } from "@/lib/i18n";
import { buildCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const fa = lang === "fa";
  const url = buildCanonicalUrl("/terms/");
  return {
    title: fa ? "قوانین و شرایط استفاده | نیله" : "Terms of Service | Neeleh",
    description: fa
      ? "قوانین ثبت‌نام آکادمی و شرایط عمومی وب‌سایت نیله. شرایط مستقل همکاری تجاری B2B پشتیبانی تولید در مسیر /fa/office/legal/terms/ در دسترس است."
      : "Academy enrollment terms and general site policy. Standalone B2B Production Support terms are published at /en/office/legal/terms/.",
    alternates: { canonical: url },
    openGraph: {
      title: fa ? "قوانین و شرایط استفاده | نیله" : "Terms of Service | Neeleh",
      url,
      type: "website",
    },
  };
}

export default async function TermsPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const [serverLang, sp] = await Promise.all([getServerLang(), searchParams]);
  const docLocale = sp.lang === "fa" ? "fa" : sp.lang === "en" ? "en" : serverLang;
  const fa = docLocale === "fa";

  return (
    <StaticCmsPage
      slug="terms"
      fallbackTitleFa="قوانین ثبت‌نام و انصراف"
      fallbackTitleEn="Enrollment Terms & Cancellation Policy"
      fallbackBodyFa={[
        "ثبت‌نام آنلاین در سایت آکادمی نیله به‌منزله ثبت رزرو اولیه است و پس از بررسی ظرفیت نوبت و هماهنگی نهایی با هنرجو قطعی می‌شود.",
        "## حضور، جزوات و مالکیت محتوا",
        "- فایل‌های تمرین و جزوات آموزشی داخل پنل کاربری منحصراً برای استفاده آموزشی هنرجویان ثبت‌نام‌شده در همان دوره ارائه می‌شوند.",
        "- تغییر نوبت یا درخواست انصراف پیش از شروع رسمی ترم از طریق واحد آموزش امکان‌پذیر است.",
      ]}
      fallbackBodyEn={[
        "Online course registration creates an initial reservation that is finalized after seat verification and advisor confirmation.",
        "## Handouts & Cohort Transfers",
        "- Course datasets and studio handouts available in the Student Portal are licensed exclusively for enrolled learners.",
        "- Cohort transfers or cancellation requests prior to session start are coordinated directly through the admissions desk.",
      ]}
      officeFallbackTitleFa="شرایط همکاری و قوانین دفتر نیله"
      officeFallbackTitleEn="Terms of Engagement — Neeleh Office"
      officeFallbackBodyFa={[
        "تمامی خدمات طراحی، مستندسازی فاز دوم، مدل‌سازی BIM و توسعه سیستم‌های محاسباتی در دفتر معماری نیله بر اساس قرارداد فنی و زمان‌بندی مصوب انجام می‌شود.",
        "## مالکیت فکری و فایل‌های استاندارد",
        "- الگوها، استانداردهای BIM و خروجی‌های فنی مطابق محدوده توافق‌شده در قرارداد پروژه به کارفرما یا تیم همکار تحویل داده می‌شوند.",
        "- هرگونه تغییر در محدوده پروژه یا زمان‌بندی تحویل پیش از آغاز فاز اجرایی با هماهنگی مستقیم دفتر انجام می‌پذیرد.",
      ]}
      officeFallbackBodyEn={[
        "Architectural design, Phase-2 documentation, BIM coordination, and computational system engagements at Neeleh Office are governed by agreed technical scopes and schedules.",
        "## Deliverables & Intellectual Property",
        "- BIM templates, drawing packages, and parametric tools are delivered under the agreed project scope.",
        "- Scope adjustments or schedule updates prior to milestone delivery are coordinated directly with our project lead.",
      ]}
      extra={
        <div
          dir={fa ? "rtl" : "ltr"}
          className="border border-border bg-secondary/40 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-sm font-semibold text-foreground">
              {fa
                ? "شرایط مستقل همکاری تجاری B2B (پشتیبانی تولید نیله)"
                : "Standalone B2B Production Support Terms"}
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {fa
                ? "مقررات مستقل قراردادهای تجاری، مالکیت فکری (WIPO)، محرمانگی (NDA) و انطباق فرامرزی ویژه خدمات B2B دفتر نیله در مسیر جداگانه منتشر شده‌اند."
                : "Independent B2B engagement terms covering non-binding intake, IP ownership, mutual NDA, quality control, and cross-border compliance (separate from Neeleh Academy) are published on dedicated Office legal pages."}
            </p>
          </div>
          <Link
            href={`/${docLocale}/office/legal/terms/`}
            className="inline-flex items-center gap-1 border border-border bg-background px-3.5 py-2 text-xs font-medium hover:border-foreground transition-colors shrink-0"
          >
            {fa ? "مشاهده شرایط B2B" : "View B2B Terms"}
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      }
    />
  );
}
