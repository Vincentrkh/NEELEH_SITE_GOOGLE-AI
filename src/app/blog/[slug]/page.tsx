import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { db } from "@/lib/db";
import { localeNumber, localeDate } from "@/lib/format";
import { getServerLang } from "@/lib/i18n";
import { localizedPost, pickName } from "@/lib/content";
import { Clock, ArrowLeft, ArrowUpRight, Calendar, GraduationCap, BookOpen } from "lucide-react";
import { getSkin } from "@/lib/skin";
import { PublicShell } from "@/components/public-shell";
import { resolvePostCoverUrl } from "@/lib/post-cover";
import { ThemedSvgImg } from "@/components/themed-svg-img";
import { CourseSoftwareLinks } from "@/components/course-software-links";
import { getGlossaryTermsForPost } from "@/lib/glossary";
import { JsonLd } from "@/components/json-ld";
import { buildArticleSchema, buildBreadcrumbSchema } from "@/lib/seo";
import {
  createGlossaryLinkerContext,
  linkGlossaryTermsInText,
  type GlossaryLinkerContext,
} from "@/lib/internal-linker";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [post, lang] = await Promise.all([
    db.post.findUnique({
      where: { slug },
      select: {
        status: true,
        title: true,
        titleEn: true,
        excerpt: true,
        excerptEn: true,
      },
    }),
    getServerLang(),
  ]);
  if (!post || post.status !== "PUBLISHED") return {};

  const fa = lang === "fa";
  const postTitle = fa ? post.title : post.titleEn || post.title;
  const postDesc = fa ? post.excerpt : post.excerptEn || post.excerpt;
  const title = `${postTitle} | ${fa ? "مجله آکادمی نیله" : "Neeleh Journal"}`;

  return {
    title,
    description: postDesc,
    alternates: { canonical: `/blog/${slug}/` },
    openGraph: {
      title,
      description: postDesc,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: postDesc,
    },
  };
}

