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
  const url = buildCanonicalUrl("/privacy/");
  return {
    title: fa ? "حریم خصوصی و حفاظت از داده‌ها | نیله" : "Privacy & Data Protection | Neeleh",
    description: fa
      ? "سیاست حریم خصوصی آکادمی و وب‌سایت عمومی نیله. مستندات حقوقی مستقل پشتیبانی تولید B2B در مسیر /fa/office/legal/privacy/ در دسترس است."
      : "Privacy notice for Neeleh Academy and general site inquiries. Standalone B2B Production Support privacy documentation is published at /en/office/legal/privacy/.",
    alternates: { canonical: url },
    openGraph: {
      title: fa ? "حریم خصوصی و حفاظت از داده | نیله" : "Privacy & Data Protection | Neeleh",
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
  const docLocale = sp.lang === "fa" ? "fa" : sp.lang === "en" ? "en" : serverLang;
  const fa = docLocale === "fa";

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
      extra={
        <div
          dir={fa ? "rtl" : "ltr"}
          className="border border-border bg-secondary/40 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-sm font-semibold text-foreground">
              {fa
                ? "مستندات مستقل حریم خصوصی و داده برای پشتیبانی تولید (B2B)"
                : "Standalone B2B Privacy & Data Handling Documents"}
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {fa
                ? "برای بررسی اطلاعیه حریم خصوصی و کنترل‌های فنی مخصوص خدمات B2B «پشتیبانی تولید نیله» (مجزا از آکادمی)، به صفحات حقوقی اختصاصی دفتر مراجعه کنید."
                : "For Production Support B2B privacy, subprocessors, retention, and verified technical data-handling disclosures (separate from Neeleh Academy), see our dedicated Office legal pages."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium shrink-0">
            <Link
              href={`/${docLocale}/office/legal/privacy/`}
              className="inline-flex items-center gap-1 border border-border bg-background px-3.5 py-2 hover:border-foreground transition-colors"
            >
              {fa ? "حریم خصوصی B2B" : "B2B Privacy Notice"}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
            <Link
              href={`/${docLocale}/office/legal/data-handling/`}
              className="inline-flex items-center gap-1 border border-border bg-background px-3.5 py-2 hover:border-foreground transition-colors"
            >
              {fa ? "مدیریت داده‌ها" : "Data Handling Policy"}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      }
    />
  );
}
