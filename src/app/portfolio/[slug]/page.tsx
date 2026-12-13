import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getServerLang } from "@/lib/i18n";
import { OfficePageShell } from "@/components/public-shell";
import { ensureOfficePortfolioSeeded } from "@/lib/office-portfolio-seed";
import { TmOfficeProjectMonograph } from "@/components/tm/tm-office-project-monograph";
import type { OfficeProjectDTO } from "@/lib/office-portfolio";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await ensureOfficePortfolioSeeded();
  const [{ slug }, lang] = await Promise.all([params, getServerLang()]);
  const fa = lang === "fa";

  const project = await db.officeProject.findFirst({
    where: { slug, published: true },
  });
  if (!project) {
    return {
      title: fa ? "پروژه یافت نشد" : "Project Not Found",
    };
  }

  return {
    title: fa ? `${project.titleFa} | پرتفولیو دفتر نیله` : `${project.titleEn} | Neeleh Office`,
    description: fa ? project.summaryFa : project.summaryEn,
    alternates: { canonical: `/portfolio/${project.slug}/` },
    openGraph: project.coverImageUrl
      ? { images: [{ url: project.coverImageUrl }] }
      : undefined,
  };
}

export default async function OfficePortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureOfficePortfolioSeeded();
  const { slug } = await params;

  const project = await db.officeProject.findFirst({
    where: { slug, published: true },
  });

  if (!project) {
    notFound();
  }

  const related = await db.officeProject.findMany({
    where: {
      published: true,
      id: { not: project.id },
    },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
    take: 3,
  });

  const serialize = (p: typeof project): OfficeProjectDTO => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  });

  return (
    <OfficePageShell>
      <TmOfficeProjectMonograph
        project={serialize(project)}
        relatedProjects={related.map(serialize)}
      />
    </OfficePageShell>
  );
}
