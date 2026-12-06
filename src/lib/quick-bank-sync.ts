import { db } from "@/lib/db";
import {
  SEED_QUICK_BANK_ITEMS,
  SEED_QUICK_BANK_SOURCES,
} from "@/lib/quick-bank-seed";

const STALE_THRESHOLD_MS = 12 * 60 * 60 * 1000; // 12 hours automatic background refresh
const PUBLIC_REFRESH_COOLDOWN_MS = 3 * 60 * 1000; // 3 minutes anti-abuse cooldown for public trigger
const DYNAMO_CACHE_TTL_MS = 20 * 60 * 1000; // 20 min in-memory cache for 3,100+ Dynamo registry

let activeSyncPromise: Promise<QuickBankSyncResult> | null = null;
let seededVersionThisProcess = 0;
const CURRENT_SEED_VERSION = 2;

let dynamoRegistryCache: {
  fetchedAt: number;
  packages: DynamoRawPackage[];
} | null = null;

type DynamoRawPackage = {
  _id?: string;
  name?: string;
  description?: string;
  downloads?: number;
  deprecated?: boolean;
  site_url?: string;
  repository_url?: string;
  versions?: Array<{ version?: string; created?: string }>;
};

export type QuickBankSyncResult = {
  ok: boolean;
  trigger: string;
  skipped?: boolean;
  reason?: string;
  sourcesChecked: number;
  itemsUpdated: number;
  itemsAdded: number;
  durationMs: number;
  errors: string[];
  syncedAt: string;
};

export type DiscoveredEcosystemEntry = {
  id: string;
  title: string;
  summary: string;
  platform: string;
  platformKey: "DYNAMO" | "BLENDER" | "NPM" | "GITHUB" | "HUGGINGFACE";
  sourceUrl: string;
  developerSite: string | null;
  relatedSoftware: string;
  isStandalone: boolean;
  pricingModel: "OPEN_SOURCE" | "FREE" | "FREEMIUM";
  version: string | null;
  metricLabel: string | null;
  sectionHint: "TOOLS" | "INNOVATIONS";
};

/**
 * SSRF-safe validation for outbound source URLs.
 * Only permits public http/https URLs and explicitly blocks loopback, RFC1918, and metadata IPs.
 */
export function isSafeExternalHttpUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === "localhost" ||
      host === "0.0.0.0" ||
      host === "::1" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Ensures all curated multi-ecosystem websites, repositories, and Quick Bank entries
 * exist in SQLite idempotently without overwriting admin customizations.
 */
export async function ensureQuickBankSeeded(): Promise<void> {
  if (seededVersionThisProcess === CURRENT_SEED_VERSION) {
    const quickCount = await db.quickBankSource.count().catch(() => 0);
    if (quickCount >= SEED_QUICK_BANK_SOURCES.length) return;
  }

  for (const s of SEED_QUICK_BANK_SOURCES) {
    await db.quickBankSource.upsert({
      where: { slug: s.slug },
      update: {
        // Keep admin statuses/counts untouched; refresh structural seed metadata when newly added
        ecosystemGroup: s.ecosystemGroup,
        catalogScaleFa: s.catalogScaleFa,
        catalogScaleEn: s.catalogScaleEn,
        apiEndpoint: s.apiEndpoint ?? null,
        feedUrl: s.feedUrl ?? null,
        kind: s.kind,
      },
      create: {
        slug: s.slug,
        nameFa: s.nameFa,
        nameEn: s.nameEn,
        url: s.url,
        feedUrl: s.feedUrl ?? null,
        apiEndpoint: s.apiEndpoint ?? null,
        githubRepo: s.githubRepo ?? null,
        kind: s.kind,
        domain: s.domain,
        ecosystemGroup: s.ecosystemGroup,
        catalogScaleFa: s.catalogScaleFa,
        catalogScaleEn: s.catalogScaleEn,
        descriptionFa: s.descriptionFa,
        descriptionEn: s.descriptionEn,
        cadenceFa: s.cadenceFa,
        cadenceEn: s.cadenceEn,
        syncEnabled: s.syncEnabled,
        lastStatus: "READY",
        sortOrder: s.sortOrder,
        isActive: true,
      },
    });
  }

  const sources = await db.quickBankSource.findMany({
    select: { id: true, slug: true },
  });
  const sourceIdBySlug = new Map(sources.map((s) => [s.slug, s.id]));

  for (const item of SEED_QUICK_BANK_ITEMS) {
    await db.quickBankItem.upsert({
      where: { slug: item.slug },
      update: {
        // Preserve admin edits; ensure developerSite link is populated on seeded items
        ...(item.developerSite ? { developerSite: item.developerSite } : {}),
      },
      create: {
        slug: item.slug,
        section: item.section,
        categoryFa: item.categoryFa,
        categoryEn: item.categoryEn,
        titleFa: item.titleFa,
        titleEn: item.titleEn,
        summaryFa: item.summaryFa,
        summaryEn: item.summaryEn,
        relatedSoftware: item.relatedSoftware,
        relatedSoftwareEn: item.relatedSoftwareEn,
        isStandalone: item.isStandalone,
        pricingModel: item.pricingModel,
        priceNoteFa: item.priceNoteFa,
        priceNoteEn: item.priceNoteEn,
        versionOrRelease: item.versionOrRelease ?? null,
        sourceName: item.sourceName,
        sourceUrl: item.sourceUrl,
        developerSite: item.developerSite ?? null,
        sourceId: item.sourceSlug ? (sourceIdBySlug.get(item.sourceSlug) ?? null) : null,
        originType: item.originType,
        materialPropertiesFa: item.materialPropertiesFa ?? null,
        materialPropertiesEn: item.materialPropertiesEn ?? null,
        availableInIran: item.availableInIran,
        iranMarketNoteFa: item.iranMarketNoteFa ?? null,
        iranMarketNoteEn: item.iranMarketNoteEn ?? null,
        supplierNameFa: item.supplierNameFa ?? null,
        supplierNameEn: item.supplierNameEn ?? null,
        supplierCityFa: item.supplierCityFa ?? null,
        supplierCityEn: item.supplierCityEn ?? null,
        supplierPhone: item.supplierPhone ?? null,
        supplierEmail: item.supplierEmail ?? null,
        supplierWebsite: item.supplierWebsite ?? null,
        supplierAddressFa: item.supplierAddressFa ?? null,
        supplierAddressEn: item.supplierAddressEn ?? null,
        highlightsFa: item.highlightsFa,
        highlightsEn: item.highlightsEn,
        tags: item.tags,
        featured: item.featured,
        published: true,
        sortOrder: item.sortOrder,
      },
    });
  }

  for (const loc of ["office_header", "office_footer"] as const) {
    const locCount = await db.menuItem.count({ where: { location: loc } });
    if (locCount > 0) {
      const hasBank = await db.menuItem.count({
        where: { location: loc, href: "/tool-bank" },
      });
      if (hasBank === 0) {
        await db.menuItem.create({
          data: {
            location: loc,
            labelFa: loc === "office_header" ? "بانک ابزار" : "بانک ابزار و مصالح",
            labelEn: loc === "office_header" ? "Tool Bank" : "Tool & Quick Bank",
            href: "/tool-bank",
            bgColor: "#d8d9da",
            kind: "block",
            fillIndicator: false,
            order: loc === "office_header" ? 3 : 1,
            isActive: true,
          },
        });
      }
    }
  }

  seededVersionThisProcess = CURRENT_SEED_VERSION;
}

