import type { Metadata } from "next";
import { OfficePageShell } from "@/components/public-shell";
import { LegalFrameworkDocument } from "@/components/legal-framework-section";
import { buildCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const enUrl = buildCanonicalUrl("/en/office/legal/data-handling/");
  const faUrl = buildCanonicalUrl("/fa/office/legal/data-handling/");
  return {
    title: "Client Data Handling & Security Disclosures | Neeleh Production Support",
    description:
      "Standalone Client Data Handling & Security policy for NEELEH Production Support detailing Phase 1 upload prohibition, verified technical controls, known limitations, and external AI isolation.",
    alternates: {
      canonical: enUrl,
      languages: {
        en: enUrl,
        fa: faUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: "Client Data Handling & Security Disclosures | Neeleh Production Support",
      description:
        "Verified technical safeguards, Phase 1 non-confidential intake boundaries, and known limitations.",
      url: enUrl,
      type: "website",
      locale: "en_US",
      alternateLocale: ["fa_IR"],
    },
  };
}

export default function EnOfficeLegalDataHandlingPage() {
  return (
    <OfficePageShell>
      <LegalFrameworkDocument doc="data-handling" locale="en" />
    </OfficePageShell>
  );
}