function isSafeHref(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function renderInlineMarkdown(
  text: string,
  lang: "fa" | "en",
  glossaryLinker?: GlossaryLinkerContext,
): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  const pushPlain = (segment: string) => {
    if (!segment) return;
    if (glossaryLinker) {
      nodes.push(...linkGlossaryTermsInText(segment, lang, glossaryLinker));
    } else {
      nodes.push(segment);
    }
  };

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      pushPlain(text.slice(lastIndex, match.index));
    }

    if (match[1] !== undefined && match[2] !== undefined) {
      const label = match[1];
      const href = match[2];
      if (isSafeHref(href)) {
        const isExternal = href.startsWith("http://") || href.startsWith("https://");
        if (isExternal) {
          nodes.push(
            <a
              key={`lnk-${keyIdx++}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline underline-offset-4 decoration-foreground/35 hover:decoration-foreground transition-colors"
            >
              {label}
            </a>,
          );
        } else {
          nodes.push(
            <Link
              key={`lnk-${keyIdx++}`}
              href={href}
              className="font-medium text-foreground underline underline-offset-4 decoration-foreground/35 hover:decoration-foreground transition-colors"
            >
              {label}
            </Link>,
          );
        }
      } else {
        nodes.push(label);
      }
    } else if (match[3] !== undefined) {
      nodes.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold text-foreground">
          {match[3]}
        </strong>,
      );
    } else if (match[4] !== undefined) {
      nodes.push(
        <code
          key={`c-${keyIdx++}`}
          className="rounded bg-secondary px-1.5 py-0.5 text-[0.88em] font-mono text-foreground"
        >
          {match[4]}
        </code>,
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    pushPlain(text.slice(lastIndex));
  }

  return nodes;
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const post = await db.post.findUnique({
    where: { slug },
    include: {
      author: { select: { name: true, nameEn: true, bio: true, bioEn: true } },
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
    },
  });

  if (!post || post.status !== "PUBLISHED") notFound();

  const [lang, skin, relatedCourse] = await Promise.all([
    getServerLang(),
    getSkin(),
    db.course.findFirst({
      where: { blogPostSlug: post.slug, published: true },
      select: {
        slug: true,
        title: true,
        titleEn: true,
        category: true,
        categoryEn: true,
        durationHrs: true,
      },
    }),
  ]);
  const fa = lang === "fa";
  const isOffice = skin === "tresmares";
  const lp = localizedPost(lang, post);
  const coverSrc = resolvePostCoverUrl(post);

  const categories = post.categories.map((pc) => pc.category);
  const tags = post.tags.map((pt) => pt.tag);

  const relatedCourseTitle = relatedCourse
    ? fa
      ? relatedCourse.title
      : relatedCourse.titleEn || relatedCourse.title
    : null;
  const relatedCourseCategory = relatedCourse
    ? fa
      ? relatedCourse.category
      : relatedCourse.categoryEn || relatedCourse.category
    : null;

  const glossaryLinker = createGlossaryLinkerContext({ maxLinks: 7 });
  const postGlossaryTerms = getGlossaryTermsForPost(post.slug);
  const authorName =
    lang === "en" ? post.author?.nameEn || post.author?.name || "Neeleh" : post.author?.name || "نیله";
  const articleJsonLd = buildArticleSchema({
    slug: post.slug,
    title: lp.title,
    description: lp.excerpt,
    authorName,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    imageUrl: coverSrc,
    lang,
  });
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: fa ? "خانه" : "Home", path: "/" },
    { name: fa ? "مقالات" : "Blog", path: "/blog/" },
    { name: lp.title, path: `/blog/${post.slug}/` },
  ]);

  return (
    <PublicShell>
      <JsonLd data={[breadcrumbJsonLd, articleJsonLd]} />
      <div className="border-b border-border bg-secondary/20">
        <div className="mx-auto max-w-4xl px-5 sm:px-8 py-3 flex items-center justify-between gap-4">
          <Link
            href="/blog"
            className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-3.5 rtl:-scale-x-100" aria-hidden />
            <span>
              {isOffice
                ? fa
                  ? "بازگشت به یادداشت‌های دفتر"
                  : "Back to Office Journal"
                : fa
                  ? "بازگشت به همه مقالات"
                  : "Back to all posts"}
            </span>
          </Link>
          <Link
            href="/glossary"
            className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            {fa ? "واژه‌نامه تخصصی معماری" : "Architecture Glossary"}
          </Link>
        </div>
      </div>

      <article>
        {/* Unclipped 1200/660 Cover */}
        <div className="border-b border-border bg-[#F6F4EF] dark:bg-[#17191E]">
          <div className="mx-auto max-w-4xl px-5 sm:px-8 py-6">
            <div className="aspect-[1200/660] overflow-hidden rounded-lg border border-border bg-[#F6F4EF] dark:bg-[#17191E]">
              <ThemedSvgImg
                src={coverSrc}
                alt={lp.title}
                className="size-full object-contain"
              />
            </div>
            {relatedCourse && (
              <CourseSoftwareLinks slug={relatedCourse.slug} lang={lang} className="mt-4" />
            )}
          </div>
        </div>

        <div className="mx-auto max-w-3xl px-5 sm:px-8 py-12 sm:py-16">
          {/* Categories */}
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/blog?category=${c.slug}`}
                  className="text-[10px] uppercase tracking-[0.14em] border border-border px-2 py-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {pickName(lang, c.name, c.nameEn)}
                </Link>
              ))}
            </div>
          )}

          {/* Title */}
          <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-tight mb-6">
            <bdi>{lp.title}</bdi>
          </h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8 pb-8 border-b border-border">
            <span>
              {fa
                ? <>نوشته: <bdi>{post.author?.name ?? ""}</bdi></>
                : <>By <bdi>{post.author?.nameEn || post.author?.name || ""}</bdi></>}
            </span>
            {post.publishedAt && (
              <span className="flex items-center gap-1">
                <Calendar className="size-3" />
                {localeDate(lang, post.publishedAt)}
              </span>
            )}
            {post.readingMins > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="size-3" />
                {localeNumber(lang, post.readingMins)} {fa ? "دقیقه مطالعه" : "min read"}
              </span>
            )}
          </div>

          {/* Excerpt */}
          {lp.excerpt && (
            <p className="text-lg sm:text-xl leading-relaxed text-muted-foreground mb-8 font-medium">
              {linkGlossaryTermsInText(lp.excerpt, lang, glossaryLinker)}
            </p>
          )}

          {/* Content — structured Markdown parser + smart first-occurrence internal linker */}
          <div className="prose prose-sm sm:prose-base max-w-none">
            {lp.content.split("\n\n").map((block, i) => {
              const trimmed = block.trim();
              if (!trimmed) return null;

              if (trimmed.startsWith("### ")) {
                return (
                  <h3 key={i} className="text-xl font-medium mt-8 mb-3">
                    {renderInlineMarkdown(trimmed.slice(4), lang)}
                  </h3>
                );
              }
              if (trimmed.startsWith("## ")) {
                return (
                  <h2 key={i} className="text-2xl font-medium mt-10 mb-4">
                    {renderInlineMarkdown(trimmed.slice(3), lang)}
                  </h2>
                );
              }
              if (trimmed.startsWith("# ")) {
                return (
                  <h2 key={i} className="text-3xl font-medium mt-10 mb-4">
                    {renderInlineMarkdown(trimmed.slice(2), lang)}
                  </h2>
                );
              }

              const lines = trimmed
                .split("\n")
                .map((l) => l.trim())
                .filter(Boolean);

              if (lines.length > 0 && lines.every((l) => l.startsWith("- ") || l.startsWith("* "))) {
                return (
                  <ul key={i} className="my-4 space-y-2.5 ps-5 list-disc">
                    {lines.map((it, j) => (
                      <li key={j} className="text-base leading-8 text-foreground/90">
                        {renderInlineMarkdown(it.slice(2), lang, glossaryLinker)}
                      </li>
                    ))}
                  </ul>
                );
              }

              if (lines.length > 0 && lines.every((l) => /^\d+\.\s+/.test(l))) {
                return (
                  <ol key={i} className="my-4 space-y-2.5 ps-5 list-decimal">
                    {lines.map((it, j) => (
                      <li key={j} className="text-base leading-8 text-foreground/90">
                        {renderInlineMarkdown(it.replace(/^\d+\.\s+/, ""), lang, glossaryLinker)}
                      </li>
                    ))}
                  </ol>
                );
              }

              if (trimmed.startsWith("> ")) {
                const quoteText = lines
                  .map((l) => (l.startsWith("> ") ? l.slice(2) : l))
                  .join(" ");
                return (
                  <blockquote
                    key={i}
                    className="my-6 rounded-md border border-border bg-secondary/20 px-5 py-3 italic text-muted-foreground"
                  >
                    {renderInlineMarkdown(quoteText, lang, glossaryLinker)}
                  </blockquote>
                );
              }

              return (
                <p key={i} className="text-base leading-9 mb-4 text-foreground/90">
                  {renderInlineMarkdown(trimmed, lang, glossaryLinker)}
                </p>
              );
            })}
          </div>

          {/* Glossary Cross-Links Strip */}
          {postGlossaryTerms.length > 0 && (
            <div className="mt-10 pt-6 border-t border-border space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <BookOpen className="size-3.5" aria-hidden />
                <span>
                  {fa
                    ? "مدخل‌های مرتبط در واژه‌نامه معماری"
                    : "Related Architecture Glossary Terms"}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {postGlossaryTerms.map((term) => (
                  <Link
                    key={term.slug}
                    href={`/glossary/${term.slug}`}
                    className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-foreground hover:border-foreground/45 transition-colors"
                  >
                    <bdi>{fa ? term.termFa : term.termEn}</bdi>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Related Course CTA */}
          {relatedCourse && relatedCourseTitle && (
            <div className="mt-10 rounded-lg border border-border bg-secondary/25 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground mb-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <GraduationCap className="size-4 text-muted-foreground" aria-hidden />
                  <span>
                    {fa ? "دوره آموزشی مرتبط در آکادمی نیله" : "Related Neeleh Academy Course"}
                  </span>
                </span>
                {relatedCourseCategory && (
                  <span>
                    <bdi>{relatedCourseCategory}</bdi>
                    {relatedCourse.durationHrs > 0
                      ? ` · ${localeNumber(lang, relatedCourse.durationHrs)} ${fa ? "ساعت" : "hrs"}`
                      : ""}
                  </span>
                )}
              </div>
              <h3 className="text-lg sm:text-xl font-medium text-foreground">
                <bdi>{relatedCourseTitle}</bdi>
              </h3>
              <CourseSoftwareLinks slug={relatedCourse.slug} lang={lang} compact className="mt-3" />
              <div className="mt-4">
                <Link
                  href={`/courses/${relatedCourse.slug}`}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-foreground bg-foreground px-4 py-2 text-xs font-medium text-background hover:opacity-90 transition-opacity"
                >
                  <span>
                    {fa ? "مشاهده سرفصل‌ها و ثبت‌نام دوره" : "View course syllabus & enrollment"}
                  </span>
                  <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden />
                </Link>
              </div>
            </div>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div className="mt-10 pt-8 border-t border-border flex flex-wrap gap-2">
              <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground me-2">
                {fa ? "برچسب‌ها:" : "Tags:"}
              </span>
              {tags.map((t) => (
                <Link
                  key={t.id}
                  href={`/blog?tag=${t.slug}`}
                  className="text-xs border border-border px-2 py-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  #{pickName(lang, t.name, t.nameEn)}
                </Link>
              ))}
            </div>
          )}

          {/* Author bio */}
          {post.author?.bio && (
            <div className="mt-10 p-5 rounded-lg border border-border bg-secondary/30">
              <div className="flex items-center gap-3 mb-2">
                <div className="grid size-10 place-items-center rounded-full bg-foreground text-background font-bold uppercase">
                  {(lang === "en" ? (post.author.nameEn || post.author.name) : post.author.name).charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-medium"><bdi>{lang === "en" ? (post.author.nameEn || post.author.name) : post.author.name}</bdi></h3>
                  <div className="text-xs text-muted-foreground">{fa ? "نویسنده" : "Author"}</div>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {lang === "en" ? (post.author.bioEn || post.author.bio) : post.author.bio}
              </p>
            </div>
          )}
        </div>
      </article>
    </PublicShell>
  );
}
