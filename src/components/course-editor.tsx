"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { StudioSessionManager } from "@/components/studio-session-manager";
import { AiCourseStudioPanel } from "@/components/ai-course-studio-panel";
import { COURSE_SVG_LIBRARY, type SanitizedAiCourseDraft } from "@/lib/domain/ai-course-schema";
import type { CourseEnrollmentMetrics } from "@/lib/domain/course-stats";
import { localeNumber, localePrice, regStatusLabel } from "@/lib/format";
import {
  Loader2,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Save,
  X,
  Users,
  CheckCircle2,
  Clock,
  ExternalLink,
  Languages,
} from "lucide-react";

/**
 * ویرایشگر کامل دوره — شامل همگام‌سازی خودکار آمار با ثبت‌نام‌ها،
 * فیلدهای دوزبانه (FA/EN)، زمان‌بندی سانس، سرفصل‌ها و دستیار هوش مصنوعی.
 */

export type Section = {
  id?: string;
  title: string;
  items: string[];
};

export type CourseData = {
  id?: string;
  title: string;
  titleEn: string;
  tier: "BEGINNER" | "INTERMEDIATE" | "PRO";
  category: string;
  categoryEn: string;
  description: string;
  descriptionEn: string;
  about: string;
  aboutEn: string;
  tags: string[];
  tagsEn: string[];
  outputs: string[];
  outputsEn: string[];
  prereqs: string;
  prereqsEn: string;
  tools: string;
  durationHrs: number;
  sessionDurationHrs: number;
  sessionsPerWeek: number;
  price: number;
  capacity: number;
  regStatus: "OPEN" | "FULL" | "CLOSED";
  featured: boolean;
  published: boolean;
  bannerUrl: string;
  sortOrder: number;
  sections: Section[];
  metrics?: CourseEnrollmentMetrics;
};

const EMPTY_COURSE: CourseData = {
  title: "",
  titleEn: "",
  tier: "BEGINNER",
  category: "",
  categoryEn: "",
  description: "",
  descriptionEn: "",
  about: "",
  aboutEn: "",
  tags: [],
  tagsEn: [],
  outputs: [],
  outputsEn: [],
  prereqs: "",
  prereqsEn: "",
  tools: "",
  durationHrs: 24,
  sessionDurationHrs: 2,
  sessionsPerWeek: 2,
  price: 0,
  capacity: 12,
  regStatus: "OPEN",
  featured: false,
  published: true,
  bannerUrl: "/images/courses/autocad-phase2.svg",
  sortOrder: 0,
  sections: [{ title: "", items: [""] }],
};

