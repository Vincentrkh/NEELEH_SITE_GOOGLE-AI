"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  ExternalLink,
  GitBranch,
  Globe,
  Layers3,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Scale,
  Search,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { useLang } from "@/components/language-provider";
import { localeDate, localeNumber, toEnDigits } from "@/lib/format";
import { sanitizeSafeHref } from "@/lib/security";
import { TmEndCta } from "@/components/tm/tm-about";

const BANK_META_EN: Record<string, string> = {
  "استاندارد ASTM C947 · نصب خشک": "ASTM C947 · Dry-Fix Installation",
  "مبحث ۱۹ مقررات ملی · نانومقیاس": "National Building Code Ch. 19 · Nanoscale",
  "مبحث ۳ حریق · استاندارد EN 13501-1": "Ch. 3 Fire Safety · EN 13501-1",
  "مقاومت فشاری C40+": "Compressive Strength C40+",
  "فهرست مصالح تاییدشده BHRC": "BHRC Approved Materials List",
  "مبحث ۳ — ویرایش رسمی": "Code Ch. 3 — Official Edition",
  "مبحث ۱۹ — ویرایش بازنگری‌شده": "Code Ch. 19 — Revised Edition",
  "به‌روزرسانی ضوابط کمیته نما": "Facade Committee Code Update",
  "ضخامت 2–3 mm · ضدآب و ضدخش": "2–3 mm · Waterproof & Scratch-Resistant",
  "MaterialDistrict · تاییدیه BHRC": "MaterialDistrict · BHRC Certified",
  "MaterialDistrict / فناوری نانو ایران": "MaterialDistrict / Iran Nano Tech",
  "BHRC · ضوابط ایمنی حریق": "BHRC · Fire Safety Regulations",
  "International ThermoWood / بازار چوب نما": "International ThermoWood / Facade Timber Market",
  "مرکز تحقیقات راه، مسکن و شهرسازی (BHRC)": "Road, Housing & Urban Dev. Research Center (BHRC)",
  "دفتر مقررات ملی و کنترل ساختمان (INBR)": "National Building Regulations Office (INBR)",
  "دفتر مقررات ملی / شورای عالی شهرسازی و معماری": "INBR / Supreme Council of Urban Planning & Architecture",
  "بازار مصالح نوین ایران · تاییدیه شیمی ساختمان": "Iran Modern Materials Market · Construction Chemistry Certified",
};

function localizeBankMeta(raw: string | null | undefined, fa: boolean): string {
  const val = String(raw ?? "").trim();
  if (!val || fa) return val;
  if (BANK_META_EN[val]) return BANK_META_EN[val];
  return toEnDigits(val)
    .replace(/مبحث\s*(\d+)/g, "Code Ch. $1")
    .replace(/مقررات ملی ساختمان/g, "National Building Code")
    .replace(/مقررات ملی/g, "National Code")
    .replace(/استاندارد/g, "Standard")
    .replace(/ویرایش بازنگری‌شده/g, "Revised Edition")
    .replace(/ویرایش رسمی/g, "Official Edition")
    .replace(/نصب خشک/g, "Dry-Fix Installation")
    .replace(/نانومقیاس/g, "Nanoscale")
    .replace(/تاییدیه/g, "Certified")
    .replace(/ضخامت/g, "Thickness")
    .replace(/ضدآب و ضدخش/g, "Waterproof & Scratch-Resistant")
    .replace(/مقاومت فشاری/g, "Compressive Strength")
    .replace(/به‌روزرسانی ضوابط کمیته نما/g, "Facade Committee Update");
}

export type QuickBankSourceDTO = {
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
  _count?: { items: number };
};

export type QuickBankItemDTO = {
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
  publishedAt: string;
  lastVerifiedAt: string;
};

export type QuickBankSyncLogDTO = {
  id: string;
  trigger: string;
  status: string;
  sourcesChecked: number;
  itemsUpdated: number;
  itemsAdded: number;
  summary: string;
  durationMs: number;
  createdAt: string;
} | null;

type DiscoveredEntryDTO = {
  id: string;
  title: string;
  summary: string;
  platform: string;
  platformKey: "DYNAMO" | "BLENDER" | "NPM" | "GITHUB" | "HUGGINGFACE";
  sourceUrl: string;
  developerSite: string | null;
  relatedSoftware: string;
  isStandalone: boolean;
  pricingModel: string;
  version: string | null;
  metricLabel: string | null;
  sectionHint: string;
};

type SectionFilter = "ALL" | "TOOLS" | "MATERIALS" | "STANDARDS" | "LAWS" | "INNOVATIONS";
type EcosystemGroupFilter =
  | "ALL"
  | "PLUGIN_HUB"
  | "CODE_AND_PACKAGES"
  | "AI_DIRECTORY"
  | "MATERIAL_DATABASE"
  | "CODES_AND_IR";

const SECTION_META: {
  key: SectionFilter;
  fa: string;
  en: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "ALL", fa: "همه بخش‌ها", en: "All Entries", Icon: Layers3 },
  { key: "TOOLS", fa: "ابزارهای جدید", en: "New Tools", Icon: Wrench },
  { key: "MATERIALS", fa: "مصالح نوین و بازار ایران", en: "New Materials", Icon: Building2 },
  { key: "STANDARDS", fa: "استانداردها", en: "Standards", Icon: BookOpen },
  { key: "LAWS", fa: "قوانین و مقررات", en: "Codes & Laws", Icon: Scale },
  { key: "INNOVATIONS", fa: "نوآوری‌های فنی", en: "Tech Innovations", Icon: Cpu },
];

const ECOSYSTEM_META: {
  key: EcosystemGroupFilter;
  fa: string;
  en: string;
}[] = [
  { key: "ALL", fa: "همه پلتفرم‌ها و مراجع", en: "All Global Hubs" },
  { key: "PLUGIN_HUB", fa: "مارکت‌پلیس افزونه‌ها", en: "Plugin Marketplaces" },
  { key: "CODE_AND_PACKAGES", fa: "کد، پکیج‌ها و توسعه‌دهندگان", en: "Repos, Packages & Indie Dev" },
  { key: "AI_DIRECTORY", fa: "دایرکتوری‌های هوش مصنوعی", en: "AI App Directories" },
  { key: "MATERIAL_DATABASE", fa: "بانک‌های جهانی مصالح", en: "Global Material Databases" },
  { key: "CODES_AND_IR", fa: "استانداردها و مراجع ایران", en: "Standards & Iran Bodies" },
];

function ecosystemLabel(group: string, fa: boolean): string {
  const hit = ECOSYSTEM_META.find((g) => g.key === group);
  return hit ? (fa ? hit.fa : hit.en) : group;
}

