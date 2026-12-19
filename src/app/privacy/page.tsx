import { StaticCmsPage } from "@/components/static-cms-page";

export const dynamic = "force-dynamic";

export default function PrivacyPage() {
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
        "## مستندات B2B پشتیبانی تولید و مدیریت داده‌های کارفرما (نیازمند بازبینی حقوقی پیش از راه‌اندازی)",
        "- پیش‌نویس: در فاز ۱ پشتیبانی تولید، تنها اطلاعات اولیه و غیرمحرمانه جهت ارزیابی فنی دریافت می‌شود و آپلود فایل‌های محرمانه CAD/BIM غیرفعال است.",
        "- پیش‌نویس: مدت نگهداری، حقوق دسترسی/حذف داده، فهرست پردازشگرهای فرعی و ضوابط انتقال فرامرزی داده پیش از بهره‌برداری تجاری رسمی نیازمند بررسی و تأیید مشاور حقوقی واجد شرایط است.",
      ]}
      officeFallbackBodyEn={[
        "Neeleh Architecture Office is committed to strict confidentiality across client drawings, BIM models, and project inquiries.",
        "## Data Use",
        "- Contact details and project briefs are used solely for studio coordination, technical scoping, and consultation.",
        "- Project documents are never shared with third parties without explicit authorization.",
        "## B2B Production Support & Client Data Handling (Pre-launch legal verification required)",
        "- Placeholder: Phase 1 Production Support collects only initial, non-confidential scoping information. Confidential CAD/BIM file uploads are intentionally disabled.",
        "- Placeholder: Retention schedules, data-subject deletion workflows, subprocessor disclosures, and cross-border data-transfer safeguards must be verified by qualified legal counsel prior to commercial launch.",
      ]}
    />
  );
}
