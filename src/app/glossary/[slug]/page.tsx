import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen, ExternalLink, FileText, GraduationCap } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { db } from "@/lib/db";
import { getServerLang } from "@/lib/i18n";
import { localizedCourse, localizedPost } from "@/lib/content";
import { localeNumber, tierLabel } from "@/lib/format";
import {
  ARCHITECTURE_GLOSSARY,
  GLOSSARY_BY_SLUG,
  GLOSSARY_CATEGORY_LABELS,
} from "@/lib/glossary";
import {
  createGlossaryLinkerContext,
  linkGlossaryTermsInText,
} from "@/lib/internal-linker";
import { safeJsonLd } from "@/lib/security";
import { CourseSoftwareLinks } from "@/components/course-software-links";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const term = GLOSSARY_BY_SLUG[slug];
  if (!term) return {};

  const lang = await getServerLang();
  const title =
    lang === "fa"
      ? `${term.termFa} چیست؟ | واژه‌نامه آکادمی نیله`
      : `${term.termEn} – Definition & Studio Use | Neeleh`;
  const description = lang === "fa" ? term.shortFa : term.shortEn;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function GlossaryTermPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const term = GLOSSARY_BY_SLUG[slug];
  if (!term) notFound();

  const lang = await getServerLang();
  const fa = lang === "fa";

  const [relatedCourses, relatedPosts] = await Promise.all([
    db.course.findMany({
      where: { slug: { in: term.courseSlugs }, published: true },
      select: {
        id: true,
        slug: true,
        tier: true,
        title: true,
        titleEn: true,
        category: true,
        categoryEn: true,
        tags: true,
        tagsEn: true,
        about: true,
        aboutEn: true,
        description: true,
        descriptionEn: true,
        outputs: true,
        outputsEn: true,
        prereqs: true,
        prereqsEn: true,
        durationHrs: true,
      },
      orderBy: { sortOrder: "asc" },
    }),
    db.post.findMany({
      where: { slug: { in: term.postSlugs }, status: "PUBLISHED" },
      select: {
        id: true,
        slug: true,
        title: true,
        titleEn: true,
        excerpt: true,
        excerptEn: true,
        content: true,
        contentEn: true,
        readingMins: true,
      },
    }),
  ]);

  const title = fa ? term.termFa : term.termEn;
  const altTitle = fa ? term.termEn : term.termFa;
  const summary = fa ? term.shortFa : term.shortEn;
  const paragraphs = fa ? term.bodyFa : term.bodyEn;
  const categoryLabel = fa
    ? GLOSSARY_CATEGORY_LABELS[term.category].fa
    : GLOSSARY_CATEGORY_LABELS[term.category].en;

  // Smart internal links to sibling glossary terms (never links to self)
  const linkerCtx = createGlossaryLinkerContext({
    maxLinks: 5,
    excludeSlug: term.slug,
  });

  const siblingTerms = ARCHITECTURE_GLOSSARY.filter(
    (t) => t.category === term.category && t.slug !== term.slug,
  ).slice(0, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DefinedTerm",
        name: title,
        alternateName: altTitle,
        description: summary,
        inDefinedTermSet: "/glossary",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: fa ? "صفحه اصلی" : "Home",
            item: "/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: fa ? "واژه‌نامه معماری" : "Glossary",
            item: "/glossary",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: title,
            item: `/glossary/${term.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <div className="border-b border-border bg-secondary/20">
        <div className="mx-auto max-w-4xl px-5 sm:px-8 py-3 flex items-center justify-between gap-4">
          <Link
            href="/glossary"
            className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-3.5 rtl:-scale-x-100" aria-hidden />
            <span>{fa ? "بازگشت به واژه‌نامه معماری" : "Back to glossary"}</span>
          </Link>
          <span className="text-xs text-muted-foreground">{categoryLabel}</span>
        </div>
      </div>

      <article className="mx-auto max-w-4xl px-5 sm:px-8 py-12 sm:py-16 space-y-12">
        <header className="space-y-4 border-b border-border pb-8">
          <div className="text-xs text-muted-foreground">
            <bdi>{altTitle}</bdi>
          </div>
          <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.12] text-balance">
            <bdi>{title}</bdi>
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground max-w-3xl">
            {summary}
          </p>
        </header>

        {/* Core Definition & Studio Application with smart cross-links */}
        <section className="space-y-5">
          <h2 className="text-sm font-semibold text-foreground">
            {fa ? "تعریف تخصصی و کاربرد در دفتر معماری" : "Architectural Definition & Studio Practice"}
          </h2>
          <div className="space-y-4">
            {paragraphs.map((p, idx) => (
              <p key={idx} className="text-base leading-9 text-foreground/90">
                {linkGlossaryTermsInText(p, lang, linkerCtx)}
              </p>
            ))}
          </div>
        </section>

        {/* Authoritative External Reference */}
        <section className="rounded-lg border border-border bg-secondary/20 p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-muted-foreground mb-1">
              {fa ? "مرجع استاندارد و مستندات رسمی" : "Authoritative Standard & Reference"}
            </div>
            <div className="text-sm font-medium text-foreground">
              {fa ? term.externalRef.labelFa : term.externalRef.labelEn}
            </div>
          </div>
          <a
            href={term.externalRef.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-xs font-medium text-foreground hover:border-foreground/45 transition-colors whitespace-nowrap"
          >
            <span>{fa ? "مشاهده منبع اصلی" : "Open official standard"}</span>
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </section>

        {/* Related Courses */}
        {relatedCourses.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <GraduationCap className="size-4 text-muted-foreground" aria-hidden />
              <h2>
                {fa
                  ? "دوره‌های مرتبط آکادمی نیله برای یادگیری عملی"
                  : "Related Neeleh Courses"}
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedCourses.map((c) => {
                const lc = localizedCourse(lang, c);
                return (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between rounded-lg border border-border bg-card p-5"
                  >
                    <div>
                      <div className="text-xs text-muted-foreground mb-1.5">
                        {tierLabel(lang, c.tier)} · <bdi>{lc.category}</bdi>
                        {c.durationHrs > 0
                          ? ` · ${localeNumber(lang, c.durationHrs)} ${fa ? "ساعت" : "hrs"}`
                          : ""}
                      </div>
                      <Link href={`/courses/${c.slug}`} className="group block">
                        <h3 className="text-base font-medium leading-snug text-foreground group-hover:underline underline-offset-4 mb-2">
                          <bdi>{lc.title}</bdi>
                        </h3>
                      </Link>
                      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 mb-3">
                        {lc.description}
                      </p>
                      <CourseSoftwareLinks slug={c.slug} lang={lang} compact className="mb-3" />
                    </div>
                    <Link
                      href={`/courses/${c.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground underline underline-offset-4 hover:opacity-80"
                    >
                      <span>{fa ? "مشاهده سرفصل‌های دوره" : "View course syllabus"}</span>
                      <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden />
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Related Blog Articles */}
        {relatedPosts.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <FileText className="size-4 text-muted-foreground" aria-hidden />
              <h2>
                {fa
                  ? "مقالات تخصصی مرتبط در مجله نیله"
                  : "Related Architectural Articles"}
              </h2>
            </div>
            <div className="grid gap-3">
              {relatedPosts.map((p) => {
                const lp = localizedPost(lang, p);
                return (
                  <Link
                    key={p.id}
                    href={`/blog/${p.slug}`}
                    className="group flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-5 hover:border-foreground/40 transition-colors"
                  >
                    <div className="max-w-2xl">
                      <h3 className="text-base font-medium text-foreground group-hover:underline underline-offset-4">
                        <bdi>{lp.title}</bdi>
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                        {lp.excerpt}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground whitespace-nowrap">
                      <span>{fa ? "مطالعه مقاله" : "Read article"}</span>
                      <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Sibling Terms Internal Mesh */}
        {siblingTerms.length > 0 && (
          <section className="pt-8 border-t border-border space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <BookOpen className="size-3.5" aria-hidden />
              <span>
                {fa
                  ? `سایر اصطلاحات بخش «${categoryLabel}»`
                  : `More terms in "${categoryLabel}"`}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {siblingTerms.map((st) => (
                <Link
                  key={st.slug}
                  href={`/glossary/${st.slug}`}
                  className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-foreground hover:border-foreground/45 transition-colors"
                >
                  <bdi>{fa ? st.termFa : st.termEn}</bdi>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </PublicShell>
  );
}
