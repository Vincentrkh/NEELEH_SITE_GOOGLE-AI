import type { Metadata } from "next";
import { StaticCmsPage } from "@/components/static-cms-page";
import { LegalFrameworkDocument } from "@/components/legal-framework-section";
import { getServerLang } from "@/lib/i18n";
import { buildCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const fa = lang === "fa";
  const url = buildCanonicalUrl("/privacy/");
  return {
    title: fa
      ? "حریم خصوصی، حفاظت از داده‌ها و مدیریت اطلاعات کارفرما | نیله"
      : "Privacy, Data Protection & Client Data Handling | Neeleh",
    description: fa
      ? "سیاست حریم خصوصی آکادمی و دفتر معماری نیله و چارچوب بین‌المللی حفاظت از داده‌های B2B (مبتنی بر اصول GDPR، نگهداری داده و حقوق صاحبان اطلاعات)."
      : "Privacy notice for Neeleh Academy & Office and the international B2B Production Support data-protection framework aligned with GDPR principles.",
    alternates: { canonical: url },
    openGraph: {
      title: fa
        ? "حریم خصوصی و حفاظت از داده | نیله"
        : "Privacy & Data Protection | Neeleh",
      url,
      type: "website",
    },
  };
}

export default async function PrivacyPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const [serverLang, sp] = await Promise.all([getServerLang(), searchParams]);
  const docLocale =
    sp.lang === "fa" ? "fa" : sp.lang === "en" ? "en" : serverLang;

  return (
    <StaticCmsPage
      slug="privacy"
      fallbackTitleFa="حریم خصوصی و محافظت از داده‌ها"
      fallbackTitleEn="Privacy & Data Protection"
      fallbackBodyFa={[
        "آکادمی معماری نیله متعهد به حفاظت از اطلاعات تماس، سوابق تحصیلی و داده‌های ثبت‌نام هنرجویان است.",
        "## استفاده از اطلاعات",
        "- شماره تماس و ایمیل شما صرفاً برای هماهنگی کلاس‌ها، صدور کد پیگیری ثبت‌نام و پاسخ به درخواست‌های مشاوره استفاده می‌شود.",
        "- اطلاعات کاربران هرگز در اختیار اشخاص ثالث یا شبکه‌های تبلیغاتی قرار نمی‌گیرد.",
        "## قابلیت‌های هوش مصنوعی و رضایت صریح",
        "استفاده از راهنمای هوشمند انتخاب دوره کاملاً اختیاری است و تنها با تیک تایید و رضایت صریح کاربر در لحظه پرسش انجام می‌شود.",
      ]}
      fallbackBodyEn={[
        "Neeleh Architecture Academy is committed to protecting learner contact details, enrollment records, and study notes.",
        "## Data Use",
        "- Phone numbers and email addresses are used strictly for enrollment coordination, attendance records, and academic advising.",
        "- Learner records are never sold or shared with external advertising networks.",
        "## Optional AI Features & Explicit Consent",
        "Using the AI Course Path Advisor is entirely optional and requires explicit user consent prior to transmitting a query.",
      ]}
      officeFallbackTitleFa="حریم خصوصی — دفتر معماری نیله"
      officeFallbackTitleEn="Privacy & Confidentiality — Neeleh Office"
      officeFallbackBodyFa={[
        "دفتر معماری نیله متعهد به محرمانگی کامل اسناد پروژه‌ها، نقشه‌های اجرایی، اطلاعات تماس کارفرمایان و همکاران فنی است.",
        "## نگهداری و استفاده از داده‌ها",
        "- اطلاعات تماس و شرح پروژه‌ها صرفاً برای هماهنگی جلسات، برآورد فنی و پشتیبانی پروژه‌های دفتر استفاده می‌شود.",
        "- مدارک و فایل‌های فنی هرگز بدون مجوز صریح در اختیار اشخاص ثالث قرار نمی‌گیرد.",
      ]}
      officeFallbackBodyEn={[
        "Neeleh Architecture Office is committed to strict confidentiality across client drawings, BIM models, and project inquiries.",
        "## Data Use",
        "- Contact details and project briefs are used solely for studio coordination, technical scoping, and consultation.",
        "- Project documents are never shared with third parties without explicit authorization.",
      ]}
      extra={<LegalFrameworkDocument doc="privacy" locale={docLocale} />}
    />
  );
}