export function CourseEditor({ initial }: { initial?: CourseData }) {
  const router = useRouter();
  const { toast } = useToast();
  const [data, setData] = useState<CourseData>(
    initial
      ? {
          ...EMPTY_COURSE,
          ...initial,
          titleEn: initial.titleEn ?? "",
          categoryEn: initial.categoryEn ?? "",
          descriptionEn: initial.descriptionEn ?? "",
          aboutEn: initial.aboutEn ?? "",
          tagsEn: initial.tagsEn ?? [],
          outputsEn: initial.outputsEn ?? [],
          prereqsEn: initial.prereqsEn ?? "",
          tools: initial.tools ?? "",
          sessionDurationHrs: initial.sessionDurationHrs ?? 2,
          sessionsPerWeek: initial.sessionsPerWeek ?? 2,
        }
      : EMPTY_COURSE,
  );
  const [undoSnapshot, setUndoSnapshot] = useState<CourseData | null>(null);
  const [busy, setBusy] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [tagEnInput, setTagEnInput] = useState("");
  const [openSection, setOpenSection] = useState<number | null>(0);
  const [showEnglish, setShowEnglish] = useState(false);

  const isEdit = !!data.id;

  function update<K extends keyof CourseData>(key: K, value: CourseData[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  function applyAiDraft(draft: SanitizedAiCourseDraft) {
    setUndoSnapshot(data);
    setData((prev) => ({
      ...prev,
      title: draft.title,
      titleEn: draft.titleEn,
      tier: draft.tier,
      category: draft.category,
      categoryEn: draft.categoryEn,
      description: draft.description,
      descriptionEn: draft.descriptionEn,
      about: draft.about,
      aboutEn: draft.aboutEn,
      tags: draft.tags,
      tagsEn: draft.tagsEn,
      outputs: draft.outputs,
      outputsEn: draft.outputsEn,
      prereqs: draft.prereqs,
      prereqsEn: draft.prereqsEn,
      tools: draft.tools,
      durationHrs: draft.durationHrs,
      sessionDurationHrs: draft.sessionDurationHrs,
      sessionsPerWeek: draft.sessionsPerWeek,
      price: draft.price,
      capacity: draft.capacity,
      bannerUrl: draft.bannerUrl || prev.bannerUrl,
      sections:
        draft.sections.length > 0
          ? draft.sections.map((s) => ({ title: s.title, items: s.items }))
          : prev.sections,
    }));
    setOpenSection(0);
  }

  // ── Tags ──
  function addTag() {
    const t = tagInput.trim();
    if (!t || data.tags.includes(t)) return;
    update("tags", [...data.tags, t]);
    setTagInput("");
  }
  function removeTag(t: string) {
    update("tags", data.tags.filter((x) => x !== t));
  }
  function addTagEn() {
    const t = tagEnInput.trim();
    if (!t || data.tagsEn.includes(t)) return;
    update("tagsEn", [...data.tagsEn, t]);
    setTagEnInput("");
  }
  function removeTagEn(t: string) {
    update("tagsEn", data.tagsEn.filter((x) => x !== t));
  }

  // ── Outputs (multiline) ──
  function addOutput() {
    update("outputs", [...data.outputs, ""]);
  }
  function updateOutput(i: number, v: string) {
    const next = [...data.outputs];
    next[i] = v;
    update("outputs", next);
  }
  function removeOutput(i: number) {
    update("outputs", data.outputs.filter((_, j) => j !== i));
  }

  function addOutputEn() {
    update("outputsEn", [...data.outputsEn, ""]);
  }
  function updateOutputEn(i: number, v: string) {
    const next = [...data.outputsEn];
    next[i] = v;
    update("outputsEn", next);
  }
  function removeOutputEn(i: number) {
    update("outputsEn", data.outputsEn.filter((_, j) => j !== i));
  }

  // ── Sections ──
  function addSection() {
    update("sections", [...data.sections, { title: "", items: [""] }]);
    setOpenSection(data.sections.length);
  }
  function updateSectionTitle(i: number, title: string) {
    const next = [...data.sections];
    next[i] = { ...next[i], title };
    update("sections", next);
  }
  function addSectionItem(si: number) {
    const next = [...data.sections];
    next[si] = { ...next[si], items: [...next[si].items, ""] };
    update("sections", next);
  }
  function updateSectionItem(si: number, ii: number, v: string) {
    const next = [...data.sections];
    const items = [...next[si].items];
    items[ii] = v;
    next[si] = { ...next[si], items };
    update("sections", next);
  }
  function removeSectionItem(si: number, ii: number) {
    const next = [...data.sections];
    next[si] = { ...next[si], items: next[si].items.filter((_, j) => j !== ii) };
    update("sections", next);
  }
  function removeSection(si: number) {
    update("sections", data.sections.filter((_, j) => j !== si));
    if (openSection === si) setOpenSection(null);
  }
  function moveSection(si: number, dir: -1 | 1) {
    const target = si + dir;
    if (target < 0 || target >= data.sections.length) return;
    const next = [...data.sections];
    [next[si], next[target]] = [next[target], next[si]];
    update("sections", next);
    setOpenSection(target);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!data.title.trim()) {
      toast({ title: "خطا", description: "عنوان دوره الزامی است", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      const payload = {
        ...data,
        outputs: data.outputs.filter((o) => o.trim()),
        outputsEn: data.outputsEn.filter((o) => o.trim()),
        sections: data.sections
          .filter((s) => s.title.trim())
          .map((s) => ({
            ...(s.id ? { id: s.id } : {}),
            title: s.title.trim(),
            items: s.items.filter((i) => i.trim()),
          })),
      };
      const url = isEdit
        ? `/api/dashboard/courses/${data.id}`
        : "/api/dashboard/courses";
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await res.json()) as { error?: string; course?: { id: string; slug: string } };
      if (!res.ok) {
        toast({ title: "خطا", description: result.error ?? "ذخیره نشد", variant: "destructive" });
        return;
      }
      toast({
        title: isEdit ? "دوره به‌روزرسانی و همگام‌سازی شد" : "دوره ساخته شد",
        description: data.title,
      });
      router.push("/dashboard/courses");
      router.refresh();
    } catch {
      toast({ title: "خطا", description: "ارتباط برقرار نشد", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {/* Live synchronized enrollment telemetry card */}
      {isEdit && data.id && data.metrics && (
        <section className="rounded-lg border border-border bg-card p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                همگام‌سازی خودکار با بخش ثبت‌نام‌ها
              </p>
              <h2 className="text-xs font-medium mt-0.5">
                آمار زنده ظرفیت و وضعیت این دوره: {regStatusLabel("fa", data.metrics.derivedRegStatus)}
              </h2>
            </div>
            <Link
              href={`/dashboard/registrations?courseId=${data.id}`}
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border px-2.5 text-[11px] font-medium hover:bg-secondary transition-colors"
            >
              <span>مشاهده ثبت‌نام‌های این دوره</span>
              <ExternalLink className="size-3" aria-hidden />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <div className="rounded border border-border/80 bg-secondary/25 p-2">
              <div className="flex items-center gap-1 text-[10.5px] text-muted-foreground">
                <Users className="size-3" aria-hidden />
                <span>ثبت‌نام فعال</span>
              </div>
              <div className="text-sm font-medium tabular-nums mt-0.5">
                {localeNumber("fa", data.metrics.activeCount)} / {localeNumber("fa", data.capacity)}
              </div>
            </div>
            <div className="rounded border border-border/80 bg-secondary/25 p-2">
              <div className="flex items-center gap-1 text-[10.5px] text-muted-foreground">
                <CheckCircle2 className="size-3 text-emerald-600" aria-hidden />
                <span>تایید شده</span>
              </div>
              <div className="text-sm font-medium tabular-nums mt-0.5">
                {localeNumber("fa", data.metrics.confirmedCount)}
              </div>
            </div>
            <div className="rounded border border-border/80 bg-secondary/25 p-2">
              <div className="flex items-center gap-1 text-[10.5px] text-muted-foreground">
                <Clock className="size-3 text-amber-600" aria-hidden />
                <span>در انتظار تایید</span>
              </div>
              <div className="text-sm font-medium tabular-nums mt-0.5">
                {localeNumber("fa", data.metrics.pendingCount)}
              </div>
            </div>
            <div className="rounded border border-border/80 bg-secondary/25 p-2">
              <div className="text-[10.5px] text-muted-foreground">صندلی باقیمانده</div>
              <div className="text-sm font-medium tabular-nums mt-0.5 text-emerald-700 dark:text-emerald-400">
                {localeNumber("fa", Math.max(0, data.capacity - data.metrics.activeCount))}
              </div>
            </div>
            <div className="rounded border border-border/80 bg-secondary/25 p-2">
              <div className="text-[10.5px] text-muted-foreground">درآمد وصول‌شده</div>
              <div className="text-xs font-medium tabular-nums mt-0.5">
                {data.metrics.paidRevenue > 0
                  ? localePrice("fa", data.metrics.paidRevenue)
                  : "۰ تومان"}
              </div>
            </div>
          </div>
          <p className="text-[10.5px] text-muted-foreground">
            با تغییر ظرفیت دوره یا تایید/لغو ثبت‌نام در جدول ثبت‌نام‌ها، وضعیت «ثبت‌نام فعال / تکمیل ظرفیت» و نمایش کارت‌های سایت به‌صورت خودکار به‌روزرسانی می‌شود.
          </p>
        </section>
      )}

      {/* AI Course Architect Panel */}
      <AiCourseStudioPanel
        mode={isEdit ? "edit" : "generate"}
        courseId={data.id}
        currentDraft={{
          title: data.title,
          titleEn: data.titleEn,
          tier: data.tier,
          category: data.category,
          categoryEn: data.categoryEn,
          description: data.description,
          descriptionEn: data.descriptionEn,
          about: data.about,
          aboutEn: data.aboutEn,
          tags: data.tags,
          tagsEn: data.tagsEn,
          outputs: data.outputs,
          outputsEn: data.outputsEn,
          prereqs: data.prereqs,
          prereqsEn: data.prereqsEn,
          tools: data.tools,
          durationHrs: data.durationHrs,
          sessionDurationHrs: data.sessionDurationHrs,
          sessionsPerWeek: data.sessionsPerWeek,
          price: data.price,
          capacity: data.capacity,
          bannerUrl: data.bannerUrl,
          sections: data.sections.map((s) => ({ title: s.title, items: s.items })),
        }}
        allowAutoSave={false}
        onApplyDraft={applyAiDraft}
        canUndo={Boolean(undoSnapshot)}
        onUndo={() => {
          if (undoSnapshot) {
            setData(undoSnapshot);
            setUndoSnapshot(null);
          }
        }}
      />

      {/* Section: Basic info */}
      <fieldset className="space-y-2.5 rounded-lg border border-border bg-card p-3 sm:p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <legend className="px-1.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            اطلاعات پایه
          </legend>
          <button
            type="button"
            onClick={() => setShowEnglish((v) => !v)}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border px-2 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <Languages className="size-3" aria-hidden />
            <span>{showEnglish ? "بستن فیلدهای انگلیسی" : "نمایش/ویرایش نسخه انگلیسی (EN)"}</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="عنوان دوره *">
            <Input
              value={data.title}
              onChange={(v) => update("title", v)}
              placeholder="مثلاً: مسترفصل نقشه‌کشی فاز ۲ با AutoCAD"
              required
            />
          </Field>
          <Field label="دسته‌بندی">
            <Input
              value={data.category}
              onChange={(v) => update("category", v)}
              placeholder="مثلاً: نقشه‌کشی و فاز دو"
            />
          </Field>
        </div>

        {showEnglish && (
          <div className="grid gap-3 sm:grid-cols-2 rounded-md border border-dashed border-border p-2.5 bg-secondary/15">
            <Field label="English Title">
              <Input
                value={data.titleEn}
                onChange={(v) => update("titleEn", v)}
                placeholder="e.g. Phase-2 Construction Documentation with AutoCAD"
                dir="ltr"
              />
            </Field>
            <Field label="English Category">
              <Input
                value={data.categoryEn}
                onChange={(v) => update("categoryEn", v)}
                placeholder="e.g. Phase-2 CAD"
                dir="ltr"
              />
            </Field>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="سطح دوره">
            <Select
              value={data.tier}
              onChange={(v) => update("tier", v as CourseData["tier"])}
              options={[
                { value: "BEGINNER", label: "مبتدی (Foundation)" },
                { value: "INTERMEDIATE", label: "متوسط (Intermediate)" },
                { value: "PRO", label: "حرفه‌ای (Advanced)" },
              ]}
            />
          </Field>
          <Field label="وضعیت ثبت‌نام (OPEN/FULL خودکار با ظرفیت همگام می‌شود)">
            <Select
              value={data.regStatus}
              onChange={(v) => update("regStatus", v as CourseData["regStatus"])}
              options={[
                { value: "OPEN", label: "خودکار (فعال تا تکمیل ظرفیت)" },
                { value: "FULL", label: "تکمیل ظرفیت" },
                { value: "CLOSED", label: "بستن دستی ثبت‌نام" },
              ]}
            />
          </Field>
        </div>

        <Field label="توضیح کوتاه (برای کارت دوره)">
          <Textarea
            value={data.description}
            onChange={(v) => update("description", v)}
            rows={2}
            placeholder="یک جمله کوتاه که دوره را معرفی می‌کند"
          />
        </Field>

        {showEnglish && (
          <Field label="English Short Description">
            <Textarea
              value={data.descriptionEn}
              onChange={(v) => update("descriptionEn", v)}
              rows={2}
              placeholder="Concise one-sentence summary for the English card"
              dir="ltr"
            />
          </Field>
        )}

        <Field label="درباره دوره (چالش و راه‌حل)">
          <Textarea
            value={data.about}
            onChange={(v) => update("about", v)}
            rows={4}
            placeholder="چرا این دوره مهم است و چه چیزی را حل می‌کند؟"
          />
        </Field>

        {showEnglish && (
          <Field label="English About Copy">
            <Textarea
              value={data.aboutEn}
              onChange={(v) => update("aboutEn", v)}
              rows={4}
              placeholder="Detailed overview and problem/solution narrative in English"
              dir="ltr"
            />
          </Field>
        )}

        {/* Tags */}
        <Field label="برچسب‌ها">
            <div className="flex flex-wrap gap-1.5 mb-1.5">
              {data.tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 rounded border border-border px-1.5 py-0.5 text-[11px]"
                >
                  {t}
                  <button
                    type="button"
                    onClick={() => removeTag(t)}
                    className="text-muted-foreground hover:text-foreground size-4 flex items-center justify-center"
                    aria-label={`حذف ${t}`}
                  >
                    <X className="size-2.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="مثلاً: پروژه‌محور، حضوری"
                className="flex-1 bg-transparent border-b border-border py-1 text-xs outline-none focus:border-foreground transition-colors"
              />
              <button
                type="button"
                onClick={addTag}
                className="flex h-7 items-center gap-1 rounded border border-border px-2.5 text-[11px] hover:bg-secondary transition-colors"
              >
                <Plus className="size-3" />
                افزودن
              </button>
            </div>
          </Field>

          {showEnglish && (
            <Field label="English Tags">
              <div className="flex flex-wrap gap-1.5 mb-1.5">
                {data.tagsEn.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded border border-border px-1.5 py-0.5 text-[11px]"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => removeTagEn(t)}
                      className="text-muted-foreground hover:text-foreground size-4 flex items-center justify-center"
                      aria-label={`Remove ${t}`}
                    >
                      <X className="size-2.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={tagEnInput}
                  onChange={(e) => setTagEnInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTagEn();
                    }
                  }}
                  placeholder="e.g. Project-Based, BIM"
                  className="flex-1 bg-transparent border-b border-border py-1 text-xs outline-none focus:border-foreground transition-colors"
                />
                <button
                  type="button"
                  onClick={addTagEn}
                  className="flex h-7 items-center gap-1 rounded border border-border px-2.5 text-[11px] hover:bg-secondary transition-colors"
                >
                  <Plus className="size-3" />
                  Add
                </button>
              </div>
            </Field>
          )}
      </fieldset>

      {/* Section: Logistics */}
      <fieldset className="space-y-2.5 rounded-lg border border-border bg-card p-3 sm:p-3.5">
        <legend className="px-1.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          جزئیات ظرفیت، زمان‌بندی و نمایش
        </legend>
        <div className="grid gap-2.5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          <Field label="ساعات دوره">
            <NumberInput value={data.durationHrs} onChange={(v) => update("durationHrs", v)} />
          </Field>
          <Field label="مدت جلسه (ساعت)">
            <NumberInput
              value={data.sessionDurationHrs}
              onChange={(v) => update("sessionDurationHrs", Math.max(1, v))}
            />
          </Field>
          <Field label="جلسه در هفته">
            <NumberInput
              value={data.sessionsPerWeek}
              onChange={(v) => update("sessionsPerWeek", Math.max(1, Math.min(6, v)))}
            />
          </Field>
          <Field label="ظرفیت (نفر)">
            <NumberInput value={data.capacity} onChange={(v) => update("capacity", Math.max(1, v))} />
          </Field>
          <Field label="ترتیب نمایش">
            <NumberInput value={data.sortOrder} onChange={(v) => update("sortOrder", v)} />
          </Field>
          <Field label="قیمت (تومان)">
            <NumberInput
              value={data.price}
              onChange={(v) => update("price", v)}
              className="w-full max-w-[155px]"
            />
          </Field>
        </div>

        <Field label="نرم‌افزارها و ابزارهای کلیدی">
          <Input
            value={data.tools}
            onChange={(v) => update("tools", v)}
            placeholder="مثلاً: Autodesk Revit 2025, Navisworks, Enscape"
            dir="ltr"
          />
        </Field>

        <Field label="پیش‌نیازها">
          <Textarea
            value={data.prereqs}
            onChange={(v) => update("prereqs", v)}
            rows={2}
            placeholder="مثلاً: آشنایی با اتوکد مقدماتی"
          />
        </Field>

        {showEnglish && (
          <Field label="English Prerequisites">
            <Textarea
              value={data.prereqsEn}
              onChange={(v) => update("prereqsEn", v)}
              rows={2}
              placeholder="e.g. Basic familiarity with CAD drafting"
              dir="ltr"
            />
          </Field>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="آدرس کاور SVG / تصویر">
            <Input
              value={data.bannerUrl}
              onChange={(v) => update("bannerUrl", v)}
              placeholder="/images/courses/autocad-phase2.svg"
              dir="ltr"
            />
          </Field>
          <Field label="انتخاب سریع کاور SVG انیمیشن">
            <Select
              value={
                (COURSE_SVG_LIBRARY as readonly string[]).includes(data.bannerUrl)
                  ? data.bannerUrl
                  : ""
              }
              onChange={(v) => {
                if (v) update("bannerUrl", v);
              }}
              options={[
                { value: "", label: "انتخاب کاور پیش‌فرض..." },
                ...COURSE_SVG_LIBRARY.map((svg) => ({
                  value: svg,
                  label: svg.replace("/images/courses/", ""),
                })),
              ]}
            />
          </Field>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Toggle
            label="دوره برجسته (نمایش در صفحه اصلی)"
            value={data.featured}
            onChange={(v) => update("featured", v)}
          />
          <Toggle
            label="منتشر شده (قابل مشاهده در سایت)"
            value={data.published}
            onChange={(v) => update("published", v)}
          />
        </div>
      </fieldset>

      {/* Section: Outputs */}
      <fieldset className="space-y-2 rounded-lg border border-border bg-card p-3 sm:p-3.5">
        <legend className="px-1.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          خروجی‌های دوره
        </legend>
        {data.outputs.map((o, i) => (
          <div key={i} className="flex gap-2 items-center">
            <span className="text-[11px] text-muted-foreground tabular-nums">{i + 1}.</span>
            <input
              type="text"
              value={o}
              onChange={(e) => updateOutput(i, e.target.value)}
              placeholder="مثلاً: پکیج کامل فاز ۲ یک ساختمان مسکونی"
              className="flex-1 bg-transparent border-b border-border py-1 text-xs outline-none focus:border-foreground transition-colors"
            />
            <button
              type="button"
              onClick={() => removeOutput(i)}
              className="flex size-7 items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
              aria-label="حذف"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addOutput}
          className="flex h-7 items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <Plus className="size-3.5" />
          افزودن خروجی
        </button>

        {showEnglish && (
          <div className="pt-2.5 mt-2.5 border-t border-border space-y-1.5">
            <div className="text-[11px] text-muted-foreground">English Course Outputs</div>
            {data.outputsEn.map((o, i) => (
              <div key={i} className="flex gap-2 items-center">
                <span className="text-[11px] text-muted-foreground tabular-nums">{i + 1}.</span>
                <input
                  type="text"
                  dir="ltr"
                  value={o}
                  onChange={(e) => updateOutputEn(i, e.target.value)}
                  placeholder="English deliverable item"
                  className="flex-1 bg-transparent border-b border-border py-1 text-xs outline-none focus:border-foreground transition-colors"
                />
                <button
                  type="button"
                  onClick={() => removeOutputEn(i)}
                  className="flex size-7 items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                  aria-label="Remove"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addOutputEn}
              className="flex h-7 items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <Plus className="size-3.5" />
              Add English Output
            </button>
          </div>
        )}
      </fieldset>

      {/* Section: Sections */}
      <fieldset className="space-y-2 rounded-lg border border-border bg-card p-3 sm:p-3.5">
        <legend className="px-1.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          سرفصل‌های دوره
        </legend>
        {data.sections.map((s, si) => {
          const open = openSection === si;
          return (
            <div key={si} className="rounded-md border border-border bg-background/50">
              {/* Section header */}
              <div className="flex items-center gap-1.5 p-2">
                <button
                  type="button"
                  onClick={() => setOpenSection(open ? null : si)}
                  className="flex size-7 items-center justify-center text-muted-foreground hover:text-foreground"
                  aria-label={open ? "جمع کردن" : "باز کردن"}
                >
                  {open ? <ChevronDown className="size-3.5" /> : <ChevronUp className="size-3.5 rotate-90" />}
                </button>
                <input
                  type="text"
                  value={s.title}
                  onChange={(e) => updateSectionTitle(si, e.target.value)}
                  placeholder={`فصل ${si + 1} — عنوان`}
                  className="flex-1 bg-transparent border-b border-border py-1 text-xs font-medium outline-none focus:border-foreground transition-colors"
                />
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => moveSection(si, -1)}
                    disabled={si === 0}
                    className="flex size-7 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
                    aria-label="بالا"
                  >
                    <ChevronUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(si, 1)}
                    disabled={si === data.sections.length - 1}
                    className="flex size-7 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
                    aria-label="پایین"
                  >
                    <ChevronDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSection(si)}
                    className="flex size-7 items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                    aria-label="حذف فصل"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
              {/* Items list */}
              {open && (
                <div className="px-2.5 pb-2.5 space-y-1.5">
                  {s.items.map((item, ii) => (
                    <div key={ii} className="flex gap-2 items-center">
                      <span className="text-[11px] text-muted-foreground">—</span>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => updateSectionItem(si, ii, e.target.value)}
                        placeholder={`سرفصل ${ii + 1}`}
                        className="flex-1 bg-transparent border-b border-border py-1 text-xs outline-none focus:border-foreground transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => removeSectionItem(si, ii)}
                        className="flex size-7 items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                        aria-label="حذف"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addSectionItem(si)}
                    className="flex h-7 items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Plus className="size-3" />
                    افزودن سرفصل
                  </button>
                </div>
              )}
            </div>
          );
        })}
        <button
          type="button"
          onClick={addSection}
          className="flex h-7 items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <Plus className="size-3.5" />
          افزودن فصل جدید
        </button>
      </fieldset>

      {isEdit && data.id && (
        <StudioSessionManager
          courseId={data.id}
          sessionDurationHrs={data.sessionDurationHrs || 2}
        />
      )}

      {/* Submit */}
      <div className="flex items-center justify-end gap-2 sticky bottom-3 z-10">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-8 items-center px-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          انصراف
        </button>
        <button
          type="submit"
          disabled={busy}
          className="flex h-8 items-center gap-1.5 bg-foreground text-background rounded-md px-4 text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {busy ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Save className="size-3.5" />
          )}
          {isEdit ? "ذخیره و همگام‌سازی" : "ساخت دوره"}
        </button>
      </div>
    </form>
  );
}

// ─── Reusable form controls ───

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] text-muted-foreground mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}

function Input({
  value,
  onChange,
  placeholder,
  required,
  dir,
  className = "w-full",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  dir?: "ltr" | "rtl";
  className?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      dir={dir}
      className={`${className} bg-background border border-border rounded-md px-2 py-1 text-xs outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/60 h-8 min-h-0`}
    />
  );
}

function Textarea({
  value,
  onChange,
  rows = 3,
  placeholder,
  dir,
}: {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
  dir?: "ltr" | "rtl";
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      placeholder={placeholder}
      dir={dir}
      className="w-full bg-background border border-border rounded-md px-2 py-1.5 text-xs outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/60 resize-y min-h-[34px]"
    />
  );
}

function NumberInput({
  value,
  onChange,
  className = "w-20",
}: {
  value: number;
  onChange: (v: number) => void;
  className?: string;
}) {
  return (
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(Number(e.target.value) || 0)}
      className={`${className} bg-background border border-border rounded-md px-2 py-1 text-xs tabular-nums outline-none focus:border-foreground transition-colors h-8 min-h-0`}
      dir="ltr"
    />
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full max-w-xs bg-background border border-border rounded-md px-2 py-1 text-xs outline-none focus:border-foreground transition-colors h-8 min-h-0"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className="flex min-h-[34px] items-center gap-2.5 px-2.5 py-1 text-start hover:bg-secondary/40 rounded-md transition-colors"
    >
      <span
        className={`relative inline-block w-9 h-4.5 rounded-full transition-colors ${
          value ? "bg-foreground" : "bg-border"
        }`}
      >
        <span
          className={`absolute top-0.5 size-3.5 rounded-full bg-background transition-transform ${
            value ? "translate-x-0.5 rtl:-translate-x-[1rem] translate-x-[1rem]" : "translate-x-0.5 rtl:-translate-x-0.5"
          }`}
        />
      </span>
      <span className="text-xs flex-1">{label}</span>
    </button>
  );
}
