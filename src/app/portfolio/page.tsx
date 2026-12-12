import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getServerLang } from "@/lib/i18n";
import { OfficePageShell } from "@/components/public-shell";
import { TmOfficePortfolio } from "@/components/tm/tm-office-portfolio";
import { ensureOfficePortfolioSeeded } from "@/lib/office-portfolio-seed";
import type { OfficeProjectDTO } from "@/lib/office-portfolio";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const fa = lang === "fa";
  return {
    title: fa
      ? "پرتفولیو و پروژه‌های دفتر معماری نیله | طراحی، BIM و پوسته پارامتریک"
      : "Neeleh Architecture Office Portfolio | Design, BIM & Parametric Systems",
    description: fa
      ? "نمونه‌کارهای مهندسی BIM، نقشه‌کشی اجرایی فاز ۲، پوسته‌های پارامتریک GFRC/آجر و سیستم‌های اتوماسیون هوشمند دفتر نیله."
      : "Selected case studies in Phase-2 construction documentation, BIM LOD 350 coordination, parametric facades, and architectural AI workflows.",
    alternates: { canonical: "/portfolio/" },
  };
}

export default async function OfficePortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ discipline?: string }>;
}) {
  await ensureOfficePortfolioSeeded();
  const [projects, sp] = await Promise.all([
    db.officeProject.findMany({
      where: { published: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    searchParams,
  ]);

  const serialized: OfficeProjectDTO[] = projects.map((p) => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  return (
    <OfficePageShell>
      <TmOfficePortfolio projects={serialized} initialDiscipline={sp.discipline ?? null} />
    </OfficePageShell>
  );
}
