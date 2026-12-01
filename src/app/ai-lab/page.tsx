import Link from "next/link";
import { db } from "@/lib/db";
import { getServerLang } from "@/lib/i18n";
import { localizedCourse } from "@/lib/content";
import { tierLabel } from "@/lib/format";
import { getIntegrationStatuses } from "@/lib/ai/gateway";
import { PublicShell } from "@/components/public-shell";
import { getSkin } from "@/lib/skin";
import { CourseSoftwareArtwork } from "@/components/course-software-svg";
import { resolveCourseCoverUrl } from "@/lib/course-cover";
import { ThemedSvgImg } from "@/components/themed-svg-img";
import { CourseGuideDrawer } from "@/components/course-guide-drawer";
import { OFFICE_SERVICES, OFFICE_SERVICE_SCOPES } from "@/config/office-services";
import { ArrowUpRight, Cpu, Layers3, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AiLabPage() {
  const [lang, skin] = await Promise.all([getServerLang(), getSkin()]);
  const fa = lang === "fa";
  const isOffice = skin === "tresmares";

  const integrations = getIntegrationStatuses();
  const geminiStatus = integrations.find((i) => i.id === "gemini");

  if (isOffice) {
    const computationalServices = OFFICE_SERVICES.filter(
      (s) => s.scope === "ai" || s.scope === "parametric" || s.scope === "bim",
    );

    return (
      <PublicShell>
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16" dir={fa ? "rtl" : "ltr"}>
          <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-end mb-12 sm:mb-16 pb-10 border-b border-[var(--tm-hairline)]">
            <div>
              <div className="flex items-center gap-2 text-xs text-[var(--tm-muted)] mb-3">
                <Cpu className="size-3.5 text-[var(--tm-main)]" aria-hidden />
                <span>
                  {fa
                    ? "استودیوی طراحی محاسباتی و هوش مصنوعی دفتر نیله"
                    : "Neeleh Office Computational & AI Systems Studio"}
                </span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.08] text-[var(--tm-darkest)] text-balance">
                {fa
                  ? "اتوماسیون هوشمند دفتر معماری، گرس‌هاپر و پایپ‌لاین‌های AI"
                  : "Studio Automation, Parametric Systems & Architectural AI Pipelines"}
              </h1>
              <p className="mt-4 text-base text-[var(--tm-dark)] max-w-2xl leading-relaxed">
                {fa
                  ? "دفتر نیله با طراحی اسکریپت‌های اختصاصی Revit/Dynamo، الگوریتم‌های ساخت دیجیتال در Grasshopper و جریان‌های هوش مصنوعی، سرعت مستندسازی، کنترل کیفیت مدل BIM و ساخت‌پذیری نماهای پیچیده را برای کارفرمایان و دفاتر همکار ارتقا می‌دهد."
                  : "Neeleh Office engineers bespoke Revit/Dynamo scripts, Grasshopper fabrication definitions, and architectural AI pipelines to accelerate BIM governance, QA/QC audits, and complex facade execution."}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/services?scope=ai" className="tm-btn-dark">
                  {fa ? "مشاهده سرویس‌های اتوماسیون و AI" : "Explore AI & automation services"}
                </Link>
                <Link
                  href="/contact?service=ai-studio-automation"
                  className="inline-flex min-h-[46px] items-center gap-1.5 border border-[var(--tm-hairline)] px-5 py-2.5 text-xs font-medium text-[var(--tm-darkest)] hover:border-[var(--tm-main)] transition-colors whitespace-nowrap"
                >
                  <span>{fa ? "درخواست مشاوره پایپ‌لاین پروژه" : "Request pipeline proposal"}</span>
                  <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                </Link>
              </div>
            </div>

            <div className="border border-[var(--tm-hairline)] bg-[var(--tm-grey-lightest)] p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tm-darkest)]">
                  <ShieldCheck className="size-4 text-[var(--tm-main)]" aria-hidden />
                  {fa ? "استاندارد استقرار هوشمند دفتر" : "Studio AI Deployment Readiness"}
                </span>
                <span className="text-xs font-medium text-[var(--tm-dark)]">
                  {fa ? geminiStatus?.statusFa : geminiStatus?.statusEn}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--tm-dark)]">
                {fa
                  ? "ابزارهای اتوماسیون و هوش مصنوعی دفتر با مالکیت کامل روی فایل‌های داخلی کارفرما (Dynamo، Python، Revit API و گردش‌کارهای محلی یا ابری امن) طراحی و تحویل می‌شوند."
                  : "All automation tools and AI workflows are engineered around client-owned files (Dynamo, Python, Revit API, and vetted cloud pipelines) with full technical documentation."}
              </p>
            </div>
          </div>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <h2 className="text-sm font-semibold text-[var(--tm-darkest)]">
                {fa
                  ? "سرویس‌های مهندسی محاسباتی، BIM و هوش مصنوعی دفتر نیله"
                  : "Neeleh Office Computational, BIM & AI Service Modules"}
              </h2>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--tm-main)] hover:underline underline-offset-4"
              >
                <Layers3 className="size-3.5" aria-hidden />
                <span>{fa ? "همه خدمات دفتر" : "All office services"}</span>
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-5">
              {computationalServices.map((srv) => {
                const scopeInfo = OFFICE_SERVICE_SCOPES.find((s) => s.key === srv.scope);
                return (
                  <div
                    key={srv.id}
                    className="border border-[var(--tm-hairline)] bg-[var(--tm-card-surface)] overflow-hidden flex flex-col justify-between"
                  >
                    <div className="h-44 border-b border-[var(--tm-hairline)] bg-[var(--tm-white)] p-4">
                      <CourseSoftwareArtwork slugOrKey={srv.artworkKey} className="w-full h-full" />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="text-xs text-[var(--tm-main)] font-semibold mb-1.5 tabular-nums">
                          {srv.index} · {fa ? scopeInfo?.labelFa : scopeInfo?.labelEn}
                        </div>
                        <h3 className="text-lg font-medium leading-snug text-[var(--tm-darkest)] mb-2">
                          {fa ? srv.titleFa : srv.titleEn}
                        </h3>
                        <p className="text-xs text-[var(--tm-dark)] leading-relaxed">
                          {fa ? srv.summaryFa : srv.summaryEn}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--tm-hairline)]">
                        <span className="text-[11px] font-medium text-[var(--tm-muted)]" dir="ltr">
                          {srv.stack}
                        </span>
                        <Link
                          href={`/services?scope=${srv.scope}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--tm-darkest)] hover:text-[var(--tm-main)] whitespace-nowrap"
                        >
                          <span>{fa ? "مشخصات سرویس" : "Service details"}</span>
                          <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </PublicShell>
    );
  }

  const courses = await db.course.findMany({
    where: { published: true },
    orderBy: [{ tier: "desc" }, { sortOrder: "asc" }],
  });

  return (
    <PublicShell>
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-end mb-12 sm:mb-16 pb-10 border-b border-border">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
              <Cpu className="size-3.5" aria-hidden />
              <span>{fa ? "آزمایشگاه طراحی محاسباتی و AI" : "Computational Design & AI Lab"}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.08] text-balance">
              {fa
                ? "معماری در عصر هوش مصنوعی، گرس‌هاپر و اتوماسیون"
                : "Architecture in the Era of AI, Parametric Systems & Automation"}
            </h1>
            <p className="mt-4 text-base text-muted-foreground max-w-2xl leading-relaxed">
              {fa
                ? "ترکیب مهندسی دقیق نقشه‌های اجرایی و BIM با الگوریتم‌های گرس‌هاپر، اسکریپت‌نویسی دفاتر معماری و ابزارهای هوشمند برای تسریع ایده‌پردازی و ساخت‌پذیری."
                : "Bridging disciplined BIM documentation with Grasshopper algorithms, office automation scripts, and responsible AI advising grounded in our live catalog."}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <CourseGuideDrawer
                triggerLabel={fa ? "گفتگو با راهنمای هوشمند انتخاب دوره" : "Ask AI Course Path Advisor"}
                triggerClassName="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-foreground px-5 py-2.5 text-xs font-medium text-background hover:opacity-90 transition-opacity whitespace-nowrap"
              />
              <Link
                href="/courses?tier=PRO"
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-md border border-border px-4 py-2.5 text-xs font-medium hover:bg-secondary transition-colors whitespace-nowrap"
              >
                <span>{fa ? "دوره‌های لایه پیشرفته" : "View Tier 3 courses"}</span>
                <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
              </Link>
            </div>
          </div>

          {/* Honest AI Gateway Status Card */}
          <div className="rounded-lg border border-border bg-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                <ShieldCheck className="size-4 text-muted-foreground" aria-hidden />
                {fa ? "وضعیت درگاه هوش مصنوعی (سرور)" : "Server AI Gateway Readiness"}
              </span>
              <span
                className={`text-xs font-medium ${
                  geminiStatus?.configured ? "text-emerald-700" : "text-amber-700"
                }`}
              >
                {fa ? geminiStatus?.statusFa : geminiStatus?.statusEn}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {fa
                ? "تمامی درخواست‌های راهنمای هوشمند با تایید صریح کاربر، از طریق مسیر امن سمت سرور به مدل Gemini ارسال شده و صرفاً به کاتالوگ واقعی دوره‌های نیله استناد می‌کنند."
                : "Requests require explicit user consent, route strictly through server-side Gemini endpoints, and ground every answer in verified Neeleh catalog records."}
            </p>
          </div>
        </div>

        {/* Visual Showcase of All 9 Interactive Software Line-Art Systems */}
        <section>
          <h2 className="text-sm font-semibold text-foreground mb-6">
            {fa ? "نقشه تعاملی نرم‌افزارها و اکوسیستم دوره‌ها" : "Interactive Tooling Stack Across All 9 Courses"}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses.map((c) => {
              const lc = localizedCourse(lang, c);
              return (
                <div
                  key={c.id}
                  className="rounded-lg border border-border bg-card overflow-hidden flex flex-col justify-between"
                >
                  <div className="h-44 border-b border-border bg-secondary/20 overflow-hidden">
                    <ThemedSvgImg
                      src={resolveCourseCoverUrl(c)}
                      alt={lc.title}
                      referrerPolicy="no-referrer"
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">
                        {tierLabel(lang, c.tier)} · <bdi>{lc.category}</bdi>
                      </div>
                      <h3 className="text-base font-medium leading-snug mb-2">
                        <bdi>{lc.title}</bdi>
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">{lc.description}</p>
                    </div>
                    <Link
                      href={`/courses/${c.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-medium hover:underline underline-offset-4 whitespace-nowrap"
                    >
                      <span>{fa ? "جزئیات سرفصل" : "Explore course"}</span>
                      <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
