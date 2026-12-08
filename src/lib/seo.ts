import type { Lang } from "@/lib/i18n";

export function getSiteBaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000")
    .trim()
    .replace(/\/+$/, "");
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw.toLowerCase()}`;
}

export function buildCanonicalUrl(pathname: string): string {
  const base = getSiteBaseUrl();
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const withTrailing =
    clean.length > 1 && !clean.endsWith("/") && !clean.split("/").pop()?.includes(".")
      ? `${clean}/`
      : clean;
  return `${base}${withTrailing}`;
}

export function buildOrganizationSchema(lang: Lang) {
  const fa = lang === "fa";
  const baseUrl = getSiteBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "Organization"],
    "@id": `${baseUrl}/#organization`,
    name: fa ? "آکادمی و دفتر معماری نیله" : "Neeleh Architecture Academy & Office",
    alternateName: fa ? "Neeleh Academy" : "آکادمی نیله",
    url: baseUrl,
    logo: `${baseUrl}/favicon.ico`,
    address: {
      "@type": "PostalAddress",
      addressLocality: fa ? "دامغان" : "Damghan",
      addressRegion: fa ? "سمنان" : "Semnan",
      addressCountry: "IR",
    },
    areaServed: ["IR"],
    knowsAbout: [
      "BIM (Building Information Modeling)",
      "Autodesk Revit",
      "AutoCAD Phase 2",
      "Rhino & Grasshopper",
      "Computational Design",
      "AI in Architecture",
    ],
  };
}

export function buildWebSiteSchema(lang: Lang) {
  const fa = lang === "fa";
  const baseUrl = getSiteBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    url: baseUrl,
    name: fa ? "آکادمی و دفتر تخصصی معماری نیله" : "Neeleh Academy & Office",
    inLanguage: fa ? "fa-IR" : "en-US",
    publisher: { "@id": `${baseUrl}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}/search/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

export function buildCourseCatalogSchema(
  courses: { slug: string; title: string; description: string; price?: number }[],
  lang: Lang,
) {
  const fa = lang === "fa";
  const baseUrl = getSiteBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: fa ? "دوره‌های تخصصی آکادمی معماری نیله" : "Neeleh Architecture Academy Courses",
    numberOfItems: courses.length,
    itemListElement: courses.slice(0, 30).map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Course",
        name: c.title,
        description: c.description,
        url: buildCanonicalUrl(`/courses/${c.slug}/`),
        provider: {
          "@type": "Organization",
          name: fa ? "آکادمی نیله" : "Neeleh Academy",
          url: baseUrl,
        },
        ...(typeof c.price === "number" && c.price > 0
          ? {
              offers: {
                "@type": "Offer",
                price: c.price,
                priceCurrency: "IRR",
              },
            }
          : {}),
      },
    })),
  };
}

export function buildArticleSchema(params: {
  slug: string;
  title: string;
  description: string;
  authorName: string;
  publishedAt?: Date | null;
  updatedAt?: Date | null;
  imageUrl?: string | null;
  lang: Lang;
}) {
  const baseUrl = getSiteBaseUrl();
  const url = buildCanonicalUrl(`/blog/${params.slug}/`);
  const resolvedImage = params.imageUrl
    ? params.imageUrl.startsWith("http")
      ? params.imageUrl
      : `${baseUrl}${params.imageUrl.startsWith("/") ? "" : "/"}${params.imageUrl}`
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.description,
    inLanguage: params.lang === "fa" ? "fa-IR" : "en-US",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    ...(params.publishedAt ? { datePublished: params.publishedAt.toISOString() } : {}),
    ...(params.updatedAt ? { dateModified: params.updatedAt.toISOString() } : {}),
    author: {
      "@type": "Person",
      name: params.authorName || (params.lang === "fa" ? "تحریریه آکادمی نیله" : "Neeleh Editorial"),
    },
    publisher: {
      "@id": `${baseUrl}/#organization`,
    },
    ...(resolvedImage ? { image: [resolvedImage] } : {}),
  };
}

export function buildFaqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}
