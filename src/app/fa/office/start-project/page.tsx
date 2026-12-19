import type { Metadata } from "next";
import { OfficePageShell } from "@/components/public-shell";
import { ProductionSupportIntakeForm } from "@/components/tm/production-support-intake-form";
import { PRODUCTION_SEO } from "@/config/production-support";
import { parseServiceCategoryQuery } from "@/lib/domain/production-support";
import { buildCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const enUrl = buildCanonicalUrl("/en/office/start-project/");
  const faUrl = buildCanonicalUrl("/fa/office/start-project/");
  return {
    title: PRODUCTION_SEO.intake.fa.title,
    description: PRODUCTION_SEO.intake.fa.description,
    alternates: {
      canonical: faUrl,
      languages: {
        en: enUrl,
        fa: faUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: PRODUCTION_SEO.intake.fa.title,
      description: PRODUCTION_SEO.intake.fa.description,
      url: faUrl,
      type: "website",
      locale: "fa_IR",
      alternateLocale: ["en_US"],
    },
  };
}

export default async function FaStartProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const sp = await searchParams;
  const initialService = parseServiceCategoryQuery(sp.service);
  return (
    <OfficePageShell>
      <ProductionSupportIntakeForm locale="fa" initialService={initialService} />
    </OfficePageShell>
  );
}
