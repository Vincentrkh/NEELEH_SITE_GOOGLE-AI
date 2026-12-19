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
    title: PRODUCTION_SEO.intake.en.title,
    description: PRODUCTION_SEO.intake.en.description,
    alternates: {
      canonical: enUrl,
      languages: {
        en: enUrl,
        fa: faUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: PRODUCTION_SEO.intake.en.title,
      description: PRODUCTION_SEO.intake.en.description,
      url: enUrl,
      type: "website",
      locale: "en_US",
      alternateLocale: ["fa_IR"],
    },
  };
}

export default async function EnStartProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const sp = await searchParams;
  const initialService = parseServiceCategoryQuery(sp.service);
  return (
    <OfficePageShell>
      <ProductionSupportIntakeForm locale="en" initialService={initialService} />
    </OfficePageShell>
  );
}
