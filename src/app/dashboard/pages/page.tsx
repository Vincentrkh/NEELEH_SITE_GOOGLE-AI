import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { localeNumber, localeDate, pageStatusLabel } from "@/lib/format";
import { dict, getServerLang } from "@/lib/i18n";
import { Plus, ExternalLink, FileEdit, Eye, EyeOff } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPagesPage() {
  const user = await getCurrentUser();
  const lang = await getServerLang();
  const isAdmin = !!user?.roles.includes("ADMIN");
  if (!isAdmin && !user?.permissions.includes("page.manage")) {
    return <div className="p-8 text-center text-muted-foreground">{lang === "fa" ? "دسترسی مجاز نیست" : "Access denied"}</div>;
  }
  const canCreate = isAdmin || user?.permissions.includes("page.manage");
  const t = dict[lang].dashboard;

  const pages = await db.staticPage.findMany({
    orderBy: [{ showInMenu: "desc" }, { sortOrder: "asc" }],
    include: { _count: { select: { children: true } } },
  });

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap border-b border-border pb-2">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {t.pagesEyebrow}
          </p>
          <div className="flex flex-wrap items-baseline gap-2">
            <h1 className="text-base sm:text-lg font-medium tracking-[-0.02em]">
              {t.pagesTitle}
            </h1>
            <span className="text-[11px] text-muted-foreground">
              {t.pagesSummary.replace("{count}", localeNumber(lang, pages.length))}
            </span>
          </div>
        </div>
        {canCreate && (
          <Link
            href="/dashboard/pages/new"
            className="flex h-7 min-h-0 items-center gap-1.5 bg-foreground text-background rounded-md px-2.5 text-xs font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="size-3.5" />
            {t.pagesNew}
          </Link>
        )}
      </div>

      {pages.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center">
          <FileEdit className="size-6 mx-auto text-muted-foreground mb-2" />
          <p className="text-xs text-muted-foreground mb-3">
            {t.pagesEmpty}
          </p>
          {canCreate && (
            <Link
              href="/dashboard/pages/new"
              className="inline-flex h-7 min-h-0 items-center gap-1.5 bg-foreground text-background rounded-md px-3 text-xs font-medium hover:opacity-90 transition-opacity"
            >
              <Plus className="size-3.5" />
              {t.pagesCreateFirst}
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="hidden md:grid grid-cols-12 gap-2 border-b border-border bg-secondary/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            <div className="col-span-5">{t.pagesColTitle}</div>
            <div className="col-span-2">{t.pagesColSlug}</div>
            <div className="col-span-2 text-center">{t.menusColVisible}</div>
            <div className="col-span-2">{t.pagesColDate}</div>
            <div className="col-span-1 text-center">{t.pagesColStatus}</div>
          </div>
          <ul className="divide-y divide-border">
            {pages.map((p) => (
              <li
                key={p.id}
                className="grid grid-cols-12 gap-2 items-center px-3 py-1.5 hover:bg-secondary/20 transition-colors"
              >
                <div className="col-span-12 md:col-span-5 min-w-0">
                  <Link
                    href={`/dashboard/pages/${p.id}`}
                    className="block text-xs font-medium truncate hover:text-foreground transition-colors"
                  >
                    <bdi>{lang === "en" ? p.titleEn || p.title : p.title}</bdi>
                  </Link>
                </div>
                <div className="hidden md:block md:col-span-2 text-xs text-muted-foreground truncate" dir="ltr">
                  <bdi>{p.slug}</bdi>
                </div>
                <div className="hidden md:flex md:col-span-2 justify-center">
                  {p.showInMenu ? (
                    <Eye className="size-3.5 text-emerald-600" />
                  ) : (
                    <EyeOff className="size-3.5 text-muted-foreground" />
                  )}
                </div>
                <div className="hidden md:block md:col-span-2 text-xs text-muted-foreground tabular-nums">
                  {localeDate(lang, p.updatedAt)}
                </div>
                <div className="col-span-12 md:col-span-1 flex items-center justify-center md:justify-end gap-1.5">
                  <span className={`text-[11px] font-medium ${p.status === "PUBLISHED" ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}>
                    {pageStatusLabel(lang, p.status)}
                  </span>
                  {p.status === "PUBLISHED" && (
                    <a
                      href={`/page/${p.slug}`}
                      target="_blank"
                      className="flex size-6 items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={t.pagesActionView}
                    >
                      <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