function sectionLabel(section: string, fa: boolean): string {
  const hit = SECTION_META.find((s) => s.key === section);
  return hit ? (fa ? hit.fa : hit.en) : section;
}

function sourceKindLabel(kind: string, fa: boolean): string {
  switch (kind) {
    case "GITHUB":
      return fa ? "مخزن GitHub (زنده)" : "GitHub Repo (Live)";
    case "GITHUB_TOPIC":
      return fa ? "کشف موضوعی GitHub (API)" : "GitHub Topic Discovery";
    case "DYNAMO_PKG":
      return fa ? "رجیستری پکیج Dynamo" : "Dynamo Package Registry";
    case "BLENDER_EXT":
      return fa ? "مخزن رسمی Blender Extensions" : "Blender Extensions API";
    case "NPM_REGISTRY":
      return fa ? "رجیستری npm (WebBIM)" : "npm Registry (WebBIM)";
    case "PYPI_JSON":
      return fa ? "رجیستری PyPI (پایتون)" : "PyPI Python Registry";
    case "HF_SPACES":
      return fa ? "اپ‌های زنده HuggingFace" : "HuggingFace AI Spaces";
    case "RSS":
      return fa ? "فید RSS خودکار" : "RSS Auto-Feed";
    case "IR_REGISTRY":
      return fa ? "مرجع رسمی ایران" : "Iran Official Registry";
    default:
      return fa ? "پرتال و مارکت‌پلیس جهانی" : "Global Hub / Marketplace";
  }
}

function pricingLabel(pricing: string, fa: boolean): string {
  switch (pricing) {
    case "OPEN_SOURCE":
      return fa ? "رایگان و متن‌باز" : "Free & Open Source";
    case "FREE":
      return fa ? "رایگان" : "Free";
    case "FREEMIUM":
      return fa ? "رایگان / پلن حرفه‌ای پولی" : "Freemium";
    case "PAID":
      return fa ? "پولی / تجاری" : "Paid / Commercial";
    case "OFFICIAL":
      return fa ? "سند رسمی / صنعتی" : "Official / Industrial";
    default:
      return pricing;
  }
}

function iranStatusMeta(status: string, fa: boolean) {
  switch (status) {
    case "AVAILABLE":
      return {
        label: fa ? "موجود و قابل تامین در ایران" : "Available in Iran",
        tone: "text-emerald-700 dark:text-emerald-400",
        Icon: CheckCircle2,
      };
    case "LIMITED_IMPORT":
      return {
        label: fa ? "واردات محدود / سفارش پروژه‌ای در ایران" : "Limited / Project Import in Iran",
        tone: "text-amber-700 dark:text-amber-400",
        Icon: Globe,
      };
    case "NOT_IN_IRAN":
      return {
        label: fa ? "هنوز در بازار ایران عرضه نشده" : "Not Yet Available in Iran",
        tone: "text-[var(--tm-main)]",
        Icon: Clock,
      };
    default:
      return {
        label: fa ? "عمومی / بین‌المللی" : "Global / Cross-Market",
        tone: "text-[var(--tm-muted)]",
        Icon: Globe,
      };
  }
}

