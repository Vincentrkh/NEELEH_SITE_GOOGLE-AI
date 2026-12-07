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
    <div className="space-y-8">
      <div>
        <Link
          href="/dashboard/posts"
          className="inline-flex min-h-[44px] items-center gap-1 text-xs uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowRight className="size-3.5 rtl:-scale-x-100" />
          {lang === "fa" ? "بازگشت به مقالات" : "Back to posts"}
        </Link>
        <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mb-2">
          [{lang === "fa" ? " مقاله جدید " : " New post "}]
        </p>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em]">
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
