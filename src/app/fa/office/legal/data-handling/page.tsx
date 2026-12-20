import type { Metadata } from "next";
import { OfficePageShell } from "@/components/public-shell";
import { LegalFrameworkDocument } from "@/components/legal-framework-section";
import { buildCanonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const enUrl = buildCanonicalUrl("/en/office/legal/data-handling/");
  const faUrl = buildCanonicalUrl("/fa/office/legal/data-handling/");
  return {
    title: "مدیریت داده‌های کارفرما و کنترل‌های فنی | پشتیبانی تولید نیله",
    description:
      "سند مستقل مدیریت داده‌ها و شفافیت امنیتی پشتیبانی تولید نیله شامل ممنوعیت آپلود فایل محرمانه در فاز ۱، کنترل‌های فنی تأییدشده، محدودیت‌های شفاف و ایزوله‌سازی از هوش مصنوعی خارجی.",
    alternates: {
      canonical: faUrl,
      languages: {
        en: enUrl,
        fa: faUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: "مدیریت داده‌های کارفرما و کنترل‌های فنی | پشتیبانی تولید نیله",
      description: "کنترل‌های فنی تأییدشده، مرزهای فاز ۱ و محدودیت‌های شفاف در پشتیبانی تولید نیله.",
      url: faUrl,
      type: "website",
      locale: "fa_IR",
      alternateLocale: ["en_US"],
    },
  };
}

export default function FaOfficeLegalDataHandlingPage() {
  return (
    <OfficePageShell>
      <LegalFrameworkDocument doc="data-handling" locale="fa" />
    </OfficePageShell>
  );
}
