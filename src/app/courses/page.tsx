import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { getServerLang } from "@/lib/i18n";
import { localizedCourse } from "@/lib/content";
import { localeNumber } from "@/lib/format";
import { deriveCourseEnrollmentMetrics } from "@/lib/domain/course-stats";
import { getSkin } from "@/lib/skin";
import { TmServices } from "@/components/tm/tm-services";
import { mapTierToOfficeScope } from "@/config/office-services";
import { OfficePageShell, PublicShell } from "@/components/public-shell";
import { JsonLd } from "@/components/json-ld";
import { buildBreadcrumbSchema, buildCourseCatalogSchema } from "@/lib/seo";
import {
  CoursesCatalogClient,
  type CatalogCourseItem,
} from "@/components/courses-catalog-client";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const fa = lang === "fa";
  const title = fa
    ? "کاتالوگ دوره‌های تخصصی معماری | آکادمی نیله"
    : "Specialized Architecture Courses Catalog | Neeleh Academy";
  const description = fa
    ? "دوره‌های حضوری و آنلاین معماری در ۳ سطح: اتوکد فاز ۲، رویت BIM، راینو، گرس‌هاپر و هوش مصنوعی با گروه‌های ۵ تا ۶ نفره."
    : "Architectural courses across 3 tiers: AutoCAD Phase-2, Revit BIM, Rhino, Grasshopper & AI workflows in 5–6 seat studio cohorts.";

  return {
    title,
    description,
    alternates: { canonical: "/courses/" },
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string; category?: string; scope?: string }>;
}) {
  const lang = await getServerLang();
  const fa = lang === "fa";
  const sp = await searchParams;
  const tierFilter = sp.tier;
  const categoryFilter = sp.category?.trim() || "";

  const skin = await getSkin();
  if (skin === "tresmares") {
    const initialScope = sp.scope || mapTierToOfficeScope(tierFilter);
    return (
      <OfficePageShell>
        <TmServices initialScope={initialScope} />
      </OfficePageShell>
    );
  }

  const courses = await db.course.findMany({
    where: { published: true },
    orderBy: [{ tier: "asc" }, { sortOrder: "asc" }],
    include: {
      registrations: {
        select: {
          status: true,
          paymentStatus: true,
          priceSnapshot: true,
        },
      },
    },
  });

  const catalogItems: CatalogCourseItem[] = courses.map((c) => {
    const lc = localizedCourse(lang, c);
    const metrics = deriveCourseEnrollmentMetrics({
      capacity: c.capacity,
      currentRegStatus: c.regStatus,
      coursePrice: c.price,
      registrations: c.registrations,
    });
    return {
      id: c.id,
      slug: c.slug,
      tier: c.tier,
      title: lc.title,
      description: lc.description,
      category: lc.category,
      categoryEn: c.categoryEn ?? null,
      tags: lc.tags,
      tools: c.tools,
      durationHrs: c.durationHrs,
      capacity: metrics.capacity,
      takenCount: metrics.activeCount,
      confirmedCount: metrics.confirmedCount,
      pendingCount: metrics.pendingCount,
      remainingSeats: metrics.remainingSeats,
      occupancyPercent: metrics.occupancyPercent,
      price: c.price,
      regStatus: metrics.derivedRegStatus,
      bannerUrl: c.bannerUrl,
    };
  });

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: fa ? "خانه" : "Home", path: "/" },
    { name: fa ? "دوره‌های آموزشی" : "Courses", path: "/courses/" },
  ]);
  const catalogJsonLd = buildCourseCatalogSchema(catalogItems, lang);

  return (
    <PublicShell>
      <JsonLd data={[breadcrumbJsonLd, catalogJsonLd]} />
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="mb-10 sm:mb-14">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
            <span className="font-mono tabular-nums">{fa ? "۰۱" : "01"}</span>
            <span aria-hidden>·</span>
            <span>{fa ? "کاتالوگ دوره‌های تخصصی" : "Academy Catalog"}</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-medium tracking-[-0.03em] leading-[1.05] text-balance">
            {fa
              ? `${localeNumber(lang, catalogItems.length)} دوره تخصصی در سه لایه`
              : `${catalogItems.length} courses across three tiers`}
          </h1>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-muted-foreground max-w-2xl">
            {fa
              ? "از نقشه‌کشی فاز ۲ و مدلسازی BIM برای ورود به بازار کار، تا طراحی محاسباتی با گرس‌هاپر و معماری مبتنی بر هوش مصنوعی — با ظرفیت و آمار زنده از سیستم ثبت‌نام."
              : "From Phase-2 construction drafting and Revit BIM workflows to computational Grasshopper geometry and AI-augmented studio pipelines — with live registration counts."}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              href="/register"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-foreground px-4 text-xs font-medium text-background hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <span>
                {fa
                  ? "ثبت‌نام سریع در آکادمی (بدون انتخاب دوره)"
                  : "Register without choosing a course"}
              </span>
            </Link>
            <Link
              href="/glossary"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground underline underline-offset-4 hover:opacity-80 transition-opacity"
            >
              <span>
                {fa
                  ? "مشاهده واژه‌نامه تخصصی معماری و اصطلاحات سئو دوره‌ها"
                  : "Browse the Architecture & BIM Technical Glossary"}
              </span>
            </Link>
          </div>
        </div>

        <CoursesCatalogClient
          courses={catalogItems}
          lang={lang}
          initialTier={tierFilter}
          initialCategory={categoryFilter}
        />
      </div>
    </PublicShell>
  );
}
