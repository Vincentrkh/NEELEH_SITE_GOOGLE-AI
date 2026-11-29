import { StaticCmsPage } from "@/components/static-cms-page";
import { getServerLang } from "@/lib/i18n";
import { getSkin } from "@/lib/skin";

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const [lang, skin] = await Promise.all([getServerLang(), getSkin()]);
  const fa = lang === "fa";
  const isOffice = skin === "tresmares";

  return (
    <StaticCmsPage
      slug="faq"
      fallbackTitleFa="سوالات متداول هنرجویان"
      fallbackTitleEn="Frequently Asked Questions"
      fallbackBodyFa={[
        "## آیا برای شروع دوره‌های لایه ۱ نیاز به پیش‌زمینه نرم‌افزاری است؟",
        "خیر. دوره‌های لایه ۱ (اتوکد فاز ۲، اسکچاپ و رویت مقدماتی) از مبانی اصولی شروع می‌شوند و به سطح پروژه‌ای می‌رسند.",
        "## ثبت‌نام و پرداخت شهریه چگونه انجام می‌شود؟",
        "پس از پر کردن فرم ثبت‌نام دوره و دریافت کد رهگیری، کارشناسان آموزش ظرفیت نوبت انتخاب‌شده را تایید و هماهنگی مالی را انجام می‌دهند.",
        "## کلاس‌ها به‌صورت حضوری است یا آنلاین؟",
        "کلاس‌های حضوری در دامغان برگزار می‌شود و برای شرکت‌کنندگان سراسر کشور نیز دوره‌های زنده آنلاین و هیبرید برنامه‌ریزی می‌شود.",
        "## چگونه می‌توانم دوره مناسب سطح خود را پیدا کنم؟",
        "می‌توانید از فرم مشاوره رایگان یا بخش راهنمای هوشمند انتخاب دوره استفاده کنید تا بر اساس پیش‌زمینه شما مسیر پیشنهادی ارائه شود.",
      ]}
      fallbackBodyEn={[
        "## Do Tier 1 foundation courses require prior software experience?",
        "No. Tier 1 courses (AutoCAD Phase-2, SketchUp, and Revit BIM) start from structured fundamentals and build up to production-grade deliverables.",
        "## How do seat reservation and tuition settlement work?",
        "Submitting a course registration generates a tracking code (NL-...) and reserves your place pending verification by our admissions team.",
        "## Are cohorts in-person or online?",
        "In-person cohorts take place in Damghan, with live online and hybrid formats scheduled on the academy calendar.",
      ]}
      officeFallbackTitleFa="سوالات متداول دفتر معماری نیله"
      officeFallbackTitleEn="Frequently Asked Questions — Neeleh Office"
      officeFallbackBodyFa={[
        "## دفتر نیله چه خدماتی در حوزه طراحی و BIM ارائه می‌دهد؟",
        "تهیه نقشه‌های اجرایی فاز ۲، مدلسازی و هماهنگی BIM، طراحی پارامتریک با گرس‌هاپر و پیاده‌سازی اتوماسیون هوشمند برای پروژه‌ها و دفاتر معماری.",
        "## امکان همکاری با دفاتر معماری خارج از دامغان وجود دارد؟",
        "بله. دفتر نیله پروژه‌های مستندسازی، BIM و مشاوره فنی را به‌صورت سراسری و آنلاین با تیم‌های معماری و کارفرمایان پیش می‌برد.",
        "## چگونه درخواست بررسی پروژه یا همکاری ثبت کنیم؟",
        "از طریق صفحه همکاری و تماس می‌توانید مشخصات پروژه یا نیاز فنی دفتر خود را ارسال کنید تا جلسه بررسی اولیه هماهنگ شود.",
      ]}
      officeFallbackBodyEn={[
        "## What services does Neeleh Office provide?",
        "Phase-2 construction documentation, BIM coordination, parametric Grasshopper engineering, and AI workflow automation for architectural teams.",
        "## Do you collaborate remotely with studios outside Damghan?",
        "Yes. Neeleh Office supports nationwide and remote architectural collaboration alongside in-person studio consultations.",
        "## How can we initiate a project inquiry?",
        "Submit your project scope via the Contact page to schedule a technical scoping session with our studio leads.",
      ]}
      extra={
        <p className="text-xs text-muted-foreground">
          {isOffice
            ? fa
              ? "سوال دیگری درباره همکاری با دفتر دارید؟ از صفحه تماس و همکاری پیام بگذارید."
              : "Have a project-specific question? Visit the Contact page to reach Neeleh Office directly."
            : fa
              ? "پاسخ سوال خود را پیدا نکردید؟ از صفحه تماس و مشاوره برای ما بنویسید."
              : "Still have questions? Visit the Contact & Advising page to reach our team directly."}
        </p>
      }
    />
  );
}
