import { db } from "@/lib/db";
import {
  SEED_QUICK_BANK_ITEMS,
  SEED_QUICK_BANK_SOURCES,
} from "@/lib/quick-bank-seed";

const STALE_THRESHOLD_MS = 12 * 60 * 60 * 1000; // 12 hours automatic background refresh
const PUBLIC_REFRESH_COOLDOWN_MS = 3 * 60 * 1000; // 3 minutes anti-abuse cooldown for public trigger

let activeSyncPromise: Promise<QuickBankSyncResult> | null = null;
let seededThisProcess = false;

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
 * Ensures the Quick Bank sources, curated tools/materials/standards/laws/innovations,
 * and Office navigation links exist in SQLite without overwriting admin edits.
 */
export async function ensureQuickBankSeeded(): Promise<void> {
  if (seededThisProcess) {
    const quickCount = await db.quickBankSource.count().catch(() => 0);
    if (quickCount > 0) return;
  }

  const [existingSourceCount, existingItemCount] = await Promise.all([
    db.quickBankSource.count(),
    db.quickBankItem.count(),
  ]);

  if (existingSourceCount === 0) {
    for (const s of SEED_QUICK_BANK_SOURCES) {
      await db.quickBankSource.upsert({
        where: { slug: s.slug },
        update: {},
        create: {
          slug: s.slug,
          nameFa: s.nameFa,
          nameEn: s.nameEn,
          url: s.url,
          feedUrl: s.feedUrl ?? null,
          githubRepo: s.githubRepo ?? null,
          kind: s.kind,
          domain: s.domain,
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
  }

  if (existingItemCount === 0) {
    const sources = await db.quickBankSource.findMany({
      select: { id: true, slug: true },
    });
    const sourceIdBySlug = new Map(sources.map((s) => [s.slug, s.id]));

    for (const item of SEED_QUICK_BANK_ITEMS) {
      await db.quickBankItem.upsert({
        where: { slug: item.slug },
        update: {},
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
  }

  // Non-destructively ensure /tool-bank appears in DB office_header & office_footer menus if those menus were already seeded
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

  seededThisProcess = true;
}

function getGithubHeaders(): HeadersInit {
  const token =
    process.env.GITHUB_TOKEN?.trim() ||
    process.env.GITHUB_UPDATE_TOKEN?.trim() ||
    "";
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Neeleh-Architecture-Office-QuickBank/1.0",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function sanitizePlainText(input: string): string {
  return input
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

function slugifyFeedSlug(sourceSlug: string, link: string, title: string): string {
  const basis = `${sourceSlug}-${title}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56);
  let hash = 0;
  for (let i = 0; i < link.length; i++) {
    hash = (hash * 31 + link.charCodeAt(i)) >>> 0;
  }
  return `feed-${basis || sourceSlug}-${hash.toString(36).slice(0, 6)}`;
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

async function runQuickBankSyncInternal(
  trigger: "MANUAL" | "AUTO_STALE" | "CRON" | "ADMIN",
  force = false,
): Promise<QuickBankSyncResult> {
  const start = Date.now();
  await ensureQuickBankSeeded();

  // Public manual trigger respects short anti-spam cooldown unless ADMIN/CRON or forced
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
      if (src.kind === "GITHUB" && src.githubRepo && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(src.githubRepo)) {
        const repoUrl = `https://api.github.com/repos/${src.githubRepo}`;
        const repoRes = await fetchWithTimeout(repoUrl, { headers: getGithubHeaders() });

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

        if (!repoRes.ok) {
          throw new Error(`HTTP ${repoRes.status}`);
        }

        const repoData = (await repoRes.json()) as {
          stargazers_count?: number;
          pushed_at?: string;
          default_branch?: string;
          html_url?: string;
        };

        let releaseTag: string | null = src.latestRelease;
        let releaseDate: Date | null = null;
        try {
          const relRes = await fetchWithTimeout(`${repoUrl}/releases/latest`, {
            headers: getGithubHeaders(),
          });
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
            const tagsRes = await fetchWithTimeout(`${repoUrl}/tags?per_page=1`, {
              headers: getGithubHeaders(),
            });
            if (tagsRes.ok) {
              const tagsData = (await tagsRes.json()) as Array<{ name?: string }>;
              if (tagsData[0]?.name) releaseTag = tagsData[0].name;
            }
          }
        } catch {
          // keep previous release tag if sub-request fails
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

        // Update linked items with fresh version & verification timestamp
        const linkedItems = await db.quickBankItem.findMany({
          where: { sourceId: src.id },
          select: { id: true, versionOrRelease: true },
        });
        for (const li of linkedItems) {
          const nextVer = releaseTag || li.versionOrRelease;
          await db.quickBankItem.update({
            where: { id: li.id },
            data: {
              versionOrRelease: nextVer,
              lastVerifiedAt: releaseDate ?? now,
            },
          });
          itemsUpdated += 1;
        }
      } else if (src.feedUrl && isSafeExternalHttpUrl(src.feedUrl)) {
        const feedHost = new URL(src.feedUrl).hostname;
        const srcHost = isSafeExternalHttpUrl(src.url) ? new URL(src.url).hostname : feedHost;
        // Only fetch feed URLs on the source's own domain (strict SSRF containment)
        if (feedHost !== srcHost && !feedHost.endsWith(`.${srcHost}`)) {
          throw new Error("Feed host mismatch");
        }

        const feedRes = await fetchWithTimeout(src.feedUrl, {
          headers: { "User-Agent": "Neeleh-Architecture-Office-QuickBank/1.0" },
        });
        if (!feedRes.ok) {
          throw new Error(`Feed HTTP ${feedRes.status}`);
        }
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
          const slug = slugifyFeedSlug(src.slug, entry.link, entry.title);
          const existing = await db.quickBankItem.findUnique({ where: { slug }, select: { id: true } });
          if (existing) {
            await db.quickBankItem.update({
              where: { id: existing.id },
              data: {
                lastVerifiedAt: entry.publishedAt ?? now,
                sourceUrl: entry.link,
              },
            });
            itemsUpdated += 1;
          } else {
            await db.quickBankItem.create({
              data: {
                slug,
                section: src.domain,
                categoryFa:
                  src.domain === "MATERIALS"
                    ? "تازه‌های مصالح جهانی (RSS)"
                    : src.domain === "TOOLS"
                      ? "تازه‌های ابزار و پلاگین (RSS)"
                      : "بروزرسانی تخصصی منابع",
                categoryEn:
                  src.domain === "MATERIALS"
                    ? "Latest Global Materials (Feed)"
                    : src.domain === "TOOLS"
                      ? "Latest Tool Releases (Feed)"
                      : "Latest Technical Updates",
                titleFa: entry.title,
                titleEn: entry.title,
                summaryFa:
                  entry.summary ||
                  `بروزرسانی دریافت‌شده از فید رسمی ${src.nameFa}. برای بررسی جزئیات فنی، منبع مرجع را باز کنید.`,
                summaryEn:
                  entry.summary ||
                  `Live update synced from ${src.nameEn}. Open the reference source link for full specifications.`,
                relatedSoftware:
                  src.slug.includes("rhino")
                    ? "Rhino / Grasshopper"
                    : src.slug.includes("blender")
                      ? "Blender"
                      : "مستقل / مرجع تخصصی",
                relatedSoftwareEn:
                  src.slug.includes("rhino")
                    ? "Rhino / Grasshopper"
                    : src.slug.includes("blender")
                      ? "Blender"
                      : "Reference / Portal",
                isStandalone: src.domain !== "TOOLS",
                pricingModel: src.domain === "MATERIALS" ? "OFFICIAL" : "FREEMIUM",
                priceNoteFa: "بررسی جزئیات لایسنس و قیمت در صفحه منبع",
                priceNoteEn: "See official source page for pricing & licensing",
                sourceName: src.nameEn,
                sourceUrl: entry.link,
                sourceId: src.id,
                originType: "RSS_SYNC",
                availableInIran: src.domain === "MATERIALS" ? "LIMITED_IMPORT" : "NA",
                iranMarketNoteFa:
                  src.domain === "MATERIALS"
                    ? "معرفی جدید در فید جهانی؛ پیش از تجویز در پروژه، وضعیت واردات و تاییدیه BHRC بررسی شود."
                    : undefined,
                iranMarketNoteEn:
                  src.domain === "MATERIALS"
                    ? "Newly indexed from global feed; verify local availability and BHRC certification prior to specification."
                    : undefined,
                published: true,
                publishedAt: entry.publishedAt ?? now,
                lastVerifiedAt: now,
                sortOrder: 50,
              },
            });
            itemsAdded += 1;
          }
        }
      } else {
        // Portal / Registry heartbeat check
        if (isSafeExternalHttpUrl(src.url)) {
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
  const summary = `${sourcesChecked} sources checked, ${itemsUpdated} items refreshed, ${itemsAdded} new entries added.`;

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

/**
 * Triggers an asynchronous non-blocking sync when data is older than 12h
 * so public reads stay fast while the Quick Bank continuously stays fresh.
 */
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
