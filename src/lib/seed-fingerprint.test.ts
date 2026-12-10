import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  SEED_WATCH_FILES,
  computeSeedFingerprint,
  normalizeCatalogSyncMode,
  readSeedHashMarker,
  writeSeedHashMarker,
} from "./seed-fingerprint";

describe("normalizeCatalogSyncMode", () => {
  test("recognizes valid modes and defaults safely to FULL_CATALOG", () => {
    expect(normalizeCatalogSyncMode("FULL_CATALOG")).toBe("FULL_CATALOG");
    expect(normalizeCatalogSyncMode("additive_only")).toBe("ADDITIVE_ONLY");
    expect(normalizeCatalogSyncMode(" none ")).toBe("NONE");
    expect(normalizeCatalogSyncMode(undefined)).toBe("FULL_CATALOG");
    expect(normalizeCatalogSyncMode("unknown")).toBe("FULL_CATALOG");
  });
});

describe("computeSeedFingerprint & marker persistence", () => {
  test("produces deterministic SHA-256 hex matching watch file contents", () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "neeleh-seed-fp-"));
    try {
      for (const rel of SEED_WATCH_FILES) {
        const abs = path.join(tmpRoot, rel);
        fs.mkdirSync(path.dirname(abs), { recursive: true });
        fs.writeFileSync(abs, `initial:${rel}`, "utf8");
      }
      const h1 = computeSeedFingerprint(tmpRoot);
      const h2 = computeSeedFingerprint(tmpRoot);
      expect(h1).toHaveLength(64);
      expect(h1).toBe(h2);

      // Modifying any watched seed file changes the hash
      fs.writeFileSync(
        path.join(tmpRoot, SEED_WATCH_FILES[0]),
        `updated:${SEED_WATCH_FILES[0]}`,
        "utf8",
      );
      const h3 = computeSeedFingerprint(tmpRoot);
      expect(h3).not.toBe(h1);

      expect(readSeedHashMarker(tmpRoot)).toBeNull();
      writeSeedHashMarker(tmpRoot, h3);
      expect(readSeedHashMarker(tmpRoot)).toBe(h3);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  test("computes identical fingerprint on the live workspace repo", () => {
    const repoRoot = path.resolve(import.meta.dir, "..", "..");
    const hash = computeSeedFingerprint(repoRoot);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });
});
