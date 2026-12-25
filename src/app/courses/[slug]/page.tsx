import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import {
  localeDateTime,
  localeNumber,
  localePrice,
  tierLabel,
  regStatusLabel,
} from "@/lib/format";
import { getServerLang } from "@/lib/i18n";
import { localizedCourse } from "@/lib/content";
import { PublicShell } from "@/components/public-shell";
import { getSkin } from "@/lib/skin";
import { getSectionBrandName } from "@/lib/skin-shared";
import { resolveCourseCoverUrl } from "@/lib/course-cover";
import { CourseGuideDrawer } from "@/components/course-guide-drawer";
import { CourseSoftwareLinks } from "@/components/course-software-links";
import { ThemedSvgImg } from "@/components/themed-svg-img";
import { JsonLd } from "@/components/json-ld";
import { buildBreadcrumbSchema, buildCanonicalUrl } from "@/lib/seo";
import { deriveCourseEnrollmentMetrics } from "@/lib/domain/course-stats";
import { getGlossaryTermsForCourse } from "@/lib/glossary";
import {
  createGlossaryLinkerContext,
  linkGlossaryTermsInText,
} from "@/lib/internal-linker";
import {
  formatTehranDateHeader,
  formatTehranTimeRange,
  getTehranDateKey,
  resolveSessionInterval,
} from "@/lib/domain/schedule-conflict";
import { MobileBackLink } from "@/components/mobile-back-link";
import {
  Clock,
  CheckCircle2,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  MapPin,
  BookOpen,
  GraduationCap,
  Cpu,
  Download,
  FileText,
  Home,
} from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [course, lang] = await Promise.all([
    db.course.findUnique({
      where: { slug },
      select: {
        published: true,
        title: true,
        titleEn: true,
        description: true,
        descriptionEn: true,
        category: true,
        categoryEn: true,
      },
    }),
    getServerLang(),
  ]);
  if (!course || !course.published) return {};

  const fa = lang === "fa";
  const courseTitle = fa ? course.title : course.titleEn || course.title;
  const courseDesc = fa ? course.description : course.descriptionEn || course.description;
  const title = `${courseTitle} | ${fa ? "آکادمی نیله" : "Neeleh Academy"}`;

  return {
    title,
    description: courseDesc,
    alternates: { canonical: `/courses/${slug}/` },
    openGraph: {
      title,
      description: courseDesc,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: courseDesc,
    },
  };
}

