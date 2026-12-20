import type { Metadata } from "next";
import { OfficePageShell } from "@/components/public-shell";
import { LegalFrameworkDocument } from "@/components/legal-framework-section";
import { buildCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const enUrl = buildCanonicalUrl("/en/office/legal/terms/");
  const faUrl = buildCanonicalUrl("/fa/office/legal/terms/");
  return {
    title: "B2B Terms of Engagement | Neeleh Production Support",
    description:
      "Standalone B2B Terms of Engagement for NEELEH Production Support covering non-binding intake, scope, IP/NDA principles, quality control, cross-border compliance, and operator disclosures.",
    alternates: {
      canonical: enUrl,
      languages: {
        en: enUrl,
        fa: faUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: "B2B Terms of Engagement | Neeleh Production Support",
      description:
        "Standalone B2B Terms of Engagement for NEELEH Production Support.",
      url: enUrl,
      type: "website",
      locale: "en_US",
      alternateLocale: ["fa_IR"],
    },
  };
}

export default function EnOfficeLegalTermsPage() {
  return (
    <OfficePageShell>
      <LegalFrameworkDocument doc="terms" locale="en" />
    </OfficePageShell>
  );
}
