import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { ensureOfficePortfolioSeeded } from "@/lib/office-portfolio-seed";
import { PortfolioAdmin } from "@/components/portfolio-admin";
import type { OfficeProjectDTO } from "@/lib/office-portfolio";

export const dynamic = "force-dynamic";

export default async function DashboardPortfolioPage() {
  const [user, lang] = await Promise.all([getCurrentUser(), getServerLang()]);
  const fa = lang === "fa";

  const isStaff = Boolean(
    user && (user.roles.includes("ADMIN") || user.roles.includes("EDITOR")),
  );
  if (!isStaff) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        {fa ? "دسترسی مجاز نیست" : "Access denied"}
      </div>
    );
  }

  await ensureOfficePortfolioSeeded();

  const projects = await db.officeProject.findMany({
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { updatedAt: "desc" }],
  });

  const serialized: OfficeProjectDTO[] = projects.map((p) => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
          {fa ? "پنل دفتر معماری نیله · پرتفولیو" : "NEELEH OFFICE · PORTFOLIO"}
        </p>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
          {fa ? "مدیریت پرتفولیو و پروژه‌های دفتر" : "Office Portfolio & Case Studies"}
        </h1>
        <p className="mt-0.5 text-xs text-muted-foreground max-w-2xl">
          {fa
            ? "افزودن، ویرایش و انتشار پروژه‌های معماری، مدل‌های BIM، پوسته‌های پارامتریک و دستاوردهای مهندسی برای نمایش در سایت دفتر نیله."
            : "Create, edit, and publish architectural commissions, BIM LOD 350 models, parametric facades, and engineering case studies for Neeleh Office."}
        </p>
      </div>

      <PortfolioAdmin initialProjects={serialized} />
    </div>
  );
}