export default async function CoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [lang, skin] = await Promise.all([getServerLang(), getSkin()]);
  const fa = lang === "fa";
  const isOffice = skin === "tresmares";

  const course = await db.course.findUnique({
    where: { slug },
    include: {
      sections: { orderBy: { order: "asc" } },
      sessions: { orderBy: [{ startAt: "asc" }, { order: "asc" }] },
      resources: {
        where: { isPublic: true },
        orderBy: { createdAt: "desc" },
        include: { file: { select: { url: true, filename: true } } },
      },
      registrations: {
        select: {
          status: true,
          paymentStatus: true,
          priceSnapshot: true,
        },
      },
    },
  });

  if (!course || !course.published) notFound();

  const linkedPost = course.blogPostSlug
    ? await db.post.findFirst({
        where: { slug: course.blogPostSlug, status: "PUBLISHED" },
        select: {
          slug: true,
          title: true,
          titleEn: true,
          excerpt: true,
          excerptEn: true,
          readingMins: true,
        },
      })
    : null;

  const metrics = deriveCourseEnrollmentMetrics({
    capacity: course.capacity,
    currentRegStatus: course.regStatus,
    coursePrice: course.price,
    registrations: course.registrations,
  });
  const remaining = metrics.remainingSeats;
  const effectiveStatus = metrics.derivedRegStatus;
  const isOpen = effectiveStatus === "OPEN" && remaining > 0;
  const lc = localizedCourse(lang, course);
  const linkedPostTitle = linkedPost
    ? fa
      ? linkedPost.title
      : linkedPost.titleEn || linkedPost.title
    : null;
  const linkedPostExcerpt = linkedPost
    ? fa
      ? linkedPost.excerpt
      : linkedPost.excerptEn || linkedPost.excerpt
    : null;

  // Smart first-occurrence internal linker across course prose
  const glossaryLinker = createGlossaryLinkerContext({ maxLinks: 7 });
  const courseGlossaryTerms = getGlossaryTermsForCourse(course.slug);

  const instructorDisplayName =
    course.instructor?.trim() || (fa ? "مدیر آکادمی نیله" : "Neeleh Academy Director");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: lc.title,
    description: lc.description,
    url: buildCanonicalUrl(`/courses/${course.slug}/`),
    inLanguage: fa ? "fa-IR" : "en-US",
    provider: {
      "@type": "Organization",
      name: getSectionBrandName(skin, lang),
    },
    ...(course.price > 0
      ? {
          offers: {
            "@type": "Offer",
            price: course.price,
            priceCurrency: "IRR",
            availability: isOpen
              ? "https://schema.org/InStock"
              : "https://schema.org/SoldOut",
          },
        }
      : {}),
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: ["onsite", "online"],
      location: {
        "@type": "Place",
        name: fa ? "آکادمی معماری نیله — دامغان" : "Neeleh Architecture Academy — Damghan",
      },
      instructor: {
        "@type": "Person",
        name: instructorDisplayName,
      },
    },
  };

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: fa ? "خانه" : "Home", path: "/" },
    { name: fa ? "دوره‌های آموزشی" : "Courses", path: "/courses/" },
    { name: lc.title, path: `/courses/${course.slug}/` },
  ]);

  return (
    <PublicShell>
      <JsonLd data={[breadcrumbJsonLd, jsonLd]} />

      {/* Breadcrumb bar */}
      <div className="border-b border-border bg-secondary/20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-2 sm:py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/courses"
              className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="size-3.5 rtl:-scale-x-100" aria-hidden />
              <span>
                {isOffice
                  ? fa ? "بازگشت به تخصص‌ها و BIM" : "Back to capabilities"
                  : fa ? "بازگشت به کاتالوگ دوره‌ها" : "Back to course catalog"}
              </span>
            </Link>
            <Link
              href="/glossary"
              className="hidden sm:inline-flex items-center text-xs text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
            >
              {fa ? "واژه‌نامه معماری" : "Glossary"}
            </Link>
          </div>
          <CourseGuideDrawer />
        </div>
      </div>

      {/* Hero split: Typography + Unclipped Course Illustration + Official Software Links */}
      <section className="relative overflow-hidden border-b border-border bg-secondary/15">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 pt-4 pb-8 sm:py-16">
          <div className="flex flex-col gap-3.5 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:items-start">
            <div className="contents lg:block">
              <div className="order-1 lg:order-none flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-muted-foreground mb-0 lg:mb-4">
                <span>{tierLabel(lang, course.tier)}</span>
                <span aria-hidden>·</span>
                <span>
                  <bdi>{lc.category}</bdi>
                </span>
                {lc.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1.5 sm:gap-2">
                    <span aria-hidden>·</span>
                    <span>{tag.trim()}</span>
                  </span>
                ))}
              </div>

              <h1 className="order-2 lg:order-none text-xl sm:text-5xl font-medium tracking-[-0.02em] sm:tracking-[-0.03em] leading-[1.3] sm:leading-[1.08] text-balance">
                <bdi className="text-xl sm:text-[1em]">{lc.title}</bdi>
              </h1>

              {lc.description && (
                <p className="order-4 lg:order-none mt-0 lg:mt-5 text-sm sm:text-lg leading-relaxed text-muted-foreground max-w-2xl">
                  {linkGlossaryTermsInText(lc.description, lang, glossaryLinker)}
                </p>
              )}
            </div>

            <div className="contents lg:block lg:space-y-3">
              <div className="order-3 lg:order-none rounded-xl lg:rounded-lg border border-border bg-[#F6F4EF] dark:bg-[#17191E] aspect-[1200/660] relative overflow-hidden">
                <ThemedSvgImg
                  src={resolveCourseCoverUrl(course)}
                  alt={lc.title}
                  referrerPolicy="no-referrer"
                  className="size-full object-contain"
                />
              </div>
              <div className="order-5 lg:order-none">
                <CourseSoftwareLinks slug={course.slug} lang={lang} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-6 sm:py-12 lg:py-16">
        <div className="grid lg:grid-cols-[1fr_360px] gap-8 lg:gap-12">
          {/* Main column */}
          <div id="course-details" className="scroll-mt-20 space-y-12 min-w-0">
            {lc.about && (
              <section>
                <h2 className="text-sm font-semibold text-foreground mb-4">
                  {fa ? "درباره دوره" : "About this course"}
                </h2>
                <div className="space-y-4">
                  {lc.about.split("\n").map((p, i) => (
                    <p key={i} className="text-base leading-relaxed text-foreground/85">
                      {linkGlossaryTermsInText(p, lang, glossaryLinker)}
                    </p>
                  ))}
                </div>
              </section>
            )}

            {linkedPost && linkedPostTitle && (
              <section className="rounded-lg border border-border bg-secondary/20 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground mb-3">
                  <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                    <FileText className="size-3.5 text-muted-foreground" aria-hidden />
                    <span>
                      {fa
                        ? "مقاله تخصصی و منابع مرجع این دوره"
                        : "In-Depth Architectural Guide & References"}
                    </span>
                  </span>
                  {linkedPost.readingMins > 0 && (
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="size-3" aria-hidden />
                      <span>
                        {localeNumber(lang, linkedPost.readingMins)}{" "}
                        {fa ? "دقیقه مطالعه" : "min read"}
                      </span>
                    </span>
                  )}
                </div>
                <h3 className="text-lg sm:text-xl font-medium tracking-tight text-foreground leading-snug">
                  <bdi>{linkedPostTitle}</bdi>
                </h3>
                {linkedPostExcerpt && (
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {linkedPostExcerpt}
                  </p>
                )}
                <div className="mt-4">
                  <Link
                    href={`/blog/${linkedPost.slug}`}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-foreground bg-foreground px-4 py-2 text-xs font-medium text-background hover:opacity-90 transition-opacity"
                  >
                    <span>
                      {fa
                        ? "مطالعه مقاله کامل و منابع معتبر معماری"
                        : "Read full architectural article & citations"}
                    </span>
                    <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden />
                  </Link>
                </div>
              </section>
            )}

            {lc.outputs.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-foreground mb-4">
                  {fa ? "خروجی‌های عملی دوره" : "What you will build"}
                </h2>
                <ul className="grid sm:grid-cols-2 gap-3">
                  {lc.outputs.map((o, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 p-4 rounded-md border border-border bg-card"
                    >
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden />
                      <span className="text-sm leading-relaxed">
                        {linkGlossaryTermsInText(o, lang, glossaryLinker)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Syllabus */}
            {course.sections.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-foreground mb-4">
                  {fa ? "سرفصل‌های آموزشی" : "Course syllabus"}
                </h2>
                <ol className="space-y-3">
                  {course.sections.map((s, i) => {
                    const items = s.items ? s.items.split("\n").filter(Boolean) : [];
                    return (
                      <li
                        key={s.id}
                        className="rounded-md border border-border bg-card overflow-hidden"
                      >
                        <div className="flex items-center gap-3 p-4 border-b border-border bg-secondary/25">
                          <span className="grid size-7 place-items-center rounded-full bg-foreground text-background text-xs font-mono tabular-nums shrink-0">
                            {localeNumber(lang, i + 1)}
                          </span>
                          <h3 className="text-sm sm:text-base font-medium">{s.title}</h3>
                        </div>
                        {items.length > 0 && (
                          <ul className="p-4 space-y-2">
                            {items.map((it, j) => (
                              <li
                                key={j}
                                className="flex items-start gap-3 text-sm text-muted-foreground"
                              >
                                <span className="text-foreground/40 mt-0.5">—</span>
                                <span className="leading-relaxed">
                                  {linkGlossaryTermsInText(it, lang, glossaryLinker)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}

            {/* Upcoming Cohort Schedule */}
            {course.sessions.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-foreground mb-4">
                  {fa ? "زمان‌بندی نوبت‌ها و جلسات" : "Scheduled sessions & cohorts"}
                </h2>
                <div className="divide-y divide-border rounded-lg border border-border bg-card">
                  {course.sessions.map((sess) => {
                    const interval = resolveSessionInterval({
                      startAt: sess.startAt,
                      date: sess.date,
                      endAt: sess.endAt,
                      sessionDurationHrs: course.sessionDurationHrs,
                      status: sess.status,
                    });
                    const dLabel = interval
                      ? formatTehranDateHeader(getTehranDateKey(interval.start), lang)
                      : localeDateTime(lang, sess.startAt ?? sess.date);
                    const tRange = interval
                      ? formatTehranTimeRange(interval.start, interval.end, lang)
                      : "";
                    return (
                    <div
                      key={sess.id}
                      className="p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-medium">{sess.title}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span className="tabular-nums">{dLabel}</span>
                          {tRange && (
                            <>
                              <span aria-hidden>·</span>
                              <span className="text-foreground font-medium tabular-nums">
                                {tRange}
                              </span>
                            </>
                          )}
                          {sess.locationOrPlatform && (
                            <>
                              <span aria-hidden>·</span>
                              <span>{sess.locationOrPlatform}</span>
                            </>
                          )}
                          <span aria-hidden>·</span>
                          <span>{sess.format ?? "IN_PERSON"}</span>
                        </div>
                      </div>
                      <a
                        href={`/api/calendar/${sess.id}/ics`}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-secondary transition-colors whitespace-nowrap"
                      >
                        <Download className="size-3.5" aria-hidden />
                        <span>{fa ? "افزودن به تقویم (.ics)" : "Add to calendar (.ics)"}</span>
                      </a>
                    </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Public starter resources */}
            {course.resources.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold text-foreground mb-4">
                  {fa ? "منابع عمومی و پیش‌نمایش" : "Public starter resources"}
                </h2>
                <ul className="grid sm:grid-cols-2 gap-3">
                  {course.resources.map((r) => {
                    const href = r.file?.url ?? r.url;
                    return (
                      <li key={r.id} className="rounded-md border border-border bg-card p-4">
                        <div className="text-sm font-medium mb-1">{r.title}</div>
                        {r.description && (
                          <p className="text-xs text-muted-foreground mb-3">{r.description}</p>
                        )}
                        {href && (
                          <a
                            href={href}
                            target={href.startsWith("http") ? "_blank" : undefined}
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium underline underline-offset-4"
                          >
                            <span>{fa ? "دریافت فایل" : "Download resource"}</span>
                            <ArrowUpRight className="size-3.5" />
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {/* Prerequisites & Tools */}
            {(lc.prereqs.length > 0 || course.tools || course.aiPolicy) && (
              <section className="space-y-4">
                {lc.prereqs.length > 0 && (
                  <div className="p-4 rounded-md border border-border bg-card">
                    <h2 className="text-xs font-semibold text-muted-foreground mb-2">
                      {fa ? "پیش‌نیازهای ورودی" : "Prerequisites"}
                    </h2>
                    <p className="text-sm leading-relaxed text-foreground/85">
                      {lc.prereqs.join(" · ")}
                    </p>
                  </div>
                )}
                {course.tools && (
                  <div className="p-4 rounded-md border border-border bg-card flex items-start gap-3">
                    <Cpu className="size-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-muted-foreground mb-1">
                        {fa ? "نرم‌افزارها و ابزارهای کلیدی" : "Software & Tooling"}
                      </div>
                      <div className="text-sm text-foreground">{course.tools}</div>
                      <CourseSoftwareLinks slug={course.slug} lang={lang} compact className="mt-3" />
                    </div>
                  </div>
                )}
                {course.aiPolicy && (
                  <div className="p-4 rounded-md border border-border bg-card">
                    <div className="text-xs font-semibold text-muted-foreground mb-1">
                      {fa ? "رویکرد AI در این دوره" : "AI Policy"}
                    </div>
                    <div className="text-sm text-foreground/85">{course.aiPolicy}</div>
                  </div>
                )}
              </section>
            )}

            {/* Lead Instructor & Industry Standards Credentials */}
            <section className="pt-8 border-t border-border space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-foreground">
                  {fa ? "مدرس دوره و استانداردهای مرجع" : "Lead Instructor & Studio Standards"}
                </h2>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {fa ? "ظرفیت کنترل‌شده ۵ تا ۶ نفر در هر نوبت" : "Controlled 5–6 seat studio cohorts"}
                </span>
              </div>

              <div className="rounded-lg border border-border bg-card p-5 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-md bg-foreground text-background text-sm font-semibold">
                    {instructorDisplayName.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-foreground">
                      <bdi>{instructorDisplayName}</bdi>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {fa
                        ? "مدرس تخصصی و راهبر فنی آکادمی و دفتر معماری نیله · بیش از ۱۴ سال تجربه اجرایی BIM، فاز ۲ و سیستم‌های محاسباتی"
                        : "Principal Instructor & Technical Lead at Neeleh Academy & Office · 14+ years in BIM, Phase-2 drafting & computational workflows"}
                    </div>
                  </div>
                </div>

                <dl className="grid sm:grid-cols-3 gap-3 pt-3 border-t border-border text-xs">
                  <div>
                    <dt className="text-muted-foreground mb-0.5">
                      {fa ? "بازبینی مستندات" : "Documentation Review"}
                    </dt>
                    <dd className="font-medium text-foreground">
                      {fa ? "مبتنی بر پروژه‌های اجرایی دفتر نیله" : "Real studio deliverables"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground mb-0.5">
                      {fa ? "استاندارد بین‌المللی" : "Open Standards"}
                    </dt>
                    <dd className="font-medium text-foreground">
                      buildingSMART IFC / ISO 19650
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground mb-0.5">
                      {fa ? "انطباق مقررات" : "Building Codes"}
                    </dt>
                    <dd className="font-medium text-foreground">
                      {fa ? "مقررات ملی ساختمان ایران" : "Iranian National Building Codes"}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>

            {/* Related Architectural Glossary Terms (Internal SEO Hub) */}
            {courseGlossaryTerms.length > 0 && (
              <section className="pt-8 border-t border-border space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xs font-semibold text-muted-foreground">
                    {fa
                      ? "مفاهیم تخصصی مرتبط در واژه‌نامه معماری"
                      : "Key Architectural Terms Covered"}
                  </h2>
                  <Link
                    href="/glossary"
                    className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4"
                  >
                    {fa ? "همه واژه‌ها" : "All terms"}
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {courseGlossaryTerms.map((term) => (
                    <Link
                      key={term.slug}
                      href={`/glossary/${term.slug}`}
                      className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-foreground hover:border-foreground/45 transition-colors"
                    >
                      <bdi>{fa ? term.termFa : term.termEn}</bdi>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sticky Sidebar — Placed first on mobile so tuition, capacity & direct enrollment are immediately accessible */}
          <aside className="order-first lg:order-none lg:sticky lg:top-20 lg:self-start space-y-3 sm:space-y-4">
            <div
              id="course-enroll-card"
              className="scroll-mt-20 rounded-lg border border-foreground/15 lg:border-border bg-card p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-sm lg:shadow-none"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {fa ? "وضعیت ثبت‌نام" : "Enrollment"}
                </span>
                <span
                  className={`text-xs font-medium ${
                    effectiveStatus === "OPEN"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : effectiveStatus === "FULL"
                        ? "text-amber-700 dark:text-amber-400"
                        : "text-muted-foreground"
                  }`}
                >
                  {regStatusLabel(lang, effectiveStatus)}
                </span>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">
                    {fa ? "شهریه دوره" : "Tuition"}
                  </div>
                  <div className="text-xl sm:text-2xl font-medium tabular-nums">
                    {course.price > 0 ? localePrice(lang, course.price) : fa ? "تماس بگیرید" : "Contact us"}
                  </div>
                </div>
                {course.durationHrs > 0 && (
                  <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground lg:hidden">
                    <Clock className="size-3.5" aria-hidden />
                    <span className="tabular-nums">
                      {localeNumber(lang, course.durationHrs)} {fa ? "ساعت" : "hrs"}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2.5 sm:space-y-3 pt-3 sm:pt-4 border-t border-border">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <div className="text-[11px] text-muted-foreground mb-0.5 sm:mb-1">
                      {fa ? "ظرفیت" : "Capacity"}
                    </div>
                    <div className="text-sm sm:text-base font-medium tabular-nums">
                      {localeNumber(lang, metrics.capacity)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-muted-foreground mb-0.5 sm:mb-1">
                      {fa ? "ثبت‌نامی" : "Enrolled"}
                    </div>
                    <div className="text-sm sm:text-base font-medium tabular-nums">
                      {localeNumber(lang, metrics.activeCount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-muted-foreground mb-0.5 sm:mb-1">
                      {fa ? "باقیمانده" : "Left"}
                    </div>
                    <div className="text-sm sm:text-base font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                      {localeNumber(lang, remaining)}
                    </div>
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      effectiveStatus === "FULL" ? "bg-amber-500" : "bg-foreground"
                    }`}
                    style={{ width: `${metrics.occupancyPercent}%` }}
                  />
                </div>
                <div className="text-[11px] text-muted-foreground tabular-nums">
                  {fa
                    ? `${localeNumber(lang, metrics.confirmedCount)} تاییدشده · ${localeNumber(lang, metrics.pendingCount)} در انتظار تایید`
                    : `${metrics.confirmedCount} confirmed · ${metrics.pendingCount} pending`}
                </div>
              </div>

              {course.durationHrs > 0 && (
                <div className="hidden lg:flex items-center gap-2.5 text-sm text-muted-foreground pt-4 border-t border-border">
                  <Clock className="size-4" aria-hidden />
                  <span className="tabular-nums">
                    {fa
                      ? `مدت دوره: ${localeNumber(lang, course.durationHrs)} ساعت`
                      : `Duration: ${localeNumber(lang, course.durationHrs)} hours`}
                  </span>
                </div>
              )}

              {isOpen ? (
                <Link
                  href={`/register/${course.slug}`}
                  className="hidden md:flex min-h-[48px] w-full items-center justify-center gap-2 bg-foreground text-background rounded-md px-6 text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <span>{fa ? "ثبت‌نام و رزرو صندلی" : "Register & reserve seat"}</span>
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </Link>
              ) : (
                <div className="text-center text-xs text-muted-foreground p-4 border border-dashed border-border rounded-xl sm:rounded-md">
                  {effectiveStatus === "CLOSED"
                    ? fa
                      ? "ثبت‌نام این دوره توسط مدیر بسته شده است."
                      : "Registration for this course is currently closed."
                    : fa
                      ? "ظرفیت این نوبت تکمیل شده است."
                      : "This cohort is currently full."}
                  <span className="hidden md:inline">
                    <br />
                    <Link href="/contact/" className="underline underline-offset-4 text-foreground mt-2 inline-block">
                      {fa ? "رزرو لیست انتظار / مشاوره" : "Join waitlist / inquire"}
                    </Link>
                  </span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row lg:flex-col items-center justify-between gap-2 text-xs leading-relaxed text-muted-foreground text-center">
                <p>
                  {fa
                    ? "پرداخت نهایی پس از بررسی و هماهنگی کارشناسان آموزش انجام می‌شود."
                    : "Tuition settlement is finalized after advisor confirmation."}
                </p>
                <a
                  href="#course-details"
                  className="lg:hidden inline-flex min-h-[40px] items-center gap-1 font-medium text-foreground underline underline-offset-4 whitespace-nowrap"
                >
                  <span>{fa ? "مشاهده توضیحات و سرفصل‌ها" : "Jump to syllabus & details"}</span>
                </a>
              </div>
            </div>

            {/* Logistics card */}
            <div className="rounded-2xl sm:rounded-lg border border-border bg-card p-4 sm:p-6 space-y-2.5 sm:space-y-3 text-xs sm:text-sm">
              <div className="text-xs font-semibold text-muted-foreground mb-1 sm:mb-2">
                {fa ? "جزئیات برگزاری" : "Logistics"}
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <div className="flex items-start gap-2.5 sm:gap-3">
                  <MapPin className="size-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden />
                  <div>
                    <div>{fa ? "حضوری — محل برگزاری دامغان / آنلاین" : "In person — Damghan / Live Online"}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{fa ? "دامغان و سراسر کشور" : "Damghan & Nationwide Online"}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 sm:gap-3">
                  <Calendar className="size-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden />
                  <div>
                    <div>{fa ? "شنبه تا چهارشنبه · تک‌مدرس و تک‌کلاس" : "Sat–Wed · Single Instructor & Room"}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {fa ? "۰۸:۳۰ تا ۱۳:۳۰ (گروه‌های ۵ تا ۶ نفره)" : "08:30 to 13:30 (5–6 seats per class)"}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 sm:gap-3">
                  <BookOpen className="size-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden />
                  <div>
                    {fa ? "دسته:" : "Category:"} <bdi>{lc.category}</bdi>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 sm:gap-3">
                  <GraduationCap className="size-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden />
                  <div>
                    {fa ? "سطح:" : "Tier:"} <bdi>{tierLabel(lang, course.tier)}</bdi>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Course-specific sticky mobile bottom toolbar (Home + Back + Price/Seats + Register CTA) */}
      <div
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border/80 bg-background/94 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_-8px_28px_rgba(0,0,0,0.35)]"
        role="region"
        aria-label={fa ? "نوار ابزار دوره و ثبت‌نام" : "Course toolbar & quick registration"}
      >
        <div className="mx-auto flex h-[62px] max-w-lg items-center justify-between gap-2 px-2.5">
          <div className="flex items-center gap-0.5 shrink-0">
            <Link
              href="/"
              className="flex min-h-[46px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 text-muted-foreground hover:text-foreground active:scale-95 transition-all"
              aria-label={fa ? "خانه" : "Home"}
            >
              <Home className="size-[18px]" strokeWidth={1.85} aria-hidden />
              <span className="text-[10px] leading-none font-medium whitespace-nowrap">
                {fa ? "خانه" : "Home"}
              </span>
            </Link>
            <MobileBackLink
              fallbackHref="/courses"
              label={fa ? "بازگشت" : "Back"}
              className="flex min-h-[46px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 text-muted-foreground hover:text-foreground active:scale-95 transition-all"
            />
          </div>

          <span className="h-7 w-px bg-border/80 shrink-0" aria-hidden />

          <a
            href="#course-enroll-card"
            className="min-w-0 flex-1 py-1 px-1"
          >
            <div className="truncate text-[11.5px] font-semibold text-foreground tabular-nums">
              {course.price > 0 ? localePrice(lang, course.price) : fa ? "تماس بگیرید" : "Contact us"}
            </div>
            <div className="truncate text-[10.5px] text-muted-foreground tabular-nums">
              {isOpen
                ? fa
                  ? `${localeNumber(lang, remaining)} صندلی باقیمانده`
                  : `${localeNumber(lang, remaining)} seats left`
                : regStatusLabel(lang, effectiveStatus)}
            </div>
          </a>

          {isOpen ? (
            <Link
              href={`/register/${course.slug}`}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-xl bg-foreground px-3.5 text-xs font-medium text-background hover:opacity-90 active:scale-95 transition-all whitespace-nowrap shadow-xs"
            >
              <span>{fa ? "ثبت‌نام و رزرو صندلی" : "Register now"}</span>
              <ArrowUpRight className="size-3.5 shrink-0 rtl:-scale-x-100" aria-hidden />
            </Link>
          ) : (
            <Link
              href="/contact/"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border border-foreground bg-foreground px-3.5 text-xs font-medium text-background hover:opacity-90 active:scale-95 transition-all whitespace-nowrap"
            >
              <span>{fa ? "لیست انتظار / مشاوره" : "Waitlist / Advise"}</span>
            </Link>
          )}
        </div>
      </div>
    </PublicShell>
  );
}
