import type { Metadata } from "next";
import { OfficePageShell } from "@/components/public-shell";
import { LegalFrameworkDocument } from "@/components/legal-framework-section";
import { buildCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const enUrl = buildCanonicalUrl("/en/office/legal/privacy/");
  const faUrl = buildCanonicalUrl("/fa/office/legal/privacy/");
  return {
    title: "اطلاعیه حریم خصوصی (B2B) | پشتیبانی تولید نیله",
    description:
      "سند مستقل حریم خصوصی و حفاظت از داده‌های پشتیبانی تولید نیله شامل هویت کنترل‌کننده داده، مبانی قانونی، پردازشگرهای فرعی، سیاست نگهداری و حقوق صاحبان داده.",
    alternates: {
      canonical: faUrl,
      languages: {
        en: enUrl,
        fa: faUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: "اطلاعیه حریم خصوصی (B2B) | پشتیبانی تولید نیله",
      description: "سند مستقل حریم خصوصی و حفاظت از داده‌های پشتیبانی تولید نیله.",
      url: faUrl,
      type: "website",
      locale: "fa_IR",
      alternateLocale: ["en_US"],
    },
  };
}

export default function FaOfficeLegalPrivacyPage() {
  return (
    <OfficePageShell>
      <LegalFrameworkDocument doc="privacy" locale="fa" />
    </OfficePageShell>
  );
}
