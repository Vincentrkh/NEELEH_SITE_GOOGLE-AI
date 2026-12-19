import type { Metadata } from "next";
import { db } from "@/lib/db";
import { OfficePageShell } from "@/components/public-shell";
import { ProductionSupportLanding } from "@/components/tm/production-support-landing";
import { PRODUCTION_SEO } from "@/config/production-support";
import { buildCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const enUrl = buildCanonicalUrl("/en/office/production-support/");
  const faUrl = buildCanonicalUrl("/fa/office/production-support/");
  return {
    title: PRODUCTION_SEO.landing.fa.title,
    description: PRODUCTION_SEO.landing.fa.description,
    alternates: {
      canonical: faUrl,
      languages: {
        en: enUrl,
        fa: faUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: PRODUCTION_SEO.landing.fa.title,
      description: PRODUCTION_SEO.landing.fa.description,
      url: faUrl,
      type: "website",
      locale: "fa_IR",
      alternateLocale: ["en_US"],
    },
  };
}

export default async function FaProductionSupportPage() {
  const projects = await db.officeProject
    .findMany({
      where: { published: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      take: 3,
      select: {
        slug: true,
        titleFa: true,
        titleEn: true,
        discipline: true,
        year: true,
        softwareStack: true,
        summaryFa: true,
        summaryEn: true,
      },
    })
    .catch(() => []);

  return (
    <OfficePageShell>
      <ProductionSupportLanding locale="fa" portfolioProjects={projects} />
    </OfficePageShell>
  );
}
