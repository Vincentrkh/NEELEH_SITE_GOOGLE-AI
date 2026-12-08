"use client";

import { useState } from "react";
import { Sparkles, Wand2, Loader2, RotateCcw, Languages, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import type { SanitizedAiCourseDraft } from "@/lib/domain/ai-course-schema";

type Props = {
  mode: "generate" | "edit";
  courseId?: string;
  currentDraft?: Partial<SanitizedAiCourseDraft>;
  allowAutoSave?: boolean;
  onApplyDraft?: (draft: SanitizedAiCourseDraft) => void;
  onSavedCourse?: (course: { id: string; slug: string; title: string }) => void;
  canUndo?: boolean;
  onUndo?: () => void;
};

export function AiCourseStudioPanel({
  mode,
  courseId,
  currentDraft,
  allowAutoSave = false,
  onApplyDraft,
  onSavedCourse,
  canUndo = false,
  onUndo,
}: Props) {
  const { lang } = useLang();
  const fa = lang === "fa";
  const { toast } = useToast();
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [lastInfo, setLastInfo] = useState<string | null>(null);

  const presets =
    mode === "edit"
      ? [
          {
            label: fa ? "تکمیل سرفصل‌ها و خروجی‌ها" : "Expand syllabus & outcomes",
            text: fa
              ? "سرفصل‌های دوره را به ۵ فصل استاندارد و پروژه‌محور ارتقا بده و خروجی‌های عملی کارآموز را دقیق‌تر بنویس."
              : "Upgrade the syllabus into 5 practical studio chapters and sharpen measurable student outcomes.",
          },
          {
            label: fa ? "ترجمه و تکمیل نسخه انگلیسی" : "Translate & enrich English",
            text: fa
              ? "تمام فیلدهای انگلیسی (titleEn, categoryEn, descriptionEn, aboutEn, tagsEn, outputsEn, prereqsEn) را حرفه‌ای و تخصصی تکمیل و هم‌تراز کن."
              : "Translate and polish all English course metadata, descriptions, tags, outputs, and prerequisites.",
          },
          {
            label: fa ? "بازنویسی حرفه‌ای متن معرفی" : "Polish editorial copy",
            text: fa
              ? "توضیح کوتاه کارت و متن چالش و راه‌حل (درباره دوره) را شفاف‌تر، حرفه‌ای‌تر و متناسب با استاندارد دفتر معماری بازنویسی کن."
              : "Rewrite the short card summary and detailed about copy to be crisp, technical, and studio-grade.",
          },
        ]
      : [
          {
            label: fa ? "دوره جامع Revit BIM" : "Revit BIM Studio",
            text: fa
              ? "دوره پروژه‌محور مدلسازی اطلاعات ساختمان (Revit BIM) فاز ۲ معماری، ۴۸ ساعت، سطح متوسط، ظرفیت ۱۲ نفر"
              : "Project-based Revit BIM Phase-2 architectural documentation course, 48 hours, intermediate level, capacity 12",
          },
          {
            label: fa ? "طراحی پارامتریک Grasshopper" : "Parametric Grasshopper",
            text: fa
              ? "کارگاه تخصصی طراحی الگوریتمی نما و فرم‌یابی با Rhino و Grasshopper، ۳۶ ساعت، سطح پیشرفته، ظرفیت ۱۰ نفر"
              : "Parametric facade and algorithmic form-finding with Rhino & Grasshopper, 36 hours, advanced tier, capacity 10",
          },
          {
            label: fa ? "هوش مصنوعی در جریان کار معماری" : "AI Architecture Pipeline",
            text: fa
              ? "دوره کاربردی هوش مصنوعی در رندرینگ، کانسپت و اتوماسیون مدارک دفتر معماری، ۲۴ ساعت، سطح پیشرفته"
              : "Applied AI workflows for concept design, rendering, and architecture office documentation automation, 24 hours, advanced",
          },
        ];

  async function runAi(autoSave: boolean) {
    const cleanPrompt = prompt.trim();
    if (cleanPrompt.length < 4) {
      toast({
        title: fa ? "دستور کوتاه است" : "Instruction required",
        description: fa
          ? "لطفاً موضوع دوره یا تغییرات موردنظر را وارد کنید."
          : "Please enter a course topic or editing instruction.",
        variant: "destructive",
      });
      return;
    }

    setBusy(true);
    setLastInfo(null);
    try {
      const res = await fetch("/api/dashboard/courses/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          prompt: cleanPrompt,
          courseId,
          currentDraft,
          autoSave,
          lang,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        draft?: SanitizedAiCourseDraft;
        savedCourse?: { id: string; slug: string; title: string };
        model?: string;
      };

      if (!res.ok || !data.draft) {
        toast({
          title: fa ? "خطا در پردازش هوش مصنوعی" : "AI generation failed",
          description: data.error ?? (fa ? "پاسخ معتبر دریافت نشد" : "Invalid AI response"),
          variant: "destructive",
        });
        return;
      }

      if (data.savedCourse && onSavedCourse) {
        toast({
          title: fa ? "دوره با هوش مصنوعی ساخته و ذخیره شد" : "Course generated & saved",
          description: data.savedCourse.title,
        });
        setLastInfo(
          fa
            ? `با مدل ${data.model ?? "هوش مصنوعی"} ساخته و منتشر شد.`
            : `Created with ${data.model ?? "AI"}.`,
        );
        onSavedCourse(data.savedCourse);
        return;
      }

      if (onApplyDraft) {
        onApplyDraft(data.draft);
        toast({
          title:
            mode === "edit"
              ? fa
                ? "پیشنهاد ویرایش در فرم اعمال شد"
                : "AI edits applied to form"
              : fa
                ? "پیش‌نویس دوره با هوش مصنوعی آماده شد"
                : "AI course draft applied",
          description: data.draft.title,
        });
        setLastInfo(
          fa
            ? "تغییرات روی فیلدهای فرم اعمال شد؛ پس از بررسی، دکمه ذخیره را بزنید."
            : "Applied to form fields — review and click Save.",
        );
      }
    } catch {
      toast({
        title: fa ? "خطای ارتباط" : "Connection error",
        description: fa ? "ارتباط با سرور برقرار نشد" : "Could not reach server",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-border bg-secondary/25 p-3 sm:p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-md border border-border bg-card text-foreground">
            <Sparkles className="size-3.5" aria-hidden />
          </span>
          <div>
            <h2 className="text-xs sm:text-sm font-semibold text-foreground">
              {mode === "edit"
                ? fa
                  ? "ویرایش و تکمیل هوشمند دوره (AI Architect)"
                  : "AI Course Editor & Translator"
                : fa
                  ? "تولید دوره کامل با هوش مصنوعی"
                  : "AI Course Generator"}
            </h2>
            <p className="text-[11px] text-muted-foreground">
              {mode === "edit"
                ? fa
                  ? "دستور بدهید تا سرفصل‌ها، متن‌ها، خروجی‌ها، ظرفیت یا ترجمه انگلیسی دوره توسط هوش مصنوعی اصلاح شود."
                  : "Instruct AI to rewrite descriptions, expand syllabus chapters, or translate course metadata."
                : fa
                  ? "فقط موضوع و سطح دوره را بنویسید تا عنوان دوزبانه، توضیحات، خروجی‌ها و سرفصل‌ها ساخته شوند."
                  : "Describe the topic and level to draft complete bilingual metadata and syllabus."}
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

      {/* Quick prompt chips */}
      <div className="flex flex-wrap gap-1.5">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            disabled={busy}
            onClick={() => setPrompt(p.text)}
            className="inline-flex h-7 min-h-0 items-center gap-1 rounded-md border border-border bg-card px-2.5 text-[11px] text-muted-foreground hover:text-foreground hover:border-foreground/35 transition-colors disabled:opacity-50"
          >
            {p.label.includes("انگلیسی") || p.label.includes("English") ? (
              <Languages className="size-3" aria-hidden />
            ) : (
              <Wand2 className="size-3" aria-hidden />
            )}
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={2}
          disabled={busy}
          placeholder={
            mode === "edit"
              ? fa
                ? "مثلاً: یک فصل به سرفصل‌ها درباره همکاری تیمی BIM اضافه کن و نسخه انگلیسی را کامل کن..."
                : "e.g. Add a chapter on BIM clash detection and complete English translations..."
              : fa
                ? "مثلاً: دوره طراحی نما و مستندات اجرایی با Revit، ۴۰ ساعت، سطح متوسط، ظرفیت ۱۲ نفر..."
                : "e.g. Architectural Revit facade documentation course, 40 hours, intermediate, capacity 12..."
          }
          className="w-full rounded-md border border-border bg-background p-2 text-xs outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/60 resize-y"
        />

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
                className="inline-flex h-8 min-h-0 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium hover:bg-secondary transition-colors disabled:opacity-50"
              >
                {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
                <span>
                  {mode === "edit"
                    ? fa
                      ? "اعمال ویرایش روی فرم"
                      : "Apply edits to form"
                    : fa
                      ? "تولید و پرکردن فرم"
                      : "Draft into form"}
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
                {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Wand2 className="size-3.5" />}
                <span>
                  {mode === "edit"
                    ? fa
                      ? "ویرایش و ذخیره فوری"
                      : "Edit & save now"
                    : fa
                      ? "ساخت و ذخیره فوری دوره"
                      : "Generate & save course"}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
