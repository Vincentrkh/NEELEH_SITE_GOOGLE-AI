"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building2,
  Database,
  ExternalLink,
  GitBranch,
  Layers3,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { localeDate, localeNumber } from "@/lib/format";
import { sanitizeSafeHref } from "@/lib/security";

export type AdminSourceRow = {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  url: string;
  feedUrl: string | null;
  apiEndpoint: string | null;
  githubRepo: string | null;
  kind: string;
  domain: string;
  ecosystemGroup: string;
  catalogScaleFa: string | null;
  catalogScaleEn: string | null;
  descriptionFa: string;
  descriptionEn: string;
  cadenceFa: string;
  cadenceEn: string;
  syncEnabled: boolean;
  lastSyncedAt: string | null;
  lastStatus: string;
  lastError: string | null;
  latestRelease: string | null;
  starsCount: number | null;
  isActive: boolean;
};

export type AdminItemRow = {
  id: string;
  slug: string;
  section: string;
  categoryFa: string;
  categoryEn: string;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  relatedSoftware: string;
  relatedSoftwareEn: string;
  isStandalone: boolean;
  pricingModel: string;
  priceNoteFa: string | null;
  priceNoteEn: string | null;
  versionOrRelease: string | null;
  sourceName: string;
  sourceUrl: string;
  developerSite: string | null;
  sourceId: string | null;
  originType: string;
  materialPropertiesFa: string | null;
  materialPropertiesEn: string | null;
  availableInIran: string;
  iranMarketNoteFa: string | null;
  iranMarketNoteEn: string | null;
  supplierNameFa: string | null;
  supplierNameEn: string | null;
  supplierCityFa: string | null;
  supplierCityEn: string | null;
  supplierPhone: string | null;
  supplierEmail: string | null;
  supplierWebsite: string | null;
  supplierAddressFa: string | null;
  supplierAddressEn: string | null;
  highlightsFa: string | null;
  highlightsEn: string | null;
  tags: string;
  featured: boolean;
  published: boolean;
  lastVerifiedAt: string;
};

export type AdminSyncLogRow = {
  id: string;
  trigger: string;
  status: string;
  sourcesChecked: number;
  itemsUpdated: number;
  itemsAdded: number;
  summary: string;
  errorMessage: string | null;
  durationMs: number;
  createdAt: string;
};

const EMPTY_SOURCE_FORM = {
  id: "",
  slug: "",
  nameFa: "",
  nameEn: "",
  url: "",
  feedUrl: "",
  apiEndpoint: "",
  githubRepo: "",
  kind: "PORTAL",
  domain: "TOOLS",
  ecosystemGroup: "PLUGIN_HUB",
  catalogScaleFa: "",
  catalogScaleEn: "",
  descriptionFa: "",
  descriptionEn: "",
  cadenceFa: "هفتگی / خودکار",
  cadenceEn: "Weekly / Auto",
  syncEnabled: true,
  isActive: true,
};

const EMPTY_ITEM_FORM = {
  id: "",
  slug: "",
  section: "TOOLS",
  categoryFa: "",
  categoryEn: "",
  titleFa: "",
  titleEn: "",
  summaryFa: "",
  summaryEn: "",
  relatedSoftware: "مستقل / Standalone",
  relatedSoftwareEn: "Standalone",
  isStandalone: true,
  pricingModel: "FREE",
  priceNoteFa: "",
  priceNoteEn: "",
  versionOrRelease: "",
  sourceName: "",
  sourceUrl: "",
  developerSite: "",
  sourceId: "",
  materialPropertiesFa: "",
  materialPropertiesEn: "",
  availableInIran: "NA",
  iranMarketNoteFa: "",
  iranMarketNoteEn: "",
  supplierNameFa: "",
  supplierNameEn: "",
  supplierCityFa: "",
  supplierCityEn: "",
  supplierPhone: "",
  supplierEmail: "",
  supplierWebsite: "",
  supplierAddressFa: "",
  supplierAddressEn: "",
  highlightsFa: "",
  highlightsEn: "",
  tags: "",
  featured: false,
  published: true,
};

const SECTION_LABELS: Record<string, { fa: string; en: string }> = {
  TOOLS: { fa: "ابزارها", en: "Tools" },
  MATERIALS: { fa: "مصالح نوین", en: "Materials" },
  STANDARDS: { fa: "استانداردها", en: "Standards" },
  LAWS: { fa: "قوانین و مقررات", en: "Laws" },
  INNOVATIONS: { fa: "نوآوری‌های فنی", en: "Innovations" },
};

