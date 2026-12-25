import Link from "next/link";
import { getServerLang } from "@/lib/i18n";
import { getSkin } from "@/lib/skin";
import { StaticCmsPage } from "@/components/static-cms-page";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [lang, skin] = await Promise.all([getServerLang(), getSkin()]);
  const fa = lang === "fa";
  const isOffice = skin === "tresmares";

  return (
    <StaticCmsPage
      slug="about"
      fallbackTitleFa="درباره آکادمی معماری نیله"
      fallbackTitleEn="About Neeleh Architecture Academy"
      fallbackBodyFa={[
        "آکادمی تخصصی نیله (مستقل از مکان، با برگزاری دوره‌های حضوری در دامغان و آنلاین سراسری) با تکیه بر تجربه‌های گردآمده از سال ۱۳۷۹ تا امروز در طراحی معماری، مدلسازی اطلاعات ساختمان (BIM) و مهندسی نرم‌افزارهای تخصصی فعالیت می‌کند.",
        "## رویکرد آموزشی",
        "- مسیر پلکانی از نقشه‌کشی فاز ۲ و ضوابط اجرایی تا طراحی پارامتریک با گرس‌هاپر و معماری مبتنی بر هوش مصنوعی",
        "- پروژه‌محور و بر اساس استانداردهای واقعی دفاتر مهندسی و بازار کار معماری",
        "- تمرکز بر خروجی قابل استفاده در پورتفولیو و ساخت‌پذیری طرح‌ها",
      ]}
      fallbackBodyEn={[
        "Neeleh Architecture Academy (location-independent, with in-person cohorts in Damghan and nationwide live online classes) brings together architectural, BIM, and computational design experiences accumulated since 2000.",
        "## Educational Philosophy",
        "- Structured three-tier progression from Phase-2 drafting to parametric Grasshopper systems and AI-augmented architecture",
        "- Studio-grounded projects built around real municipal codes and engineering deliverables",
        "- Focus on constructible geometry, portfolio rigor, and clear studio workflows",
      ]}
      officeFallbackTitleFa="درباره دفتر معماری نیله"
      officeFallbackTitleEn="About Neeleh Architecture Office"
      officeFallbackBodyFa={[
        "دفتر معماری و سیستم‌های هوشمند نیله با پشتوانه تجربه اجرایی از سال ۱۳۷۹ تا امروز در زمینه طراحی معماری، مستندسازی فاز دوم، هماهنگی BIM و پیاده‌سازی ابزارهای طراحی محاسباتی فعالیت می‌کند.",
        "## استانداردها و روش دفتر",
        "- تدوین و اجرای نقشه‌های فاز ۲، جزئیات ساختمانی و مدل‌های هماهنگ‌شده BIM مطابق ضوابط اجرایی",
        "- بهره‌گیری از طراحی پارامتریک (Grasshopper) و اتوماسیون فرآیندهای دفتر برای دقت و سرعت بالاتر",
        "- همراهی فنی با تیم‌های معماری و کارفرمایان از کانسپت تا اسناد کارگاهی",
      ]}
      officeFallbackBodyEn={[
        "Neeleh Architecture Office builds on construction and design practice accumulated since 2000, specializing in Phase-2 documentation, BIM engineering, and computational architecture systems.",
        "## Practice Methodology",
        "- Construction-ready Phase-2 drawing sets, site detailing, and coordinated BIM models",
        "- Parametric geometry workflows (Grasshopper) and office automation pipelines",
        "- Technical partnership with architecture teams and clients from concept to execution",
      ]}
      extra={
        <div className="flex flex-wrap gap-3">
          <Link
            href="/courses"
            className="inline-flex min-h-[44px] items-center rounded-md bg-foreground px-5 text-xs font-medium text-background hover:opacity-90 transition-opacity"
          >
            {isOffice
              ? fa ? "مشاهده تخصص‌ها و سیستم‌ها" : "View Capabilities"
              : fa ? "مشاهده همه دوره‌ها" : "All Courses"}
          </Link>
          <Link
            href="/contact/"
            className="inline-flex min-h-[44px] items-center rounded-md border border-border px-5 text-xs font-medium hover:bg-secondary transition-colors"
          >
            {isOffice
              ? fa ? "تماس با دفتر نیله" : "Contact Office"
              : fa ? "تماس و مشاوره" : "Contact"}
          </Link>
        </div>
      }
    />
  );
}
