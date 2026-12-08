import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { redirect } from "next/navigation";
import { PostEditor } from "@/components/post-editor";

export const dynamic = "force-dynamic";

export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<{ ai?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user?.permissions.includes("post.create")) {
    redirect("/dashboard/posts");
  }
  const lang = await getServerLang();
  const sp = await searchParams;
  const defaultAiOpen = sp?.ai === "1" || sp?.ai === "true";

  const [categories, tags] = await Promise.all([
    db.category.findMany({ select: { id: true, name: true, nameEn: true, slug: true }, orderBy: { name: "asc" } }),
    db.tag.findMany({ select: { id: true, name: true, nameEn: true, slug: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-3">
      <div>
        <Link
          href="/dashboard/posts"
          className="inline-flex h-7 min-h-0 items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors mb-1"
        >
          <ArrowRight className="size-3 rtl:-scale-x-100" />
          {lang === "fa" ? "بازگشت به مقالات" : "Back to posts"}
        </Link>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
          [{lang === "fa" ? " مقاله جدید " : " New post "}]
        </p>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
          {lang === "fa" ? "نوشتن مقاله" : "Write a post"}
        </h1>
      </div>

      <PostEditor
        categories={categories}
        tags={tags}
        defaultAiOpen={defaultAiOpen}
      />
    </div>
  );
}