function getGithubHeaders(withAuth = true): HeadersInit {
  const token =
    process.env.GITHUB_TOKEN?.trim() ||
    process.env.GITHUB_UPDATE_TOKEN?.trim() ||
    "";
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Neeleh-Architecture-Office-QuickBank/2.0",
  };
  if (withAuth && token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchGithubWithFallback(url: string, timeoutMs = 5500): Promise<Response> {
  const withAuthHeaders = getGithubHeaders(true) as Record<string, string>;
  const res = await fetchWithTimeout(url, { headers: withAuthHeaders }, timeoutMs);
  if (res.status === 401 && "Authorization" in withAuthHeaders) {
    return fetchWithTimeout(url, { headers: getGithubHeaders(false) }, timeoutMs);
  }
  return res;
}

function sanitizePlainText(input: string): string {
  return String(input ?? "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

type RssParsedEntry = {
  title: string;
  link: string;
  summary: string;
  publishedAt: Date | null;
};

function parseRssOrAtomEntries(xml: string, limit = 2): RssParsedEntry[] {
  const entries: RssParsedEntry[] = [];
  const itemMatches = xml.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) ?? [];
  for (const block of itemMatches.slice(0, limit)) {
    const titleM = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkHrefM = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i);
    const linkTextM = block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
    const descM = block.match(/<(?:description|summary|content)[^>]*>([\s\S]*?)<\/(?:description|summary|content)>/i);
    const dateM = block.match(/<(?:pubDate|updated|published)[^>]*>([\s\S]*?)<\/(?:pubDate|updated|published)>/i);

    const rawLink = sanitizePlainText(linkHrefM?.[1] ?? linkTextM?.[1] ?? "");
    const title = sanitizePlainText(titleM?.[1] ?? "");
    if (!title || !isSafeExternalHttpUrl(rawLink)) continue;

    let parsedDate: Date | null = null;
    if (dateM?.[1]) {
      const d = new Date(sanitizePlainText(dateM[1]));
      if (!Number.isNaN(d.getTime())) parsedDate = d;
    }

    entries.push({
      title: title.slice(0, 140),
      link: rawLink,
      summary: sanitizePlainText(descM?.[1] ?? "").slice(0, 280),
      publishedAt: parsedDate,
    });
  }
  return entries;
}

function slugifyExternalSlug(prefix: string, uniqueSeed: string, title: string): string {
  const basis = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  let hash = 0;
  for (let i = 0; i < uniqueSeed.length; i++) {
    hash = (hash * 31 + uniqueSeed.charCodeAt(i)) >>> 0;
  }
  return `${prefix}-${basis || "entry"}-${hash.toString(36).slice(0, 6)}`.slice(0, 88);
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 5500,
): Promise<Response> {
  if (!isSafeExternalHttpUrl(url)) {
    throw new Error("Blocked unsafe outbound URL");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let currentUrl = url;
    for (let hop = 0; hop < 3; hop++) {
      const res = await fetch(currentUrl, {
        ...init,
        signal: controller.signal,
        cache: "no-store",
        redirect: "manual",
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        if (!loc) return res;
        const resolved = new URL(loc, currentUrl).toString();
        if (!isSafeExternalHttpUrl(resolved)) {
          throw new Error("Blocked unsafe redirect target");
        }
        currentUrl = resolved;
        continue;
      }
      return res;
    }
    throw new Error("Too many redirects");
  } finally {
    clearTimeout(timer);
  }
}

async function getDynamoPackagesCached(): Promise<DynamoRawPackage[]> {
  if (dynamoRegistryCache && Date.now() - dynamoRegistryCache.fetchedAt < DYNAMO_CACHE_TTL_MS) {
    return dynamoRegistryCache.packages;
  }
  const res = await fetchWithTimeout(
    "https://dynamopackages.com/packages",
    { headers: { "User-Agent": "Neeleh-Architecture-Office-QuickBank/2.0" } },
    7000,
  );
  if (!res.ok) throw new Error(`Dynamo Registry HTTP ${res.status}`);
  const data = (await res.json()) as { content?: DynamoRawPackage[] };
  const packages = Array.isArray(data?.content) ? data.content : [];
  dynamoRegistryCache = { fetchedAt: Date.now(), packages };
  return packages;
}

async function upsertEcosystemDiscoveredItem(input: {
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
  priceNoteFa: string;
  priceNoteEn: string;
  versionOrRelease: string | null;
  sourceName: string;
  sourceUrl: string;
  developerSite?: string | null;
  sourceId: string;
  tags: string;
}): Promise<"added" | "updated"> {
  if (!isSafeExternalHttpUrl(input.sourceUrl)) return "updated";
  const safeDevSite =
    input.developerSite && isSafeExternalHttpUrl(input.developerSite)
      ? input.developerSite
      : null;

  const existing = await db.quickBankItem.findUnique({
    where: { slug: input.slug },
    select: { id: true },
  });

  if (existing) {
    await db.quickBankItem.update({
      where: { id: existing.id },
      data: {
        versionOrRelease: input.versionOrRelease,
        sourceUrl: input.sourceUrl,
        ...(safeDevSite ? { developerSite: safeDevSite } : {}),
        lastVerifiedAt: new Date(),
      },
    });
    return "updated";
  }

  await db.quickBankItem.create({
    data: {
      slug: input.slug,
      section: input.section,
      categoryFa: input.categoryFa,
      categoryEn: input.categoryEn,
      titleFa: input.titleFa,
      titleEn: input.titleEn,
      summaryFa: input.summaryFa,
      summaryEn: input.summaryEn,
      relatedSoftware: input.relatedSoftware,
      relatedSoftwareEn: input.relatedSoftwareEn,
      isStandalone: input.isStandalone,
      pricingModel: input.pricingModel,
      priceNoteFa: input.priceNoteFa,
      priceNoteEn: input.priceNoteEn,
      versionOrRelease: input.versionOrRelease,
      sourceName: input.sourceName,
      sourceUrl: input.sourceUrl,
      developerSite: safeDevSite,
      sourceId: input.sourceId,
      originType: "ECOSYSTEM_SYNC",
      availableInIran: "NA",
      highlightsFa:
        "بروزرسانی‌شده به‌صورت زنده از پایگاه توسعه‌دهندگان جهانی\nلینک سایت مرجع و مستندات سازنده متصل است",
      highlightsEn:
        "Synced live from global developer ecosystem registry\nIncludes direct reference and creator site links",
      tags: input.tags,
      featured: false,
      published: true,
      sortOrder: 60,
    },
  });
  return "added";
}

async function runQuickBankSyncInternal(
  trigger: "MANUAL" | "AUTO_STALE" | "CRON" | "ADMIN",
  force = false,
): Promise<QuickBankSyncResult> {
  const start = Date.now();
  await ensureQuickBankSeeded();

  if (!force && trigger === "MANUAL") {
    const lastLog = await db.quickBankSyncLog.findFirst({
      orderBy: { createdAt: "desc" },
    });
    if (lastLog && Date.now() - lastLog.createdAt.getTime() < PUBLIC_REFRESH_COOLDOWN_MS) {
      return {
        ok: true,
        trigger,
        skipped: true,
        reason: "Recently synced",
        sourcesChecked: 0,
        itemsUpdated: 0,
        itemsAdded: 0,
        durationMs: Date.now() - start,
        errors: [],
        syncedAt: lastLog.createdAt.toISOString(),
      };
    }
  }

  const sources = await db.quickBankSource.findMany({
    where: { isActive: true, syncEnabled: true },
    orderBy: { sortOrder: "asc" },
  });

  let sourcesChecked = 0;
  let itemsUpdated = 0;
  let itemsAdded = 0;
  const errors: string[] = [];

  for (const src of sources) {
    sourcesChecked += 1;
    try {
      if (
        src.kind === "GITHUB" &&
        src.githubRepo &&
        !src.githubRepo.includes("..") &&
        /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(src.githubRepo)
      ) {
        const repoUrl = `https://api.github.com/repos/${src.githubRepo}`;
        const repoRes = await fetchGithubWithFallback(repoUrl);

        if (repoRes.status === 403 || repoRes.status === 429) {
          await db.quickBankSource.update({
            where: { id: src.id },
            data: {
              lastStatus: "RATE_LIMITED",
              lastError: `GitHub API rate limit (${repoRes.status})`,
              lastSyncedAt: new Date(),
            },
          });
          errors.push(`${src.githubRepo}: rate-limited (${repoRes.status})`);
          continue;
        }
        if (!repoRes.ok) throw new Error(`HTTP ${repoRes.status}`);

        const repoData = (await repoRes.json()) as { stargazers_count?: number };
        let releaseTag: string | null = src.latestRelease;
        let releaseDate: Date | null = null;
        try {
          const relRes = await fetchGithubWithFallback(`${repoUrl}/releases/latest`);
          if (relRes.ok) {
            const relData = (await relRes.json()) as {
              tag_name?: string;
              name?: string;
              published_at?: string;
            };
            releaseTag = relData.tag_name || relData.name || releaseTag;
            if (relData.published_at) {
              const dt = new Date(relData.published_at);
              if (!Number.isNaN(dt.getTime())) releaseDate = dt;
            }
          } else {
            const tagsRes = await fetchGithubWithFallback(`${repoUrl}/tags?per_page=1`);
            if (tagsRes.ok) {
              const tagsData = (await tagsRes.json()) as Array<{ name?: string }>;
              if (tagsData[0]?.name) releaseTag = tagsData[0].name;
            }
          }
        } catch {
          // keep previous release tag
        }

        const now = new Date();
        await db.quickBankSource.update({
          where: { id: src.id },
          data: {
            starsCount: typeof repoData.stargazers_count === "number" ? repoData.stargazers_count : src.starsCount,
            latestRelease: releaseTag,
            lastSyncedAt: now,
            lastStatus: "OK",
            lastError: null,
          },
        });

        const linkedItems = await db.quickBankItem.findMany({
          where: { sourceId: src.id },
          select: { id: true, versionOrRelease: true },
        });
        for (const li of linkedItems) {
          await db.quickBankItem.update({
            where: { id: li.id },
            data: {
              versionOrRelease: releaseTag || li.versionOrRelease,
              lastVerifiedAt: releaseDate ?? now,
            },
          });
          itemsUpdated += 1;
        }
      } else if (src.kind === "GITHUB_TOPIC") {
        const endpoint =
          src.apiEndpoint && isSafeExternalHttpUrl(src.apiEndpoint)
            ? src.apiEndpoint
            : "https://api.github.com/search/repositories?q=topic:bim+OR+topic:ifc&sort=stars&per_page=8";
        const host = new URL(endpoint).hostname;
        if (host !== "api.github.com") throw new Error("Untrusted GitHub topic host");

        const res = await fetchGithubWithFallback(endpoint);
        if (res.status === 403 || res.status === 429) {
          await db.quickBankSource.update({
            where: { id: src.id },
            data: { lastStatus: "RATE_LIMITED", lastSyncedAt: new Date() },
          });
          continue;
        }
        if (!res.ok) throw new Error(`GitHub Search HTTP ${res.status}`);

        const data = (await res.json()) as {
          total_count?: number;
          items?: Array<{
            full_name?: string;
            name?: string;
            description?: string | null;
            html_url?: string;
            homepage?: string | null;
            stargazers_count?: number;
            topics?: string[];
          }>;
        };

        await db.quickBankSource.update({
          where: { id: src.id },
          data: {
            lastSyncedAt: new Date(),
            lastStatus: "OK",
            lastError: null,
            latestRelease: data.total_count ? `${data.total_count.toLocaleString()} repos` : src.latestRelease,
          },
        });

        for (const repo of (data.items ?? []).slice(0, 4)) {
          if (!repo.full_name || !repo.html_url || !isSafeExternalHttpUrl(repo.html_url)) continue;
          const desc = sanitizePlainText(repo.description || `Open-source BIM/AEC project ${repo.full_name}`);
          const outcome = await upsertEcosystemDiscoveredItem({
            slug: slugifyExternalSlug("gh-topic", repo.full_name, repo.name || repo.full_name),
            section: "TOOLS",
            categoryFa: "ابزارهای کشف‌شده در گیت‌هاب (Topic BIM/AEC)",
            categoryEn: "GitHub BIM / AEC Ecosystem",
            titleFa: `${repo.name} (${repo.full_name})`,
            titleEn: `${repo.name} (${repo.full_name})`,
            summaryFa: desc.slice(0, 260),
            summaryEn: desc.slice(0, 260),
            relatedSoftware: (repo.topics ?? []).slice(0, 3).join(" · ") || "OpenBIM / AEC",
            relatedSoftwareEn: (repo.topics ?? []).slice(0, 3).join(" · ") || "OpenBIM / AEC",
            isStandalone: true,
            pricingModel: "OPEN_SOURCE",
            priceNoteFa: "متن‌باز و رایگان (گیت‌هاب + وب‌سایت سازنده)",
            priceNoteEn: "Open Source (GitHub & Developer Website)",
            versionOrRelease: repo.stargazers_count ? `★ ${repo.stargazers_count}` : null,
            sourceName: "GitHub BIM Ecosystem",
            sourceUrl: repo.html_url,
            developerSite: repo.homepage && isSafeExternalHttpUrl(repo.homepage) ? repo.homepage : null,
            sourceId: src.id,
            tags: `github,ecosystem,bim,${(repo.topics ?? []).slice(0, 5).join(",")}`,
          });
          if (outcome === "added") itemsAdded += 1;
          else itemsUpdated += 1;
        }
      } else if (src.kind === "DYNAMO_PKG") {
        const pkgs = await getDynamoPackagesCached();
        const topPkgs = pkgs
          .filter((p) => !p.deprecated && p.name && (p.downloads ?? 0) > 25000)
          .sort((a, b) => (b.downloads ?? 0) - (a.downloads ?? 0))
          .slice(0, 5);

        await db.quickBankSource.update({
          where: { id: src.id },
          data: {
            lastSyncedAt: new Date(),
            lastStatus: "OK",
            lastError: null,
            latestRelease: `${pkgs.length.toLocaleString()} packages`,
          },
        });

        for (const p of topPkgs) {
          const pkgName = sanitizePlainText(p.name || "");
          if (!pkgName) continue;
          const latestVer = p.versions?.[p.versions.length - 1]?.version ?? null;
          const devUrl = p.site_url && isSafeExternalHttpUrl(p.site_url)
            ? p.site_url
            : p.repository_url && isSafeExternalHttpUrl(p.repository_url)
              ? p.repository_url
              : null;
          const desc = sanitizePlainText(p.description || `${pkgName} Dynamo package for Autodesk Revit.`);

          const outcome = await upsertEcosystemDiscoveredItem({
            slug: slugifyExternalSlug("dynamo", pkgName, pkgName),
            section: "TOOLS",
            categoryFa: "پکیج‌های Dynamo (توسعه‌دهندگان Revit)",
            categoryEn: "Dynamo BIM Developer Packages",
            titleFa: `پکیج Revit Dynamo: ${pkgName}`,
            titleEn: `${pkgName} (Dynamo for Revit Package)`,
            summaryFa: desc.slice(0, 260),
            summaryEn: desc.slice(0, 260),
            relatedSoftware: "Autodesk Revit · Dynamo BIM",
            relatedSoftwareEn: "Autodesk Revit · Dynamo",
            isStandalone: false,
            pricingModel: "OPEN_SOURCE",
            priceNoteFa: `رایگان روی DynamoPackages (${(p.downloads ?? 0).toLocaleString()} نصب)`,
            priceNoteEn: `Free via Dynamo Package Manager (${(p.downloads ?? 0).toLocaleString()} installs)`,
            versionOrRelease: latestVer,
            sourceName: "Dynamo Packages Registry",
            sourceUrl: `https://dynamopackages.com/`,
            developerSite: devUrl,
            sourceId: src.id,
            tags: "dynamo,revit,package,bim,developer",
          });
          if (outcome === "added") itemsAdded += 1;
          else itemsUpdated += 1;
        }
      } else if (src.kind === "BLENDER_EXT") {
        const res = await fetchWithTimeout(
          "https://extensions.blender.org/api/v1/extensions/?page_size=24",
          { headers: { "User-Agent": "Neeleh-Architecture-Office-QuickBank/2.0" } },
        );
        if (!res.ok) throw new Error(`Blender Extensions HTTP ${res.status}`);
        const json = (await res.json()) as {
          data?: Array<{
            id?: string;
            name?: string;
            version?: string;
            tagline?: string;
            type?: string;
            website?: string;
            maintainer?: string;
          }>;
        };
        const exts = (json.data ?? []).filter((e) => e.type === "add-on").slice(0, 4);

        await db.quickBankSource.update({
          where: { id: src.id },
          data: {
            lastSyncedAt: new Date(),
            lastStatus: "OK",
            lastError: null,
            latestRelease: exts[0]?.version ? `${exts[0].name} v${exts[0].version}` : "Synced",
          },
        });

        for (const ext of exts) {
          if (!ext.name || !ext.website || !isSafeExternalHttpUrl(ext.website)) continue;
          const outcome = await upsertEcosystemDiscoveredItem({
            slug: slugifyExternalSlug("blender-ext", ext.id || ext.name, ext.name),
            section: "TOOLS",
            categoryFa: "افزونه‌های Blender Extensions",
            categoryEn: "Blender Official Add-ons",
            titleFa: `افزونه بلندر: ${sanitizePlainText(ext.name)}`,
            titleEn: `${sanitizePlainText(ext.name)} (Blender Extension)`,
            summaryFa: sanitizePlainText(ext.tagline || "افزونه تاییدشده در مخزن رسمی Blender Extensions"),
            summaryEn: sanitizePlainText(ext.tagline || "Verified add-on from Blender Extensions"),
            relatedSoftware: "Blender 4.2+",
            relatedSoftwareEn: "Blender 4.2+ Add-on",
            isStandalone: false,
            pricingModel: "OPEN_SOURCE",
            priceNoteFa: `رایگان و تاییدشده (${sanitizePlainText(ext.maintainer || "Community")})`,
            priceNoteEn: `Free & verified (${sanitizePlainText(ext.maintainer || "Community")})`,
            versionOrRelease: ext.version ? `v${ext.version}` : null,
            sourceName: "Blender Extensions",
            sourceUrl: ext.website,
            developerSite: ext.website,
            sourceId: src.id,
            tags: "blender,extension,addon,3d",
          });
          if (outcome === "added") itemsAdded += 1;
          else itemsUpdated += 1;
        }
      } else if (src.kind === "NPM_REGISTRY") {
        const res = await fetchWithTimeout(
          "https://registry.npmjs.org/-/v1/search?text=bim+ifc+architecture+threejs&size=6",
          { headers: { "User-Agent": "Neeleh-Architecture-Office-QuickBank/2.0" } },
        );
        if (!res.ok) throw new Error(`npm HTTP ${res.status}`);
        const json = (await res.json()) as {
          objects?: Array<{
            package?: {
              name?: string;
              version?: string;
              description?: string;
              links?: { npm?: string; homepage?: string; repository?: string };
            };
          }>;
        };
        const pkgs = (json.objects ?? []).slice(0, 4);

        await db.quickBankSource.update({
          where: { id: src.id },
          data: {
            lastSyncedAt: new Date(),
            lastStatus: "OK",
            lastError: null,
            latestRelease: pkgs[0]?.package?.name ? `${pkgs[0].package.name}@${pkgs[0].package.version}` : "Synced",
          },
        });

        for (const obj of pkgs) {
          const p = obj.package;
          if (!p?.name) continue;
          const npmUrl = p.links?.npm && isSafeExternalHttpUrl(p.links.npm)
            ? p.links.npm
            : `https://www.npmjs.com/package/${encodeURIComponent(p.name)}`;
          const devUrl = p.links?.homepage && isSafeExternalHttpUrl(p.links.homepage)
            ? p.links.homepage
            : p.links?.repository && isSafeExternalHttpUrl(p.links.repository)
              ? p.links.repository
              : null;

          const outcome = await upsertEcosystemDiscoveredItem({
            slug: slugifyExternalSlug("npm", p.name, p.name),
            section: "TOOLS",
            categoryFa: "ابزارهای WebBIM و تحت مرورگر (npm)",
            categoryEn: "WebBIM & 3D JS Libraries (npm)",
            titleFa: `کتابخانه وب معماری: ${p.name}`,
            titleEn: `${p.name} (WebBIM / Three.js Package)`,
            summaryFa: sanitizePlainText(p.description || "موتور جاوااسکریپت برای نمایش و پردازش مدل‌های IFC و سه‌بعدی در وب."),
            summaryEn: sanitizePlainText(p.description || "Open-source npm library for web-based IFC & architectural 3D apps."),
            relatedSoftware: "Web / Three.js / Browser BIM",
            relatedSoftwareEn: "Web / Three.js / Browser BIM",
            isStandalone: true,
            pricingModel: "OPEN_SOURCE",
            priceNoteFa: "متن‌باز و رایگان (npm Registry)",
            priceNoteEn: "Free & Open Source (npm)",
            versionOrRelease: p.version ? `v${p.version}` : null,
            sourceName: "npm Registry",
            sourceUrl: npmUrl,
            developerSite: devUrl,
            sourceId: src.id,
            tags: "npm,webbim,ifc,threejs,javascript",
          });
          if (outcome === "added") itemsAdded += 1;
          else itemsUpdated += 1;
        }
      } else if (src.kind === "PYPI_JSON") {
        const res = await fetchWithTimeout("https://pypi.org/pypi/ifcopenshell/json", {
          headers: { "User-Agent": "Neeleh-Architecture-Office-QuickBank/2.0" },
        });
        if (!res.ok) throw new Error(`PyPI HTTP ${res.status}`);
        const json = (await res.json()) as {
          info?: { version?: string; home_page?: string; summary?: string };
        };
        await db.quickBankSource.update({
          where: { id: src.id },
          data: {
            lastSyncedAt: new Date(),
            lastStatus: "OK",
            lastError: null,
            latestRelease: json.info?.version ? `ifcopenshell v${json.info.version}` : "Synced",
          },
        });
      } else if (src.kind === "HF_SPACES") {
        const res = await fetchWithTimeout(
          "https://huggingface.co/api/spaces?search=architecture&sort=likes&limit=6",
          { headers: { "User-Agent": "Neeleh-Architecture-Office-QuickBank/2.0" } },
        );
        if (!res.ok) throw new Error(`HuggingFace HTTP ${res.status}`);
        const spaces = (await res.json()) as Array<{
          id?: string;
          likes?: number;
          sdk?: string;
        }>;
        const topSpaces = (Array.isArray(spaces) ? spaces : []).slice(0, 3);

        await db.quickBankSource.update({
          where: { id: src.id },
          data: {
            lastSyncedAt: new Date(),
            lastStatus: "OK",
            lastError: null,
            latestRelease: topSpaces[0]?.id ?? "Synced",
          },
        });

        for (const sp of topSpaces) {
          if (!sp.id) continue;
          const url = `https://huggingface.co/spaces/${sp.id}`;
          if (!isSafeExternalHttpUrl(url)) continue;
          const outcome = await upsertEcosystemDiscoveredItem({
            slug: slugifyExternalSlug("hf-space", sp.id, sp.id),
            section: "INNOVATIONS",
            categoryFa: "وب‌اپ‌های زنده AI معماری (HuggingFace)",
            categoryEn: "Live AI Architecture Apps (HuggingFace)",
            titleFa: `ابزار هوش مصنوعی: ${sp.id}`,
            titleEn: `${sp.id} (HuggingFace Architecture Space)`,
            summaryFa: `اپلیکیشن زنده هوش مصنوعی روی پلتفرم HuggingFace (${sp.sdk || "Gradio/Streamlit"}) ساخته و منتشرشده توسط توسعه‌دهندگان AI معماری.`,
            summaryEn: `Interactive architectural AI web app deployed on HuggingFace Spaces (${sp.sdk || "AI"}) with ${sp.likes ?? 0} community likes.`,
            relatedSoftware: "اجرای آنلاین در مرورگر (AI Web App)",
            relatedSoftwareEn: "Standalone Browser AI App",
            isStandalone: true,
            pricingModel: "FREE",
            priceNoteFa: `اجرای رایگان تحت وب (${sp.likes ?? 0} پسند)`,
            priceNoteEn: `Free interactive web app (${sp.likes ?? 0} likes)`,
            versionOrRelease: sp.likes ? `♥ ${sp.likes} likes` : null,
            sourceName: "HuggingFace Spaces",
            sourceUrl: url,
            developerSite: url,
            sourceId: src.id,
            tags: "huggingface,ai,architecture,space,webapp",
          });
          if (outcome === "added") itemsAdded += 1;
          else itemsUpdated += 1;
        }
      } else if (src.kind === "RSS" && src.feedUrl && isSafeExternalHttpUrl(src.feedUrl)) {
        const feedHost = new URL(src.feedUrl).hostname.replace(/^www\./, "");
        const srcHost = isSafeExternalHttpUrl(src.url)
          ? new URL(src.url).hostname.replace(/^www\./, "")
          : feedHost;
        // Allow root/subdomain pair (e.g. community.osarch.org -> osarch.org)
        if (feedHost !== srcHost && !feedHost.endsWith(`.${srcHost}`) && !srcHost.endsWith(`.${feedHost}`)) {
          throw new Error("Feed host mismatch");
        }

        const feedRes = await fetchWithTimeout(src.feedUrl, {
          headers: { "User-Agent": "Neeleh-Architecture-Office-QuickBank/2.0" },
        });
        if (!feedRes.ok) throw new Error(`Feed HTTP ${feedRes.status}`);
        const xml = await feedRes.text();
        const entries = parseRssOrAtomEntries(xml, 2);
        const now = new Date();

        await db.quickBankSource.update({
          where: { id: src.id },
          data: {
            lastSyncedAt: now,
            lastStatus: "OK",
            lastError: null,
            latestRelease: entries[0]?.title.slice(0, 48) ?? src.latestRelease,
          },
        });

        for (const entry of entries) {
          const slug = slugifyExternalSlug("feed", `${src.slug}:${entry.link}`, entry.title);
          const outcome = await upsertEcosystemDiscoveredItem({
            slug,
            section: src.domain === "MATERIALS" ? "MATERIALS" : src.domain === "INNOVATIONS" ? "INNOVATIONS" : "TOOLS",
            categoryFa:
              src.domain === "MATERIALS"
                ? "تازه‌های مصالح جهانی (RSS)"
                : src.domain === "TOOLS"
                  ? "تازه‌های ابزار و پلاگین (RSS)"
                  : "نوآوری‌ها و متریال‌های روز جهان (RSS)",
            categoryEn:
              src.domain === "MATERIALS"
                ? "Latest Global Materials (Feed)"
                : src.domain === "TOOLS"
                  ? "Latest Tool Releases (Feed)"
                  : "Global Architecture & Material Dispatches",
            titleFa: entry.title,
            titleEn: entry.title,
            summaryFa:
              entry.summary ||
              `بروزرسانی زنده دریافت‌شده از ${src.nameFa}. برای مشاهده جزئیات کامل، لینک منبع را باز کنید.`,
            summaryEn:
              entry.summary ||
              `Live update synced from ${src.nameEn}. Open the reference link for full specs.`,
            relatedSoftware:
              src.slug.includes("rhino")
                ? "Rhino / Grasshopper"
                : src.slug.includes("blender")
                  ? "Blender"
                  : "وب‌سایت مرجع بین‌المللی",
            relatedSoftwareEn:
              src.slug.includes("rhino")
                ? "Rhino / Grasshopper"
                : src.slug.includes("blender")
                  ? "Blender"
                  : "Global Portal / RSS",
            isStandalone: src.domain !== "TOOLS",
            pricingModel: src.domain === "MATERIALS" ? "OFFICIAL" : "FREEMIUM",
            priceNoteFa: "بررسی جزئیات در صفحه سازنده / مرجع",
            priceNoteEn: "See official publisher page for details",
            versionOrRelease: entry.publishedAt ? entry.publishedAt.toISOString().slice(0, 10) : null,
            sourceName: src.nameEn,
            sourceUrl: entry.link,
            developerSite: entry.link,
            sourceId: src.id,
            tags: `rss,${src.domain.toLowerCase()},${src.slug}`,
          });
          if (outcome === "added") itemsAdded += 1;
          else itemsUpdated += 1;
        }
      } else if (isSafeExternalHttpUrl(src.url)) {
        const headRes = await fetchWithTimeout(src.url, { method: "HEAD" }, 4500).catch(() => null);
        await db.quickBankSource.update({
          where: { id: src.id },
          data: {
            lastSyncedAt: new Date(),
            lastStatus: headRes && headRes.ok ? "OK" : "READY",
            lastError: null,
          },
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sync error";
      errors.push(`${src.slug}: ${msg}`);
      await db.quickBankSource.update({
        where: { id: src.id },
        data: {
          lastSyncedAt: new Date(),
          lastStatus: "ERROR",
          lastError: msg.slice(0, 180),
        },
      });
    }
  }

  const durationMs = Date.now() - start;
  const status = errors.length === 0 ? "SUCCESS" : errors.length < sourcesChecked ? "PARTIAL" : "FAILED";
  const summary = `${sourcesChecked} platforms/sources checked, ${itemsUpdated} refreshed, ${itemsAdded} new entries ingested.`;

  await db.quickBankSyncLog.create({
    data: {
      trigger,
      status,
      sourcesChecked,
      itemsUpdated,
      itemsAdded,
      summary,
      errorMessage: errors.length > 0 ? errors.slice(0, 5).join(" | ") : null,
      durationMs,
    },
  });

  return {
    ok: status !== "FAILED",
    trigger,
    sourcesChecked,
    itemsUpdated,
    itemsAdded,
    durationMs,
    errors,
    syncedAt: new Date().toISOString(),
  };
}

export async function syncQuickBankSources(
  trigger: "MANUAL" | "AUTO_STALE" | "CRON" | "ADMIN" = "MANUAL",
  force = false,
): Promise<QuickBankSyncResult> {
  if (activeSyncPromise) {
    return activeSyncPromise;
  }
  activeSyncPromise = runQuickBankSyncInternal(trigger, force).finally(() => {
    activeSyncPromise = null;
  });
  return activeSyncPromise;
}

export async function syncQuickBankIfStale(): Promise<void> {
  await ensureQuickBankSeeded();
  if (activeSyncPromise) return;
  const lastLog = await db.quickBankSyncLog.findFirst({
    orderBy: { createdAt: "desc" },
  });
  const isStale = !lastLog || Date.now() - lastLog.createdAt.getTime() > STALE_THRESHOLD_MS;
  if (isStale) {
    void syncQuickBankSources("AUTO_STALE", false).catch(() => {});
  }
}

/**
 * Live Multi-Platform Federated Discovery:
 * Queries Dynamo Packages (3,100+), Blender Extensions, npm Registry, GitHub Search, and HuggingFace Spaces
 * concurrently so users can search across tens of thousands of external developer tools and homepages.
 */
export async function discoverGlobalEcosystemTools(
  rawQuery: string,
  ecosystem: string = "ALL",
): Promise<{
  results: DiscoveredEcosystemEntry[];
  checkedPlatforms: string[];
}> {
  const q = rawQuery.replace(/[^\p{L}\p{N}\s._-]/gu, " ").trim().slice(0, 64) || "architecture";
  const ql = q.toLowerCase();
  const results: DiscoveredEcosystemEntry[] = [];
  const checkedPlatforms: string[] = [];

  const want = (key: string) => ecosystem === "ALL" || ecosystem === key;

  const tasks: Array<Promise<void>> = [];

  if (want("DYNAMO")) {
    tasks.push(
      (async () => {
        const pkgs = await getDynamoPackagesCached();
        checkedPlatforms.push("DynamoPackages");
        const hits = pkgs
          .filter((p) => {
            if (p.deprecated || !p.name) return false;
            return `${p.name} ${p.description || ""}`.toLowerCase().includes(ql);
          })
          .sort((a, b) => (b.downloads ?? 0) - (a.downloads ?? 0))
          .slice(0, 6);

        for (const p of hits) {
          const name = sanitizePlainText(p.name || "");
          const ver = p.versions?.[p.versions.length - 1]?.version ?? null;
          const devSite =
            p.site_url && isSafeExternalHttpUrl(p.site_url)
              ? p.site_url
              : p.repository_url && isSafeExternalHttpUrl(p.repository_url)
                ? p.repository_url
                : null;
          results.push({
            id: `dyn-${name}`,
            title: name,
            summary: sanitizePlainText(p.description || "Revit Dynamo package"),
            platform: "Dynamo Packages (Revit)",
            platformKey: "DYNAMO",
            sourceUrl: "https://dynamopackages.com/",
            developerSite: devSite,
            relatedSoftware: "Autodesk Revit · Dynamo BIM",
            isStandalone: false,
            pricingModel: "OPEN_SOURCE",
            version: ver,
            metricLabel: p.downloads ? `${p.downloads.toLocaleString()} downloads` : null,
            sectionHint: "TOOLS",
          });
        }
      })(),
    );
  }

  if (want("BLENDER")) {
    tasks.push(
      (async () => {
        const res = await fetchWithTimeout(
          "https://extensions.blender.org/api/v1/extensions/?page_size=40",
          { headers: { "User-Agent": "Neeleh-Architecture-Office-QuickBank/2.0" } },
          4500,
        );
        if (!res.ok) return;
        checkedPlatforms.push("BlenderExtensions");
        const json = (await res.json()) as {
          data?: Array<{
            id?: string;
            name?: string;
            version?: string;
            tagline?: string;
            type?: string;
            website?: string;
            maintainer?: string;
          }>;
        };
        const hits = (json.data ?? [])
          .filter((e) => {
            if (e.type !== "add-on" || !e.name) return false;
            const hay = `${e.name} ${e.tagline || ""} ${e.maintainer || ""}`.toLowerCase();
            return hay.includes(ql) || ql === "architecture" || ql === "blender";
          })
          .slice(0, 5);

        for (const ext of hits) {
          if (!ext.website || !isSafeExternalHttpUrl(ext.website)) continue;
          results.push({
            id: `bl-${ext.id || ext.name}`,
            title: sanitizePlainText(ext.name || ""),
            summary: sanitizePlainText(ext.tagline || "Blender add-on"),
            platform: "Blender Extensions",
            platformKey: "BLENDER",
            sourceUrl: ext.website,
            developerSite: ext.website,
            relatedSoftware: "Blender 4.2+",
            isStandalone: false,
            pricingModel: "OPEN_SOURCE",
            version: ext.version ? `v${ext.version}` : null,
            metricLabel: ext.maintainer ? sanitizePlainText(ext.maintainer) : null,
            sectionHint: "TOOLS",
          });
        }
      })(),
    );
  }

  if (want("NPM")) {
    tasks.push(
      (async () => {
        const searchQ = `${q} architecture bim ifc`;
        const res = await fetchWithTimeout(
          `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(searchQ)}&size=6`,
          { headers: { "User-Agent": "Neeleh-Architecture-Office-QuickBank/2.0" } },
          4500,
        );
        if (!res.ok) return;
        checkedPlatforms.push("npmRegistry");
        const json = (await res.json()) as {
          objects?: Array<{
            package?: {
              name?: string;
              version?: string;
              description?: string;
              links?: { npm?: string; homepage?: string; repository?: string };
            };
          }>;
        };
        for (const o of json.objects ?? []) {
          const p = o.package;
          if (!p?.name) continue;
          const npmUrl = p.links?.npm && isSafeExternalHttpUrl(p.links.npm)
            ? p.links.npm
            : `https://www.npmjs.com/package/${encodeURIComponent(p.name)}`;
          const devUrl = p.links?.homepage && isSafeExternalHttpUrl(p.links.homepage)
            ? p.links.homepage
            : p.links?.repository && isSafeExternalHttpUrl(p.links.repository)
              ? p.links.repository
              : null;
          results.push({
            id: `npm-${p.name}`,
            title: p.name,
            summary: sanitizePlainText(p.description || "WebBIM / Three.js library"),
            platform: "npm Registry (WebBIM)",
            platformKey: "NPM",
            sourceUrl: npmUrl,
            developerSite: devUrl,
            relatedSoftware: "Web / Three.js / IFC.js",
            isStandalone: true,
            pricingModel: "OPEN_SOURCE",
            version: p.version ? `v${p.version}` : null,
            metricLabel: "npm package",
            sectionHint: "TOOLS",
          });
        }
      })(),
    );
  }

  if (want("HUGGINGFACE")) {
    tasks.push(
      (async () => {
        const res = await fetchWithTimeout(
          `https://huggingface.co/api/spaces?search=${encodeURIComponent(q)}&sort=likes&limit=6`,
          { headers: { "User-Agent": "Neeleh-Architecture-Office-QuickBank/2.0" } },
          4500,
        );
        if (!res.ok) return;
        checkedPlatforms.push("HuggingFaceSpaces");
        const arr = (await res.json()) as Array<{ id?: string; likes?: number; sdk?: string }>;
        for (const sp of Array.isArray(arr) ? arr : []) {
          if (!sp.id) continue;
          const url = `https://huggingface.co/spaces/${sp.id}`;
          if (!isSafeExternalHttpUrl(url)) continue;
          results.push({
            id: `hf-${sp.id}`,
            title: sp.id,
            summary: `Interactive AI Space (${sp.sdk || "Gradio"}) built by ${sp.id.split("/")[0]}`,
            platform: "HuggingFace Spaces (AI)",
            platformKey: "HUGGINGFACE",
            sourceUrl: url,
            developerSite: url,
            relatedSoftware: "Standalone Browser AI",
            isStandalone: true,
            pricingModel: "FREE",
            version: sp.sdk || "AI Space",
            metricLabel: sp.likes ? `♥ ${sp.likes}` : null,
            sectionHint: "INNOVATIONS",
          });
        }
      })(),
    );
  }

  if (want("GITHUB")) {
    tasks.push(
      (async () => {
        const ghQuery = `${q} bim OR architecture OR rhino OR revit`;
        const res = await fetchGithubWithFallback(
          `https://api.github.com/search/repositories?q=${encodeURIComponent(ghQuery)}&sort=stars&per_page=6`,
          4500,
        );
        if (!res.ok) return;
        checkedPlatforms.push("GitHub");
        const json = (await res.json()) as {
          items?: Array<{
            full_name?: string;
            name?: string;
            description?: string | null;
            html_url?: string;
            homepage?: string | null;
            stargazers_count?: number;
            topics?: string[];
          }>;
        };
        for (const r of json.items ?? []) {
          if (!r.full_name || !r.html_url || !isSafeExternalHttpUrl(r.html_url)) continue;
          results.push({
            id: `gh-${r.full_name}`,
            title: `${r.name} (${r.full_name})`,
            summary: sanitizePlainText(r.description || "Open-source architectural repository"),
            platform: "GitHub Repositories",
            platformKey: "GITHUB",
            sourceUrl: r.html_url,
            developerSite: r.homepage && isSafeExternalHttpUrl(r.homepage) ? r.homepage : null,
            relatedSoftware: (r.topics ?? []).slice(0, 3).join(" · ") || "OpenBIM / AEC",
            isStandalone: true,
            pricingModel: "OPEN_SOURCE",
            version: null,
            metricLabel: typeof r.stargazers_count === "number" ? `★ ${r.stargazers_count.toLocaleString()}` : null,
            sectionHint: "TOOLS",
          });
        }
      })(),
    );
  }

  await Promise.allSettled(tasks);
  return { results, checkedPlatforms };
}

export async function getQuickBankSnapshot() {
  await ensureQuickBankSeeded();
  const [sources, items, lastSync] = await Promise.all([
    db.quickBankSource.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: { _count: { select: { items: { where: { published: true } } } } },
    }),
    db.quickBankItem.findMany({
      where: { published: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { lastVerifiedAt: "desc" }],
    }),
    db.quickBankSyncLog.findFirst({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return { sources, items, lastSync };
}
