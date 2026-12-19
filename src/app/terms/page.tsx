import { StaticCmsPage } from "@/components/static-cms-page";

export const dynamic = "force-dynamic";

export default function TermsPage() {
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
        "## شرایط همکاری پشتیبانی تولید B2B (نیازمند بازبینی حقوقی پیش از راه‌اندازی)",
        "- پیش‌نویس: ارسال فرم درخواست پروژه به منزله قرارداد قطعی، صدور فاکتور یا دریافت پرداخت نیست؛ تمام پیشنهادها صرفاً برای بررسی اولیه صادر می‌شوند.",
        "- پیش‌نویس: شرایط قرارداد، قانون حاکم، مالکیت فکری، محرمانگی (NDA)، انطباق تحریم/پرداخت و روش تسویه پیش از آغاز هر همکاری رسمی نیازمند تأیید حقوقی مستقل است.",
      ]}
      officeFallbackBodyEn={[
        "Architectural design, Phase-2 documentation, BIM coordination, and computational system engagements at Neeleh Office are governed by agreed technical scopes and schedules.",
        "## Deliverables & Intellectual Property",
        "- BIM templates, drawing packages, and parametric tools are delivered under the agreed project scope.",
        "- Scope adjustments or schedule updates prior to milestone delivery are coordinated directly with our project desk.",
        "## B2B Production Support Terms (Pre-launch legal verification required)",
        "- Placeholder: Submitting a Production Support intake form does not create a binding contract, invoice, or payment obligation. Proposals are issued strictly for offline review.",
        "- Placeholder: Governing law, entity contracting terms, NDA obligations, intellectual property assignment, sanctions/payment eligibility, and invoicing terms require independent legal verification before commercial launch.",
      ]}
    />
  );
}
