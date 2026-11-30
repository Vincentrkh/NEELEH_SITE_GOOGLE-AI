import type { Metadata } from "next";
import { OfficePageShell } from "@/components/public-shell";
import { TmServices } from "@/components/tm/tm-services";
import { getServerLang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const fa = lang === "fa";
  return {
    title: fa ? "خدمات دفتر نیله — طراحی، BIM، پارامتریک و AI" : "Neeleh Office Services — Architecture, BIM, Parametric & AI",
    description: fa
      ? "خدمات معماری و فاز ۲، مدل‌سازی و هماهنگی BIM، طراحی پوسته‌های پارامتریک و پیاده‌سازی اتوماسیون AI در دفتر نیله."
      : "Full-spectrum architectural services: Phase-2 execution docs, federated BIM & clash coordination, parametric fabrication, and studio AI automation.",
  };
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  const sp = await searchParams;
  return (
    <OfficePageShell>
      <TmServices initialScope={sp.scope} />
    </OfficePageShell>
  );
}
