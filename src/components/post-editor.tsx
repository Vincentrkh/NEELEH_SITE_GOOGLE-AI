"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import { AiPostStudioPanel } from "@/components/ai-post-studio-panel";
import {
  estimateReadingMinutes,
  type AiPostAction,
  type AiPostInternalLink,
  type SanitizedAiPostDraft,
} from "@/lib/domain/ai-post-schema";
import {
  Loader2,
  Save,
  Eye,
  EyeOff,
  Sparkles,
  Languages,
  Clock,
  ChevronUp,
} from "lucide-react";

export type Category = { id: string; name: string; nameEn?: string | null; slug: string };
export type Tag = { id: string; name: string; nameEn?: string | null; slug: string };

export type PostData = {
  id?: string;
  title: string;
  titleEn?: string;
  excerpt: string;
  excerptEn?: string;
  content: string;
  contentEn?: string;
  coverUrl: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  featured: boolean;
  readingMins: number;
  categoryIds: string[];
  tagIds: string[];
};

const EMPTY: PostData = {
  title: "",
  titleEn: "",
  excerpt: "",
  excerptEn: "",
  content: "",
  contentEn: "",
  coverUrl: "",
  status: "DRAFT",
  featured: false,
  readingMins: 0,
  categoryIds: [],
  tagIds: [],
};

