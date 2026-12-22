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

import type { AdminDivision } from "@/lib/admin-division-shared";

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

const ACADEMY_ONLY_SETTING_KEYS = new Set(["hero", "stats"]);

export function SettingsEditor({
  initialSettings,
  initialLogoAssets = [],
  initialDivision = "academy",
  isAdmin = false,
}: {
  initialSettings: Setting[];
  initialLogoAssets?: LogoAssetItem[];
  initialDivision?: AdminDivision;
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
  const [activeTab, setActiveTab] = useState<string>(
    initialDivision === "office" ? "contact" : "logo",
  );

  useEffect(() => {
    if (initialDivision === "office" && ACADEMY_ONLY_SETTING_KEYS.has(activeTab)) {
      setActiveTab("contact");
    }
  }, [initialDivision, activeTab]);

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
      const res = await fetch("/api/dashboard/files/", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as {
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
      const res = await fetch("/api/dashboard/settings/", {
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

  const otherGroups = SETTINGS_GROUPS.filter(
    (g) =>
      g.key !== "logo" &&
      (initialDivision !== "office" || !ACADEMY_ONLY_SETTING_KEYS.has(g.key)),
  );
  const activeGroup = otherGroups.find((g) => g.key === activeTab);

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
      wrapper: "min-w-[200px] flex-1 max-w-xs",
      control: "w-full",
      inputType: "text" as const,
      dir: undefined,
    };
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2.5">
      {/* ─── Section Tabs + Global Save Bar ─── */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("logo")}
            className={`inline-flex h-7 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === "logo"
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-muted-foreground hover:text-foreground hover:bg-secondary/50"
            }`}
          >
            <Sparkles className="size-3" />
            <span>{fa ? "لوگو و برند" : "Logo & Brand"}</span>
          </button>

          {otherGroups.map((group) => (
            <button
              key={group.key}
              type="button"
              onClick={() => setActiveTab(group.key)}
              className={`inline-flex h-7 items-center rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === group.key
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              }`}
            >
              {fa ? group.label : group.labelEn}
            </button>
          ))}

          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab("backup")}
              className={`inline-flex h-7 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === "backup"
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:text-foreground hover:bg-secondary/50"
              }`}
            >
              <Archive className="size-3" />
              <span>{fa ? "بکاپ کامل" : "Backup ZIP"}</span>
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-7 items-center gap-1.5 bg-foreground text-background rounded-md px-3 text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {busy ? <Loader2 className="size-3 animate-spin" /> : <Save className="size-3" />}
          <span>{fa ? "ذخیره تنظیمات" : "Save Settings"}</span>
        </button>
      </div>

      {/* ─── Tab 1: Logo & SVG (Compact 2-Col Studio View) ─── */}
      {activeTab === "logo" && (
        <fieldset className="space-y-2.5 rounded-lg border border-border bg-card p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLogoMode("file")}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                  logoMode === "file"
                    ? "bg-foreground text-background border-foreground"
                    : "bg-transparent text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                <Upload className="size-3" />
                <span>{fa ? "فایل (SVG / تصویر)" : "File (SVG / Image)"}</span>
              </button>
              <button
                type="button"
                onClick={() => setLogoMode("svg")}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                  logoMode === "svg"
                    ? "bg-foreground text-background border-foreground"
                    : "bg-transparent text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                <Code2 className="size-3" />
                <span>{fa ? "کد مستقیم SVG" : "Inline SVG Code"}</span>
              </button>
            </div>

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
                className="inline-flex h-7 items-center gap-1 rounded-md border border-border px-2.5 text-xs text-muted-foreground hover:text-destructive hover:border-destructive/50 transition-colors cursor-pointer"
              >
                <RotateCcw className="size-3" />
                <span>{fa ? "بازنشانی پیش‌فرض" : "Reset"}</span>
              </button>
            )}
          </div>

          <div className="grid lg:grid-cols-[1.25fr_0.9fr] gap-3 items-start">
            {/* Left: Source Upload / Inline SVG */}
            <div className="space-y-2.5">
              {logoMode === "file" ? (
                <>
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
                    className={`rounded-md border border-dashed p-2 text-center transition-colors ${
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
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {uploadingLogo ? (
                        <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
                      ) : (
                        <Upload className="size-3.5 text-muted-foreground" />
                      )}
                      <span className="text-[11.5px] font-medium">
                        {uploadingLogo
                          ? fa
                            ? "در حال آپلود و بهینه‌سازی..."
                            : "Uploading..."
                          : fa
                            ? "فایل لوگو را بکشید یا انتخاب کنید"
                            : "Drop or choose logo file"}
                      </span>
                      <button
                        type="button"
                        disabled={uploadingLogo}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-background px-2 text-[11px] font-medium hover:bg-secondary transition-colors cursor-pointer"
                      >
                        <ImageIcon className="size-3" />
                        <span>{fa ? "انتخاب فایل" : "Choose"}</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div>
                      <label className="block text-[11px] text-muted-foreground mb-1">
                        {fa ? "آدرس فایل لوگو (URL)" : "Logo File URL"}
                      </label>
                      <div className="flex items-center gap-1.5 max-w-sm">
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
                            className="inline-flex size-8 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-destructive cursor-pointer"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        )}
                      </div>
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
                            className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[11px] transition-colors cursor-pointer ${
                              active
                                ? "border-foreground bg-secondary font-medium"
                                : "border-border hover:bg-secondary/50"
                            }`}
                          >
                            <img src={p.url} alt="" className="h-3.5 w-3.5 object-contain" />
                            <span>{fa ? p.labelFa : p.labelEn}</span>
                          </button>
                        );
                      })}
                      {logoAssets.slice(0, 6).map((asset) => {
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
                            className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[11px] transition-colors max-w-[150px] cursor-pointer ${
                              active
                                ? "border-foreground bg-secondary font-medium"
                                : "border-border hover:bg-secondary/50"
                            }`}
                            title={asset.filename}
                          >
                            <img src={asset.url} alt="" className="h-3.5 w-3.5 object-contain shrink-0" />
                            <span className="truncate">{asset.filename}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-[11px] text-muted-foreground">
                      {fa ? "کد برداری SVG (<svg>...</svg>)" : "Inline SVG Markup"}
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
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-border px-2 text-[11px] hover:bg-secondary transition-colors cursor-pointer"
                      >
                        <Upload className="size-3" />
                        <span>{fa ? "ایمپورت .svg" : "Import .svg"}</span>
                      </button>
                      {(settings["brand.logoSvg"] ?? "").trim() && (
                        <button
                          type="button"
                          onClick={() => update("brand.logoSvg", "")}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-border px-2 text-[11px] text-muted-foreground hover:text-destructive cursor-pointer"
                        >
                          <Trash2 className="size-3" />
                          <span>{fa ? "پاک کردن" : "Clear"}</span>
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
                    className="w-full rounded-md border border-border bg-background p-2 font-mono text-xs leading-4 outline-none focus:border-foreground"
                  />
                </div>
              )}
            </div>

            {/* Right: Live Previews + Display Options */}
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-md border border-border bg-white text-neutral-900 p-2 space-y-1">
                  <div className="text-[9.5px] uppercase tracking-[0.12em] text-neutral-400">
                    {fa ? "حالت روشن" : "Light"}
                  </div>
                  <div className="min-h-[34px] flex items-center gap-2 border border-dashed border-neutral-200 px-2 py-1 rounded">
                    <BrandLogoGraphic
                      config={liveLogoConfig}
                      fallback={
                        <span className="grid size-5 place-items-center rounded bg-neutral-900 text-white font-bold text-[10px]">
                          {fa ? "ن" : "N"}
                        </span>
                      }
                    />
                    {(!hasCustomBrandLogo(liveLogoConfig) || showTextVal) && (
                      <span className="font-semibold text-[11.5px] tracking-tight truncate">
                        {fa ? "آکادمی نیله" : "Neeleh"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-md border border-neutral-800 bg-neutral-950 text-white p-2 space-y-1">
                  <div className="text-[9.5px] uppercase tracking-[0.12em] text-neutral-400">
                    {fa ? "حالت تیره" : "Dark"}
                  </div>
                  <div className="min-h-[34px] flex items-center gap-2 border border-dashed border-neutral-800 px-2 py-1 rounded">
                    <BrandLogoGraphic
                      config={liveLogoConfig}
                      fallback={
                        <span className="grid size-5 place-items-center rounded bg-white text-neutral-900 font-bold text-[10px]">
                          {fa ? "ن" : "N"}
                        </span>
                      }
                    />
                    {(!hasCustomBrandLogo(liveLogoConfig) || showTextVal) && (
                      <span className="font-semibold text-[11.5px] tracking-tight truncate">
                        {fa ? "آکادمی نیله" : "Neeleh"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-2.5 pt-1 border-t border-border">
                <div className="space-y-1 w-[140px]">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{fa ? "ارتفاع" : "Height"}</span>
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

                <div className="space-y-1 w-[160px]">
                  <span className="block text-[11px] text-muted-foreground">
                    {fa ? "نمایش عنوان" : "Show Title"}
                  </span>
                  <button
                    type="button"
                    onClick={() => update("brand.logoShowText", showTextVal ? "false" : "true")}
                    className={`w-full h-8 rounded-md border px-2 text-xs font-medium transition-colors text-start flex items-center justify-between cursor-pointer ${
                      showTextVal
                        ? "border-foreground bg-secondary/50 text-foreground"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    <span className="truncate">
                      {showTextVal ? (fa ? "لوگو + عنوان" : "Logo + Title") : (fa ? "فقط لوگو" : "Logo Only")}
                    </span>
                    <span className="text-[10px] font-mono opacity-70">{showTextVal ? "ON" : "OFF"}</span>
                  </button>
                </div>

                <div className="space-y-1 flex-1 min-w-[130px]">
                  <label className="block text-[11px] text-muted-foreground">
                    {fa ? "متن جایگزین (Alt)" : "Alt Text"}
                  </label>
                  <input
                    type="text"
                    value={settings["brand.logoAlt"] ?? ""}
                    placeholder={fa ? "آکادمی نیله" : "Neeleh Academy"}
                    onChange={(e) => update("brand.logoAlt", e.target.value)}
                    className="w-full bg-background border border-border rounded-md px-2 py-1 text-xs outline-none focus:border-foreground transition-colors h-8 min-h-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </fieldset>
      )}

      {/* ─── Tab 2..N: Active Settings Group ─── */}
      {activeGroup && (
        <fieldset className="space-y-2.5 rounded-lg border border-border bg-card p-3 sm:p-3.5">
          <legend className="px-1.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {fa ? activeGroup.label : activeGroup.labelEn}
          </legend>
          <div className="flex flex-wrap items-start gap-x-4 gap-y-2.5">
            {activeGroup.items.map((item) => {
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
      )}

      {/* ─── Backup Tab (Admin only) ─── */}
      {isAdmin && activeTab === "backup" && (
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
    </form>
  );
}
