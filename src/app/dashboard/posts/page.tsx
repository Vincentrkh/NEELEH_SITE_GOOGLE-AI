import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { localeNumber, localeDate, postStatusLabel } from "@/lib/format";
import { localizedPost } from "@/lib/content";
import { dict, getServerLang } from "@/lib/i18n";
import { Plus, ExternalLink, Newspaper } from "lucide-react";
import { DashboardPostsToolbar } from "@/components/dashboard-posts-toolbar";

export const dynamic = "force-dynamic";

const STATUS_BADGE: Record<string, string> = {
  DRAFT: "bg-amber-100 text-amber-800",
  PUBLISHED: "bg-emerald-100 text-emerald-800",
  ARCHIVED: "bg-zinc-200 text-zinc-600",
};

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
    <div className="space-y-3.5">
      <div className="space-y-2">
        <div className="flex items-end justify-between gap-3 flex-wrap">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
              {t.postsEyebrow}
            </p>
            <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
              {t.postsTitle}
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t.postsSummary
                .replace("{count}", localeNumber(lang, posts.length))
                .replace("{published}", localeNumber(lang, publishedCount))}
            </p>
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
              className="inline-flex h-8 min-h-0 items-center gap-1.5 bg-foreground text-background rounded-md px-3 text-xs font-medium hover:opacity-90 transition-opacity"
            >
              <Plus className="size-3.5" />
              {t.postsCreateFirst}
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="hidden md:grid grid-cols-12 gap-2.5 border-b border-border bg-secondary/40 px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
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
                className="grid grid-cols-12 gap-2.5 items-center px-3 py-2 hover:bg-secondary/20 transition-colors"
              >
                <div className="col-span-12 md:col-span-5 min-w-0">
                  <Link
                    href={`/dashboard/posts/${p.id}`}
                    className="flex h-7 min-h-0 items-center"
                  >
                    <span className="text-xs sm:text-sm font-medium truncate hover:text-foreground transition-colors">
                      <bdi>{lp.title}</bdi>
                    </span>
                  </Link>
                  {p.featured && (
                    <span className="text-[10px] text-amber-700 ms-2">{lang === "fa" ? "★ برجسته" : "★ Featured"}</span>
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
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] ${STATUS_BADGE[p.status]}`}>
                    {postStatusLabel(lang, p.status)}
                  </span>
                  {p.status === "PUBLISHED" && (
                    <a
                      href={`/blog/${p.slug}`}
                      target="_blank"
                      className="flex size-7 items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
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
