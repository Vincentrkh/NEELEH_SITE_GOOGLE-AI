import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getServerLang } from "@/lib/i18n";
import { redirect } from "next/navigation";
import { PageEditor } from "@/components/page-editor";

export const dynamic = "force-dynamic";

export default async function NewPagePage() {
  const user = await getCurrentUser();
  if (!user?.permissions.includes("page.manage")) {
    redirect("/dashboard/pages");
  }
  const lang = await getServerLang();

  return (
    <div className="space-y-3">
      <div>
        <Link
          href="/dashboard/pages"
          className="inline-flex h-7 min-h-0 items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors mb-1"
        >
          <ArrowRight className="size-3 rtl:-scale-x-100" />
          {lang === "fa" ? "بازگشت به صفحات" : "Back to pages"}
        </Link>
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-0.5">
          [{lang === "fa" ? " صفحه جدید " : " New page "}]
        </p>
        <h1 className="text-lg sm:text-xl font-medium tracking-[-0.025em]">
          {lang === "fa" ? "ساخت صفحه ساکن" : "Create a static page"}
        </h1>
      </div>
      <PageEditor />
    </div>
  );
}
