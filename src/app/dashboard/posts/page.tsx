import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { localeNumber, localeDate, postStatusLabel } from "@/lib/format";
import { localizedPost } from "@/lib/content";
import { dict, getServerLang } from "@/lib/i18n";
import { Plus, ExternalLink, Newspaper } from "lucide-react";
import { DashboardPostsToolbar } from "@/components/dashboard-posts-toolbar";

export const dynamic = "force-dynamic";

export default async function DashboardPostsPage() {
  const user = await getCurrentUser();
  const lang = await getServerLang();
  const isAdmin = !!user?.roles.includes("ADMIN");
  if (!isAdmin && !user?.permissions.includes("post.view")) {
    return <div className="p-8 text-center text-muted-foreground">{lang === "fa" ? "دسترسی مجاز نیست" : "Access denied"}</div>;
  }
  const canCreate = isAdmin || !!user?.permissions.includes("post.create");
  const t = dict[lang].dashboard;

  const [posts, publishedCount, draftCount] = await Promise.all([
    db.post.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { name: true, nameEn: true } },
        _count: { select: { comments: true } },
      },
    }),
    db.post.count({ where: { status: "PUBLISHED" } }),
    db.post.count({ where: { status: "DRAFT" } }),
  ]);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap border-b border-border pb-2">
        <div>
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {t.postsEyebrow}
          </p>
          <div className="flex flex-wrap items-baseline gap-2">
            <h1 className="text-base sm:text-lg font-medium tracking-[-0.02em]">
              {t.postsTitle}
            </h1>
            <span className="text-[11px] text-muted-foreground">
              {t.postsSummary
                .replace("{count}", localeNumber(lang, posts.length))
                .replace("{published}", localeNumber(lang, publishedCount))}
            </span>
          </div>
        </div>
        <DashboardPostsToolbar canCreate={canCreate} newLabel={t.postsNew} />
      </div>

      {posts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center">
          <Newspaper className="size-6 mx-auto text-muted-foreground mb-1.5" />
          <p className="text-xs text-muted-foreground mb-3">
            {t.postsEmpty}
          </p>
          {canCreate && (
            <Link
              href="/dashboard/posts/new"
              className="inline-flex h-7 min-h-0 items-center gap-1.5 bg-foreground text-background rounded-md px-3 text-xs font-medium hover:opacity-90 transition-opacity"
            >
              <Plus className="size-3.5" />
              {t.postsCreateFirst}
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="hidden md:grid grid-cols-12 gap-2 border-b border-border bg-secondary/40 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            <div className="col-span-5">{t.postsColTitle}</div>
            <div className="col-span-2">{lang === "fa" ? "نویسنده" : "Author"}</div>
            <div className="col-span-2">{t.postsColDate}</div>
            <div className="col-span-1 text-center">{lang === "fa" ? "نظرات" : "Comments"}</div>
            <div className="col-span-2 text-center">{t.postsColStatus}</div>
          </div>
          <ul className="divide-y divide-border">
            {posts.map((p) => {
              const lp = localizedPost(lang, p);
              return (
              <li
                key={p.id}
                className="grid grid-cols-12 gap-2 items-center px-3 py-1.5 hover:bg-secondary/20 transition-colors"
              >
                <div className="col-span-12 md:col-span-5 min-w-0 flex items-center gap-1.5">
                  <Link
                    href={`/dashboard/posts/${p.id}`}
                    className="min-w-0 flex-1 text-xs font-medium truncate hover:text-foreground transition-colors"
                  >
                    <bdi>{lp.title}</bdi>
                  </Link>
                  {p.featured && (
                    <span className="text-[10px] text-amber-700 shrink-0">{lang === "fa" ? "★" : "★"}</span>
                  )}
                </div>
                <div className="hidden md:block md:col-span-2 text-xs text-muted-foreground truncate">
                  <bdi>{lang === "en" ? (p.author?.nameEn || p.author?.name) : p.author?.name ?? "—"}</bdi>
                </div>
                <div className="hidden md:block md:col-span-2 text-xs text-muted-foreground tabular-nums">
                  {localeDate(lang, p.publishedAt ?? p.createdAt)}
                </div>
                <div className="hidden md:block md:col-span-1 text-center text-xs tabular-nums">
                  {localeNumber(lang, p._count.comments)}
                </div>
                <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-1.5">
                  <span className={`text-[11px] font-medium ${p.status === "PUBLISHED" ? "text-emerald-700 dark:text-emerald-400" : p.status === "DRAFT" ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground"}`}>
                    {postStatusLabel(lang, p.status)}
                  </span>
                  {p.status === "PUBLISHED" && (
                    <a
                      href={`/blog/${p.slug}`}
                      target="_blank"
                      className="flex size-6 items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={t.postsActionView}
                    >
                      <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
