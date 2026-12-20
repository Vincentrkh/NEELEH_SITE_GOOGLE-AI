import type { Metadata } from "next";
import { OfficePageShell } from "@/components/public-shell";
import { LegalFrameworkDocument } from "@/components/legal-framework-section";
import { buildCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const enUrl = buildCanonicalUrl("/en/office/legal/privacy/");
  const faUrl = buildCanonicalUrl("/fa/office/legal/privacy/");
  return {
    title: "B2B Privacy & Data Protection Notice | Neeleh Production Support",
    description:
      "Standalone Privacy & Data Protection Notice for NEELEH Production Support covering controller identity, lawful bases, subprocessors, retention, and data-subject rights.",
    alternates: {
      canonical: enUrl,
      languages: {
        en: enUrl,
        fa: faUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: "B2B Privacy & Data Protection Notice | Neeleh Production Support",
      description:
        "Standalone Privacy & Data Protection Notice for NEELEH Production Support.",
      url: enUrl,
      type: "website",
      locale: "en_US",
      alternateLocale: ["fa_IR"],
    },
  };
}

export default function EnOfficeLegalPrivacyPage() {
  return (
    <OfficePageShell>
      <LegalFrameworkDocument doc="privacy" locale="en" />
    </OfficePageShell>
  );
}
