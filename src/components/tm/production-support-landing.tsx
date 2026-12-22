import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileCheck2,
  Globe,
  Layers3,
  Scale,
} from "lucide-react";
import {
  LEGAL_BOUNDARIES_NOTICE,
  PRODUCTION_SUPPORT_SERVICES,
  PRODUCTION_WORKFLOW_STEPS,
  WHY_NEELEH_POINTS,
  type ProductionLocale,
} from "@/config/production-support";
import { formatOfficeYear } from "@/lib/office-portfolio";

export type VerifiedPortfolioHighlight = {
  slug: string;
  titleFa: string;
  titleEn: string;
  discipline: string;
  year: string;
  softwareStack: string;
  summaryFa: string;
  summaryEn: string;
};

export function ProductionSupportLanding({
  locale,
  portfolioProjects,
}: {
  locale: ProductionLocale;
  portfolioProjects: VerifiedPortfolioHighlight[];
}) {
  const fa = locale === "fa";
  const ArrowIcon = fa ? ArrowLeft : ArrowRight;
  const startHref = `/${locale}/office/start-project/`;
  const altLocale: ProductionLocale = fa ? "en" : "fa";
  const altHref = `/${altLocale}/office/production-support/`;

  return (
    <main
      dir={fa ? "rtl" : "ltr"}
      lang={locale}
      className="flex-1 pt-[76px] md:pt-[88px] pb-20 sm:pb-24"
    >
      {/* Top breadcrumb + explicit locale switcher */}
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tm-hairline)]">
        <nav
          aria-label={fa ? "مسیر صفحه" : "Breadcrumb"}
          className="flex flex-wrap items-center gap-2 text-xs text-[var(--tm-muted)]"
        >
          <Link href="/" className="hover:text-[var(--tm-darkest)] transition-colors">
            {fa ? "دفتر نیله" : "Neeleh Office"}
          </Link>
          <span aria-hidden>/</span>
          <Link href="/services/" className="hover:text-[var(--tm-darkest)] transition-colors">
            {fa ? "خدمات" : "Services"}
          </Link>
          <span aria-hidden>/</span>
          <span className="text-[var(--tm-darkest)] font-medium">
            {fa ? "پشتیبانی تولید" : "Production Support"}
          </span>
        </nav>

        <Link
          href={altHref}
          hrefLang={altLocale}
          className="inline-flex items-center gap-1.5 border border-[var(--tm-hairline)] px-3 py-1.5 text-xs font-medium text-[var(--tm-darkest)] hover:border-[var(--tm-main)] transition-colors"
        >
          <Globe className="size-3.5 text-[var(--tm-main)]" aria-hidden />
          {fa ? "English version" : "نسخه فارسی"}
        </Link>
      </div>

      {/* A. Hero Section */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 sm:py-20 border-b border-[var(--tm-hairline)]">
        <div className="grid lg:grid-cols-[1.25fr_0.75fr] gap-10 lg:gap-14 items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--tm-main)] mb-4">
              <Layers3 className="size-4" aria-hidden />
              <span>
                {fa
                  ? "واحد جدید دفتر معماری نیله · خدمات B2B"
                  : "NEELEH OFFICE · B2B PRODUCTION UNIT"}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.03em] leading-[1.08] text-[var(--tm-darkest)] text-balance">
              {fa
                ? "ظرفیت بیشتر. تنش کمتر در پروژه‌ها."
                : "More Capacity. Less Project Stress."}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[var(--tm-dark)] max-w-2xl leading-relaxed">
              {fa
                ? "پشتیبانی تولید معماری و BIM برای دفاتر و استودیوهای معماری و مهندسی."
                : "Remote B2B Architectural & BIM Production Support for Studios."}
            </p>

            <p className="mt-3 text-sm text-[var(--tm-dark)] max-w-2xl leading-relaxed">
              {fa
                ? "کمک فنی ساختاریافته برای احیای پروژه‌های عقب‌مانده، تکمیل مستندات ناتمام، پوشش ظرفیت تولید در اوج کار و همراهی فنی مستمر — با حفظ تمرکز تیم اصلی شما روی طراحی و کارفرما."
                : "Structured technical support to recover delayed packages, complete unfinished documentation, absorb production peaks, and maintain steady BIM/CAD throughput while your studio leads design and client relationships."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={startHref}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-[var(--tm-darkest)] px-6 py-3 text-xs sm:text-sm font-medium text-[var(--tm-white)] hover:bg-[var(--tm-main)] transition-colors"
              >
                {fa ? "شروع درخواست پروژه" : "Start a Project Request"}
                <ArrowIcon className="size-4" aria-hidden />
              </Link>
              <a
                href="#services"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-[var(--tm-border-strong)] px-6 py-3 text-xs sm:text-sm font-medium text-[var(--tm-darkest)] hover:border-[var(--tm-main)] transition-colors"
              >
                {fa ? "مشاهده خدمات" : "Explore Services"}
              </a>
            </div>
          </div>

          <aside className="border border-[var(--tm-hairline)] bg-[var(--tm-lightest)] p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--tm-hairline)]">
              <span className="text-xs font-semibold text-[var(--tm-darkest)]">
                {fa ? "مشخصات فاز ۱" : "Phase 1 Operating Scope"}
              </span>
              <span className="text-[11px] text-[var(--tm-main)] font-medium tabular-nums">
                {fa ? "ارزیابی اولیه" : "Scoping Intake"}
              </span>
            </div>

            <dl className="space-y-3 text-xs leading-relaxed">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-4 text-[var(--tm-main)] shrink-0 mt-0.5" aria-hidden />
                <div>
                  <dt className="font-semibold text-[var(--tm-darkest)]">
                    {fa ? "مدل همکاری شفاف و مکتوب" : "Written Scope & Proposal First"}
                  </dt>
                  <dd className="text-[var(--tm-dark)]">
                    {fa
                      ? "ارزیابی فنی و ارسال پیشنهاد کتبی پیش از هرگونه شروع تولید."
                      : "Every engagement starts with technical review and an offline written proposal."}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-4 text-[var(--tm-main)] shrink-0 mt-0.5" aria-hidden />
                <div>
                  <dt className="font-semibold text-[var(--tm-darkest)]">
                    {fa ? "مدل همکاری غیرحضوری و شفاف" : "Remote B2B Delivery"}
                  </dt>
                  <dd className="text-[var(--tm-dark)]">
                    {fa
                      ? "راهبری مستقیم مؤسس با پشتیبانی متخصصان پروژه‌ای در دامغان، ایران و همکاری آنلاین."
                      : "Founder-led coordination with project-based specialist support under documented workflows."}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-4 text-[var(--tm-main)] shrink-0 mt-0.5" aria-hidden />
                <div>
                  <dt className="font-semibold text-[var(--tm-darkest)]">
                    {fa ? "عدم دریافت فایل محرمانه در این فاز" : "No Confidential Uploads in Phase 1"}
                  </dt>
                  <dd className="text-[var(--tm-dark)]">
                    {fa
                      ? "در فرم اولیه هیچ نقشه CAD/BIM یا مدارک حساس آپلود نمی‌شود."
                      : "Initial requests capture scope metadata only — no drawing files or sensitive IDs."}
                  </dd>
                </div>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      {/* B. Service Cards */}
      <section
        id="services"
        aria-labelledby="services-heading"
        className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 sm:py-20 border-b border-[var(--tm-hairline)]"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-[var(--tm-main)] mb-2">
              {fa ? "خدمات اصلی" : "CORE SERVICES"}
            </p>
            <h2
              id="services-heading"
              className="text-2xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--tm-darkest)]"
            >
              {fa
                ? "چهار مسیر مشخص برای پشتیبانی تولید"
                : "Four Ways to Extend Your Studio Capacity"}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--tm-dark)] max-w-md">
            {fa
              ? "نوع خدمت مورد نیاز را انتخاب کنید تا مستقیم به فرم شرح پروژه با همان موضوع هدایت شوید."
              : "Select a service to jump directly into the project intake form pre-tagged for assessment."}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {PRODUCTION_SUPPORT_SERVICES.map((service) => (
            <article
              key={service.key}
              className="border border-[var(--tm-hairline)] bg-[var(--tm-card-surface)] p-6 sm:p-8 flex flex-col justify-between hover:border-[var(--tm-border-strong)] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--tm-hairline)]">
                  <span className="text-xs font-semibold text-[var(--tm-main)] tabular-nums">
                    {service.index}
                  </span>
                  <span className="text-xs text-[var(--tm-muted)]">
                    {fa ? service.subtitleFa : service.subtitleEn}
                  </span>
                </div>

                <h3 className="mt-5 text-xl sm:text-2xl font-medium tracking-[-0.02em] text-[var(--tm-darkest)]">
                  {fa ? service.titleFa : service.titleEn}
                </h3>

                <p className="mt-3 text-sm text-[var(--tm-dark)] leading-relaxed">
                  {fa ? service.descriptionFa : service.descriptionEn}
                </p>

                <ul className="mt-5 space-y-2 text-xs sm:text-[13px] text-[var(--tm-darkest)]">
                  {(fa ? service.scopePointsFa : service.scopePointsEn).map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 size-1.5 shrink-0 bg-[var(--tm-main)]"
                        aria-hidden
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-5 border-t border-[var(--tm-hairline)] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[var(--tm-muted)]">
                  <span className="font-medium text-[var(--tm-darkest)]">
                    {fa ? "کاربرد متداول: " : "Typical use: "}
                  </span>
                  {fa ? service.typicalUseFa : service.typicalUseEn}
                </p>

                <Link
                  href={`${startHref}?service=${service.querySlug}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[var(--tm-darkest)] hover:text-[var(--tm-main)] transition-colors whitespace-nowrap"
                >
                  {fa ? "درخواست این خدمت" : "Request this service"}
                  <ArrowIcon className="size-3.5" aria-hidden />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* C. How We Work */}
      <section
        id="how-we-work"
        aria-labelledby="workflow-heading"
        className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 sm:py-20 border-b border-[var(--tm-hairline)]"
      >
        <div className="mb-10">
          <p className="text-xs font-medium text-[var(--tm-main)] mb-2">
            {fa ? "فرآیند همکاری" : "HOW WE WORK"}
          </p>
          <h2
            id="workflow-heading"
            className="text-2xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--tm-darkest)]"
          >
            {fa ? "شش مرحله از درخواست تا تحویل" : "Six Clear Steps From Brief to Delivery"}
          </h2>
        </div>

        <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {PRODUCTION_WORKFLOW_STEPS.map((step) => (
            <li
              key={step.number}
              className="border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-xs font-semibold text-[var(--tm-main)] tabular-nums">
                    {step.number}
                  </span>
                  <ClipboardList className="size-4 text-[var(--tm-muted)]" aria-hidden />
                </div>
                <h3 className="text-base sm:text-lg font-medium text-[var(--tm-darkest)]">
                  {fa ? step.titleFa : step.titleEn}
                </h3>
                <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[var(--tm-dark)]">
                  {fa ? step.descFa : step.descEn}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* D. Why Neeleh (Strictly Verified Info & Existing Portfolio Material) */}
      <section
        id="why-neeleh"
        aria-labelledby="why-heading"
        className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 sm:py-20 border-b border-[var(--tm-hairline)]"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-[var(--tm-main)] mb-2">
              {fa ? "چرا دفتر نیله" : "WHY NEELEH"}
            </p>
            <h2
              id="why-heading"
              className="text-2xl sm:text-4xl font-medium tracking-[-0.025em] text-[var(--tm-darkest)]"
            >
              {fa
                ? "مبتنی بر تجربه مستند و شفافیت عملیاتی"
                : "Grounded in Documented Work & Operational Clarity"}
            </h2>
          </div>

          <Link
            href="/portfolio/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tm-darkest)] hover:text-[var(--tm-main)] transition-colors whitespace-nowrap"
          >
            {fa ? "مشاهده کامل پرتفولیو دفتر" : "Browse full office portfolio"}
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {WHY_NEELEH_POINTS.map((point) => (
            <div
              key={point.index}
              className="border border-[var(--tm-hairline)] bg-[var(--tm-lightest)] p-6"
            >
              <span className="text-xs font-semibold text-[var(--tm-main)] tabular-nums">
                {point.index}
              </span>
              <h3 className="mt-3 text-base sm:text-lg font-medium text-[var(--tm-darkest)]">
                {fa ? point.titleFa : point.titleEn}
              </h3>
              <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[var(--tm-dark)]">
                {fa ? point.descFa : point.descEn}
              </p>
            </div>
          ))}
        </div>

        {portfolioProjects.length > 0 && (
          <div className="mt-10 pt-10 border-t border-[var(--tm-hairline)]">
            <div className="flex items-center gap-2 mb-5">
              <Compass className="size-4 text-[var(--tm-main)]" aria-hidden />
              <h3 className="text-sm font-semibold text-[var(--tm-darkest)]">
                {fa
                  ? "نمونه‌پروژه‌های مستندشده در پرتفولیو دفتر نیله"
                  : "Documented Projects From the Neeleh Office Portfolio"}
              </h3>
            </div>
            <div className="grid md:grid-cols-3 gap-5">
              {portfolioProjects.map((project) => (
                <Link
                  key={project.slug}
                  href={`/portfolio/${project.slug}/`}
                  className="group border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-5 flex flex-col justify-between hover:border-[var(--tm-main)] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--tm-muted)] mb-2">
                      <span>{project.discipline}</span>
                      <span className="tabular-nums">{formatOfficeYear(locale, project.year)}</span>
                    </div>
                    <h4 className="text-sm sm:text-base font-medium text-[var(--tm-darkest)] group-hover:text-[var(--tm-main)] transition-colors leading-snug">
                      {fa ? project.titleFa : project.titleEn}
                    </h4>
                    <p className="mt-2 text-xs text-[var(--tm-dark)] leading-relaxed line-clamp-3">
                      {fa ? project.summaryFa : project.summaryEn}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[var(--tm-hairline)] flex items-center justify-between gap-2 text-[11px] text-[var(--tm-muted)]">
                    <span dir="ltr" className="truncate">
                      {project.softwareStack}
                    </span>
                    <ArrowUpRight className="size-3.5 shrink-0 text-[var(--tm-darkest)] group-hover:text-[var(--tm-main)]" aria-hidden />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Legal, Privacy & Cross-Border Governance Framework */}
      <section
        id="legal-governance"
        aria-labelledby="legal-boundaries-heading"
        className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 sm:py-16 border-b border-[var(--tm-hairline)]"
      >
        <div className="border border-[var(--tm-border-strong)] bg-[var(--tm-lightest)] p-6 sm:p-10 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--tm-hairline)]">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--tm-main)] mb-2">
                <Scale className="size-3.5 shrink-0" aria-hidden />
                <span>
                  {fa ? LEGAL_BOUNDARIES_NOTICE.eyebrowFa : LEGAL_BOUNDARIES_NOTICE.eyebrowEn}
                </span>
              </p>
              <h2
                id="legal-boundaries-heading"
                className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[var(--tm-darkest)]"
              >
                {fa ? LEGAL_BOUNDARIES_NOTICE.headingFa : LEGAL_BOUNDARIES_NOTICE.headingEn}
              </h2>
            </div>

            <span className="self-start lg:self-auto border border-[var(--tm-border-strong)] bg-[var(--tm-white)] px-3 py-1.5 text-[11px] font-medium text-[var(--tm-darkest)] whitespace-nowrap">
              {fa ? LEGAL_BOUNDARIES_NOTICE.badgeFa : LEGAL_BOUNDARIES_NOTICE.badgeEn}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-[var(--tm-dark)] leading-relaxed max-w-4xl">
            {fa ? LEGAL_BOUNDARIES_NOTICE.introFa : LEGAL_BOUNDARIES_NOTICE.introEn}
          </p>

          {/* 4 operational safeguards strip */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[var(--tm-hairline)] bg-[var(--tm-white)] divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[var(--tm-hairline)]">
            {LEGAL_BOUNDARIES_NOTICE.principles.map((p) => (
              <div key={p.labelEn} className="p-4 space-y-1">
                <dt className="text-xs font-semibold text-[var(--tm-darkest)] flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-[var(--tm-main)] shrink-0" aria-hidden />
                  <span>{fa ? p.labelFa : p.labelEn}</span>
                </dt>
                <dd className="text-[11px] leading-relaxed text-[var(--tm-dark)]">
                  {fa ? p.detailFa : p.detailEn}
                </dd>
              </div>
            ))}
          </dl>

          {/* 6 anchored governance links to standalone B2B legal routes */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {LEGAL_BOUNDARIES_NOTICE.items.map((item) => {
              const targetHref = `/${locale}/office/legal/${item.doc}/${item.hash}`;
              return (
                <Link
                  key={`${item.doc}${item.hash}`}
                  href={targetHref}
                  className="group border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-5 flex flex-col justify-between hover:border-[var(--tm-main)] transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--tm-hairline)]">
                      <span className="font-mono text-[11px] font-semibold text-[var(--tm-main)] tabular-nums">
                        {item.code}
                      </span>
                      <FileCheck2
                        className="size-3.5 text-[var(--tm-muted)] group-hover:text-[var(--tm-main)] transition-colors shrink-0"
                        aria-hidden
                      />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-[var(--tm-darkest)] group-hover:text-[var(--tm-main)] transition-colors">
                      {fa ? item.titleFa : item.titleEn}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--tm-dark)]">
                      {fa ? item.statusFa : item.statusEn}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--tm-darkest)] group-hover:text-[var(--tm-main)] transition-colors">
                    <span>{fa ? "مطالعه کامل بند" : "Read full clause"}</span>
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[var(--tm-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[11px] leading-relaxed text-[var(--tm-muted)] max-w-4xl">
              {fa ? LEGAL_BOUNDARIES_NOTICE.footnoteFa : LEGAL_BOUNDARIES_NOTICE.footnoteEn}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold shrink-0">
              <Link
                href={`/${locale}/office/legal/terms/`}
                className="text-[var(--tm-darkest)] hover:text-[var(--tm-main)] underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                {fa ? "شرایط B2B" : "B2B Terms"}
              </Link>
              <Link
                href={`/${locale}/office/legal/privacy/`}
                className="text-[var(--tm-darkest)] hover:text-[var(--tm-main)] underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                {fa ? "حریم خصوصی B2B" : "B2B Privacy"}
              </Link>
              <Link
                href={`/${locale}/office/legal/data-handling/`}
                className="text-[var(--tm-darkest)] hover:text-[var(--tm-main)] underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                {fa ? "مدیریت داده‌ها" : "Data Handling"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* E. Project Request CTA */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-14 sm:pt-20">
        <div className="bg-[var(--tm-darkest)] text-[var(--tm-white)] p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[var(--tm-main)] mb-2">
              {fa ? "شروع همکاری" : "PROJECT REQUEST"}
            </p>
            <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.025em] leading-tight">
              {fa
                ? "آماده‌اید محدوده اولیه پروژه را برای ارزیابی ارسال کنید؟"
                : "Ready to share an initial brief for technical assessment?"}
            </h2>
            <p className="mt-3 text-sm text-white/75 leading-relaxed">
              {fa
                ? "فرم شرح پروژه کمتر از چند دقیقه زمان می‌برد. بدون نیاز به آپلود فایل محرمانه و بدون هیچ تعهد پرداخت در مرحله اول."
                : "Submit core scope details, software versions, and target deadlines. No confidential file uploads and no payment obligations in Phase 1."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href={startHref}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 bg-[var(--tm-main)] px-7 py-3 text-sm font-medium text-white hover:bg-[var(--tm-main-dark)] transition-colors"
            >
              {fa ? "تکمیل فرم درخواست پروژه" : "Start a Project Request"}
              <ArrowIcon className="size-4" aria-hidden />
            </Link>
            <Link
              href="/contact/"
              className="inline-flex min-h-[50px] items-center justify-center gap-2 border border-white/25 px-6 py-3 text-sm font-medium text-white hover:border-white transition-colors"
            >
              {fa ? "تماس عمومی دفتر" : "General Contact"}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