function splitPipeList(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitLineList(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function TmToolBank({
  initialSources,
  initialItems,
  initialLastSync,
  initialSection = "ALL",
}: {
  initialSources: QuickBankSourceDTO[];
  initialItems: QuickBankItemDTO[];
  initialLastSync: QuickBankSyncLogDTO;
  initialSection?: string;
}) {
  const { lang } = useLang();
  const fa = lang === "fa";

  const [sources, setSources] = React.useState<QuickBankSourceDTO[]>(initialSources);
  const [items, setItems] = React.useState<QuickBankItemDTO[]>(initialItems);
  const [lastSync, setLastSync] = React.useState<QuickBankSyncLogDTO>(initialLastSync);

  const [sourceEcoFilter, setSourceEcoFilter] = React.useState<EcosystemGroupFilter>("ALL");
  const [sourceSearch, setSourceSearch] = React.useState("");
  const [section, setSection] = React.useState<SectionFilter>(() => {
    const up = initialSection.toUpperCase();
    return SECTION_META.some((m) => m.key === up) ? (up as SectionFilter) : "ALL";
  });
  const [pricingFilter, setPricingFilter] = React.useState<string>("ALL");
  const [platformFilter, setPlatformFilter] = React.useState<string>("ALL");
  const [iranFilter, setIranFilter] = React.useState<string>("ALL");
  const [query, setQuery] = React.useState("");

  const [discoverEco, setDiscoverEco] = React.useState<string>("ALL");
  const [discovering, setDiscovering] = React.useState(false);
  const [discoverResults, setDiscoverResults] = React.useState<DiscoveredEntryDTO[]>([]);
  const [discoverPlatforms, setDiscoverPlatforms] = React.useState<string[]>([]);
  const [discoverQueryLabel, setDiscoverQueryLabel] = React.useState<string>("");
  const [discoverError, setDiscoverError] = React.useState<string | null>(null);

  const [syncing, setSyncing] = React.useState(false);
  const [syncFeedback, setSyncFeedback] = React.useState<string | null>(null);
  const [selectedItem, setSelectedItem] = React.useState<QuickBankItemDTO | null>(null);

  React.useEffect(() => {
    if (!selectedItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedItem(null);
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [selectedItem]);

  async function handleLiveSync() {
    if (syncing) return;
    setSyncing(true);
    setSyncFeedback(null);
    try {
      const res = await fetch("/api/quick-bank/refresh/", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setSyncFeedback(
          fa
            ? "درخواست بروزرسانی محدود شده است؛ لطفاً دقایقی دیگر تلاش کنید."
            : data?.error || "Refresh temporarily rate-limited.",
        );
      } else {
        if (Array.isArray(data.sources)) setSources(data.sources);
        if (Array.isArray(data.items)) setItems(data.items);
        if (data.lastSync) setLastSync(data.lastSync);
        if (data.sync?.skipped) {
          setSyncFeedback(
            fa
              ? "داده‌ها به‌تازگی همگام‌سازی شده‌اند و کاملاً به‌روز هستند."
              : "Sources were just synced and are already up to date.",
          );
        } else {
          setSyncFeedback(
            fa
              ? `همگام‌سازی زنده انجام شد: ${localeNumber(lang, data.sync?.sourcesChecked ?? 0)} پلتفرم بررسی، ${localeNumber(lang, data.sync?.itemsUpdated ?? 0)} رکورد بروزرسانی و ${localeNumber(lang, data.sync?.itemsAdded ?? 0)} مورد جدید اضافه شد.`
              : `Live sync complete: ${data.sync?.sourcesChecked ?? 0} platforms checked, ${data.sync?.itemsUpdated ?? 0} updated, ${data.sync?.itemsAdded ?? 0} added.`,
          );
        }
      }
    } catch {
      setSyncFeedback(fa ? "خطا در برقراری ارتباط با مخازن زنده." : "Unable to reach live feeds.");
    } finally {
      setSyncing(false);
    }
  }

  async function runGlobalDiscovery(explicitTerm?: string, explicitEco?: string) {
    if (discovering) return;
    const q = (explicitTerm ?? query).trim() || "bim";
    const eco = explicitEco ?? discoverEco;
    if (explicitTerm) setQuery(explicitTerm);
    setDiscovering(true);
    setDiscoverError(null);
    try {
      const res = await fetch(
        `/api/quick-bank/discover/?q=${encodeURIComponent(q)}&ecosystem=${encodeURIComponent(eco)}`,
        { cache: "no-store" },
      );
      const data = await res.json();
      if (!res.ok) {
        setDiscoverError(
          fa
            ? "تعداد درخواست‌های کاوش موقتاً محدود شد؛ چند ثانیه بعد دوباره تلاش کنید."
            : data?.error || "Discovery temporarily rate-limited.",
        );
      } else {
        setDiscoverResults(Array.isArray(data.results) ? data.results : []);
        setDiscoverPlatforms(Array.isArray(data.checkedPlatforms) ? data.checkedPlatforms : []);
        setDiscoverQueryLabel(data.query || q);
      }
    } catch {
      setDiscoverError(fa ? "خطا در اتصال به رجیستری‌های جهانی." : "Network error contacting global hubs.");
    } finally {
      setDiscovering(false);
    }
  }

  const ecosystemCounts = React.useMemo(
    () => ({
      ALL: sources.length,
      PLUGIN_HUB: sources.filter((s) => s.ecosystemGroup === "PLUGIN_HUB").length,
      CODE_AND_PACKAGES: sources.filter((s) => s.ecosystemGroup === "CODE_AND_PACKAGES").length,
      AI_DIRECTORY: sources.filter((s) => s.ecosystemGroup === "AI_DIRECTORY").length,
      MATERIAL_DATABASE: sources.filter((s) => s.ecosystemGroup === "MATERIAL_DATABASE").length,
      CODES_AND_IR: sources.filter((s) => s.ecosystemGroup === "CODES_AND_IR").length,
    }),
    [sources],
  );

  const filteredSources = React.useMemo(() => {
    const sq = sourceSearch.trim().toLowerCase();
    return sources.filter((s) => {
      if (sourceEcoFilter !== "ALL" && s.ecosystemGroup !== sourceEcoFilter) return false;
      if (sq) {
        const hay = `${s.nameFa} ${s.nameEn} ${s.descriptionFa} ${s.descriptionEn} ${s.url} ${s.catalogScaleFa ?? ""}`.toLowerCase();
        if (!hay.includes(sq)) return false;
      }
      return true;
    });
  }, [sources, sourceEcoFilter, sourceSearch]);

  const sectionCounts = React.useMemo(
    () => ({
      ALL: items.length,
      TOOLS: items.filter((i) => i.section === "TOOLS").length,
      MATERIALS: items.filter((i) => i.section === "MATERIALS").length,
      STANDARDS: items.filter((i) => i.section === "STANDARDS").length,
      LAWS: items.filter((i) => i.section === "LAWS").length,
      INNOVATIONS: items.filter((i) => i.section === "INNOVATIONS").length,
    }),
    [items],
  );

  const filteredItems = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (section !== "ALL" && item.section !== section) return false;
      if (pricingFilter !== "ALL" && item.pricingModel !== pricingFilter) return false;
      if (platformFilter === "STANDALONE" && !item.isStandalone) return false;
      if (platformFilter === "PLUGIN" && item.isStandalone) return false;
      if (iranFilter !== "ALL" && item.availableInIran !== iranFilter) return false;

      if (q) {
        const hay = [
          item.titleFa,
          item.titleEn,
          item.categoryFa,
          item.categoryEn,
          item.summaryFa,
          item.summaryEn,
          item.relatedSoftware,
          item.relatedSoftwareEn,
          item.supplierNameFa ?? "",
          item.supplierCityFa ?? "",
          item.materialPropertiesFa ?? "",
          item.sourceName,
          item.tags,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, section, pricingFilter, platformFilter, iranFilter, query]);

  const resetFilters = () => {
    setPricingFilter("ALL");
    setPlatformFilter("ALL");
    setIranFilter("ALL");
    setQuery("");
  };

  return (
    <main className="flex-1" dir={fa ? "rtl" : "ltr"}>
      {/* ── Editorial Top Header ── */}
      <section className="tm-archive-hero">
        <div className="tm-archive-hero__intro space-y-4">
          <p>
            {fa
              ? "بانک ابزار جدید و بانک سریع دفتر معماری نیله؛ متصل به شبکه‌ای از پلتفرم‌های جهانی توسعه‌دهندگان (مارکت‌پلیس افزونه‌ها، مخازن کد، دایرکتوری‌های هوش مصنوعی و بانک‌های مصالح) به همراه وضعیت بازار ایران و اطلاعات تأمین‌کنندگان، استانداردها و مقررات."
              : "Neeleh Architecture Office Tool & Quick Bank — aggregating global plugin marketplaces, developer package registries, AI tool hubs, material databases with Iranian supplier contacts, building codes, and technical breakthroughs."}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--tm-muted)] tabular-nums">
            <span>
              {fa
                ? `${localeNumber(lang, sources.length)} پلتفرم و وب‌سایت مرجع جهانی`
                : `${sources.length} global hubs & websites`}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {fa
                ? `${localeNumber(lang, items.length)} رکورد ثبت‌شده در ۵ محور`
                : `${items.length} entries across 5 tracks`}
            </span>
            {lastSync && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {fa ? "آخرین همگام‌سازی: " : "Last synced: "}
                  {localeDate(lang, lastSync.createdAt)}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleLiveSync}
              disabled={syncing}
              className="tm-btn-dark inline-flex min-h-[42px] items-center gap-2 disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw className={`size-3.5 ${syncing ? "animate-spin" : ""}`} aria-hidden="true" />
              <span>
                {syncing
                  ? fa
                    ? "در حال همگام‌سازی زنده پلتفرم‌ها..."
                    : "Syncing live developer ecosystems..."
                  : fa
                    ? "بروزرسانی زنده از پلتفرم‌ها و فیدها"
                    : "Sync Live Ecosystems Now"}
              </span>
            </button>
            <a
              href="#quick-bank-catalog"
              className="inline-flex min-h-[42px] items-center gap-1.5 border border-[var(--tm-hairline)] px-4 py-2 text-xs font-medium text-[var(--tm-darkest)] hover:border-[var(--tm-main)] transition-colors whitespace-nowrap"
            >
              <span>{fa ? "ورود به بانک سریع و کاوش زنده" : "Jump to Quick Bank & Live Search"}</span>
              <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
            </a>
          </div>

          {syncFeedback && (
            <p className="text-xs font-medium text-[var(--tm-main)]">{syncFeedback}</p>
          )}
        </div>

        <h1 className="tm-archive-hero__title">
          {fa ? (
            <>
              بانک ابزار و
              <br />
              بانک سریع معماری
            </>
          ) : (
            <>
              Architectural Tool
              <br />
              &amp; Quick Bank
            </>
          )}
        </h1>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          BAND 1 (قبل از بخش‌های بانک سریع): فهرست کامل سایت‌ها، مارکت‌پلیس‌ها و اکوسیستم‌های جهانی
         ═══════════════════════════════════════════════════════════════════ */}
      <section
        id="sources-directory"
        className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12 pb-16 border-b border-[var(--tm-hairline)]"
      >
        <div className="flex flex-col gap-5 mb-6 pt-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-[var(--tm-main)] mb-1.5">
                {fa
                  ? "بخش اول · نقشه سایت‌ها، مارکت‌پلیس‌ها و مراجع بین‌المللی توسعه‌دهندگان"
                  : "01 · Global Developer Ecosystems, Marketplaces & Material Directories"}
              </div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[var(--tm-darkest)]">
                {fa
                  ? "فهرست سایت‌ها، پلتفرم‌های توسعه‌دهندگان و مراجع تخصصی جهان"
                  : "Global Developer Websites, Plugin Hubs & Reference Registries"}
              </h2>
              <p className="mt-2 text-sm text-[var(--tm-dark)] max-w-3xl leading-relaxed">
                {fa
                  ? "ابزارها و مصالح معماری تنها در گیت‌هاب منتشر نمی‌شوند؛ ده‌ها هزار توسعه‌دهنده مستقل، محصولات خود را در مارکت‌پلیس‌های افزونه (Food4Rhino، DynamoPackages، Blender Extensions، Autodesk App Store)، رجیستری‌های کد (npm، PyPI، GitHub)، دایرکتوری‌های AI و بانک‌های مصالح جهانی عرضه می‌کنند. پیش از ورود به بانک سریع، مرجع اصلی این اکوسیستم‌ها را اینجا ببینید."
                  : "Architectural tools and materials span tens of thousands of creators beyond GitHub alone — plugin marketplaces (Food4Rhino, DynamoPackages, Blender Extensions, Autodesk App Store), package registries (npm, PyPI), AI hubs, global material EPD banks, and national codes."}
              </p>
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search
                className="size-3.5 text-[var(--tm-muted)] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={sourceSearch}
                onChange={(e) => setSourceSearch(e.target.value)}
                placeholder={fa ? "جستجو در نام سایت یا پلتفرم..." : "Filter hubs & registries..."}
                aria-label={fa ? "جستجو در فهرست سایت‌ها" : "Filter reference hubs"}
                className="w-full min-h-[38px] border border-[var(--tm-hairline)] bg-[var(--tm-card-surface)] ps-9 pe-3 text-xs text-[var(--tm-darkest)] placeholder:text-[var(--tm-muted)] focus:outline-none focus:border-[var(--tm-main)]"
              />
            </div>
          </div>

          {/* Ecosystem Group Tabs */}
          <div
            className="flex flex-wrap items-center gap-1 p-1 border border-[var(--tm-hairline)] bg-[var(--tm-lightest)] w-full lg:w-fit"
            role="tablist"
            aria-label={fa ? "فیلتر اکوسیستم سایت‌ها" : "Filter ecosystem group"}
          >
            {ECOSYSTEM_META.map((tab) => {
              const active = sourceEcoFilter === tab.key;
              const cnt = ecosystemCounts[tab.key];
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSourceEcoFilter(tab.key)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    active
                      ? "bg-[var(--tm-white)] text-[var(--tm-darkest)] shadow-xs"
                      : "text-[var(--tm-muted)] hover:text-[var(--tm-darkest)]"
                  }`}
                >
                  <span>{fa ? tab.fa : tab.en}</span>
                  <span className="font-mono text-[10.5px] opacity-70 tabular-nums">
                    ({localeNumber(lang, cnt)})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSources.map((src) => {
            const safeUrl = sanitizeSafeHref(src.url);
            const scaleText = fa ? src.catalogScaleFa : src.catalogScaleEn || src.catalogScaleFa;
            return (
              <article
                key={src.id}
                className="border border-[var(--tm-hairline)] bg-[var(--tm-card-surface)] hover:border-[var(--tm-border-strong)] transition-colors p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-[var(--tm-muted)] mb-2 tabular-nums">
                    <span>{sourceKindLabel(src.kind, fa)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ecosystemLabel(src.ecosystemGroup, fa)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sectionLabel(src.domain, fa)}</span>
                    {typeof src.starsCount === "number" && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[var(--tm-darkest)]" dir="ltr">
                          ★ {localeNumber(lang, src.starsCount)}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="text-base font-medium leading-snug text-[var(--tm-darkest)] mb-1.5">
                    {fa ? src.nameFa : src.nameEn}
                  </h3>
                  {scaleText && (
                    <div className="text-[11.5px] font-medium text-[var(--tm-main)] mb-2">
                      {scaleText}
                    </div>
                  )}
                  <p className="text-xs leading-relaxed text-[var(--tm-dark)]">
                    {fa ? src.descriptionFa : src.descriptionEn}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--tm-hairline)] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--tm-muted)] tabular-nums">
                    <span>{fa ? src.cadenceFa : src.cadenceEn}</span>
                    {src.latestRelease && (
                      <span className="font-mono text-[var(--tm-darkest)] truncate max-w-[180px]" dir="ltr">
                        {src.latestRelease}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-[11px] text-[var(--tm-muted)] tabular-nums">
                      {src.lastSyncedAt
                        ? `${fa ? "پایش: " : "Checked: "}${localeDate(lang, src.lastSyncedAt)}`
                        : fa
                          ? "متصل و آماده پایش"
                          : "Connected & ready"}
                    </span>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[var(--tm-darkest)] hover:text-[var(--tm-main)] transition-colors whitespace-nowrap"
                      >
                        <span>{fa ? "ورود به وب‌سایت مرجع" : "Visit Platform"}</span>
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          BAND 2: بانک سریع معماری (ابزارها، مصالح نوین + بازار ایران، استانداردها، قوانین و نوآوری)
         ═══════════════════════════════════════════════════════════════════ */}
      <section
        id="quick-bank-catalog"
        className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12 py-14 sm:py-16"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-semibold text-[var(--tm-main)] mb-1.5">
              {fa ? "بخش دوم · بانک سریع تخصصی دفتر نیله" : "02 · Neeleh Office Quick Reference Bank"}
            </div>
            <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] text-[var(--tm-darkest)]">
              {fa
                ? "بانک سریع ابزارها، مصالح نوین، استانداردها و قوانین"
                : "Tools, Materials, Codes & Architectural Innovations"}
            </h2>
          </div>

          <div className="text-xs text-[var(--tm-muted)] tabular-nums">
            {fa
              ? `نمایش ${localeNumber(lang, filteredItems.length)} از ${localeNumber(lang, items.length)} رکورد تاییدشده`
              : `Showing ${filteredItems.length} of ${items.length} verified records`}
          </div>
        </div>

        {/* Section Tabs */}
        <div
          className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[var(--tm-hairline)] pb-1 mb-6"
          role="tablist"
          aria-label={fa ? "بخش‌های بانک سریع" : "Quick Bank sections"}
        >
          {SECTION_META.map((tab) => {
            const active = section === tab.key;
            const Icon = tab.Icon;
            const count = sectionCounts[tab.key];
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSection(tab.key);
                  if (tab.key !== "MATERIALS" && tab.key !== "ALL") setIranFilter("ALL");
                }}
                className="inline-flex min-h-[42px] items-center gap-2 border-b-2 px-1 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0"
                style={{
                  borderColor: active ? "var(--tm-main)" : "transparent",
                  color: active ? "var(--tm-darkest)" : "var(--tm-muted)",
                }}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                <span>{fa ? tab.fa : tab.en}</span>
                <span className="text-[11px] font-mono opacity-75 tabular-nums">
                  ({localeNumber(lang, count)})
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Contextual Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          <div className="relative lg:col-span-1">
            <Search
              className="size-4 text-[var(--tm-muted)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && query.trim().length >= 2) {
                  e.preventDefault();
                  void runGlobalDiscovery(query);
                }
              }}
              placeholder={
                fa
                  ? "جستجو در نام، نرم‌افزار، متریال یا ابزار..."
                  : "Search tool, material, package, city..."
              }
              aria-label={fa ? "جستجو در بانک سریع" : "Search quick bank"}
              className="w-full min-h-[42px] border border-[var(--tm-hairline)] bg-[var(--tm-card-surface)] ps-10 pe-3 text-xs text-[var(--tm-darkest)] placeholder:text-[var(--tm-muted)] focus:outline-none focus:border-[var(--tm-main)]"
            />
          </div>

          <select
            value={pricingFilter}
            onChange={(e) => setPricingFilter(e.target.value)}
            aria-label={fa ? "فیلتر رایگان یا پولی" : "Pricing model filter"}
            className="min-h-[42px] border border-[var(--tm-hairline)] bg-[var(--tm-card-surface)] px-3 text-xs text-[var(--tm-darkest)] focus:outline-none focus:border-[var(--tm-main)]"
          >
            <option value="ALL">{fa ? "هزینه / دسترسی: همه" : "Access / Cost: All"}</option>
            <option value="OPEN_SOURCE">{fa ? "رایگان و متن‌باز" : "Free & Open Source"}</option>
            <option value="FREE">{fa ? "رایگان" : "Free"}</option>
            <option value="FREEMIUM">{fa ? "فریمیوم (پایه رایگان)" : "Freemium"}</option>
            <option value="PAID">{fa ? "پولی / تجاری" : "Paid / Commercial"}</option>
            <option value="OFFICIAL">{fa ? "سند رسمی / صنعتی" : "Official / Industrial"}</option>
          </select>

          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            aria-label={fa ? "فیلتر مستقل یا وابسته به نرم‌افزار" : "Platform dependency filter"}
            className="min-h-[42px] border border-[var(--tm-hairline)] bg-[var(--tm-card-surface)] px-3 text-xs text-[var(--tm-darkest)] focus:outline-none focus:border-[var(--tm-main)]"
          >
            <option value="ALL">{fa ? "پلتفرم: مستقل و افزونه‌ها" : "Platform: Standalone & Add-ons"}</option>
            <option value="STANDALONE">{fa ? "فقط نرم‌افزارهای مستقل" : "Standalone Software Only"}</option>
            <option value="PLUGIN">{fa ? "افزونه / وابسته به نرم‌افزار مرجع" : "Plugins & Host Integrations"}</option>
          </select>

          <select
            value={iranFilter}
            onChange={(e) => setIranFilter(e.target.value)}
            aria-label={fa ? "فیلتر وضعیت در بازار ایران" : "Iran availability filter"}
            className="min-h-[42px] border border-[var(--tm-hairline)] bg-[var(--tm-card-surface)] px-3 text-xs text-[var(--tm-darkest)] focus:outline-none focus:border-[var(--tm-main)]"
          >
            <option value="ALL">{fa ? "بازار ایران: همه وضعیت‌ها" : "Iran Market: All Statuses"}</option>
            <option value="AVAILABLE">{fa ? "موجود و قابل تامین در ایران" : "Available in Iran"}</option>
            <option value="LIMITED_IMPORT">{fa ? "واردات محدود / سفارشی" : "Limited / Project Import"}</option>
            <option value="NOT_IN_IRAN">{fa ? "هنوز در ایران عرضه نشده" : "Not Yet in Iran"}</option>
          </select>
        </div>

        {/* ── Live Global Multi-Ecosystem Federated Discovery Bar ── */}
        <div className="border border-[var(--tm-hairline)] bg-[var(--tm-lightest)] p-4 sm:p-5 mb-8 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[var(--tm-main)] mb-0.5">
                {fa
                  ? "کاوش زنده در ده‌ها هزار ابزار پراکنده جهان (فراتر از فهرست ثابت)"
                  : "Live Federated Search Across Global Developer Ecosystems"}
              </div>
              <p className="text-xs text-[var(--tm-dark)] leading-relaxed">
                {fa
                  ? "مستقیماً در رجیستری پکیج‌های Dynamo (۳٬۱۰۰+ پکیج رویت)، Blender Extensions، پکیج‌های npm (WebBIM)، GitHub و اپ‌های HuggingFace جستجو کنید تا لینک سایت توسعه‌دهنده و مرجع را زنده ببینید."
                  : "Query live across 3,100+ Dynamo Revit packages, Blender Extensions, npm WebBIM libraries, GitHub repos, and HuggingFace AI Spaces."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <select
                value={discoverEco}
                onChange={(e) => setDiscoverEco(e.target.value)}
                aria-label={fa ? "انتخاب پلتفرم کاوش" : "Target ecosystem"}
                className="min-h-[38px] border border-[var(--tm-hairline)] bg-[var(--tm-white)] px-3 text-xs text-[var(--tm-darkest)] focus:outline-none focus:border-[var(--tm-main)]"
              >
                <option value="ALL">{fa ? "همه اکوسیستم‌های زنده" : "All 5 Live Ecosystems"}</option>
                <option value="DYNAMO">{fa ? "فقط DynamoPackages (رویت)" : "DynamoPackages (Revit)"}</option>
                <option value="BLENDER">{fa ? "فقط Blender Extensions" : "Blender Extensions"}</option>
                <option value="NPM">{fa ? "فقط npm (WebBIM / Three.js)" : "npm WebBIM Registry"}</option>
                <option value="GITHUB">{fa ? "فقط مخازن GitHub" : "GitHub Repositories"}</option>
                <option value="HUGGINGFACE">{fa ? "فقط HuggingFace AI" : "HuggingFace AI Spaces"}</option>
              </select>

              <button
                type="button"
                onClick={() => void runGlobalDiscovery()}
                disabled={discovering}
                className="tm-btn-dark inline-flex min-h-[38px] items-center gap-2 text-xs px-4 disabled:opacity-60 whitespace-nowrap"
              >
                <Globe className={`size-3.5 ${discovering ? "animate-spin" : ""}`} aria-hidden="true" />
                <span>
                  {discovering
                    ? fa
                      ? "در حال جستجو در رجیستری‌های جهانی..."
                      : "Searching global hubs..."
                    : fa
                      ? "کاوش زنده در هزاران ابزار جهانی"
                      : "Search Global Ecosystems Live"}
                </span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-[var(--tm-muted)]">
            <span>{fa ? "جستجوی سریع زنده:" : "Quick live topics:"}</span>
            {["revit", "ifc", "rhino", "blender", "energy", "floorplan"].map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => void runGlobalDiscovery(topic)}
                className="font-mono text-[var(--tm-darkest)] underline underline-offset-4 hover:text-[var(--tm-main)] transition-colors"
              >
                {topic}
              </button>
            ))}
          </div>

          {discoverError && (
            <p className="text-xs font-medium text-[var(--tm-main)]">{discoverError}</p>
          )}

          {discoverResults.length > 0 && (
            <div className="pt-3 border-t border-[var(--tm-hairline)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="font-medium text-[var(--tm-darkest)]">
                  {fa
                    ? `نتایج زنده از جهان برای «${discoverQueryLabel}» (${localeNumber(lang, discoverResults.length)} مورد)`
                    : `Live external matches for "${discoverQueryLabel}" (${discoverResults.length} found)`}
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[var(--tm-muted)]">
                  {discoverPlatforms.length > 0 && (
                    <span dir="ltr">{discoverPlatforms.join(" · ")}</span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setDiscoverResults([]);
                      setDiscoverQueryLabel("");
                    }}
                    className="underline hover:text-[var(--tm-darkest)]"
                  >
                    {fa ? "بستن نتایج زنده" : "Clear"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {discoverResults.map((hit) => {
                  const safeHitSrc = sanitizeSafeHref(hit.sourceUrl);
                  const safeHitDev = sanitizeSafeHref(hit.developerSite);
                  return (
                    <div
                      key={hit.id}
                      className="border border-[var(--tm-hairline)] bg-[var(--tm-white)] p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--tm-muted)] tabular-nums">
                          <span className="font-semibold text-[var(--tm-main)]">{hit.platform}</span>
                          {hit.version && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span dir="ltr" className="font-mono text-[var(--tm-darkest)]">
                                {hit.version}
                              </span>
                            </>
                          )}
                          {hit.metricLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span dir="ltr">{hit.metricLabel}</span>
                            </>
                          )}
                        </div>
                        <h4 className="text-sm font-medium text-[var(--tm-darkest)] break-words" dir="ltr">
                          {hit.title}
                        </h4>
                        <p className="text-xs text-[var(--tm-dark)] leading-relaxed line-clamp-2" dir="auto">
                          {hit.summary}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-[var(--tm-hairline)] flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                        <span className="text-[var(--tm-muted)] truncate max-w-[160px]">
                          {hit.relatedSoftware}
                        </span>
                        <div className="flex items-center gap-3 shrink-0">
                          {safeHitDev && safeHitDev !== safeHitSrc && (
                            <a
                              href={safeHitDev}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[var(--tm-main)] underline underline-offset-4 hover:text-[var(--tm-darkest)]"
                            >
                              <span>{fa ? "سایت توسعه‌دهنده" : "Dev Site"}</span>
                              <ExternalLink className="size-3" aria-hidden="true" />
                            </a>
                          )}
                          {safeHitSrc && (
                            <a
                              href={safeHitSrc}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[var(--tm-darkest)] hover:text-[var(--tm-main)]"
                            >
                              <span>{fa ? "صفحه پلتفرم" : "Registry"}</span>
                              <ExternalLink className="size-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <div className="border border-dashed border-[var(--tm-hairline)] p-12 text-center space-y-4">
            <p className="text-sm text-[var(--tm-dark)]">
              {fa
                ? "موردی در رکوردهای ثبت‌شده با این فیلتر یافت نشد."
                : "No curated entries match your active filters."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="border border-[var(--tm-hairline)] inline-flex min-h-[40px] items-center px-4 text-xs text-[var(--tm-darkest)] hover:border-[var(--tm-main)]"
              >
                {fa ? "پاک کردن فیلترها" : "Reset filters"}
              </button>
              {query.trim().length >= 2 && (
                <button
                  type="button"
                  onClick={() => void runGlobalDiscovery(query)}
                  className="tm-btn-dark inline-flex min-h-[40px] items-center gap-2 px-4 text-xs"
                >
                  <Globe className="size-3.5" aria-hidden="true" />
                  <span>
                    {fa
                      ? `جستجوی زنده «${query.trim()}» در اکوسیستم‌های جهانی`
                      : `Search global hubs live for "${query.trim()}"`}
                  </span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredItems.map((item) => {
              const isMaterial = item.section === "MATERIALS";
              const iranMeta = iranStatusMeta(item.availableInIran, fa);
              const IranIcon = iranMeta.Icon;
              const propsList = splitPipeList(
                fa ? item.materialPropertiesFa : item.materialPropertiesEn || item.materialPropertiesFa,
              );
              const safeSourceUrl = sanitizeSafeHref(item.sourceUrl);
              const safeDevUrl = sanitizeSafeHref(item.developerSite);
              const safeSupplierUrl = sanitizeSafeHref(item.supplierWebsite);

              return (
                <article
                  key={item.id}
                  className="border border-[var(--tm-hairline)] bg-[var(--tm-card-surface)] hover:border-[var(--tm-border-strong)] transition-colors p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    {/* Quiet unboxed metadata line */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--tm-muted)] tabular-nums">
                      <span className="font-semibold text-[var(--tm-main)]">
                        {sectionLabel(item.section, fa)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{fa ? item.categoryFa : item.categoryEn}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pricingLabel(item.pricingModel, fa)}</span>
                      {item.versionOrRelease && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[var(--tm-darkest)]" dir="ltr">
                            {localizeBankMeta(item.versionOrRelease, fa)}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Title & Summary */}
                    <div>
                      <h3 className="text-xl font-medium leading-snug text-[var(--tm-darkest)]">
                        <bdi>{fa ? item.titleFa : item.titleEn}</bdi>
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--tm-dark)]">
                        {fa ? item.summaryFa : item.summaryEn}
                      </p>
                    </div>

                    {/* Structured Attributes Grid */}
                    <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 pt-4 border-t border-[var(--tm-hairline)] text-xs">
                      <div>
                        <dt className="text-[var(--tm-muted)] mb-0.5">
                          {fa ? "نرم‌افزار مرتبط / نوع اجرا" : "Related Software / Runtime"}
                        </dt>
                        <dd className="font-medium text-[var(--tm-darkest)]">
                          <bdi>{fa ? item.relatedSoftware : item.relatedSoftwareEn || item.relatedSoftware}</bdi>
                          {" · "}
                          <span className="text-[var(--tm-muted)]">
                            {item.isStandalone
                              ? fa
                                ? "مستقل"
                                : "Standalone"
                              : fa
                                ? "افزونه / متصل"
                                : "Plugin / Integrated"}
                          </span>
                        </dd>
                      </div>

                      <div>
                        <dt className="text-[var(--tm-muted)] mb-0.5">
                          {fa ? "هزینه و دسترسی" : "Pricing & Licensing"}
                        </dt>
                        <dd className="font-medium text-[var(--tm-darkest)]">
                          {fa
                            ? item.priceNoteFa || pricingLabel(item.pricingModel, true)
                            : item.priceNoteEn || pricingLabel(item.pricingModel, false)}
                        </dd>
                      </div>
                    </dl>

                    {/* Dedicated Section for Innovative Materials: Technical Properties + Iran Availability + Supplier Contact */}
                    {isMaterial && (
                      <div className="border-t border-[var(--tm-hairline)] pt-4 space-y-3.5">
                        {/* Iran Availability Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[var(--tm-muted)]">
                            {fa ? "وضعیت در بازار ایران:" : "Iran Market Availability:"}
                          </span>
                          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${iranMeta.tone}`}>
                            <IranIcon className="size-3.5 shrink-0" aria-hidden="true" />
                            <span>{iranMeta.label}</span>
                          </span>
                        </div>

                        {(item.iranMarketNoteFa || item.iranMarketNoteEn) && (
                          <p className="text-xs leading-relaxed text-[var(--tm-dark)]">
                            {fa ? item.iranMarketNoteFa : item.iranMarketNoteEn || item.iranMarketNoteFa}
                          </p>
                        )}

                        {/* Technical Material Properties */}
                        {propsList.length > 0 && (
                          <div>
                            <div className="text-[11px] font-semibold text-[var(--tm-muted)] mb-1.5">
                              {fa ? "ویژگی‌ها و مشخصات فنی مصالح" : "Technical Specifications"}
                            </div>
                            <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-[var(--tm-darkest)]">
                              {propsList.map((prop, i) => (
                                <li key={i} className="leading-relaxed">
                                  · {prop}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Iranian Supplier & Contact Information */}
                        {(item.supplierNameFa || item.supplierPhone || item.supplierWebsite) && (
                          <div className="border border-[var(--tm-hairline)] bg-[var(--tm-lightest)] p-3.5 space-y-1.5 text-xs">
                            <div className="text-[11px] font-semibold text-[var(--tm-main)]">
                              {fa ? "تأمین‌کننده و اطلاعات تماس" : "Supplier & Procurement Contact"}
                            </div>
                            <div className="font-medium text-[var(--tm-darkest)]">
                              {fa ? item.supplierNameFa : item.supplierNameEn || item.supplierNameFa}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--tm-dark)] tabular-nums">
                              {(item.supplierCityFa || item.supplierCityEn) && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="size-3 text-[var(--tm-muted)]" aria-hidden="true" />
                                  {fa ? item.supplierCityFa : item.supplierCityEn || item.supplierCityFa}
                                </span>
                              )}
                              {item.supplierPhone && (
                                <a
                                  href={`tel:${item.supplierPhone.split("·")[0].replace(/[^+\d]/g, "")}`}
                                  dir="ltr"
                                  className="inline-flex items-center gap-1 font-mono text-[var(--tm-darkest)] hover:text-[var(--tm-main)]"
                                >
                                  <Phone className="size-3 text-[var(--tm-muted)]" aria-hidden="true" />
                                  {fa ? item.supplierPhone : toEnDigits(item.supplierPhone)}
                                </a>
                              )}
                              {item.supplierEmail && (
                                <a
                                  href={`mailto:${item.supplierEmail}`}
                                  dir="ltr"
                                  className="inline-flex items-center gap-1 font-mono hover:text-[var(--tm-main)]"
                                >
                                  <Mail className="size-3 text-[var(--tm-muted)]" aria-hidden="true" />
                                  {item.supplierEmail}
                                </a>
                              )}
                              {safeSupplierUrl && (
                                <a
                                  href={safeSupplierUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  dir="ltr"
                                  className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[var(--tm-main)]"
                                >
                                  <Globe className="size-3" aria-hidden="true" />
                                  {safeSupplierUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                                </a>
                              )}
                            </div>
                            {(item.supplierAddressFa || item.supplierAddressEn) && (
                              <p className="text-[11px] text-[var(--tm-muted)] leading-relaxed">
                                {fa ? item.supplierAddressFa : item.supplierAddressEn || item.supplierAddressFa}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Verified Source + Developer Site + Inspect Details */}
                  <div className="pt-3.5 border-t border-[var(--tm-hairline)] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[var(--tm-muted)] min-w-0">
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <GitBranch className="size-3.5 shrink-0" aria-hidden="true" />
                        {safeSourceUrl ? (
                          <a
                            href={safeSourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="truncate font-medium text-[var(--tm-darkest)] hover:text-[var(--tm-main)] inline-flex items-center gap-1"
                          >
                            <span>{localizeBankMeta(item.sourceName, fa)}</span>
                            <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="truncate">{localizeBankMeta(item.sourceName, fa)}</span>
                        )}
                      </span>

                      {safeDevUrl && safeDevUrl !== safeSourceUrl && (
                        <>
                          <span aria-hidden="true">·</span>
                          <a
                            href={safeDevUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[var(--tm-main)] underline underline-offset-4 hover:text-[var(--tm-darkest)] whitespace-nowrap"
                          >
                            <span>{fa ? "سایت توسعه‌دهنده" : "Developer Site"}</span>
                            <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                          </a>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-[var(--tm-darkest)] hover:text-[var(--tm-main)] transition-colors whitespace-nowrap"
                    >
                      <span>{fa ? "بررسی نکات اجرایی و جزئیات" : "Inspect full brief"}</span>
                      <ArrowUpRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Consultation CTA matching Neeleh Office Architecture pages */}
      <TmEndCta
        title={
          fa
            ? "پیشنهاد ابزار یا مصالح نوین برای پروژه دارید؟"
            : "Specifying new tools or architectural materials for a build?"
        }
        linkHref="/contact?service=technical-bank"
        linkLabel={fa ? "درخواست بررسی فنی از دفتر نیله" : "Request technical review"}
      />

      {/* Slide-Over Detail Inspector Drawer */}
      {selectedItem && (
        <div className="fixed inset-0 z-[120]" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setSelectedItem(null)}
            aria-hidden="true"
          />
          <aside className="fixed top-0 bottom-0 inset-inline-end-0 w-full max-w-[600px] bg-[var(--tm-white)] border-inline-start border-[var(--tm-hairline)] overflow-y-auto p-6 sm:p-8 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--tm-hairline)]">
                <div>
                  <div className="text-xs font-semibold text-[var(--tm-main)] mb-1">
                    {sectionLabel(selectedItem.section, fa)} ·{" "}
                    {fa ? selectedItem.categoryFa : selectedItem.categoryEn}
                  </div>
                  <h2 className="text-2xl font-medium text-[var(--tm-darkest)] leading-snug">
                    {fa ? selectedItem.titleFa : selectedItem.titleEn}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label={fa ? "بستن پنجره" : "Close details"}
                  className="flex size-10 shrink-0 items-center justify-center border border-[var(--tm-hairline)] text-[var(--tm-darkest)] hover:border-[var(--tm-main)]"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>

              <p className="text-sm leading-relaxed text-[var(--tm-dark)]">
                {fa ? selectedItem.summaryFa : selectedItem.summaryEn}
              </p>

              <dl className="grid sm:grid-cols-2 gap-4 py-4 border-y border-[var(--tm-hairline)] text-xs">
                <div>
                  <dt className="text-[var(--tm-muted)] mb-1">
                    {fa ? "نرم‌افزار مرتبط / مستقل" : "Software / Runtime"}
                  </dt>
                  <dd className="font-medium text-[var(--tm-darkest)]">
                    {fa ? selectedItem.relatedSoftware : selectedItem.relatedSoftwareEn || selectedItem.relatedSoftware}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--tm-muted)] mb-1">
                    {fa ? "رایگان / پولی" : "Access & Cost"}
                  </dt>
                  <dd className="font-medium text-[var(--tm-darkest)]">
                    {fa
                      ? selectedItem.priceNoteFa || pricingLabel(selectedItem.pricingModel, true)
                      : selectedItem.priceNoteEn || pricingLabel(selectedItem.pricingModel, false)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--tm-muted)] mb-1">
                    {fa ? "نسخه / شناسه بررسی" : "Version / Release"}
                  </dt>
                  <dd className="font-mono text-[var(--tm-darkest)]" dir="ltr">
                    {localizeBankMeta(selectedItem.versionOrRelease, fa) || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--tm-muted)] mb-1">
                    {fa ? "آخرین پایش منبع" : "Last Verified"}
                  </dt>
                  <dd className="tabular-nums text-[var(--tm-darkest)]">
                    {localeDate(lang, selectedItem.lastVerifiedAt)}
                  </dd>
                </div>
              </dl>

              {splitLineList(fa ? selectedItem.highlightsFa : selectedItem.highlightsEn).length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-[var(--tm-darkest)] mb-2.5 flex items-center gap-1.5">
                    <Sparkles className="size-3.5 text-[var(--tm-main)]" aria-hidden="true" />
                    <span>{fa ? "کاربرد مستقیم در دفتر معماری و اجرا" : "Practical Studio Notes"}</span>
                  </h3>
                  <ul className="space-y-2 text-xs leading-relaxed text-[var(--tm-dark)]">
                    {splitLineList(fa ? selectedItem.highlightsFa : selectedItem.highlightsEn).map(
                      (line, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2
                            className="size-3.5 text-[var(--tm-main)] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{line}</span>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              )}

              {selectedItem.section === "MATERIALS" && (
                <div className="space-y-3 pt-4 border-t border-[var(--tm-hairline)]">
                  <div className="text-xs font-semibold text-[var(--tm-darkest)]">
                    {fa ? "بازار ایران و اطلاعات تأمین‌کننده" : "Iran Market Status & Supplier Info"}
                  </div>
                  {(selectedItem.iranMarketNoteFa || selectedItem.iranMarketNoteEn) && (
                    <p className="text-xs leading-relaxed text-[var(--tm-dark)]">
                      {fa ? selectedItem.iranMarketNoteFa : selectedItem.iranMarketNoteEn}
                    </p>
                  )}
                  {selectedItem.supplierNameFa && (
                    <div className="border border-[var(--tm-hairline)] bg-[var(--tm-lightest)] p-4 space-y-1.5 text-xs">
                      <div className="font-medium text-[var(--tm-darkest)]">
                        {fa ? selectedItem.supplierNameFa : selectedItem.supplierNameEn}
                      </div>
                      {selectedItem.supplierPhone && (
                        <div dir="ltr" className="font-mono text-[var(--tm-darkest)] text-start">
                          {fa ? selectedItem.supplierPhone : toEnDigits(selectedItem.supplierPhone)}
                        </div>
                      )}
                      {selectedItem.supplierAddressFa && (
                        <div className="text-[var(--tm-muted)]">
                          {fa ? selectedItem.supplierAddressFa : selectedItem.supplierAddressEn}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[var(--tm-hairline)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {sanitizeSafeHref(selectedItem.sourceUrl) && (
                  <a
                    href={sanitizeSafeHref(selectedItem.sourceUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tm-btn-dark inline-flex min-h-[42px] items-center gap-2"
                  >
                    <span>{fa ? "باز کردن صفحه منبع رسمی" : "Open Official Source"}</span>
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                )}
                {sanitizeSafeHref(selectedItem.developerSite) &&
                  sanitizeSafeHref(selectedItem.developerSite) !== sanitizeSafeHref(selectedItem.sourceUrl) && (
                    <a
                      href={sanitizeSafeHref(selectedItem.developerSite)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 border border-[var(--tm-hairline)] px-4 text-xs font-medium text-[var(--tm-darkest)] hover:border-[var(--tm-main)]"
                    >
                      <span>{fa ? "وب‌سایت توسعه‌دهنده / سازنده" : "Developer Website"}</span>
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  )}
              </div>
              <Link
                href="/services"
                className="text-xs font-medium text-[var(--tm-darkest)] hover:text-[var(--tm-main)]"
              >
                {fa ? "مشاهده خدمات اجرایی دفتر نیله ←" : "Browse Neeleh Office Services →"}
              </Link>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
