import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import {
  GlossaryIndexClient,
  type GlossaryCardItem,
} from "@/components/glossary-index-client";
import { ARCHITECTURE_GLOSSARY } from "@/lib/glossary";
import { getServerLang } from "@/lib/i18n";
import { safeJsonLd } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const title =
    lang === "fa"
      ? "واژه‌نامه و دانشنامه تخصصی معماری | آکادمی نیله"
      : "Architecture & BIM Glossary – Technical Terms | Neeleh Academy";
  const description =
    lang === "fa"
      ? "مرجع فارسی و انگلیسی اصطلاحات تخصصی معماری، بریف طراحی، فاز ۲، OpenBIM، IFC، Blender Cycles و طراحی پارامتریک با لینک به دوره‌ها."
      : "Bilingual reference of architectural workflows, Design Brief, Phase-2 detailing, OpenBIM IFC/IDS/BCF, Blender Cycles, and parametric modeling.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function GlossaryPage() {
  const lang = await getServerLang();
  const fa = lang === "fa";

  const items: GlossaryCardItem[] = ARCHITECTURE_GLOSSARY.map((t) => ({
    slug: t.slug,
    category: t.category,
    termFa: t.termFa,
    termEn: t.termEn,
    shortFa: t.shortFa,
    shortEn: t.shortEn,
    courseCount: t.courseSlugs.length,
    postCount: t.postSlugs.length,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name: fa
      ? "واژه‌نامه و دانشنامه تخصصی معماری آکادمی نیله"
      : "Neeleh Architecture & BIM Technical Glossary",
    hasDefinedTerm: ARCHITECTURE_GLOSSARY.map((t) => ({
      "@type": "DefinedTerm",
      name: fa ? t.termFa : t.termEn,
      description: fa ? t.shortFa : t.shortEn,
      url: `/glossary/${t.slug}`,
    })),
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <div className="border-b border-border bg-secondary/20">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-3 flex items-center justify-between gap-4">
          <Link
            href="/courses"
            className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-3.5 rtl:-scale-x-100" aria-hidden />
            <span>{fa ? "بازگشت به فهرست دوره‌ها" : "Back to courses"}</span>
          </Link>
          <Link
            href="/blog"
            className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            {fa ? "مجله تخصصی معماری" : "Architecture Journal"}
          </Link>
        </div>
      </div>

      <section className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <header className="max-w-3xl mb-10">
          <div className="text-xs text-muted-foreground mb-3">
            {fa ? "دانشنامه و سئو محتوای تخصصی" : "Technical Knowledge Hub"}
          </div>
          <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.1] text-balance">
            {fa
              ? "واژه‌نامه تخصصی معماری، BIM و رندرینگ"
              : "Architecture, BIM & Visualization Glossary"}
          </h1>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-muted-foreground">
            {fa
              ? "تعریف استاندارد اصطلاحات کلیدی در طراحی استودیویی، نقشه‌کشی فاز ۲، OpenBIM، بلندر و طراحی پارامتریک — هر مدخل مستقیماً به دوره‌ها، مقالات مرجع و استانداردهای بین‌المللی مرتبط متصل است."
              : "Clear, practice-grounded definitions of core architectural concepts—each linked directly to relevant Neeleh courses, in-depth guides, and international standards."}
          </p>
        </header>

        <GlossaryIndexClient items={items} lang={lang} />
      </section>
    </PublicShell>
  );
}
