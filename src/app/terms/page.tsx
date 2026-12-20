import type { Metadata } from "next";
import { StaticCmsPage } from "@/components/static-cms-page";
import { LegalFrameworkDocument } from "@/components/legal-framework-section";
import { getServerLang } from "@/lib/i18n";
import { buildCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const fa = lang === "fa";
  const url = buildCanonicalUrl("/terms/");
  return {
    title: fa
      ? "قوانین و شرایط همکاری بین‌المللی B2B | نیله"
      : "Terms of Service & International B2B Engagement | Neeleh",
    description: fa
      ? "قوانین ثبت‌نام آکادمی و چارچوب کامل شرایط همکاری تجاری B2B دفتر معماری نیله (مالکیت فکری، NDA، انطباق فرامرزی و حل اختلاف)."
      : "Academy enrollment terms and the international B2B Production Support engagement framework covering IP, NDA, cross-border compliance, and dispute resolution.",
    alternates: { canonical: url },
    openGraph: {
      title: fa
        ? "قوانین و شرایط همکاری | نیله"
        : "Terms & B2B Engagement | Neeleh",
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
  const docLocale =
    sp.lang === "fa" ? "fa" : sp.lang === "en" ? "en" : serverLang;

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
        "- Scope adjustments or schedule updates prior to milestone delivery are coordinated directly with our project desk.",
      ]}
      extra={<LegalFrameworkDocument doc="terms" locale={docLocale} />}
    />
  );
}
