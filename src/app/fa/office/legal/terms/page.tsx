import type { Metadata } from "next";
import { OfficePageShell } from "@/components/public-shell";
import { LegalFrameworkDocument } from "@/components/legal-framework-section";
import { buildCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const enUrl = buildCanonicalUrl("/en/office/legal/terms/");
  const faUrl = buildCanonicalUrl("/fa/office/legal/terms/");
  return {
    title: "شرایط همکاری تجاری (B2B) | پشتیبانی تولید نیله",
    description:
      "سند مستقل شرایط و ضوابط همکاری تجاری پشتیبانی تولید نیله شامل فرم غیرالزام‌آور، مالکیت فکری، محرمانگی (NDA)، کنترل کیفیت و شفافیت هویت بهره‌بردار.",
    alternates: {
      canonical: faUrl,
      languages: {
        en: enUrl,
        fa: faUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: "شرایط همکاری تجاری (B2B) | پشتیبانی تولید نیله",
      description: "سند مستقل شرایط و ضوابط همکاری تجاری پشتیبانی تولید نیله.",
      url: faUrl,
      type: "website",
      locale: "fa_IR",
      alternateLocale: ["en_US"],
    },
  };
}

export default function FaOfficeLegalTermsPage() {
  return (
    <OfficePageShell>
      <LegalFrameworkDocument doc="terms" locale="fa" />
    </OfficePageShell>
  );
}
