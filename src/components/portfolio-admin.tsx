"use client";

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import { CourseSoftwareArtwork } from "@/components/course-software-svg";
import { SKIN_COOKIE } from "@/lib/skin-shared";
import {
  OFFICE_ARTWORK_KEYS,
  OFFICE_DISCIPLINES,
  OFFICE_DISCIPLINE_META,
  OFFICE_PROJECT_STATUSES,
  OFFICE_STATUS_META,
  normalizeOfficeDiscipline,
  normalizeOfficeStatus,
  parseProjectMonograph,
  type OfficeDiscipline,
  type OfficeProjectDTO,
  type OfficeProjectStatus,
} from "@/lib/office-portfolio";
import {
  Briefcase,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";

type FormState = {
  id?: string;
  titleFa: string;
  titleEn: string;
  slug: string;
  discipline: OfficeDiscipline;
  status: OfficeProjectStatus;
  clientFa: string;
  clientEn: string;
  locationFa: string;
  locationEn: string;
  year: string;
  areaSqm: string;
  lodLevel: string;
  softwareStack: string;
  artworkKey: string;
  coverImageUrl: string;
  summaryFa: string;
  summaryEn: string;
  challengeFa: string;
  challengeEn: string;
  solutionFa: string;
  solutionEn: string;
  deliverablesFa: string;
  deliverablesEn: string;
  galleryJson: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
};

function emptyForm(): FormState {
  return {
    titleFa: "",
    titleEn: "",
    slug: "",
    discipline: "BIM",
    status: "COMPLETED",
    clientFa: "",
    clientEn: "",
    locationFa: "",
    locationEn: "",
    year: "۱۴۰۴",
    areaSqm: "",
    lodLevel: "LOD 350",
    softwareStack: "Revit · Navisworks · Dynamo",
    artworkKey: "revit",
    coverImageUrl: "",
    summaryFa: "",
    summaryEn: "",
    challengeFa: "",
    challengeEn: "",
    solutionFa: "",
    solutionEn: "",
    deliverablesFa: "",
    deliverablesEn: "",
    galleryJson: "{}",
    featured: false,
    published: true,
    sortOrder: 0,
  };
}

function projectToForm(p: OfficeProjectDTO): FormState {
  return {
    id: p.id,
    titleFa: p.titleFa,
    titleEn: p.titleEn,
    slug: p.slug,
    discipline: normalizeOfficeDiscipline(p.discipline),
    status: normalizeOfficeStatus(p.status),
    clientFa: p.clientFa,
    clientEn: p.clientEn,
    locationFa: p.locationFa,
    locationEn: p.locationEn,
    year: p.year,
    areaSqm: p.areaSqm,
    lodLevel: p.lodLevel ?? "",
    softwareStack: p.softwareStack,
    artworkKey: p.artworkKey || "revit",
    coverImageUrl: p.coverImageUrl ?? "",
    summaryFa: p.summaryFa,
    summaryEn: p.summaryEn,
    challengeFa: p.challengeFa,
    challengeEn: p.challengeEn,
    solutionFa: p.solutionFa,
    solutionEn: p.solutionEn,
    deliverablesFa: p.deliverablesFa,
    deliverablesEn: p.deliverablesEn,
    galleryJson: p.galleryJson || "{}",
    featured: p.featured,
    published: p.published,
    sortOrder: p.sortOrder,
  };
}

export function PortfolioAdmin({
  initialProjects,
}: {
  initialProjects: OfficeProjectDTO[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { lang } = useLang();
  const fa = lang === "fa";

  const [projects, setProjects] = useState<OfficeProjectDTO[]>(initialProjects);
  const [search, setSearch] = useState("");
  const [disciplineFilter, setDisciplineFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (disciplineFilter && p.discipline !== disciplineFilter) return false;
      if (statusFilter && p.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.titleFa.toLowerCase().includes(q) ||
          p.titleEn.toLowerCase().includes(q) ||
          p.locationFa.toLowerCase().includes(q) ||
          p.clientFa.toLowerCase().includes(q) ||
          p.softwareStack.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [projects, search, disciplineFilter, statusFilter]);

  const stats = useMemo(() => {
    const published = projects.filter((p) => p.published).length;
    const featured = projects.filter((p) => p.featured).length;
    const completed = projects.filter((p) => p.status === "COMPLETED").length;
    return { total: projects.length, published, featured, completed };
  }, [projects]);

  function syncOfficeSkinCookie() {
    if (typeof document === "undefined") return;
    const isHttps = window.location.protocol === "https:";
    const attrs = isHttps
      ? "path=/; max-age=31536000; SameSite=None; Secure"
      : "path=/; max-age=31536000; SameSite=Lax";
    document.cookie = `${SKIN_COOKIE}=tresmares; ${attrs}`;
  }

  function openNewModal() {
    setForm(emptyForm());
    setModalOpen(true);
  }

  function openEditModal(p: OfficeProjectDTO) {
    setForm(projectToForm(p));
    setModalOpen(true);
  }

  async function uploadCover(file: File) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const isImage =
      file.type.startsWith("image/") ||
      ["jpg", "jpeg", "png", "gif", "webp", "avif", "bmp", "svg"].includes(ext);
    if (!isImage) {
      toast({
        title: fa ? "فایل نامعتبر" : "Invalid file",
        description: fa ? "لطفاً تصویر انتخاب کنید." : "Please select an image file.",
        variant: "destructive",
      });
      return;
    }
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/dashboard/files/", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        file?: { url: string };
      };
      if (!res.ok || !data.file) {
        toast({
          title: fa ? "خطا در آپلود تصویر" : "Upload failed",
          description: data.error || `HTTP ${res.status}`,
          variant: "destructive",
        });
        return;
      }
      setForm((f) => ({ ...f, coverImageUrl: data.file!.url }));
      toast({ title: fa ? "تصویر بارگذاری شد" : "Cover uploaded" });
    } catch {
      toast({
        title: fa ? "خطا در آپلود تصویر" : "Upload failed",
        description: fa ? "ارتباط با سرور برقرار نشد." : "Network error while uploading.",
        variant: "destructive",
      });
    } finally {
      setUploadingCover(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.titleFa.trim()) {
      toast({
        title: fa ? "عنوان فارسی الزامی است" : "Title is required",
        variant: "destructive",
      });
      return;
    }
    setSaving(true);
    try {
      const isEdit = Boolean(form.id);
      const url = isEdit
        ? `/api/dashboard/portfolio/${form.id}/`
        : "/api/dashboard/portfolio/";
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          lodLevel: form.lodLevel.trim() || null,
          coverImageUrl: form.coverImageUrl.trim() || null,
          sortOrder: Number(form.sortOrder) || 0,
        }),
      });
      const data = (await res.json()) as { project?: OfficeProjectDTO; error?: string };
      if (!res.ok || !data.project) {
        toast({
          title: fa ? "خطا در ذخیره پروژه" : "Failed to save",
          description: data.error,
          variant: "destructive",
        });
        return;
      }
      const saved = data.project;
      setProjects((list) =>
        isEdit ? list.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...list],
      );
      setModalOpen(false);
      toast({
        title: isEdit
          ? fa
            ? "پروژه به‌روزرسانی شد"
            : "Project updated"
          : fa
            ? "پروژه جدید ثبت شد"
            : "Project added",
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function toggleField(p: OfficeProjectDTO, field: "published" | "featured") {
    setBusyId(p.id);
    try {
      const nextVal = !p[field];
      const res = await fetch(`/api/dashboard/portfolio/${p.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextVal }),
      });
      const data = (await res.json()) as { project?: OfficeProjectDTO; error?: string };
      if (!res.ok || !data.project) {
        toast({ title: fa ? "خطا" : "Error", description: data.error, variant: "destructive" });
        return;
      }
      setProjects((list) => list.map((x) => (x.id === p.id ? data.project! : x)));
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function deleteProject(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/dashboard/portfolio/${id}/`, { method: "DELETE" });
      if (!res.ok) {
        toast({ title: fa ? "حذف نشد" : "Delete failed", variant: "destructive" });
        return;
      }
      setProjects((list) => list.filter((x) => x.id !== id));
      setConfirmDeleteId(null);
      toast({ title: fa ? "پروژه حذف شد" : "Project deleted" });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-3">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <div className="rounded-lg border border-border bg-card p-2.5">
          <div className="text-lg font-medium tabular-nums">{stats.total}</div>
          <div className="text-[11px] text-muted-foreground">
            {fa ? "کل پروژه‌های پرتفولیو" : "Total Projects"}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-2.5">
          <div className="text-lg font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
            {stats.published}
          </div>
          <div className="text-[11px] text-muted-foreground">
            {fa ? "منتشرشده در سایت دفتر" : "Published on Site"}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-2.5">
          <div className="text-lg font-medium tabular-nums text-amber-700 dark:text-amber-400">
            {stats.featured}
          </div>
          <div className="text-[11px] text-muted-foreground">
            {fa ? "منتخب صفحه اصلی دفتر" : "Featured on Office Home"}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-2.5">
          <div className="text-lg font-medium tabular-nums">{stats.completed}</div>
          <div className="text-[11px] text-muted-foreground">
            {fa ? "پروژه‌های تکمیل‌شده" : "Completed"}
          </div>
        </div>
      </div>

      {/* Action & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="relative w-48 sm:w-56">
            <Search className="size-3.5 absolute top-1/2 -translate-y-1/2 start-2.5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={fa ? "جستجو در نام، شهر یا ابزار..." : "Search projects..."}
              className="w-full bg-background border border-border rounded-md py-1 ps-8 pe-2 text-xs h-7 min-h-0 outline-none focus:border-foreground"
            />
          </div>

          <select
            value={disciplineFilter}
            onChange={(e) => setDisciplineFilter(e.target.value)}
            className="bg-background border border-border rounded-md px-2 py-1 text-xs h-7 min-h-0 outline-none focus:border-foreground"
          >
            <option value="">{fa ? "همه تخصص‌ها" : "All disciplines"}</option>
            {OFFICE_DISCIPLINES.map((d) => (
              <option key={d} value={d}>
                {fa ? OFFICE_DISCIPLINE_META[d].shortFa : OFFICE_DISCIPLINE_META[d].shortEn}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-background border border-border rounded-md px-2 py-1 text-xs h-7 min-h-0 outline-none focus:border-foreground"
          >
            <option value="">{fa ? "همه وضعیت‌ها" : "All statuses"}</option>
            {OFFICE_PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {fa ? OFFICE_STATUS_META[s].fa : OFFICE_STATUS_META[s].en}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            href="/portfolio/"
            onClick={syncOfficeSkinCookie}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="size-3.5" aria-hidden />
            <span>{fa ? "مشاهده پرتفولیو عمومی" : "Public Portfolio"}</span>
          </Link>

          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex h-7 items-center gap-1.5 rounded-md bg-foreground text-background px-2.5 text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="size-3.5" aria-hidden />
            <span>{fa ? "پروژه جدید" : "New Project"}</span>
          </button>
        </div>
      </div>

      {/* Projects Table / Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <Briefcase className="size-6 mx-auto text-muted-foreground mb-2" />
          <p className="text-xs text-muted-foreground mb-3">
            {fa ? "پروژه‌ای با این فیلتر یافت نشد." : "No portfolio projects found."}
          </p>
          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex h-7 items-center gap-1 rounded-md bg-foreground text-background px-3 text-xs font-medium cursor-pointer"
          >
            <Plus className="size-3.5" />
            <span>{fa ? "ثبت اولین پروژه" : "Create first project"}</span>
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filtered.map((p) => {
            const disc = normalizeOfficeDiscipline(p.discipline);
            const status = normalizeOfficeStatus(p.status);
            const discMeta = OFFICE_DISCIPLINE_META[disc];
            const statusMeta = OFFICE_STATUS_META[status];
            const busy = busyId === p.id;
            const confirmingDel = confirmDeleteId === p.id;

            return (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-lg border border-border bg-card overflow-hidden"
              >
                <div>
                  {/* Cover / Wireframe Preview */}
                  <div className="relative h-32 border-b border-border bg-secondary/30 overflow-hidden">
                    {p.coverImageUrl ? (
                      <img
                        src={p.coverImageUrl}
                        alt={fa ? p.titleFa : p.titleEn}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full p-3">
                        <CourseSoftwareArtwork
                          slugOrKey={p.artworkKey || "revit"}
                          compact
                          disableLinks
                          className="w-full h-full"
                        />
                      </div>
                    )}
                    <div className="absolute top-2 inset-x-2 flex items-center justify-between gap-1.5">
                      <span className="rounded bg-background/90 border border-border px-1.5 py-0.5 text-[10px] font-medium">
                        {fa ? discMeta.shortFa : discMeta.shortEn}
                      </span>
                      <span className="rounded bg-background/90 border border-border px-1.5 py-0.5 text-[10px] tabular-nums">
                        {p.year} · {fa ? statusMeta.fa : statusMeta.en}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="size-3 shrink-0" />
                        <span className="truncate">{fa ? p.locationFa : p.locationEn}</span>
                      </span>
                      {p.areaSqm && (
                        <span className="tabular-nums shrink-0">{p.areaSqm}</span>
                      )}
                    </div>

                    <h3 className="text-xs font-semibold text-foreground leading-snug line-clamp-2">
                      {fa ? p.titleFa : p.titleEn}
                    </h3>
                    <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                      {fa ? p.summaryFa : p.summaryEn}
                    </p>
                    {p.softwareStack && (
                      <p className="text-[10.5px] font-mono text-muted-foreground truncate pt-0.5" dir="ltr">
                        {p.softwareStack}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="border-t border-border px-2.5 py-1.5 bg-secondary/20 flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => toggleField(p, "published")}
                      title={p.published ? (fa ? "عدم انتشار" : "Unpublish") : fa ? "انتشار" : "Publish"}
                      className={`inline-flex h-6 items-center gap-1 rounded border px-1.5 text-[10.5px] transition-colors cursor-pointer ${
                        p.published
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                          : "border-border bg-background text-muted-foreground"
                      }`}
                    >
                      {p.published ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
                      <span>{p.published ? (fa ? "منتشر" : "Live") : fa ? "پیش‌نویس" : "Draft"}</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => toggleField(p, "featured")}
                      title={fa ? "نمایش در صفحه اصلی دفتر" : "Feature on Office Home"}
                      className={`inline-flex h-6 items-center gap-1 rounded border px-1.5 text-[10.5px] transition-colors cursor-pointer ${
                        p.featured
                          ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                          : "border-border bg-background text-muted-foreground"
                      }`}
                    >
                      <Star className={`size-3 ${p.featured ? "fill-current" : ""}`} />
                      <span>{fa ? "منتخب" : "Featured"}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    {busy && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
                    <Link
                      href={`/portfolio/${p.slug}`}
                      onClick={syncOfficeSkinCookie}
                      title={
                        parseProjectMonograph(p.galleryJson).plates.length > 0
                          ? fa
                            ? `مشاهده مونوگراف (${parseProjectMonograph(p.galleryJson).plates.length} تصویر)`
                            : `View Monograph (${parseProjectMonograph(p.galleryJson).plates.length} plates)`
                          : fa
                            ? "مشاهده صفحه پروژه"
                            : "View project page"
                      }
                      className="inline-flex size-6 items-center justify-center rounded border border-border bg-background text-foreground hover:bg-secondary transition-colors"
                    >
                      <ExternalLink className="size-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      aria-label={fa ? "ویرایش پروژه" : "Edit project"}
                      className="inline-flex size-6 items-center justify-center rounded border border-border bg-background text-foreground hover:bg-secondary transition-colors cursor-pointer"
                    >
                      <Pencil className="size-3" />
                    </button>

                    {confirmingDel ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => deleteProject(p.id)}
                          className="h-6 rounded bg-destructive px-1.5 text-[10px] font-medium text-white cursor-pointer"
                        >
                          {fa ? "حذف" : "Yes"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-6 rounded border border-border px-1.5 text-[10px] cursor-pointer"
                        >
                          {fa ? "لغو" : "No"}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(p.id)}
                        aria-label={fa ? "حذف پروژه" : "Delete project"}
                        className="inline-flex size-6 items-center justify-center rounded border border-border bg-background text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/75 backdrop-blur-sm p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={form.id ? (fa ? "ویرایش پروژه" : "Edit Project") : fa ? "پروژه جدید" : "New Project"}
        >
          <div className="w-full max-w-3xl max-h-[90svh] overflow-y-auto rounded-lg border border-border bg-card shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-4 py-2.5">
              <h2 className="text-sm font-semibold">
                {form.id
                  ? fa
                    ? "ویرایش پروژه دفتر"
                    : "Edit Office Project"
                  : fa
                    ? "افزودن پروژه به پرتفولیو دفتر"
                    : "Add Office Portfolio Project"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex size-7 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-4 space-y-3 text-xs">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "عنوان پروژه (فارسی) *" : "Title (Persian) *"}
                  </label>
                  <input
                    required
                    value={form.titleFa}
                    onChange={(e) => setForm((f) => ({ ...f, titleFa: e.target.value }))}
                    className="w-full h-8 rounded-md border border-border bg-background px-2.5 outline-none focus:border-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "عنوان پروژه (انگلیسی)" : "Title (English)"}
                  </label>
                  <input
                    dir="ltr"
                    value={form.titleEn}
                    onChange={(e) => setForm((f) => ({ ...f, titleEn: e.target.value }))}
                    className="w-full h-8 rounded-md border border-border bg-background px-2.5 outline-none focus:border-foreground"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "حوزه تخصصی" : "Discipline"}
                  </label>
                  <select
                    value={form.discipline}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, discipline: e.target.value as OfficeDiscipline }))
                    }
                    className="w-full h-8 rounded-md border border-border bg-background px-2 outline-none focus:border-foreground"
                  >
                    {OFFICE_DISCIPLINES.map((d) => (
                      <option key={d} value={d}>
                        {fa ? OFFICE_DISCIPLINE_META[d].shortFa : OFFICE_DISCIPLINE_META[d].shortEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "وضعیت اجرا" : "Status"}
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, status: e.target.value as OfficeProjectStatus }))
                    }
                    className="w-full h-8 rounded-md border border-border bg-background px-2 outline-none focus:border-foreground"
                  >
                    {OFFICE_PROJECT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {fa ? OFFICE_STATUS_META[s].fa : OFFICE_STATUS_META[s].en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "سال" : "Year"}
                  </label>
                  <input
                    value={form.year}
                    onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                    className="w-full h-8 rounded-md border border-border bg-background px-2.5 outline-none focus:border-foreground"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "زیربنا / مقیاس" : "Area / Scale"}
                  </label>
                  <input
                    value={form.areaSqm}
                    onChange={(e) => setForm((f) => ({ ...f, areaSqm: e.target.value }))}
                    placeholder={fa ? "۱۴,۵۰۰ مترمربع" : "14,500 m²"}
                    className="w-full h-8 rounded-md border border-border bg-background px-2.5 outline-none focus:border-foreground"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "کارفرما (فارسی)" : "Client (FA)"}
                  </label>
                  <input
                    value={form.clientFa}
                    onChange={(e) => setForm((f) => ({ ...f, clientFa: e.target.value }))}
                    className="w-full h-8 rounded-md border border-border bg-background px-2.5 outline-none focus:border-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "شهر و موقعیت (فارسی)" : "Location (FA)"}
                  </label>
                  <input
                    value={form.locationFa}
                    onChange={(e) => setForm((f) => ({ ...f, locationFa: e.target.value }))}
                    className="w-full h-8 rounded-md border border-border bg-background px-2.5 outline-none focus:border-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "سطح دیتیل (LOD)" : "LOD Level"}
                  </label>
                  <input
                    dir="ltr"
                    value={form.lodLevel}
                    onChange={(e) => setForm((f) => ({ ...f, lodLevel: e.target.value }))}
                    placeholder="LOD 350"
                    className="w-full h-8 rounded-md border border-border bg-background px-2.5 outline-none focus:border-foreground"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-2.5 items-end">
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "پشته نرم‌افزاری" : "Software Stack"}
                  </label>
                  <input
                    dir="ltr"
                    value={form.softwareStack}
                    onChange={(e) => setForm((f) => ({ ...f, softwareStack: e.target.value }))}
                    className="w-full h-8 rounded-md border border-border bg-background px-2.5 outline-none focus:border-foreground"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "گرافیک فنی جایگزین" : "Diagram Artwork"}
                  </label>
                  <select
                    value={form.artworkKey}
                    onChange={(e) => setForm((f) => ({ ...f, artworkKey: e.target.value }))}
                    className="w-full h-8 rounded-md border border-border bg-background px-2 outline-none focus:border-foreground"
                  >
                    {OFFICE_ARTWORK_KEYS.map((k) => (
                      <option key={k.key} value={k.key}>
                        {k.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "تصویر کاور (اختیاری)" : "Cover Image URL"}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      dir="ltr"
                      value={form.coverImageUrl}
                      onChange={(e) => setForm((f) => ({ ...f, coverImageUrl: e.target.value }))}
                      placeholder="/uploads/..."
                      className="min-w-0 flex-1 h-8 rounded-md border border-border bg-background px-2 font-mono text-[11px] outline-none focus:border-foreground"
                    />
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void uploadCover(f);
                        e.target.value = "";
                      }}
                    />
                    <button
                      type="button"
                      disabled={uploadingCover}
                      onClick={() => fileRef.current?.click()}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2 text-[11px] hover:bg-secondary cursor-pointer shrink-0"
                    >
                      {uploadingCover ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : (
                        <Upload className="size-3" />
                      )}
                      <span>{fa ? "آپلود" : "Upload"}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "خلاصه پروژه (فارسی)" : "Summary (FA)"}
                  </label>
                  <textarea
                    rows={2}
                    value={form.summaryFa}
                    onChange={(e) => setForm((f) => ({ ...f, summaryFa: e.target.value }))}
                    className="w-full rounded-md border border-border bg-background p-2 outline-none focus:border-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "خلاصه پروژه (انگلیسی)" : "Summary (EN)"}
                  </label>
                  <textarea
                    rows={2}
                    dir="ltr"
                    value={form.summaryEn}
                    onChange={(e) => setForm((f) => ({ ...f, summaryEn: e.target.value }))}
                    className="w-full rounded-md border border-border bg-background p-2 outline-none focus:border-foreground"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "چالش معماری / فنی (فارسی)" : "Challenge (FA)"}
                  </label>
                  <textarea
                    rows={2}
                    value={form.challengeFa}
                    onChange={(e) => setForm((f) => ({ ...f, challengeFa: e.target.value }))}
                    className="w-full rounded-md border border-border bg-background p-2 outline-none focus:border-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "راهکار اجرایی دفتر (فارسی)" : "Solution (FA)"}
                  </label>
                  <textarea
                    rows={2}
                    value={form.solutionFa}
                    onChange={(e) => setForm((f) => ({ ...f, solutionFa: e.target.value }))}
                    className="w-full rounded-md border border-border bg-background p-2 outline-none focus:border-foreground"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "خروجی‌ها و مدارک (هر خط یک مورد - فارسی)" : "Deliverables (1 per line - FA)"}
                  </label>
                  <textarea
                    rows={3}
                    value={form.deliverablesFa}
                    onChange={(e) => setForm((f) => ({ ...f, deliverablesFa: e.target.value }))}
                    className="w-full rounded-md border border-border bg-background p-2 outline-none focus:border-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-muted-foreground mb-1">
                    {fa ? "خروجی‌ها و مدارک (هر خط یک مورد - انگلیسی)" : "Deliverables (1 per line - EN)"}
                  </label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={form.deliverablesEn}
                    onChange={(e) => setForm((f) => ({ ...f, deliverablesEn: e.target.value }))}
                    className="w-full rounded-md border border-border bg-background p-2 outline-none focus:border-foreground"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.published}
                      onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
                    />
                    <span>{fa ? "انتشار در سایت دفتر" : "Published"}</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                    />
                    <span>{fa ? "نمایش در صفحه اصلی دفتر" : "Featured"}</span>
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="h-8 rounded-md border border-border px-3 text-xs hover:bg-secondary cursor-pointer"
                  >
                    {fa ? "انصراف" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md bg-foreground text-background px-4 text-xs font-medium hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    {saving && <Loader2 className="size-3.5 animate-spin" />}
                    <span>{fa ? "ذخیره پروژه" : "Save Project"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