export function QuickBankAdmin({
  initialSources,
  initialItems,
  initialLogs,
}: {
  initialSources: AdminSourceRow[];
  initialItems: AdminItemRow[];
  initialLogs: AdminSyncLogRow[];
}) {
  const { lang } = useLang();
  const fa = lang === "fa";

  const [tab, setTab] = React.useState<"items" | "sources" | "logs">("items");
  const [sources, setSources] = React.useState<AdminSourceRow[]>(initialSources);
  const [items, setItems] = React.useState<AdminItemRow[]>(initialItems);
  const [logs, setLogs] = React.useState<AdminSyncLogRow[]>(initialLogs);

  const [sectionFilter, setSectionFilter] = React.useState("ALL");
  const [search, setSearch] = React.useState("");

  const [syncing, setSyncing] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState<{ kind: "source" | "item"; id: string; label: string } | null>(null);

  const [itemForm, setItemForm] = React.useState<typeof EMPTY_ITEM_FORM | null>(null);
  const [sourceForm, setSourceForm] = React.useState<typeof EMPTY_SOURCE_FORM | null>(null);

  async function reloadData() {
    const res = await fetch("/api/admin/quick-bank/", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.sources)) setSources(data.sources);
    if (Array.isArray(data.items)) setItems(data.items);
    if (Array.isArray(data.syncLogs)) setLogs(data.syncLogs);
  }

  async function runSyncNow() {
    if (syncing) return;
    setSyncing(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/quick-bank/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data?.error || "Sync failed" });
      } else {
        await reloadData();
        setFeedback({
          ok: true,
          text: fa
            ? `همگام‌سازی کامل شد: ${localeNumber(lang, data.sync?.sourcesChecked ?? 0)} منبع بررسی، ${localeNumber(lang, data.sync?.itemsUpdated ?? 0)} بروزرسانی و ${localeNumber(lang, data.sync?.itemsAdded ?? 0)} مورد جدید.`
            : `Sync complete: ${data.sync?.sourcesChecked ?? 0} sources checked, ${data.sync?.itemsUpdated ?? 0} updated, ${data.sync?.itemsAdded ?? 0} added.`,
        });
      }
    } catch {
      setFeedback({ ok: false, text: fa ? "خطا در اجرای همگام‌سازی" : "Network error while syncing" });
    } finally {
      setSyncing(false);
    }
  }

  async function saveItem(e: React.FormEvent) {
    e.preventDefault();
    if (!itemForm || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...itemForm,
        id: itemForm.id || undefined,
        developerSite: itemForm.developerSite || null,
        sourceId: itemForm.sourceId || null,
        priceNoteFa: itemForm.priceNoteFa || null,
        priceNoteEn: itemForm.priceNoteEn || null,
        versionOrRelease: itemForm.versionOrRelease || null,
        materialPropertiesFa: itemForm.materialPropertiesFa || null,
        materialPropertiesEn: itemForm.materialPropertiesEn || null,
        iranMarketNoteFa: itemForm.iranMarketNoteFa || null,
        iranMarketNoteEn: itemForm.iranMarketNoteEn || null,
        supplierNameFa: itemForm.supplierNameFa || null,
        supplierNameEn: itemForm.supplierNameEn || null,
        supplierCityFa: itemForm.supplierCityFa || null,
        supplierCityEn: itemForm.supplierCityEn || null,
        supplierPhone: itemForm.supplierPhone || null,
        supplierEmail: itemForm.supplierEmail || null,
        supplierWebsite: itemForm.supplierWebsite || null,
        supplierAddressFa: itemForm.supplierAddressFa || null,
        supplierAddressEn: itemForm.supplierAddressEn || null,
        highlightsFa: itemForm.highlightsFa || null,
        highlightsEn: itemForm.highlightsEn || null,
      };
      const res = await fetch("/api/admin/quick-bank/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "item", payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data?.error || "Failed to save item" });
      } else {
        await reloadData();
        setItemForm(null);
        setFeedback({ ok: true, text: fa ? "رکورد بانک سریع ذخیره شد." : "Quick Bank entry saved." });
      }
    } catch {
      setFeedback({ ok: false, text: fa ? "خطا در ذخیره‌سازی رکورد" : "Error saving item" });
    } finally {
      setSaving(false);
    }
  }

  async function saveSource(e: React.FormEvent) {
    e.preventDefault();
    if (!sourceForm || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...sourceForm,
        id: sourceForm.id || undefined,
        feedUrl: sourceForm.feedUrl || null,
        apiEndpoint: sourceForm.apiEndpoint || null,
        githubRepo: sourceForm.githubRepo || null,
        catalogScaleFa: sourceForm.catalogScaleFa || null,
        catalogScaleEn: sourceForm.catalogScaleEn || null,
      };
      const res = await fetch("/api/admin/quick-bank/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "source", payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data?.error || "Failed to save source" });
      } else {
        await reloadData();
        setSourceForm(null);
        setFeedback({ ok: true, text: fa ? "منبع مرجع ذخیره شد." : "Reference source saved." });
      }
    } catch {
      setFeedback({ ok: false, text: fa ? "خطا در ذخیره‌سازی منبع" : "Error saving source" });
    } finally {
      setSaving(false);
    }
  }

  async function performDelete() {
    if (!confirmDelete) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/quick-bank/?kind=${encodeURIComponent(confirmDelete.kind)}&id=${encodeURIComponent(confirmDelete.id)}`,
        { method: "DELETE" },
      );
      if (res.ok) {
        await reloadData();
        setFeedback({ ok: true, text: fa ? "حذف انجام شد." : "Entry deleted." });
      } else {
        const d = await res.json().catch(() => null);
        setFeedback({ ok: false, text: d?.error || "Delete failed" });
      }
    } finally {
      setConfirmDelete(null);
      setSaving(false);
    }
  }

  const filteredItems = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      if (sectionFilter !== "ALL" && it.section !== sectionFilter) return false;
      if (q) {
        const hay = `${it.titleFa} ${it.titleEn} ${it.categoryFa} ${it.relatedSoftware} ${it.supplierNameFa ?? ""} ${it.sourceName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, sectionFilter, search]);

  return (
    <div className="space-y-2.5">
      {/* Compact Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
        <div className="inline-flex rounded-md border border-border p-0.5 bg-card">
          <button
            type="button"
            onClick={() => setTab("items")}
            className={`inline-flex h-7 min-h-0 items-center gap-1.5 rounded px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === "items"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Layers3 className="size-3" aria-hidden />
            <span>
              {fa ? `رکوردها (${localeNumber(lang, items.length)})` : `Entries (${items.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab("sources")}
            className={`inline-flex h-7 min-h-0 items-center gap-1.5 rounded px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === "sources"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <GitBranch className="size-3" aria-hidden />
            <span>
              {fa ? `منابع (${localeNumber(lang, sources.length)})` : `Sources (${sources.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab("logs")}
            className={`inline-flex h-7 min-h-0 items-center gap-1.5 rounded px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
              tab === "logs"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Database className="size-3" aria-hidden />
            <span>{fa ? "لاگ همگام‌سازی" : "Sync History"}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={runSyncNow}
            disabled={syncing}
            className="inline-flex h-7 min-h-0 items-center gap-1 rounded-md border border-border bg-card px-2.5 text-xs font-medium hover:bg-secondary disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <RefreshCw className={`size-3 ${syncing ? "animate-spin" : ""}`} aria-hidden />
            <span>{syncing ? (fa ? "همگام‌سازی..." : "Syncing...") : (fa ? "همگام‌سازی زنده" : "Sync Live")}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("items");
              setSourceForm(null);
              setItemForm({ ...EMPTY_ITEM_FORM });
            }}
            className="inline-flex h-7 min-h-0 items-center gap-1 rounded-md bg-foreground px-2.5 text-xs font-medium text-background hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Plus className="size-3" aria-hidden />
            <span>{fa ? "افزودن رکورد" : "Add Entry"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("sources");
              setItemForm(null);
              setSourceForm({ ...EMPTY_SOURCE_FORM });
            }}
            className="inline-flex h-7 min-h-0 items-center gap-1 rounded-md border border-border px-2.5 text-xs font-medium hover:bg-secondary transition-colors whitespace-nowrap"
          >
            <Plus className="size-3" aria-hidden />
            <span>{fa ? "افزودن منبع" : "Add Source"}</span>
          </button>

          <Link
            href="/tool-bank/"
            target="_blank"
            className="inline-flex h-7 min-h-0 items-center gap-1 rounded-md border border-border px-2 text-xs text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
          >
            <ExternalLink className="size-3" aria-hidden />
            <span className="hidden sm:inline">{fa ? "مشاهده عمومی" : "Public"}</span>
          </Link>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-md border px-3 py-2 text-xs ${
            feedback.ok
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-destructive/40 bg-destructive/10 text-destructive"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {confirmDelete && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <span>
            {fa
              ? `آیا از حذف «${confirmDelete.label}» مطمئن هستید؟`
              : `Confirm permanently deleting "${confirmDelete.label}"?`}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={performDelete}
              disabled={saving}
              className="rounded bg-destructive px-2.5 py-1 font-medium text-white hover:opacity-90"
            >
              {fa ? "بله، حذف شود" : "Delete"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(null)}
              className="rounded border border-border bg-background px-2.5 py-1"
            >
              {fa ? "انصراف" : "Cancel"}
            </button>
          </div>
        </div>
      )}

      {/* ── Item Add / Edit Form ── */}
      {itemForm && (
        <form onSubmit={saveItem} className="rounded-lg border border-border bg-card p-3 space-y-2.5 max-h-[68svh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <h2 className="text-sm font-semibold">
              {itemForm.id
                ? fa ? "ویرایش رکورد بانک سریع" : "Edit Quick Bank Entry"
                : fa ? "افزودن ابزار، مصالح یا استاندارد جدید" : "New Quick Bank Entry"}
            </h2>
            <button type="button" onClick={() => setItemForm(null)} className="p-1 text-muted-foreground hover:text-foreground">
              <X className="size-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "بخش" : "Section"}</span>
              <select
                value={itemForm.section}
                onChange={(e) => setItemForm({ ...itemForm, section: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              >
                <option value="TOOLS">{fa ? "ابزار جدید" : "Tools"}</option>
                <option value="MATERIALS">{fa ? "مصالح نوین + بازار ایران" : "Materials"}</option>
                <option value="STANDARDS">{fa ? "استانداردها" : "Standards"}</option>
                <option value="LAWS">{fa ? "قوانین و مقررات" : "Laws & Codes"}</option>
                <option value="INNOVATIONS">{fa ? "نوآوری‌های فنی" : "Tech Innovations"}</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "شناسه یکتا (Slug انگلیسی)" : "Slug (lowercase-hyphen)"}</span>
              <input
                required
                pattern="^[a-z0-9-]+$"
                dir="ltr"
                value={itemForm.slug}
                onChange={(e) => setItemForm({ ...itemForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })}
                placeholder="e.g. my-new-tool"
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>

            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "دسته‌بندی (فارسی)" : "Category (FA)"}</span>
              <input
                required
                value={itemForm.categoryFa}
                onChange={(e) => setItemForm({ ...itemForm, categoryFa: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>

            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "دسته‌بندی (انگلیسی)" : "Category (EN)"}</span>
              <input
                required
                dir="ltr"
                value={itemForm.categoryEn}
                onChange={(e) => setItemForm({ ...itemForm, categoryEn: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="text-muted-foreground">{fa ? "عنوان (فارسی)" : "Title (FA)"}</span>
              <input
                required
                value={itemForm.titleFa}
                onChange={(e) => setItemForm({ ...itemForm, titleFa: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="text-muted-foreground">{fa ? "عنوان (انگلیسی)" : "Title (EN)"}</span>
              <input
                required
                dir="ltr"
                value={itemForm.titleEn}
                onChange={(e) => setItemForm({ ...itemForm, titleEn: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="text-muted-foreground">{fa ? "توضیح کوتاه (فارسی)" : "Summary (FA)"}</span>
              <textarea
                rows={2}
                value={itemForm.summaryFa}
                onChange={(e) => setItemForm({ ...itemForm, summaryFa: e.target.value })}
                className="w-full rounded border border-border bg-background p-2.5"
              />
            </label>

            <label className="space-y-1 sm:col-span-2">
              <span className="text-muted-foreground">{fa ? "توضیح کوتاه (انگلیسی)" : "Summary (EN)"}</span>
              <textarea
                rows={2}
                dir="ltr"
                value={itemForm.summaryEn}
                onChange={(e) => setItemForm({ ...itemForm, summaryEn: e.target.value })}
                className="w-full rounded border border-border bg-background p-2.5"
              />
            </label>

            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "نرم‌افزار مرتبط / مستقل (FA)" : "Related Software (FA)"}</span>
              <input
                value={itemForm.relatedSoftware}
                onChange={(e) => setItemForm({ ...itemForm, relatedSoftware: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>

            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "نرم‌افزار مرتبط (EN)" : "Related Software (EN)"}</span>
              <input
                dir="ltr"
                value={itemForm.relatedSoftwareEn}
                onChange={(e) => setItemForm({ ...itemForm, relatedSoftwareEn: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>

            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "مدل هزینه / دسترسی" : "Pricing Model"}</span>
              <select
                value={itemForm.pricingModel}
                onChange={(e) => setItemForm({ ...itemForm, pricingModel: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              >
                <option value="OPEN_SOURCE">{fa ? "OPEN_SOURCE (رایگان متن‌باز)" : "OPEN_SOURCE (Free & Open Source)"}</option>
                <option value="FREE">{fa ? "FREE (رایگان)" : "FREE (Free)"}</option>
                <option value="FREEMIUM">{fa ? "FREEMIUM (پایه رایگان)" : "FREEMIUM (Freemium)"}</option>
                <option value="PAID">{fa ? "PAID (پولی)" : "PAID (Paid / Commercial)"}</option>
                <option value="OFFICIAL">{fa ? "OFFICIAL (سند رسمی / صنعتی)" : "OFFICIAL (Official / Standard)"}</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "نسخه / شناسه انتشار" : "Version / Release"}</span>
              <input
                dir="ltr"
                value={itemForm.versionOrRelease}
                onChange={(e) => setItemForm({ ...itemForm, versionOrRelease: e.target.value })}
                placeholder="v1.0.0"
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>

            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "نام منبع" : "Source Name"}</span>
              <input
                required
                value={itemForm.sourceName}
                onChange={(e) => setItemForm({ ...itemForm, sourceName: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>

            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "لینک منبع مرجع (URL)" : "Source URL"}</span>
              <input
                required
                type="url"
                dir="ltr"
                value={itemForm.sourceUrl}
                onChange={(e) => setItemForm({ ...itemForm, sourceUrl: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>

            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "وب‌سایت توسعه‌دهنده / سازنده" : "Developer Website (optional)"}</span>
              <input
                type="url"
                dir="ltr"
                value={itemForm.developerSite}
                onChange={(e) => setItemForm({ ...itemForm, developerSite: e.target.value })}
                placeholder="https://..."
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>

            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "اتصال به منبع ثبت‌شده (اختیاری)" : "Linked Registered Source"}</span>
              <select
                value={itemForm.sourceId}
                onChange={(e) => setItemForm({ ...itemForm, sourceId: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              >
                <option value="">{fa ? "— بدون اتصال خودکار —" : "— Unlinked —"}</option>
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>
                    {fa ? s.nameFa : s.nameEn}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Material + Iran Supplier Sub-Section */}
          {itemForm.section === "MATERIALS" && (
            <div className="rounded-md border border-border bg-secondary/20 p-3 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Building2 className="size-4" aria-hidden />
                <span>{fa ? "مشخصات مصالح، وضعیت بازار ایران و اطلاعات تأمین‌کننده" : "Material Specs, Iran Availability & Supplier"}</span>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                <label className="space-y-1">
                  <span className="text-muted-foreground">{fa ? "وضعیت در بازار ایران" : "Iran Market Availability"}</span>
                  <select
                    value={itemForm.availableInIran}
                    onChange={(e) => setItemForm({ ...itemForm, availableInIran: e.target.value })}
                    className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
                  >
                    <option value="AVAILABLE">{fa ? "AVAILABLE (موجود در ایران)" : "AVAILABLE (Available in Iran)"}</option>
                    <option value="LIMITED_IMPORT">{fa ? "LIMITED_IMPORT (واردات محدود / سفارشی)" : "LIMITED_IMPORT (Limited Import)"}</option>
                    <option value="NOT_IN_IRAN">{fa ? "NOT_IN_IRAN (فعلاً در ایران نیست)" : "NOT_IN_IRAN (Not Yet in Iran)"}</option>
                    <option value="NA">{fa ? "NA (نامشخص / بین‌المللی)" : "NA (Global / N/A)"}</option>
                  </select>
                </label>

                <label className="space-y-1 sm:col-span-2">
                  <span className="text-muted-foreground">{fa ? "ویژگی‌ها (با | جدا کنید)" : "Technical Properties (pipe | separated)"}</span>
                  <input
                    value={itemForm.materialPropertiesFa}
                    onChange={(e) => setItemForm({ ...itemForm, materialPropertiesFa: e.target.value })}
                    placeholder={fa ? "مقاومت خمشی بالا | وزن کم | ضدحریق کلاس A1" : "High flexural strength | Lightweight | Fire class A1"}
                    className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
                  />
                </label>

                <label className="space-y-1 sm:col-span-3">
                  <span className="text-muted-foreground">{fa ? "توضیح وضعیت بازار و تاییدیه BHRC در ایران" : "Iran Market Note"}</span>
                  <input
                    value={itemForm.iranMarketNoteFa}
                    onChange={(e) => setItemForm({ ...itemForm, iranMarketNoteFa: e.target.value })}
                    className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-muted-foreground">{fa ? "نام تأمین‌کننده در ایران" : "Iran Supplier Name"}</span>
                  <input
                    value={itemForm.supplierNameFa}
                    onChange={(e) => setItemForm({ ...itemForm, supplierNameFa: e.target.value })}
                    className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-muted-foreground">{fa ? "شهر / منطقه" : "City"}</span>
                  <input
                    value={itemForm.supplierCityFa}
                    onChange={(e) => setItemForm({ ...itemForm, supplierCityFa: e.target.value })}
                    className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-muted-foreground">{fa ? "شماره تماس تأمین‌کننده" : "Supplier Phone"}</span>
                  <input
                    dir="ltr"
                    value={itemForm.supplierPhone}
                    onChange={(e) => setItemForm({ ...itemForm, supplierPhone: e.target.value })}
                    className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-muted-foreground">{fa ? "وب‌سایت تأمین‌کننده" : "Supplier Website"}</span>
                  <input
                    dir="ltr"
                    value={itemForm.supplierWebsite}
                    onChange={(e) => setItemForm({ ...itemForm, supplierWebsite: e.target.value })}
                    className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-muted-foreground">{fa ? "ایمیل تأمین‌کننده" : "Supplier Email"}</span>
                  <input
                    dir="ltr"
                    value={itemForm.supplierEmail}
                    onChange={(e) => setItemForm({ ...itemForm, supplierEmail: e.target.value })}
                    className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-muted-foreground">{fa ? "نشانی تأمین‌کننده" : "Supplier Address"}</span>
                  <input
                    value={itemForm.supplierAddressFa}
                    onChange={(e) => setItemForm({ ...itemForm, supplierAddressFa: e.target.value })}
                    className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
                  />
                </label>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={itemForm.isStandalone}
                onChange={(e) => setItemForm({ ...itemForm, isStandalone: e.target.checked })}
              />
              <span>{fa ? "مستقل از نرم‌افزار خاص (Standalone)" : "Standalone tool"}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={itemForm.featured}
                onChange={(e) => setItemForm({ ...itemForm, featured: e.target.checked })}
              />
              <span>{fa ? "برجسته (نمایش در بالا)" : "Featured"}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={itemForm.published}
                onChange={(e) => setItemForm({ ...itemForm, published: e.target.checked })}
              />
              <span>{fa ? "منتشرشده در سایت" : "Published"}</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="h-8 min-h-0 rounded-md bg-foreground px-4 text-xs font-medium text-background hover:opacity-90 disabled:opacity-60"
            >
              {saving ? (fa ? "در حال ذخیره..." : "Saving...") : (fa ? "ذخیره رکورد" : "Save Entry")}
            </button>
            <button
              type="button"
              onClick={() => setItemForm(null)}
              className="h-8 min-h-0 rounded-md border border-border px-3 text-xs"
            >
              {fa ? "انصراف" : "Cancel"}
            </button>
          </div>
        </form>
      )}

      {/* ── Source Add / Edit Form ── */}
      {sourceForm && (
        <form onSubmit={saveSource} className="rounded-lg border border-border bg-card p-3 space-y-2.5 max-h-[68svh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <h2 className="text-sm font-semibold">
              {sourceForm.id
                ? fa ? "ویرایش منبع پایش" : "Edit Reference Source"
                : fa ? "افزودن سایت یا مخزن گیت‌هاب جدید" : "Add New Source / Repository"}
            </h2>
            <button type="button" onClick={() => setSourceForm(null)} className="p-1 text-muted-foreground hover:text-foreground">
              <X className="size-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "شناسه یکتا (Slug)" : "Slug"}</span>
              <input
                required
                dir="ltr"
                pattern="^[a-z0-9-]+$"
                value={sourceForm.slug}
                onChange={(e) => setSourceForm({ ...sourceForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "نوع منبع" : "Source Kind"}</span>
              <select
                value={sourceForm.kind}
                onChange={(e) => setSourceForm({ ...sourceForm, kind: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              >
                <option value="PORTAL">{fa ? "PORTAL (پرتال و مارکت‌پلیس جهانی)" : "PORTAL (Global Hub / Marketplace)"}</option>
                <option value="DYNAMO_PKG">{fa ? "DYNAMO_PKG (رجیستری DynamoPackages)" : "DYNAMO_PKG (DynamoPackages Registry)"}</option>
                <option value="BLENDER_EXT">{fa ? "BLENDER_EXT (مخزن Blender Extensions)" : "BLENDER_EXT (Blender Extensions API)"}</option>
                <option value="NPM_REGISTRY">{fa ? "NPM_REGISTRY (پکیج‌های npm WebBIM)" : "NPM_REGISTRY (npm WebBIM Packages)"}</option>
                <option value="PYPI_JSON">{fa ? "PYPI_JSON (پکیج‌های پایتون PyPI)" : "PYPI_JSON (PyPI Python Registry)"}</option>
                <option value="HF_SPACES">{fa ? "HF_SPACES (اپ‌های هوش مصنوعی HuggingFace)" : "HF_SPACES (HuggingFace AI Spaces)"}</option>
                <option value="GITHUB_TOPIC">{fa ? "GITHUB_TOPIC (کشف موضوعی مخازن گیت‌هاب)" : "GITHUB_TOPIC (GitHub Topic Discovery)"}</option>
                <option value="GITHUB">{fa ? "GITHUB (مخزن مشخص گیت‌هاب)" : "GITHUB (GitHub Repository)"}</option>
                <option value="RSS">{fa ? "RSS (فید RSS/Atom خودکار)" : "RSS (Auto RSS/Atom Feed)"}</option>
                <option value="IR_REGISTRY">{fa ? "IR_REGISTRY (مرجع رسمی ایران)" : "IR_REGISTRY (Iran Official Registry)"}</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "گروه اکوسیستم" : "Ecosystem Group"}</span>
              <select
                value={sourceForm.ecosystemGroup}
                onChange={(e) => setSourceForm({ ...sourceForm, ecosystemGroup: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              >
                <option value="PLUGIN_HUB">{fa ? "PLUGIN_HUB (مارکت‌پلیس افزونه‌ها)" : "PLUGIN_HUB (Plugin Marketplaces)"}</option>
                <option value="CODE_AND_PACKAGES">{fa ? "CODE_AND_PACKAGES (کد، پکیج‌ها و سایت‌های مستقل)" : "CODE_AND_PACKAGES (Repos & Packages)"}</option>
                <option value="AI_DIRECTORY">{fa ? "AI_DIRECTORY (دایرکتوری‌های هوش مصنوعی)" : "AI_DIRECTORY (AI Directories)"}</option>
                <option value="MATERIAL_DATABASE">{fa ? "MATERIAL_DATABASE (بانک‌های جهانی مصالح)" : "MATERIAL_DATABASE (Global Material Databases)"}</option>
                <option value="CODES_AND_IR">{fa ? "CODES_AND_IR (استانداردها و مراجع ایران)" : "CODES_AND_IR (Codes & Iran Registries)"}</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "حوزه اصلی" : "Domain"}</span>
              <select
                value={sourceForm.domain}
                onChange={(e) => setSourceForm({ ...sourceForm, domain: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              >
                <option value="TOOLS">TOOLS</option>
                <option value="MATERIALS">MATERIALS</option>
                <option value="STANDARDS">STANDARDS</option>
                <option value="LAWS">LAWS</option>
                <option value="INNOVATIONS">INNOVATIONS</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "نام منبع (فارسی)" : "Name (FA)"}</span>
              <input
                required
                value={sourceForm.nameFa}
                onChange={(e) => setSourceForm({ ...sourceForm, nameFa: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "نام منبع (انگلیسی)" : "Name (EN)"}</span>
              <input
                required
                dir="ltr"
                value={sourceForm.nameEn}
                onChange={(e) => setSourceForm({ ...sourceForm, nameEn: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "آدرس وب‌سایت منبع" : "Source URL"}</span>
              <input
                required
                type="url"
                dir="ltr"
                value={sourceForm.url}
                onChange={(e) => setSourceForm({ ...sourceForm, url: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "مقیاس کاتالوگ (فارسی)" : "Catalog Scale (FA)"}</span>
              <input
                value={sourceForm.catalogScaleFa}
                onChange={(e) => setSourceForm({ ...sourceForm, catalogScaleFa: e.target.value })}
                placeholder={fa ? "مثلاً: ۳٬۱۰۰+ پکیج زنده" : "e.g. 3,100+ live packages"}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "مقیاس کاتالوگ (انگلیسی)" : "Catalog Scale (EN)"}</span>
              <input
                dir="ltr"
                value={sourceForm.catalogScaleEn}
                onChange={(e) => setSourceForm({ ...sourceForm, catalogScaleEn: e.target.value })}
                placeholder="e.g. 3,100+ live packages"
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "مخزن GitHub (owner/repo)" : "GitHub Repo"}</span>
              <input
                dir="ltr"
                value={sourceForm.githubRepo}
                onChange={(e) => setSourceForm({ ...sourceForm, githubRepo: e.target.value })}
                placeholder="IfcOpenShell/IfcOpenShell"
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "لینک API زنده (اختیاری)" : "API Endpoint (optional)"}</span>
              <input
                type="url"
                dir="ltr"
                value={sourceForm.apiEndpoint}
                onChange={(e) => setSourceForm({ ...sourceForm, apiEndpoint: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{fa ? "لینک فید RSS (هم‌دامنه)" : "RSS Feed URL"}</span>
              <input
                dir="ltr"
                value={sourceForm.feedUrl}
                onChange={(e) => setSourceForm({ ...sourceForm, feedUrl: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>
            <label className="space-y-1 sm:col-span-3">
              <span className="text-muted-foreground">{fa ? "توضیح فارسی" : "Description (FA)"}</span>
              <input
                value={sourceForm.descriptionFa}
                onChange={(e) => setSourceForm({ ...sourceForm, descriptionFa: e.target.value })}
                className="w-full h-8 min-h-0 rounded border border-border bg-background px-2.5"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={sourceForm.syncEnabled}
                onChange={(e) => setSourceForm({ ...sourceForm, syncEnabled: e.target.checked })}
              />
              <span>{fa ? "پایش خودکار فعال باشد" : "Sync enabled"}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={sourceForm.isActive}
                onChange={(e) => setSourceForm({ ...sourceForm, isActive: e.target.checked })}
              />
              <span>{fa ? "نمایش در صفحه عمومی" : "Visible publicly"}</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="h-8 min-h-0 rounded-md bg-foreground px-4 text-xs font-medium text-background hover:opacity-90 disabled:opacity-60"
            >
              {saving ? (fa ? "در حال ذخیره..." : "Saving...") : (fa ? "ذخیره منبع" : "Save Source")}
            </button>
            <button
              type="button"
              onClick={() => setSourceForm(null)}
              className="h-8 min-h-0 rounded-md border border-border px-3 text-xs"
            >
              {fa ? "انصراف" : "Cancel"}
            </button>
          </div>
        </form>
      )}

      {/* ── Tab 1: Items Table ── */}
      {tab === "items" && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={fa ? "جستجو در عنوان، ابزار یا تأمین‌کننده..." : "Search title, software, supplier..."}
                className="w-56 sm:w-64 h-7 min-h-0 rounded-md border border-border bg-card px-2.5 text-xs"
              />
              <select
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value)}
                className="h-7 min-h-0 rounded-md border border-border bg-card px-2 text-xs"
              >
                <option value="ALL">{fa ? "همه بخش‌ها" : "All Sections"}</option>
                <option value="TOOLS">{fa ? "ابزارهای جدید" : "Tools"}</option>
                <option value="MATERIALS">{fa ? "مصالح نوین + ایران" : "Materials"}</option>
                <option value="STANDARDS">{fa ? "استانداردها" : "Standards"}</option>
                <option value="LAWS">{fa ? "قوانین و مقررات" : "Laws"}</option>
                <option value="INNOVATIONS">{fa ? "نوآوری‌های فنی" : "Innovations"}</option>
              </select>
            </div>
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {localeNumber(lang, filteredItems.length)} / {localeNumber(lang, items.length)}
            </span>
          </div>

          <div className="overflow-hidden rounded-lg border border-border bg-card max-h-[540px] overflow-y-auto">
            <ul className="divide-y divide-border">
              {filteredItems.map((it) => {
                const safeSrc = sanitizeSafeHref(it.sourceUrl);
                return (
                  <li key={it.id} className="px-3 py-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-secondary/20 transition-colors">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-medium truncate max-w-xs sm:max-w-md">
                          <bdi>{fa ? it.titleFa : it.titleEn}</bdi>
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          · {SECTION_LABELS[it.section]?.[lang] ?? it.section}
                        </span>
                        <span className="text-[11px] text-muted-foreground hidden md:inline">
                          · {fa ? it.categoryFa : it.categoryEn}
                        </span>
                        {it.versionOrRelease && (
                          <span dir="ltr" className="text-[11px] font-mono text-muted-foreground">
                            {it.versionOrRelease}
                          </span>
                        )}
                        {!it.published && <span className="text-[11px] text-amber-600">{fa ? "(پیش‌نویس)" : "(Hidden)"}</span>}
                      </div>
                      <div className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-x-2">
                        <span>{fa ? it.relatedSoftware : it.relatedSoftwareEn}</span>
                        {it.section === "MATERIALS" && it.supplierNameFa && (
                          <span>
                            · {fa ? "تأمین‌کننده:" : "Supplier:"} {fa ? it.supplierNameFa : it.supplierNameEn}
                          </span>
                        )}
                        {safeSrc && (
                          <a href={safeSrc} target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">
                            {it.sourceName}
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setItemForm({
                            id: it.id,
                            slug: it.slug,
                            section: it.section,
                            categoryFa: it.categoryFa,
                            categoryEn: it.categoryEn,
                            titleFa: it.titleFa,
                            titleEn: it.titleEn,
                            summaryFa: it.summaryFa,
                            summaryEn: it.summaryEn,
                            relatedSoftware: it.relatedSoftware,
                            relatedSoftwareEn: it.relatedSoftwareEn,
                            isStandalone: it.isStandalone,
                            pricingModel: it.pricingModel,
                            priceNoteFa: it.priceNoteFa ?? "",
                            priceNoteEn: it.priceNoteEn ?? "",
                            versionOrRelease: it.versionOrRelease ?? "",
                            sourceName: it.sourceName,
                            sourceUrl: it.sourceUrl,
                            developerSite: it.developerSite ?? "",
                            sourceId: it.sourceId ?? "",
                            materialPropertiesFa: it.materialPropertiesFa ?? "",
                            materialPropertiesEn: it.materialPropertiesEn ?? "",
                            availableInIran: it.availableInIran,
                            iranMarketNoteFa: it.iranMarketNoteFa ?? "",
                            iranMarketNoteEn: it.iranMarketNoteEn ?? "",
                            supplierNameFa: it.supplierNameFa ?? "",
                            supplierNameEn: it.supplierNameEn ?? "",
                            supplierCityFa: it.supplierCityFa ?? "",
                            supplierCityEn: it.supplierCityEn ?? "",
                            supplierPhone: it.supplierPhone ?? "",
                            supplierEmail: it.supplierEmail ?? "",
                            supplierWebsite: it.supplierWebsite ?? "",
                            supplierAddressFa: it.supplierAddressFa ?? "",
                            supplierAddressEn: it.supplierAddressEn ?? "",
                            highlightsFa: it.highlightsFa ?? "",
                            highlightsEn: it.highlightsEn ?? "",
                            tags: it.tags,
                            featured: it.featured,
                            published: it.published,
                          })
                        }
                        className="inline-flex h-6 min-h-0 items-center gap-1 rounded border border-border px-2 text-[11px] hover:bg-secondary"
                      >
                        <Pencil className="size-3" aria-hidden />
                        <span>{fa ? "ویرایش" : "Edit"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({ kind: "item", id: it.id, label: fa ? it.titleFa : it.titleEn })
                        }
                        className="inline-flex h-6 min-h-0 items-center gap-1 rounded border border-border px-2 text-[11px] text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="size-3" aria-hidden />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* ── Tab 2: Sources Table ── */}
      {tab === "sources" && (
        <div className="overflow-hidden rounded-lg border border-border bg-card max-h-[560px] overflow-y-auto">
          <ul className="divide-y divide-border">
            {sources.map((src) => {
              const safeUrl = sanitizeSafeHref(src.url);
              return (
                <li key={src.id} className="px-3 py-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-secondary/20">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-medium">{fa ? src.nameFa : src.nameEn}</span>
                      <span className="text-[11px] text-muted-foreground font-mono">
                        · {src.kind} · {src.domain} · {src.lastStatus}
                      </span>
                      {typeof src.starsCount === "number" && (
                        <span dir="ltr" className="text-[11px] font-mono text-muted-foreground">★ {src.starsCount}</span>
                      )}
                    </div>
                    {safeUrl && (
                      <a href={safeUrl} target="_blank" rel="noopener noreferrer" dir="ltr" className="text-[11px] text-muted-foreground underline hover:text-foreground inline-block truncate max-w-md">
                        {safeUrl}
                      </a>
                    )}
                    {src.lastError && <p className="text-[11px] text-destructive">{src.lastError}</p>}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setSourceForm({
                          id: src.id,
                          slug: src.slug,
                          nameFa: src.nameFa,
                          nameEn: src.nameEn,
                          url: src.url,
                          feedUrl: src.feedUrl ?? "",
                          apiEndpoint: src.apiEndpoint ?? "",
                          githubRepo: src.githubRepo ?? "",
                          kind: src.kind,
                          domain: src.domain,
                          ecosystemGroup: src.ecosystemGroup,
                          catalogScaleFa: src.catalogScaleFa ?? "",
                          catalogScaleEn: src.catalogScaleEn ?? "",
                          descriptionFa: src.descriptionFa,
                          descriptionEn: src.descriptionEn,
                          cadenceFa: src.cadenceFa,
                          cadenceEn: src.cadenceEn,
                          syncEnabled: src.syncEnabled,
                          isActive: src.isActive,
                        })
                      }
                      className="inline-flex h-6 min-h-0 items-center gap-1 rounded border border-border px-2 text-[11px] hover:bg-secondary"
                    >
                      <Pencil className="size-3" aria-hidden />
                      <span>{fa ? "ویرایش" : "Edit"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({ kind: "source", id: src.id, label: fa ? src.nameFa : src.nameEn })
                      }
                      className="inline-flex h-6 min-h-0 items-center gap-1 rounded border border-border px-2 text-[11px] text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-3" aria-hidden />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* ── Tab 3: Sync Logs ── */}
      {tab === "logs" && (
        <div className="overflow-hidden rounded-lg border border-border bg-card max-h-[560px] overflow-y-auto">
          <ul className="divide-y divide-border text-xs">
            {logs.length === 0 ? (
              <li className="p-6 text-center text-muted-foreground">
                {fa ? "هنوز لاگی ثبت نشده است." : "No sync logs recorded yet."}
              </li>
            ) : (
              logs.map((lg) => (
                <li key={lg.id} className="px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 font-medium">
                      <span>{lg.trigger}</span>
                      <span>·</span>
                      <span className={lg.status === "SUCCESS" ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}>
                        {lg.status}
                      </span>
                      <span>·</span>
                      <span className="tabular-nums text-muted-foreground">{lg.durationMs}ms</span>
                      <span className="text-muted-foreground font-normal truncate">{lg.summary}</span>
                    </div>
                    {lg.errorMessage && <div className="text-destructive text-[11px]">{lg.errorMessage}</div>}
                  </div>
                  <div className="text-[11px] text-muted-foreground tabular-nums shrink-0">
                    {localeDate(lang, lg.createdAt)}
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
