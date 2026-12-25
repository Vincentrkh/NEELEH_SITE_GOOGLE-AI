import { parseProjectMonograph, type OfficePlate } from "@/lib/office-portfolio";

export type HeroMediaItem = {
  src: string;
  alt: string;
  href: string;
  projectSlug: string;
  kind: "cover" | "render" | "photo";
};

export type HeroMediaPools = {
  backgroundCovers: HeroMediaItem[];
  floatingImages: HeroMediaItem[];
};

export type HeroProjectSource = {
  slug: string;
  titleFa: string;
  titleEn: string;
  year: string;
  sortOrder: number;
  createdAt: Date | string;
  coverImageUrl: string | null;
  galleryJson: string | null;
};

const NON_RASTER_EXT_RE = /\.(svg|pdf|dwg|dxf|ai|eps|psd|zip)(\?|#|$)/i;
const DRAWING_DIR_RE =
  /\/(drawings?|plans?|sections?|elevations?|details?|cad|blueprints?|maps?|structural|diagrams?|shop-?drawings?)(\/|$)/i;
const COVER_DRAWING_NAME_RE =
  /(^|[-_])(plan|plans|section|sections|blueprint|cad|axonometric|isometric|site-?map|location|fea|laser|cnc|diagram|sheet|floorplan|shop)([-_.]|$)/i;

function normalizeAsciiDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

/**
 * Extracts the latest 4-digit year from a Persian or Gregorian year label
 * (e.g. "۱۴۰۱–۱۴۰۳" -> 1403, "2024" -> 2024).
 */
export function parseLatestProjectYear(year: string): number {
  const norm = normalizeAsciiDigits(year || "");
  const matches = norm.match(/\d{4}/g);
  if (!matches || matches.length === 0) return 0;
  return Math.max(...matches.map((m) => parseInt(m, 10)));
}

/**
 * Strict URL guard shared by both background covers and floating images.
 * Rejects SVGs, PDFs, CAD files, gitignored `/assets/aistudio/` paths, and
 * technical drawing directories.
 */
export function isAllowedHeroImageUrl(
  rawUrl: string | null | undefined,
  opts?: { strictCoverFilename?: boolean },
): boolean {
  const url = (rawUrl || "").trim();
  if (!url) return false;
  if (url.includes("/assets/aistudio/")) return false;
  if (NON_RASTER_EXT_RE.test(url)) return false;
  if (DRAWING_DIR_RE.test(url)) return false;

  if (opts?.strictCoverFilename) {
    const clean = url.split("?")[0]?.split("#")[0] ?? url;
    const baseName = clean.slice(clean.lastIndexOf("/") + 1);
    if (COVER_DRAWING_NAME_RE.test(baseName)) return false;
  }

  return (
    url.startsWith("/") ||
    /^https?:\/\//i.test(url)
  );
}

/**
 * Structured plate guard: allows ONLY photorealistic renders and real built
 * project photographs (`EXTERIOR` or `INTERIOR` with `surfaceTone === "photo"`).
 * Strictly excludes plans, elevations, sections, details, diagrams, and FEA sheets.
 */
export function isPhotoOrRenderPlate(plate: OfficePlate): boolean {
  if (plate.category !== "EXTERIOR" && plate.category !== "INTERIOR") {
    return false;
  }
  if (plate.surfaceTone !== "photo") {
    return false;
  }
  return isAllowedHeroImageUrl(plate.url);
}

function getCreatedAtMs(value: Date | string): number {
  if (value instanceof Date) return value.getTime();
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function interleaveByProject(groups: HeroMediaItem[][]): HeroMediaItem[] {
  const result: HeroMediaItem[] = [];
  let maxLen = 0;
  for (const g of groups) {
    if (g.length > maxLen) maxLen = g.length;
  }
  for (let i = 0; i < maxLen; i++) {
    for (const g of groups) {
      if (i < g.length) {
        result.push(g[i]!);
      }
    }
  }
  return result;
}

/**
 * Builds the default Hero brush-reveal media pools:
 * - `backgroundCovers`: featured cover images of the latest 6 published projects
 *   that have valid photographic covers (never drawings/plans/sections/details).
 * - `floatingImages`: all other renders and real built project photos across
 *   published projects (excluding covers, duplicates, and all technical drawings),
 *   round-robin interleaved across projects for visual variety.
 */
export function buildHeroMediaPools(
  projects: HeroProjectSource[],
  options?: {
    maxCovers?: number;
    lang?: "fa" | "en";
    getContentFingerprint?: (url: string) => string | null;
  },
): HeroMediaPools {
  const maxCovers = options?.maxCovers ?? 6;
  const fa = (options?.lang ?? "fa") === "fa";
  const fingerprintFn = options?.getContentFingerprint;

  // Sort latest projects first: max parsed year desc, createdAt desc, sortOrder asc.
  const sorted = [...projects].sort((a, b) => {
    const yearDiff = parseLatestProjectYear(b.year) - parseLatestProjectYear(a.year);
    if (yearDiff !== 0) return yearDiff;
    const createdDiff = getCreatedAtMs(b.createdAt) - getCreatedAtMs(a.createdAt);
    if (createdDiff !== 0) return createdDiff;
    return a.sortOrder - b.sortOrder;
  });

  const usedCoverUrls = new Set<string>();
  const usedCoverFingerprints = new Set<string>();
  const backgroundCovers: HeroMediaItem[] = [];
  const projectPhotoGroups: HeroMediaItem[][] = [];

  for (const project of sorted) {
    const monograph = parseProjectMonograph(project.galleryJson);
    const validPlates = monograph.plates.filter(isPhotoOrRenderPlate);
    const projectTitle = fa ? project.titleFa : project.titleEn;
    const href = `/portfolio/${project.slug}/`;

    // Determine valid cover image (prefer explicit coverImageUrl unless it points to a drawing).
    let coverUrl: string | null = null;
    if (project.coverImageUrl) {
      const matchingPlate = monograph.plates.find((p) => p.url === project.coverImageUrl);
      const plateAllowed = matchingPlate ? isPhotoOrRenderPlate(matchingPlate) : true;
      if (
        plateAllowed &&
        isAllowedHeroImageUrl(project.coverImageUrl, { strictCoverFilename: true })
      ) {
        coverUrl = project.coverImageUrl.trim();
      }
    }
    if (!coverUrl) {
      const fallbackPlate =
        validPlates.find((p) => p.category === "EXTERIOR" && !p.id.startsWith("photo-")) ||
        validPlates.find((p) => p.category === "EXTERIOR") ||
        validPlates[0];
      if (fallbackPlate) {
        coverUrl = fallbackPlate.url.trim();
      }
    }

    if (coverUrl && backgroundCovers.length < maxCovers && !usedCoverUrls.has(coverUrl)) {
      backgroundCovers.push({
        src: coverUrl,
        alt: projectTitle,
        href,
        projectSlug: project.slug,
        kind: "cover",
      });
      usedCoverUrls.add(coverUrl);
      const fp = fingerprintFn?.(coverUrl);
      if (fp) usedCoverFingerprints.add(fp);
    }

    const group: HeroMediaItem[] = [];
    for (const plate of validPlates) {
      const src = plate.url.trim();
      if (usedCoverUrls.has(src)) continue;
      group.push({
        src,
        alt: fa ? plate.titleFa : plate.titleEn,
        href,
        projectSlug: project.slug,
        kind: plate.id.startsWith("photo-") ? "photo" : "render",
      });
    }
    if (group.length > 0) {
      projectPhotoGroups.push(group);
    }
  }

  // Interleave project render/photo plates and deduplicate against covers & each other.
  const seenFloatingUrls = new Set<string>();
  const floatingImages: HeroMediaItem[] = [];
  for (const item of interleaveByProject(projectPhotoGroups)) {
    if (usedCoverUrls.has(item.src) || seenFloatingUrls.has(item.src)) continue;
    const fp = fingerprintFn?.(item.src);
    if (fp && usedCoverFingerprints.has(fp)) continue;
    seenFloatingUrls.add(item.src);
    if (fp) usedCoverFingerprints.add(fp);
    floatingImages.push(item);
  }

  return {
    backgroundCovers,
    floatingImages,
  };
}
