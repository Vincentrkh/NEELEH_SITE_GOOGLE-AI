"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/language-provider";
import { SETTINGS_GROUPS } from "@/lib/settings";
import {
  BRAND_LOGO_UPDATED_EVENT,
  BrandLogoGraphic,
  extractBrandLogoConfig,
  hasCustomBrandLogo,
} from "@/components/brand-logo";
import { sanitizeSvgMarkup } from "@/lib/brand-logo";
import {
  Archive,
  Code2,
  Download,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";

type Setting = { key: string; value: string; label: string | null; type: string | null };

export type LogoAssetItem = {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
};

const BUILTIN_LOGO_PRESETS = [
  { url: "/logo.svg", labelFa: "لوگوی استاندارد", labelEn: "Geometric Mark" },
  { url: "/logo-fill.svg", labelFa: "لوگوی متحرک SVG", labelEn: "Animated SVG" },
];

export function SettingsEditor({
  initialSettings,
  initialLogoAssets = [],
  isAdmin = false,
}: {
  initialSettings: Setting[];
  initialLogoAssets?: LogoAssetItem[];
  isAdmin?: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { lang } = useLang();
  const fa = lang === "fa";

  const [settings, setSettings] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [logoAssets, setLogoAssets] = useState<LogoAssetItem[]>(initialLogoAssets);
  const [logoMode, setLogoMode] = useState<"file" | "svg">("file");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const svgCodeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const map: Record<string, string> = {};
    for (const s of initialSettings) {
      map[s.key] = s.value;
    }
    setSettings(map);
    if ((map["brand.logoSvg"] ?? "").trim() && !(map["brand.logoUrl"] ?? "").trim()) {
      setLogoMode("svg");
    }
  }, [initialSettings]);

  function update(key: string, value: string) {
    setSettings((s) => ({ ...s, [key]: value }));
  }

  const liveLogoConfig = extractBrandLogoConfig(settings);
  const logoHeightVal = liveLogoConfig.logoHeight;
  const showTextVal = settings["brand.logoShowText"] !== "false";

  async function uploadLogoFile(file: File) {
    const isSvg =
      file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
    const isImage = file.type.startsWith("image/") || isSvg;
    if (!isImage) {
      toast({
        title: fa ? "فرمت نامعتبر" : "Unsupported file",
        description: fa
          ? "فقط فایل‌های SVG، PNG، WebP، JPG یا GIF مجاز است."
          : "Only SVG, PNG, WebP, JPG, or GIF images are allowed.",
        variant: "destructive",
      });
      return;
    }

    setUploadingLogo(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/dashboard/files", { method: "POST", body: fd });
      const data = (await res.json()) as {
        error?: string;
        file?: { id: string; filename: string; url: string; mimeType: string };
      };
      if (!res.ok || !data.file) {
        toast({
          title: fa ? "خطا در آپلود لوگو" : "Upload failed",
          description: data.error || (fa ? "فایل ذخیره نشد" : "Could not upload file"),
          variant: "destructive",
        });
        return;
      }

      const uploaded = data.file;
      setLogoAssets((prev) => [uploaded, ...prev.filter((a) => a.url !== uploaded.url)]);
      setSettings((s) => ({
        ...s,
        "brand.logoUrl": uploaded.url,
        "brand.logoSvg": "",
      }));
      setLogoMode("file");
      toast({
        title: fa ? "لوگو بارگذاری شد" : "Logo uploaded",
        description: fa
          ? "پیش‌نمایش به‌روز شد — برای ثبت دائمی دکمه «ذخیره» را بزنید."
          : "Preview updated — click Save to persist changes.",
      });
    } catch {
      toast({
        title: fa ? "خطا" : "Error",
        description: fa ? "ارتباط برقرار نشد" : "Connection failed",
        variant: "destructive",
      });
    } finally {
      setUploadingLogo(false);
    }
  }

  async function importSvgAsCode(file: File) {
    try {
      const text = await file.text();
      const cleaned = sanitizeSvgMarkup(text);
      if (!cleaned) {
        toast({
          title: fa ? "فایل SVG نامعتبر" : "Invalid SVG",
          description: fa
            ? "تگ <svg> معتبری داخل فایل پیدا نشد."
            : "No valid <svg> markup found in this file.",
          variant: "destructive",
        });
        return;
      }
      setSettings((s) => ({
        ...s,
        "brand.logoSvg": cleaned,
        "brand.logoUrl": "",
      }));
      setLogoMode("svg");
      toast({
        title: fa ? "کد SVG بارگذاری شد" : "SVG imported",
        description: file.name,
      });
    } catch {
      toast({
        title: fa ? "خطا در خواندن فایل" : "Failed to read file",
        variant: "destructive",
      });
    }
  }

  async function saveAllSettings() {
    setBusy(true);
    try {
      const items = SETTINGS_GROUPS.flatMap((g) => g.items).map((item) => ({
        key: item.key,
        value: settings[item.key] ?? "",
        label: item.label,
        type: item.type ?? "text",
      }));
      const res = await fetch("/api/dashboard/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: items }),
      });
      if (!res.ok) {
        toast({
          title: fa ? "خطا" : "Error",
          description: fa ? "تنظیمات ذخیره نشد" : "Could not save settings",
          variant: "destructive",
        });
        return;
      }

      window.dispatchEvent(
        new CustomEvent(BRAND_LOGO_UPDATED_EVENT, {
          detail: extractBrandLogoConfig(settings),
        }),
      );
      toast({
        title: fa ? "تنظیمات ذخیره شد" : "Settings saved",
        description: fa ? "لوگو و تنظیمات در کل سایت اعمال شد." : "Logo & site settings updated.",
      });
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

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    await saveAllSettings();
  }

  const otherGroups = SETTINGS_GROUPS.filter((g) => g.key !== "logo");

  function getFieldLayout(key: string, type?: string) {
    if (type === "textarea") {
      return {
        wrapper: "basis-full max-w-xl",
        control: "w-full",
        inputType: "text" as const,
        dir: undefined as "ltr" | "rtl" | undefined,
      };
    }
    if (key === "contact.phone") {
      return {
        wrapper: "",
        control: "w-[155px] tabular-nums text-start",
        inputType: "tel" as const,
        dir: "ltr" as const,
      };
    }
    if (key === "contact.email") {
      return {
        wrapper: "",
        control: "w-[225px] text-start",
        inputType: "email" as const,
        dir: "ltr" as const,
      };
    }
    if (key === "contact.hours" || key === "contact.hoursEn") {
      return {
        wrapper: "",
        control: "w-[185px]",
        inputType: "text" as const,
        dir: undefined,
      };
    }
    if (key.startsWith("stats.")) {
      return {
        wrapper: "",
        control: "w-20 tabular-nums text-center",
        inputType: "text" as const,
        dir: "ltr" as const,
      };
    }
    if (key.startsWith("social.")) {
      return {
        wrapper: "",
        control: "w-[250px] font-mono text-xs text-start",
        inputType: "text" as const,
        dir: "ltr" as const,
      };
    }
    return {
      wrapper: "min-w-[210px] flex-1 max-w-xs",
      control: "w-full",
      inputType: "text" as const,
      dir: undefined,
    };
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {/* ─── بخش تعیین لوگو و بارگذاری SVG ─── */}
      <fieldset className="space-y-2.5 rounded-lg border border-border bg-card p-3 sm:p-3.5">
        <legend className="px-1.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground flex items-center gap-1.5">
          <Sparkles className="size-3" />
          <span>{fa ? "تعیین لوگو و نشان برند (Logo & SVG)" : "Brand Logo & SVG Settings"}</span>
        </legend>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11.5px] text-muted-foreground leading-snug max-w-2xl">
            {fa
              ? "لوگوی اختصاصی سایت را با فرمت SVG یا تصویر (PNG / WebP / JPG) بارگذاری کنید تا در هدر، فوتر، صفحه ورود و پنل مدیریت نمایش داده شود."
              : "Upload a custom SVG or raster logo (PNG, WebP, JPG) to display across headers, footer, login, and admin sidebar."}
          </p>
          <div className="flex items-center gap-1.5 shrink-0">
            {hasCustomBrandLogo(liveLogoConfig) && (
              <button
                type="button"
                onClick={() =>
                  setSettings((s) => ({
                    ...s,
                    "brand.logoUrl": "",
                    "brand.logoSvg": "",
                  }))
                }
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs text-muted-foreground hover:text-destructive hover:border-destructive/50 transition-colors"
              >
                <RotateCcw className="size-3" />
                <span>{fa ? "بازنشانی به لوگوی پیش‌فرض" : "Reset to default"}</span>
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => void saveAllSettings()}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-foreground text-background px-3 text-xs font-medium hover:opacity-90 disabled:opacity-50"
            >
              {busy ? <Loader2 className="size-3 animate-spin" /> : <Save className="size-3" />}
              <span>{fa ? "ذخیره لوگو" : "Save Logo"}</span>
            </button>
          </div>
        </div>

        {/* Live Light & Dark Previews */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-md border border-border bg-white text-neutral-900 p-2 space-y-1">
            <div className="text-[9.5px] uppercase tracking-[0.14em] text-neutral-400">
              {fa ? "پیش‌نمایش روی پس‌زمینه روشن (هدر)" : "Light Header Preview"}
            </div>
            <div className="min-h-[38px] flex items-center gap-2 border border-dashed border-neutral-200 px-2.5 py-1 rounded">
              <BrandLogoGraphic
                config={liveLogoConfig}
                fallback={
                  <span className="grid size-6 place-items-center rounded bg-neutral-900 text-white font-bold text-[11px]">
                    {fa ? "ن" : "N"}
                  </span>
                }
              />
              {(!hasCustomBrandLogo(liveLogoConfig) || showTextVal) && (
                <span className="font-semibold text-xs tracking-tight">
                  {fa ? "آکادمی نیله" : "Neeleh Academy"}
                </span>
              )}
            </div>
          </div>

          <div className="rounded-md border border-neutral-800 bg-neutral-950 text-white p-2 space-y-1">
            <div className="text-[9.5px] uppercase tracking-[0.14em] text-neutral-400">
              {fa ? "پیش‌نمایش روی پس‌زمینه تیره" : "Dark Surface Preview"}
            </div>
            <div className="min-h-[38px] flex items-center gap-2 border border-dashed border-neutral-800 px-2.5 py-1 rounded">
              <BrandLogoGraphic
                config={liveLogoConfig}
                fallback={
                  <span className="grid size-6 place-items-center rounded bg-white text-neutral-900 font-bold text-[11px]">
                    {fa ? "ن" : "N"}
                  </span>
                }
              />
              {(!hasCustomBrandLogo(liveLogoConfig) || showTextVal) && (
                <span className="font-semibold text-xs tracking-tight">
                  {fa ? "آکادمی نیله" : "Neeleh Academy"}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Source Mode Switch */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-border pb-2">
          <button
            type="button"
            onClick={() => setLogoMode("file")}
            className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium border transition-colors ${
              logoMode === "file"
                ? "bg-foreground text-background border-foreground"
                : "bg-transparent text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            <Upload className="size-3" />
            <span>{fa ? "بارگذاری فایل (SVG / تصویر)" : "Upload File (SVG / Image)"}</span>
          </button>
          <button
            type="button"
            onClick={() => setLogoMode("svg")}
            className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium border transition-colors ${
              logoMode === "svg"
                ? "bg-foreground text-background border-foreground"
                : "bg-transparent text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            <Code2 className="size-3" />
            <span>{fa ? "کد مستقیم SVG" : "Inline SVG Code"}</span>
          </button>
        </div>

        {logoMode === "file" ? (
          <div className="space-y-2.5">
            {/* Drag & Drop Upload Box */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const f = e.dataTransfer.files?.[0];
                if (f) void uploadLogoFile(f);
              }}
              className={`rounded-md border border-dashed p-2.5 text-center transition-colors ${
                dragOver ? "border-foreground bg-secondary/60" : "border-border bg-secondary/20"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".svg,image/svg+xml,image/png,image/webp,image/jpeg,image/gif"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void uploadLogoFile(f);
                  e.target.value = "";
                }}
                className="sr-only"
              />
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {uploadingLogo ? (
                  <Loader2 className="size-4 animate-spin text-muted-foreground" />
                ) : (
                  <Upload className="size-4 text-muted-foreground" />
                )}
                <div className="text-[11.5px] font-medium">
                  {uploadingLogo
                    ? fa
                      ? "در حال آپلود و بهینه‌سازی SVG..."
                      : "Uploading & sanitizing SVG..."
                    : fa
                      ? "فایل لوگو (SVG، PNG، WebP) را اینجا بکشید یا انتخاب کنید"
                      : "Drag & drop your logo file (SVG, PNG, WebP)"}
                </div>
                <button
                  type="button"
                  disabled={uploadingLogo}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-[11.5px] font-medium hover:bg-secondary transition-colors"
                >
                  <ImageIcon className="size-3" />
                  <span>{fa ? "انتخاب فایل" : "Choose File"}</span>
                </button>
              </div>
            </div>

            {/* Direct URL Input + Presets inline */}
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="block text-[11px] text-muted-foreground mb-1">
                  {fa ? "آدرس فایل لوگو (URL)" : "Logo File URL"}
                </label>
                <div className="flex items-center gap-1.5 w-[270px]">
                  <input
                    type="text"
                    dir="ltr"
                    value={settings["brand.logoUrl"] ?? ""}
                    placeholder="/uploads/my-logo.svg"
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        "brand.logoUrl": e.target.value,
                        ...(e.target.value.trim() ? { "brand.logoSvg": "" } : {}),
                      }))
                    }
                    className="min-w-0 flex-1 bg-background border border-border rounded-md px-2 py-1 h-8 min-h-0 text-xs font-mono outline-none focus:border-foreground transition-colors"
                  />
                  {(settings["brand.logoUrl"] ?? "").trim() && (
                    <button
                      type="button"
                      onClick={() => update("brand.logoUrl", "")}
                      aria-label={fa ? "حذف آدرس لوگو" : "Clear logo URL"}
                      className="inline-flex size-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 min-w-[220px] space-y-1">
                <div className="text-[11px] text-muted-foreground">
                  {fa ? "لوگوی آماده و آپلودشده:" : "Presets & uploaded files:"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BUILTIN_LOGO_PRESETS.map((p) => {
                    const active = (settings["brand.logoUrl"] ?? "") === p.url && !(settings["brand.logoSvg"] ?? "").trim();
                    return (
                      <button
                        key={p.url}
                        type="button"
                        onClick={() =>
                          setSettings((s) => ({
                            ...s,
                            "brand.logoUrl": p.url,
                            "brand.logoSvg": "",
                          }))
                        }
                        className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[11px] transition-colors ${
                          active
                            ? "border-foreground bg-secondary font-medium"
                            : "border-border hover:bg-secondary/50"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.url} alt="" className="h-3.5 w-3.5 object-contain" />
                        <span>{fa ? p.labelFa : p.labelEn}</span>
                      </button>
                    );
                  })}
                  {logoAssets.map((asset) => {
                    const active =
                      (settings["brand.logoUrl"] ?? "") === asset.url &&
                      !(settings["brand.logoSvg"] ?? "").trim();
                    return (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() =>
                          setSettings((s) => ({
                            ...s,
                            "brand.logoUrl": asset.url,
                            "brand.logoSvg": "",
                          }))
                        }
                        className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[11px] transition-colors max-w-[160px] ${
                          active
                            ? "border-foreground bg-secondary font-medium"
                            : "border-border hover:bg-secondary/50"
                        }`}
                        title={asset.filename}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={asset.url} alt="" className="h-3.5 w-3.5 object-contain shrink-0" />
                        <span className="truncate">{asset.filename}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[11px] text-muted-foreground">
                {fa ? "کد برداری SVG (<svg>...</svg>)" : "Inline SVG Markup (<svg>...</svg>)"}
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  ref={svgCodeInputRef}
                  type="file"
                  accept=".svg,image/svg+xml"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void importSvgAsCode(f);
                    e.target.value = "";
                  }}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => svgCodeInputRef.current?.click()}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-border px-2 text-[11px] hover:bg-secondary transition-colors"
                >
                  <Upload className="size-3" />
                  <span>{fa ? "بارگذاری فایل .svg به کد" : "Import .svg file"}</span>
                </button>
                {(settings["brand.logoSvg"] ?? "").trim() && (
                  <button
                    type="button"
                    onClick={() => update("brand.logoSvg", "")}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-border px-2 text-[11px] text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-3" />
                    <span>{fa ? "پاک کردن کد" : "Clear"}</span>
                  </button>
                )}
              </div>
            </div>
            <textarea
              dir="ltr"
              rows={4}
              value={settings["brand.logoSvg"] ?? ""}
              placeholder='<svg viewBox="0 0 120 32" xmlns="http://www.w3.org/2000/svg">...</svg>'
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  "brand.logoSvg": e.target.value,
                  ...(e.target.value.trim() ? { "brand.logoUrl": "" } : {}),
                }))
              }
              className="w-full max-w-xl rounded-md border border-border bg-background p-2 font-mono text-xs leading-4 outline-none focus:border-foreground"
            />
            <p className="text-[10.5px] text-muted-foreground">
              {fa
                ? "کدهای SVG به‌صورت خودکار در سرور پاک‌سازی و ایمن‌سازی می‌شوند."
                : "Uploaded and inline SVG markup is automatically sanitized server-side."}
            </p>
          </div>
        )}

        {/* Display Options: Height, Show Wordmark, Alt */}
        <div className="flex flex-wrap items-end gap-4 border-t border-border pt-2.5">
          <div className="space-y-1 w-[170px]">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{fa ? "ارتفاع نمایش لوگو" : "Display Height"}</span>
              <span className="font-mono tabular-nums text-foreground font-medium">
                {logoHeightVal}px
              </span>
            </div>
            <input
              type="range"
              min={18}
              max={64}
              step={1}
              value={logoHeightVal}
              onChange={(e) => update("brand.logoHeight", e.target.value)}
              className="w-full accent-foreground"
            />
          </div>

          <div className="space-y-1 w-[195px]">
            <span className="block text-[11px] text-muted-foreground">
              {fa ? "نمایش عنوان کنار لوگو" : "Show Brand Name Next to Logo"}
            </span>
            <button
              type="button"
              onClick={() => update("brand.logoShowText", showTextVal ? "false" : "true")}
              className={`w-full h-8 rounded-md border px-2.5 text-xs font-medium transition-colors text-start flex items-center justify-between ${
                showTextVal
                  ? "border-foreground bg-secondary/50 text-foreground"
                  : "border-border text-muted-foreground"
              }`}
            >
              <span>
                {showTextVal
                  ? fa
                    ? "بله — لوگو + عنوان"
                    : "Yes — Logo + Title"
                  : fa
                    ? "خیر — فقط تصویر لوگو"
                    : "No — Logo Only"}
              </span>
              <span className="text-[10px] font-mono uppercase opacity-70">
                {showTextVal ? "ON" : "OFF"}
              </span>
            </button>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] text-muted-foreground">
              {fa ? "متن جایگزین (Alt Text)" : "Logo Alt Text"}
            </label>
            <input
              type="text"
              value={settings["brand.logoAlt"] ?? ""}
              placeholder={fa ? "آکادمی نیله" : "Neeleh Academy"}
              onChange={(e) => update("brand.logoAlt", e.target.value)}
              className="w-[180px] bg-background border border-border rounded-md px-2 py-1 text-xs outline-none focus:border-foreground transition-colors h-8 min-h-0"
            />
          </div>
        </div>
      </fieldset>

      {/* ─── سایر بخش‌های تنظیمات ─── */}
      {otherGroups.map((group) => {
        return (
          <fieldset
            key={group.key}
            className="space-y-2.5 rounded-lg border border-border bg-card p-3 sm:p-3.5"
          >
            <legend className="px-1.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {fa ? group.label : group.labelEn}
            </legend>
            <div className="flex flex-wrap items-start gap-x-4 gap-y-2.5">
              {group.items.map((item) => {
                const layout = getFieldLayout(item.key, item.type);
                return (
                  <div key={item.key} className={layout.wrapper}>
                    <label className="block text-[11px] text-muted-foreground mb-1">
                      {fa ? item.label : item.labelEn || item.label}
                    </label>
                    {item.type === "textarea" ? (
                      <textarea
                        value={settings[item.key] ?? ""}
                        onChange={(e) => update(item.key, e.target.value)}
                        rows={2}
                        className={`${layout.control} bg-background border border-border rounded-md px-2 py-1.5 text-xs outline-none focus:border-foreground transition-colors resize-y min-h-[34px]`}
                      />
                    ) : (
                      <input
                        type={layout.inputType}
                        value={settings[item.key] ?? ""}
                        onChange={(e) => update(item.key, e.target.value)}
                        dir={layout.dir}
                        className={`${layout.control} bg-background border border-border rounded-md px-2 py-1 text-xs outline-none focus:border-foreground transition-colors h-8 min-h-0`}
                      />
                    )}
                    <code className="text-[9.5px] text-muted-foreground/50 mt-0.5 block leading-none" dir="ltr">
                      {item.key}
                    </code>
                  </div>
                );
              })}
            </div>
          </fieldset>
        );
      })}

      {/* ─── بکاپ کامل پروژه (فقط مدیر کل) ─── */}
      {isAdmin && (
        <fieldset className="space-y-2 rounded-lg border border-border bg-card p-3 sm:p-3.5">
          <legend className="px-1.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {fa ? "بکاپ کامل پروژه (ZIP)" : "Full Project Backup (ZIP)"}
          </legend>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-medium">
                <Archive className="size-3.5 text-muted-foreground" aria-hidden />
                <span>
                  {fa
                    ? "دریافت نسخه پشتیبان کامل کدها، دیتابیس و فایل‌ها"
                    : "Download portable source, database & media archive"}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-snug max-w-2xl">
                {fa
                  ? "شامل تمام کدهای سورس (src)، اسکیمای Prisma، دیتابیس SQLite، اسکریپت‌ها، فایل‌های عمومی و راهنمای بازیابی (بدون node_modules و فایل‌های حساس محیطی)."
                  : "Includes src, Prisma schema, SQLite database, scripts, public media, and RESTORE_INSTRUCTIONS.txt (excludes node_modules, .next, and .env secrets)."}
              </p>
            </div>
            <a
              href="/api/dashboard/backup/"
              download
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium hover:bg-secondary transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="size-3.5" aria-hidden />
              <span>{fa ? "دانلود بکاپ ZIP" : "Download ZIP Backup"}</span>
            </a>
          </div>
        </fieldset>
      )}

      {/* Submit */}
      <div className="flex items-center justify-end gap-2 sticky bottom-3 z-10">
        <button
          type="submit"
          disabled={busy}
          className="flex h-8 items-center gap-1.5 bg-foreground text-background rounded-md px-4 text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50 shadow-md"
        >
          {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
          {fa ? "ذخیره تنظیمات" : "Save settings"}
        </button>
      </div>
    </form>
  );
}
