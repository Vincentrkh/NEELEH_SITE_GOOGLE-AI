"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Wand2,
  Loader2,
  RotateCcw,
  Languages,
  CheckCircle2,
  FileText,
  ListTree,
  Tags,
  Link2,
  AlertCircle,
  Plus,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import type {
  AiPostAction,
  AiPostInternalLink,
  AiPostLength,
  AiPostTone,
  SanitizedAiPostDraft,
} from "@/lib/domain/ai-post-schema";

type CurrentDraftInput = {
  title?: string;
  titleEn?: string;
  excerpt?: string;
  excerptEn?: string;
  content?: string;
  contentEn?: string;
  coverUrl?: string;
  readingMins?: number;
  categoryIds?: string[];
  tagIds?: string[];
};

type Props = {
  mode?: "generate" | "editor";
  postId?: string;
  currentDraft?: CurrentDraftInput;
  allowAutoSave?: boolean;
  onApplyDraft?: (draft: SanitizedAiPostDraft, action: AiPostAction) => void;
  onInsertLink?: (link: AiPostInternalLink) => void;
  onSavedPost?: (post: { id: string; slug: string; title: string }) => void;
  canUndo?: boolean;
  onUndo?: () => void;
};

export function AiPostStudioPanel({
  mode = "editor",
  postId,
  currentDraft,
  allowAutoSave = false,
  onApplyDraft,
  onInsertLink,
  onSavedPost,
  canUndo = false,
  onUndo,
}: Props) {
  const { lang } = useLang();
  const fa = lang === "fa";
  const { toast } = useToast();

  const [action, setAction] = useState<AiPostAction>(
    mode === "generate" || !currentDraft?.content?.trim() ? "draft" : "improve",
  );
  const [tone, setTone] = useState<AiPostTone>("studio");
  const [length, setLength] = useState<AiPostLength>("standard");
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<{ text: string; code?: string } | null>(null);
  const [lastInfo, setLastInfo] = useState<string | null>(null);
  const [suggestedLinks, setSuggestedLinks] = useState<AiPostInternalLink[]>([]);

  const actions: Array<{
    key: AiPostAction;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> =
    mode === "generate"
      ? [
          {
            key: "draft",
            label: fa ? "تولید مقاله کامل" : "Full Article Draft",
            icon: FileText,
          },
          {
            key: "outline",
            label: fa ? "طراحی سرفصل و ساختار" : "Editorial Outline",
            icon: ListTree,
          },
        ]
      : [
          {
            key: "draft",
            label: fa ? "پیش‌نویس کامل" : "Full Draft",
            icon: FileText,
          },
          {
            key: "outline",
            label: fa ? "ساختار و سرفصل" : "Outline",
            icon: ListTree,
          },
          {
            key: "improve",
            label: fa ? "بهبود و بسط متن" : "Polish & Expand",
            icon: Wand2,
          },
          {
            key: "translate",
            label: fa ? "ترجمه دوزبانه" : "Translate FA ↔ EN",
            icon: Languages,
          },
          {
            key: "meta_taxonomy",
            label: fa ? "سئو، تگ و لینک داخلی" : "Meta, Tags & Links",
            icon: Tags,
          },
        ];

  const presetsByAction: Record<AiPostAction, Array<{ label: string; text: string }>> = {
    draft: [
      {
        label: fa ? "استاندارد BIM در فاز ۲ معماری" : "BIM Phase-2 Standards",
        text: fa
          ? "راهنمای عملی استانداردسازی مدل BIM در نقشه‌های فاز ۲ معماری، مدیریت LOD، چک‌لیست تحویل شیت‌ها و خطاهای رایج دفاتر مهندسی"
          : "Practical guide to standardizing BIM models for Phase-2 architectural construction drawings, LOD governance, and QA checklists.",
      },
      {
        label: fa ? "هوش مصنوعی در کانسپت و رندرینگ" : "AI Concept & Rendering",
        text: fa
          ? "نقش ابزارهای هوش مصنوعی در ایده‌پردازی کانسپت، خلق متریال و ارائه سریع به کارفرما در استودیوهای معماری معاصر"
          : "How contemporary architecture studios integrate AI tools for concept exploration, material studies, and rapid client presentations.",
      },
      {
        label: fa ? "مقایسه Rhino و Revit در طراحی نما" : "Rhino vs Revit Facades",
        text: fa
          ? "مقایسه تخصصی جریان کار Rhino + Grasshopper در برابر Revit برای طراحی و مستندسازی نمای پارامتریک پروژه‌های تجاری و مسکونی"
          : "Technical comparison of Rhino + Grasshopper vs Revit workflows for designing and documenting complex facades.",
      },
    ],
    outline: [
      {
        label: fa ? "ساختار مقاله تحلیلی تحول دفتر معماری" : "Studio Transformation Outline",
        text: fa
          ? "ساختار مقاله گام‌به‌گام درباره انتقال دفتر معماری از CAD سنتی به جریان کار یکپارچه BIM"
          : "Step-by-step editorial outline on migrating an architecture practice from legacy CAD to integrated BIM.",
      },
      {
        label: fa ? "چارچوب راهنمای شیت‌بندی و ارائه" : "Presentation Boards Guide",
        text: fa
          ? "چارچوب ۵ بخشی برای نگارش مقاله درباره اصول تایپوگرافی، دیاگرام‌سازی و شیت‌بندی حرفه‌ای در مسابقات معماری"
          : "Five-part article framework covering architectural diagramming, hierarchy, and competition board presentation.",
      },
    ],
    improve: [
      {
        label: fa ? "افزایش عمق فنی و مثال‌های اجرایی" : "Deepen technical rigor",
        text: fa
          ? "متن فعلی را با اصطلاحات دقیق معماری/BIM بازنویسی کن، یک مثال عملی از پروژه اجرایی اضافه کن و بخش جمع‌بندی بولت‌دار بساز."
          : "Refine the current draft with precise architectural/BIM terminology, add a practical studio example, and conclude with actionable takeaways.",
      },
      {
        label: fa ? "روان‌سازی، تیتربندی و خوانایی" : "Improve readability & H2 flow",
        text: fa
          ? "ساختار زیرعنوان‌های H2 و پاراگراف‌ها را بازآرایی کن تا ریتم مطالعه روان‌تر شود و یک نقل‌قول کلیدی به متن اضافه کن."
          : "Restructure headings and paragraphs for crisp editorial pacing and add an insightful studio blockquote.",
      },
    ],
    translate: [
      {
        label: fa ? "ترجمه و هم‌ترازسازی کامل نسخه انگلیسی" : "Generate complete English edition",
        text: fa
          ? "عنوان، خلاصه و کل متن فارسی مقاله را با حفظ ساختار Markdown به انگلیسی تخصصی معماری ترجمه کن."
          : "Translate and localize the full Persian article, excerpt, and title into natural technical architectural English.",
      },
      {
        label: fa ? "ترجمه از انگلیسی به فارسی روان" : "Translate English → Persian",
        text: fa
          ? "محتوای انگلیسی مقاله را با لحن فنی و روان به فارسی ترجمه و هم‌تراز کن."
          : "Translate the English draft cleanly into natural technical Persian while keeping Markdown structure.",
      },
    ],
    meta_taxonomy: [
      {
        label: fa ? "استخراج خلاصه سئو، زمان مطالعه، تگ و لینک" : "Auto-tag, summarize & link",
        text: fa
          ? "بر اساس متن مقاله، عنوان و خلاصه جذاب بساز، دسته‌بندی و برچسب‌های مناسب را انتخاب کن و لینک داخلی به دوره‌های مرتبط پیشنهاد بده."
          : "Optimize title and excerpt for SEO cards, select matching categories and tags, calculate reading time, and suggest internal course links.",
      },
    ],
  };

  async function runAi(autoSave: boolean) {
    const cleanPrompt = prompt.trim();
    const hasDraft = Boolean(
      currentDraft?.content?.trim() ||
        currentDraft?.contentEn?.trim() ||
        currentDraft?.title?.trim(),
    );

    if ((action === "draft" || action === "outline") && cleanPrompt.length < 4) {
      toast({
        title: fa ? "موضوع یا دستور کوتاه است" : "Topic required",
        description: fa
          ? "لطفاً موضوع مقاله یا دستور نگارش را وارد کنید."
          : "Please enter an article topic or writing brief.",
        variant: "destructive",
      });
      return;
    }

    if (
      (action === "improve" || action === "translate" || action === "meta_taxonomy") &&
      !hasDraft &&
      cleanPrompt.length < 4 &&
      !postId
    ) {
      toast({
        title: fa ? "متن یا دستوری وارد نشده" : "Draft or instruction needed",
        description: fa
          ? "ابتدا عنوان/متن مقاله را بنویسید یا یک دستور وارد کنید."
          : "Write a title/body first or enter an instruction.",
        variant: "destructive",
      });
      return;
    }

    setBusy(true);
    setErrorMsg(null);
    setLastInfo(null);

    try {
      const res = await fetch("/api/dashboard/posts/ai/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          prompt: cleanPrompt,
          postId,
          tone,
          length,
          autoSave,
          lang,
          currentDraft,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        code?: string;
        draft?: SanitizedAiPostDraft;
        savedPost?: { id: string; slug: string; title: string };
        model?: string;
      };

      if (!res.ok || !data.draft) {
        const msg =
          data.error ??
          (fa ? "پاسخ معتبر از سرویس هوش مصنوعی دریافت نشد." : "Invalid AI response.");
        setErrorMsg({ text: msg, code: data.code });
        toast({
          title: fa ? "خطا در پردازش هوش مصنوعی" : "AI request failed",
          description: msg,
          variant: "destructive",
        });
        return;
      }

      setSuggestedLinks(data.draft.internalLinks ?? []);

      if (data.savedPost && onSavedPost) {
        toast({
          title: fa ? "پیش‌نویس مقاله با هوش مصنوعی ساخته شد" : "AI article draft saved",
          description: data.savedPost.title,
        });
        setLastInfo(
          fa
            ? `با مدل ${data.model ?? "هوش مصنوعی"} به عنوان پیش‌نویس ذخیره شد.`
            : `Saved as draft using ${data.model ?? "AI"}.`,
        );
        onSavedPost(data.savedPost);
        return;
      }

      if (onApplyDraft) {
        onApplyDraft(data.draft, action);
        toast({
          title:
            action === "meta_taxonomy"
              ? fa
                ? "متا، دسته‌بندی و تگ‌ها اعمال شد"
                : "Metadata & taxonomy applied"
              : action === "translate"
                ? fa
                  ? "ترجمه دوزبانه در فرم اعمال شد"
                  : "Bilingual translation applied"
                : fa
                  ? "خروجی هوش مصنوعی در ادیتور اعمال شد"
                  : "AI draft applied to editor",
          description: data.draft.title,
        });
        setLastInfo(
          fa
            ? `اعمال شد (${data.model ?? "AI"}) — پس از بررسی، دکمه ذخیره را بزنید.`
            : `Applied (${data.model ?? "AI"}) — review and click Save.`,
        );
      }
    } catch {
      const msg = fa ? "ارتباط با سرور برقرار نشد" : "Could not reach server";
      setErrorMsg({ text: msg });
      toast({
        title: fa ? "خطای ارتباط" : "Connection error",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-border bg-card/85 p-3 sm:p-3.5 space-y-2.5 shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <span
            className="grid size-7 place-items-center rounded-md border border-border bg-secondary/70 text-foreground"
            style={{ borderColor: "color-mix(in oklab, var(--studio-accent, currentColor) 35%, transparent)" }}
          >
            <Sparkles className="size-3.5" aria-hidden />
          </span>
          <div>
            <h2 className="text-xs sm:text-sm font-semibold text-foreground">
              {mode === "generate"
                ? fa
                  ? "تولید مقاله جدید با هوش مصنوعی"
                  : "AI Article Generator"
                : fa
                  ? "استودیو نگارش و سئو مقاله (AI Editorial Studio)"
                  : "AI Editorial & SEO Studio"}
            </h2>
            <p className="text-[11px] text-muted-foreground">
              {mode === "generate"
                ? fa
                  ? "موضوع یا ایده را بنویسید تا مقاله دوزبانه، خلاصه، زمان مطالعه، دسته‌بندی و لینک‌های مرتبط با دوره‌ها ساخته شود."
                  : "Describe your topic to generate a bilingual Markdown article, summary, reading time, and taxonomy."
                : fa
                  ? "پیش‌نویس بسازید، متن را بازنویسی و بسط دهید، به انگلیسی ترجمه کنید یا تگ‌ها و لینک داخلی دوره‌ها را خودکار استخراج کنید."
                  : "Draft from scratch, polish Markdown prose, translate FA/EN, or extract SEO tags and academy internal links."}
            </p>
          </div>
        </div>

        {canUndo && onUndo && (
          <button
            type="button"
            onClick={onUndo}
            className="inline-flex h-7 min-h-0 items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-medium hover:bg-secondary transition-colors"
          >
            <RotateCcw className="size-3" aria-hidden />
            {fa ? "بازگردانی به قبل از AI" : "Undo AI changes"}
          </button>
        )}
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-border/70 pb-2">
        {actions.map((tab) => {
          const Icon = tab.icon;
          const active = action === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              disabled={busy}
              onClick={() => setAction(tab.key)}
              className={`inline-flex h-7 min-h-0 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors ${
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background/60 text-muted-foreground hover:text-foreground hover:bg-secondary/60"
              }`}
            >
              <Icon className="size-3" aria-hidden />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-1.5">
        {presetsByAction[action].map((preset) => (
          <button
            key={preset.label}
            type="button"
            disabled={busy}
            onClick={() => setPrompt(preset.text)}
            className="inline-flex min-h-[26px] items-center gap-1 rounded-md border border-border bg-secondary/35 px-2 py-0.5 text-[11px] text-muted-foreground hover:text-foreground hover:border-foreground/35 transition-colors disabled:opacity-50"
          >
            <Wand2 className="size-3" aria-hidden />
            <span>{preset.label}</span>
          </button>
        ))}
      </div>

      {/* Prompt + Tone/Length controls */}
      <div className="space-y-2">
        {(action === "draft" || action === "improve") && (
          <div className="flex flex-wrap gap-2">
            <label className="flex items-center gap-2 rounded-md border border-border bg-background/60 px-2.5 py-1 text-xs h-8">
              <span className="text-muted-foreground shrink-0">
                {fa ? "لحن نگارش:" : "Tone:"}
              </span>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as AiPostTone)}
                disabled={busy}
                className="bg-transparent text-foreground font-medium outline-none cursor-pointer"
              >
                <option value="studio">
                  {fa ? "تخصصی دفتر معماری" : "Studio / Technical"}
                </option>
                <option value="educational">
                  {fa ? "آموزشی و گام‌به‌گام" : "Practical Educational"}
                </option>
                <option value="executive">
                  {fa ? "تحلیلی و مدیریتی" : "Executive / BIM Manager"}
                </option>
              </select>
            </label>

            <label className="flex items-center gap-2 rounded-md border border-border bg-background/60 px-2.5 py-1 text-xs h-8">
              <span className="text-muted-foreground shrink-0">
                {fa ? "طول هدف:" : "Length:"}
              </span>
              <select
                value={length}
                onChange={(e) => setLength(e.target.value as AiPostLength)}
                disabled={busy}
                className="bg-transparent text-foreground font-medium outline-none cursor-pointer"
              >
                <option value="short">
                  {fa ? "کوتاه (~۶۰۰ کلمه)" : "Short (~600 words)"}
                </option>
                <option value="standard">
                  {fa ? "استاندارد (~۱۱۰۰ کلمه)" : "Standard (~1100 words)"}
                </option>
                <option value="comprehensive">
                  {fa ? "جامع (~۱۸۰۰ کلمه)" : "Comprehensive (~1800 words)"}
                </option>
              </select>
            </label>
          </div>
        )}

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={2}
          disabled={busy}
          placeholder={
            action === "draft"
              ? fa
                ? "موضوع مقاله، کلیدواژه‌ها یا زاویه نگاه موردنظر را بنویسید (مثلاً: چک‌لیست مدل‌سازی فاز ۲ در Revit برای کاهش خطاهای اجرایی)..."
                : "Describe the article topic, key points, and target readers..."
              : action === "outline"
                ? fa
                  ? "موضوع مقاله را بنویسید تا ساختار سرفصل‌ها و نکات هر بخش طراحی شود..."
                  : "Enter the topic to draft a structured H2/H3 outline..."
                : action === "improve"
                  ? fa
                    ? "دستور ویرایش بنویسید (یا خالی بگذارید تا ساختار، تیترها و بیان فنی کل متن بهینه شود)..."
                    : "Optional instruction to refine, expand, or reorganize the article..."
                  : action === "translate"
                    ? fa
                      ? "توضیح تکمیلی ترجمه (اختیاری — به صورت پیش‌فرض نسخه فارسی و انگلیسی را هم‌تراز می‌کند)..."
                      : "Optional translation note — aligns Persian and English drafts..."
                    : fa
                      ? "اختیاری: تمرکز سئو یا کلیدواژه هدف را بنویسید..."
                      : "Optional SEO focus keyword..."
          }
          className="w-full rounded-md border border-border bg-background p-2 text-xs outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/60 resize-y"
        />

        {/* Error banner */}
        {errorMsg && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-xs text-destructive">
            <div className="flex items-center gap-1.5">
              <AlertCircle className="size-3.5 shrink-0" aria-hidden />
              <span>{errorMsg.text}</span>
            </div>
            {(errorMsg.code === "CONFIG_REQUIRED" || errorMsg.code === "DISABLED") && (
              <Link
                href="/dashboard/ai-connections"
                className="underline font-medium hover:opacity-80"
              >
                {fa ? "مدیریت اتصال هوش مصنوعی" : "Open AI Connections"}
              </Link>
            )}
          </div>
        )}

        {/* Action buttons & status */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5">
            {lastInfo && (
              <>
                <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" aria-hidden />
                <span>{lastInfo}</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {onApplyDraft && (
              <button
                type="button"
                disabled={busy}
                onClick={() => runAi(false)}
                className="inline-flex h-8 min-h-0 items-center gap-1.5 rounded-md border border-border bg-secondary px-3 text-xs font-medium text-foreground hover:bg-secondary/80 transition-colors disabled:opacity-50"
              >
                {busy ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden />
                ) : (
                  <Sparkles className="size-3.5" aria-hidden />
                )}
                <span>
                  {action === "meta_taxonomy"
                    ? fa
                      ? "استخراج و اعمال متا و تگ‌ها"
                      : "Extract & apply metadata"
                    : action === "translate"
                      ? fa
                        ? "اجرای ترجمه دوزبانه"
                        : "Run bilingual translation"
                      : fa
                        ? "اعمال در ادیتور"
                        : "Apply to editor"}
                </span>
              </button>
            )}

            {allowAutoSave && (
              <button
                type="button"
                disabled={busy}
                onClick={() => runAi(true)}
                className="inline-flex h-8 min-h-0 items-center gap-1.5 rounded-md bg-foreground text-background px-3 text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {busy ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden />
                ) : (
                  <Wand2 className="size-3.5" aria-hidden />
                )}
                <span>
                  {fa
                    ? "تولید و ذخیره پیش‌نویس در مقالات"
                    : "Generate & save draft post"}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grounded Internal Links suggestions */}
      {suggestedLinks.length > 0 && (
        <div className="border-t border-border/70 pt-2.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Link2 className="size-3.5" aria-hidden />
            <span>
              {fa
                ? "پیشنهاد لینک داخلی به دوره‌ها و مقالات واقعی آکادمی:"
                : "Suggested internal academy links:"}
            </span>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {suggestedLinks.map((lnk) => (
              <div
                key={lnk.url}
                className="flex items-center justify-between gap-2 rounded-md border border-border bg-background/70 px-2.5 py-1.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-medium truncate text-foreground">{lnk.title}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {lnk.reason || lnk.url}
                  </p>
                </div>
                {onInsertLink ? (
                  <button
                    type="button"
                    onClick={() => onInsertLink(lnk)}
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-border px-2 py-0.5 text-[11px] hover:bg-secondary transition-colors"
                  >
                    <Plus className="size-3" aria-hidden />
                    {fa ? "درج در متن" : "Insert"}
                  </button>
                ) : (
                  <span dir="ltr" className="text-[10px] font-mono text-muted-foreground shrink-0">
                    {lnk.url}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
