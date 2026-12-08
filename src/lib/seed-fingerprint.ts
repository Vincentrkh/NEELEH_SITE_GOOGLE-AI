import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * Pure Node/TS utility (no `@/` path aliases or Next.js imports) so both the
 * server runtime, CLI scripts (`scripts/sync-catalog.ts`), and unit tests can
 * compute identical SHA-256 fingerprints across repository seed datasets.
 */
export const SEED_WATCH_FILES = [
  "scripts/data/curriculum-seed.json",
  "scripts/seed-courses.ts",
  "scripts/seed-en-translations.ts",
  "scripts/seed-course-articles.ts",
  "src/lib/quick-bank-seed.ts",
  "src/lib/exam-seed-data.ts",
  "src/lib/permissions.ts",
  "src/lib/menu-defaults.ts",
] as const;

export type CatalogSyncMode = "FULL_CATALOG" | "ADDITIVE_ONLY" | "NONE";

export const SEED_HASH_MARKER_REL = "db/.seed-sync-hash";

export function normalizeCatalogSyncMode(raw: unknown): CatalogSyncMode {
  const val = typeof raw === "string" ? raw.trim().toUpperCase() : "";
  if (val === "ADDITIVE_ONLY") return "ADDITIVE_ONLY";
  if (val === "NONE") return "NONE";
  return "FULL_CATALOG";
}

export function computeSeedFingerprint(root: string): string {
  const hash = crypto.createHash("sha256");
  for (const rel of SEED_WATCH_FILES) {
    const abs = path.join(root, rel);
    hash.update(rel);
    hash.update("\0");
    if (fs.existsSync(abs)) {
      const buf = fs.readFileSync(abs);
      hash.update(String(buf.length));
      hash.update("\0");
      hash.update(buf);
    } else {
      hash.update("MISSING");
    }
    hash.update("\n");
  }
  return hash.digest("hex");
}

export function readSeedHashMarker(root: string): string | null {
  try {
    const abs = path.join(root, SEED_HASH_MARKER_REL);
    if (!fs.existsSync(abs)) return null;
    const content = fs.readFileSync(abs, "utf8").trim();
    return content || null;
  } catch {
    return null;
  }
}

export function writeSeedHashMarker(root: string, seedHash: string): void {
  const abs = path.join(root, SEED_HASH_MARKER_REL);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, `${seedHash}\n`, "utf8");
}