export function PostEditor({
  initial,
  categories,
  tags,
  defaultAiOpen = false,
}: {
  initial?: PostData;
  categories: Category[];
  tags: Tag[];
  defaultAiOpen?: boolean;
}) {
  const router = useRouter();
  const { lang } = useLang();
  const fa = lang === "fa";
  const { toast } = useToast();
  const [data, setData] = useState<PostData>({ ...EMPTY, ...initial });
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [editLang, setEditLang] = useState<"fa" | "en">("fa");
  const [aiOpen, setAiOpen] = useState(defaultAiOpen);
  const [undoSnapshot, setUndoSnapshot] = useState<PostData | null>(null);

  const isEdit = !!data.id;

  function update<K extends keyof PostData>(key: K, value: PostData[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  function toggleCategory(id: string) {
    setData((d) => ({
      ...d,
      categoryIds: d.categoryIds.includes(id)
        ? d.categoryIds.filter((x) => x !== id)
        : [...d.categoryIds, id],
    }));
  }

  function toggleTag(id: string) {
    setData((d) => ({
      ...d,
      tagIds: d.tagIds.includes(id)
        ? d.tagIds.filter((x) => x !== id)
        : [...d.tagIds, id],
    }));
  }

  function handleApplyAiDraft(draft: SanitizedAiPostDraft, appliedAction: AiPostAction) {
    setUndoSnapshot(data);
    setData((prev) => {
      if (appliedAction === "meta_taxonomy") {
        return {
          ...prev,
          title: draft.title || prev.title,
          titleEn: draft.titleEn || prev.titleEn,
          excerpt: draft.excerpt || prev.excerpt,
          excerptEn: draft.excerptEn || prev.excerptEn,
          readingMins: draft.readingMins || prev.readingMins,
          categoryIds:
            draft.suggestedCategoryIds.length > 0
              ? draft.suggestedCategoryIds
              : prev.categoryIds,
          tagIds:
            draft.suggestedTagIds.length > 0 ? draft.suggestedTagIds : prev.tagIds,
          coverUrl: prev.coverUrl || draft.coverUrl,
        };
      }

      if (appliedAction === "translate") {
        return {
          ...prev,
          title: draft.title || prev.title,
          titleEn: draft.titleEn || prev.titleEn,
          excerpt: draft.excerpt || prev.excerpt,
          excerptEn: draft.excerptEn || prev.excerptEn,
          content: draft.content || prev.content,
          contentEn: draft.contentEn || prev.contentEn,
          readingMins: draft.readingMins || prev.readingMins,
        };
      }

      return {
        ...prev,
        title: draft.title || prev.title,
        titleEn: draft.titleEn || prev.titleEn,
        excerpt: draft.excerpt || prev.excerpt,
        excerptEn: draft.excerptEn || prev.excerptEn,
        content: draft.content || prev.content,
        contentEn: draft.contentEn || prev.contentEn,
        readingMins: draft.readingMins || prev.readingMins,
        coverUrl: prev.coverUrl || draft.coverUrl,
        categoryIds:
          draft.suggestedCategoryIds.length > 0
            ? draft.suggestedCategoryIds
            : prev.categoryIds,
        tagIds:
          draft.suggestedTagIds.length > 0 ? draft.suggestedTagIds : prev.tagIds,
      };
    });
  }

  function handleInsertInternalLink(link: AiPostInternalLink) {
    const md = `\n\n> **${fa ? "مرتبط در آکادمی نیله:" : "Related on Neeleh Academy:"}** [${link.title}](${link.url})${link.reason ? ` — ${link.reason}` : ""}`;
    if (editLang === "en") {
      update("contentEn", `${data.contentEn ?? ""}${md}`.trimStart());
    } else {
      update("content", `${data.content}${md}`.trimStart());
    }
    toast({
      title: fa ? "لینک به متن اضافه شد" : "Link inserted into content",
      description: link.title,
    });
  }

  function handleUndoAi() {
    if (!undoSnapshot) return;
    setData(undoSnapshot);
    setUndoSnapshot(null);
    toast({
      title: fa ? "تغییرات هوش مصنوعی بازگردانی شد" : "AI edits reverted",
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!data.title.trim()) {
      toast({
        title: fa ? "خطا" : "Error",
        description: fa ? "عنوان مقاله الزامی است" : "Post title is required",
        variant: "destructive",
      });
      return;
    }
    setBusy(true);
    try {
      const url = isEdit
        ? `/api/dashboard/posts/${data.id}/`
        : "/api/dashboard/posts/";
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          title: data.title.trim(),
          titleEn: data.titleEn?.trim() ?? "",
          excerptEn: data.excerptEn ?? "",
          contentEn: data.contentEn ?? "",
        }),
      });
      const result = (await res.json()) as { error?: string; post?: { id: string } };
      if (!res.ok) {
        toast({
          title: fa ? "خطا" : "Error",
          description: result.error,
          variant: "destructive",
        });
        return;
      }
      toast({
        title: isEdit
          ? fa
            ? "مقاله به‌روزرسانی شد"
            : "Post updated"
          : fa
            ? "مقاله ساخته شد"
            : "Post created",
        description: data.title,
      });
      router.push("/dashboard/posts");
      router.refresh();
    } catch {
      toast({
        title: fa ? "خطا" : "Error",
        description: fa ? "ارتباط برقرار نشد" : "Connection failed",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  const activeTitle = editLang === "en" ? data.titleEn ?? "" : data.title;
  const activeExcerpt = editLang === "en" ? data.excerptEn ?? "" : data.excerpt;
  const activeContent = editLang === "en" ? data.contentEn ?? "" : data.content;
  const hasEnglish = Boolean(data.titleEn?.trim() || data.contentEn?.trim());

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Top Studio Controls: Language Toggle + AI Assistant Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-secondary/25 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <Languages className="size-4 text-muted-foreground me-1" aria-hidden />
          <button
            type="button"
            onClick={() => setEditLang("fa")}
            className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors ${
              editLang === "fa"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            فارسی (اصلی)
          </button>
          <button
            type="button"
            onClick={() => setEditLang("en")}
            className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors inline-flex items-center gap-1.5 ${
              editLang === "en"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            <span>English</span>
            {hasEnglish && (
              <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setAiOpen((v) => !v)}
          className={`inline-flex min-h-[36px] items-center gap-2 rounded-md border px-3.5 text-xs font-medium transition-colors ${
            aiOpen
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-card text-foreground hover:bg-secondary/60"
          }`}
        >
          {aiOpen ? (
            <ChevronUp className="size-3.5" aria-hidden />
          ) : (
            <Sparkles className="size-3.5" aria-hidden />
          )}
          <span>
            {aiOpen
              ? fa
                ? "بستن دستیار هوش مصنوعی"
                : "Hide AI Studio"
              : fa
                ? "دستیار هوشمند نگارش (AI)"
                : "Open AI Editorial Studio"}
          </span>
        </button>
      </div>

      {/* Collapsible AI Editorial Studio */}
      {aiOpen && (
        <AiPostStudioPanel
          mode="editor"
          postId={data.id}
          currentDraft={{
            title: data.title,
            titleEn: data.titleEn,
            excerpt: data.excerpt,
            excerptEn: data.excerptEn,
            content: data.content,
            contentEn: data.contentEn,
            coverUrl: data.coverUrl,
            readingMins: data.readingMins,
            categoryIds: data.categoryIds,
            tagIds: data.tagIds,
          }}
          onApplyDraft={handleApplyAiDraft}
          onInsertLink={handleInsertInternalLink}
          canUndo={Boolean(undoSnapshot)}
          onUndo={handleUndoAi}
        />
      )}

      {/* Header with title + actions */}
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="space-y-3">
          <input
            type="text"
            dir={editLang === "en" ? "ltr" : "rtl"}
            value={activeTitle}
            onChange={(e) =>
              update(editLang === "en" ? "titleEn" : "title", e.target.value)
            }
            placeholder={
              editLang === "en" ? "English article title..." : "عنوان مقاله..."
            }
            required={editLang === "fa"}
            className="w-full bg-transparent border-b border-border py-3 text-2xl font-medium outline-none focus:border-foreground transition-colors min-h-[44px]"
          />
          <input
            type="text"
            dir={editLang === "en" ? "ltr" : "rtl"}
            value={activeExcerpt}
            onChange={(e) =>
              update(editLang === "en" ? "excerptEn" : "excerpt", e.target.value)
            }
            placeholder={
              editLang === "en"
                ? "Short English summary (for article cards)..."
                : "خلاصه کوتاه (برای کارت مقاله)..."
            }
            className="w-full bg-transparent border-b border-border py-2 text-sm text-muted-foreground outline-none focus:border-foreground transition-colors min-h-[44px]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <select
            value={data.status}
            onChange={(e) => update("status", e.target.value as PostData["status"])}
            className="bg-card border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-foreground transition-colors min-h-[44px]"
          >
            <option value="DRAFT">{fa ? "پیش‌نویس" : "Draft"}</option>
            <option value="PUBLISHED">{fa ? "منتشر شده" : "Published"}</option>
            <option value="ARCHIVED">{fa ? "بایگانی" : "Archived"}</option>
          </select>
          <button
            type="button"
            onClick={() => update("featured", !data.featured)}
            className={`flex min-h-[44px] items-center gap-2 px-3 rounded-md border transition-colors ${
              data.featured
                ? "border-foreground bg-secondary"
                : "border-border hover:bg-secondary/40"
            }`}
          >
            <Eye className="size-4" />
            <span className="text-sm flex-1 text-start">
              {data.featured
                ? fa
                  ? "برجسته ✓"
                  : "Featured ✓"
                : fa
                  ? "برجسته؟"
                  : "Featured?"}
            </span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        {/* Content editor */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
              {editLang === "en"
                ? "English Content (Markdown)"
                : "محتوای مقاله (Markdown)"}
            </label>
            <button
              type="button"
              onClick={() => setPreview(!preview)}
              className="flex min-h-[36px] items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              {preview ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
              {preview
                ? fa
                  ? "ویرایش"
                  : "Edit"
                : fa
                  ? "پیش‌نمایش"
                  : "Preview"}
            </button>
          </div>
          {preview ? (
            <div
              dir={editLang === "en" ? "ltr" : "rtl"}
              className="min-h-[400px] rounded-md border border-border bg-card p-4 prose prose-sm max-w-none"
            >
              {activeContent.split("\n\n").map((p, i) => {
                const t = p.trim();
                if (!t) return null;
                if (t.startsWith("## "))
                  return (
                    <h2 key={i} className="text-xl font-medium mt-6 mb-3">
                      {t.slice(3)}
                    </h2>
                  );
                if (t.startsWith("# "))
                  return (
                    <h1 key={i} className="text-2xl font-medium mt-6 mb-3">
                      {t.slice(2)}
                    </h1>
                  );
                if (t.startsWith("> "))
                  return (
                    <blockquote
                      key={i}
                      className="border-s-4 border-foreground/30 ps-4 italic text-muted-foreground my-4"
                    >
                      {t.slice(2)}
                    </blockquote>
                  );
                if (t.startsWith("- ") || t.startsWith("* ")) {
                  const items = t
                    .split("\n")
                    .filter((l) => l.startsWith("- ") || l.startsWith("* "));
                  return (
                    <ul key={i} className="list-disc ps-5 my-4 space-y-1">
                      {items.map((it, j) => (
                        <li key={j} className="text-sm leading-7">
                          {it.slice(2)}
                        </li>
                      ))}
                    </ul>
                  );
                }
                return (
                  <p key={i} className="text-sm leading-7 mb-3">
                    {t}
                  </p>
                );
              })}
              {!activeContent && (
                <p className="text-muted-foreground text-sm">
                  {fa ? "محتوایی برای پیش‌نمایش نیست." : "Nothing to preview yet."}
                </p>
              )}
            </div>
          ) : (
            <textarea
              value={activeContent}
              onChange={(e) =>
                update(editLang === "en" ? "contentEn" : "content", e.target.value)
              }
              rows={20}
              placeholder={
                editLang === "en"
                  ? "# Title\n\n## Section\n\nMarkdown paragraphs...\n\n- Bullet item\n\n> Studio quote"
                  : "عنوان با # شروع می‌شود\n\nزیرعنوان با ## \n\nمتن پاراگراف...\n\n- آیتم لیست\n- آیتم دیگر\n\n> نقل قول"
              }
              className="w-full bg-card border border-border rounded-md p-4 text-sm font-mono outline-none focus:border-foreground transition-colors resize-y min-h-[400px]"
              dir={editLang === "en" ? "ltr" : "rtl"}
            />
          )}
        </div>

        {/* Sidebar: cover, reading, categories, tags */}
        <div className="space-y-5">
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-muted-foreground mb-2">
              {fa ? "تصویر کاور (URL)" : "Cover Image (URL)"}
            </label>
            <input
              type="text"
              value={data.coverUrl}
              onChange={(e) => update("coverUrl", e.target.value)}
              dir="ltr"
              placeholder="/uploads/image.jpg"
              className="w-full bg-transparent border-b border-border py-2 text-sm outline-none focus:border-foreground transition-colors min-h-[44px] text-start"
            />
            {data.coverUrl && (
              <div className="mt-2 h-24 rounded-md overflow-hidden border border-border bg-secondary/40">
                <img src={data.coverUrl} alt="" className="size-full object-cover" />
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs uppercase tracking-[0.14em] text-muted-foreground">
                {fa ? "زمان مطالعه (دقیقه)" : "Reading time (mins)"}
              </label>
              <button
                type="button"
                onClick={() =>
                  update("readingMins", estimateReadingMinutes(data.content || data.contentEn || ""))
                }
                className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                title={fa ? "محاسبه خودکار از متن" : "Estimate from text"}
              >
                <Clock className="size-3" aria-hidden />
                {fa ? "محاسبه" : "Estimate"}
              </button>
            </div>
            <input
              type="number"
              value={data.readingMins}
              onChange={(e) => update("readingMins", Number(e.target.value) || 0)}
              dir="ltr"
              className="w-full bg-transparent border-b border-border py-2 text-sm tabular-nums outline-none focus:border-foreground transition-colors min-h-[44px]"
            />
          </div>

          {categories.length > 0 && (
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-muted-foreground mb-2">
                {fa ? "دسته‌بندی‌ها" : "Categories"}
              </label>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCategory(c.id)}
                    className={`flex min-h-[36px] w-full items-center gap-2 px-2 py-1 rounded text-sm transition-colors ${
                      data.categoryIds.includes(c.id)
                        ? "bg-secondary"
                        : "hover:bg-secondary/40"
                    }`}
                  >
                    <span className="size-3 rounded border border-border flex items-center justify-center">
                      {data.categoryIds.includes(c.id) && (
                        <span className="size-1.5 bg-foreground rounded-full" />
                      )}
                    </span>
                    {editLang === "en" && c.nameEn ? c.nameEn : c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tags.length > 0 && (
            <div>
              <label className="block text-xs uppercase tracking-[0.14em] text-muted-foreground mb-2">
                {fa ? "برچسب‌ها" : "Tags"}
              </label>
              <div className="flex flex-wrap gap-1">
                {tags.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTag(t.id)}
                    className={`text-xs px-2 py-1 rounded border transition-colors ${
                      data.tagIds.includes(t.id)
                        ? "border-foreground bg-secondary"
                        : "border-border hover:bg-secondary/40"
                    }`}
                  >
                    #{editLang === "en" && t.nameEn ? t.nameEn : t.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3 sticky bottom-4 z-10 bg-background/80 backdrop-blur py-3 -mx-2 px-2 rounded">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex min-h-[44px] items-center px-5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          {fa ? "انصراف" : "Cancel"}
        </button>
        <button
          type="submit"
          disabled={busy}
          className="flex min-h-[48px] items-center gap-2 bg-foreground text-background rounded-md px-6 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {isEdit
            ? fa
              ? "ذخیره تغییرات"
              : "Save changes"
            : fa
              ? "ساخت مقاله"
              : "Create post"}
        </button>
      </div>
    </form>
  );
}
