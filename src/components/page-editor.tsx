"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, Eye, EyeOff } from "lucide-react";

export type PageData = {
  id?: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  status: "DRAFT" | "PUBLISHED";
  showInMenu: boolean;
  sortOrder: number;
};

const EMPTY: PageData = {
  title: "",
  slug: "",
  content: "",
  excerpt: "",
  status: "DRAFT",
  showInMenu: false,
  sortOrder: 0,
};

export function PageEditor({ initial }: { initial?: PageData }) {
  const router = useRouter();
  const { toast } = useToast();
  const [data, setData] = useState<PageData>(initial ?? EMPTY);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const isEdit = !!data.id;

  function update<K extends keyof PageData>(key: K, value: PageData[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!data.title.trim()) {
      toast({ title: "خطا", description: "عنوان الزامی است", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      const url = isEdit ? `/api/dashboard/pages/${data.id}` : "/api/dashboard/pages";
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, title: data.title.trim() }),
      });
      const result = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast({ title: "خطا", description: result.error, variant: "destructive" });
        return;
      }
      toast({ title: isEdit ? "صفحه به‌روزرسانی شد" : "صفحه ساخته شد" });
      router.push("/dashboard/pages");
      router.refresh();
    } catch {
      toast({ title: "خطا", description: "ارتباط برقرار نشد", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          {isEdit ? "ویرایش صفحه ایستا" : "ایجاد صفحه ایستا"}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex h-7 items-center px-2.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            انصراف
          </button>
          <button
            type="submit"
            disabled={busy}
            className="flex h-7 items-center gap-1.5 bg-foreground text-background rounded-md px-3 text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {busy ? <Loader2 className="size-3 animate-spin" /> : <Save className="size-3" />}
            {isEdit ? "ذخیره تغییرات" : "ساخت صفحه"}
          </button>
        </div>
      </div>

      <div className="grid gap-2.5 lg:grid-cols-[1fr_220px] items-start">
        <div className="space-y-2">
          <div className="grid sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={data.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="عنوان صفحه..."
              className="w-full bg-transparent border-b border-border py-1 text-base font-medium outline-none focus:border-foreground transition-colors"
            />
            <input
              type="text"
              value={data.slug}
              onChange={(e) => update("slug", e.target.value)}
              placeholder="slug (اختیاری — خودکار)"
              dir="ltr"
              className="w-full bg-transparent border-b border-border py-1 text-xs text-muted-foreground outline-none focus:border-foreground transition-colors text-start"
            />
          </div>
          <input
            type="text"
            value={data.excerpt}
            onChange={(e) => update("excerpt", e.target.value)}
            placeholder="خلاصه کوتاه (اختیاری)..."
            className="w-full bg-transparent border-b border-border py-1 text-xs text-muted-foreground outline-none focus:border-foreground transition-colors"
          />

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                محتوای صفحه (Markdown)
              </label>
              <button
                type="button"
                onClick={() => setPreview(!preview)}
                className="flex h-6 items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {preview ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                {preview ? "ویرایش" : "پیش‌نمایش"}
              </button>
            </div>
            {preview ? (
              <div className="min-h-[250px] max-h-[420px] overflow-y-auto rounded-md border border-border bg-card p-3 prose prose-sm max-w-none">
                {data.content.split("\n\n").map((p, i) => {
                  const t = p.trim();
                  if (!t) return null;
                  if (t.startsWith("## ")) return <h2 key={i} className="text-base font-medium mt-3 mb-1.5">{t.slice(3)}</h2>;
                  if (t.startsWith("# ")) return <h1 key={i} className="text-lg font-medium mt-3 mb-1.5">{t.slice(2)}</h1>;
                  if (t.startsWith("> ")) return <blockquote key={i} className="border-e-4 border-foreground/30 ps-3 italic text-muted-foreground my-2">{t.slice(2)}</blockquote>;
                  if (t.startsWith("- ") || t.startsWith("* ")) {
                    const items = t.split("\n").filter((l) => l.startsWith("- ") || l.startsWith("* "));
                    return <ul key={i} className="list-disc ps-5 my-2 space-y-0.5">{items.map((it, j) => <li key={j} className="text-xs leading-6">{it.slice(2)}</li>)}</ul>;
                  }
                  return <p key={i} className="text-xs leading-6 mb-2">{t}</p>;
                })}
                {!data.content && <p className="text-muted-foreground text-xs">محتوایی برای پیش‌نمایش نیست.</p>}
              </div>
            ) : (
              <textarea
                value={data.content}
                onChange={(e) => update("content", e.target.value)}
                rows={12}
                placeholder={"# عنوان بخش\n\nمتن پاراگراف...\n\n- آیتم لیست"}
                className="w-full bg-card border border-border rounded-md p-2.5 text-xs font-mono outline-none focus:border-foreground transition-colors resize-y min-h-[250px]"
                dir="rtl"
              />
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-2.5">
          <div>
            <label className="block text-[11px] text-muted-foreground mb-1">وضعیت انتشار</label>
            <select
              value={data.status}
              onChange={(e) => update("status", e.target.value as PageData["status"])}
              className="w-full bg-background border border-border rounded-md px-2 py-1 text-xs outline-none focus:border-foreground transition-colors h-7 min-h-0"
            >
              <option value="DRAFT">پیش‌نویس</option>
              <option value="PUBLISHED">منتشر شده</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => update("showInMenu", !data.showInMenu)}
            className={`flex h-7 items-center gap-2 px-2.5 rounded-md border transition-colors ${
              data.showInMenu
                ? "border-foreground bg-secondary"
                : "border-border hover:bg-secondary/40"
            }`}
          >
            {data.showInMenu ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
            <span className="text-xs flex-1 text-start">
              {data.showInMenu ? "در منو ✓" : "نمایش در منو؟"}
            </span>
          </button>
          <div className="flex items-center justify-between gap-2">
            <label className="text-[11px] text-muted-foreground">ترتیب:</label>
            <input
              type="number"
              value={data.sortOrder}
              onChange={(e) => update("sortOrder", Number(e.target.value) || 0)}
              dir="ltr"
              className="w-20 bg-background border border-border rounded-md px-2 py-1 text-xs tabular-nums outline-none focus:border-foreground transition-colors h-7 min-h-0"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
