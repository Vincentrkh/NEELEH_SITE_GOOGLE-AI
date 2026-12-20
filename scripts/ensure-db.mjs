#!/usr/bin/env node
/**
 * Ensures the SQLite database (`db/custom.db`) exists, matches the Prisma schema,
 * and stays synchronized with repository catalog/seed datasets without overwriting
 * users, enrollments, leads, or admin theme customizations.
 * Fast-path (<10ms) when `db/custom.db` and `db/.seed-sync-hash` match.
 */
import crypto from "node:crypto";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dbDir = path.join(root, "db");
const dbFile = path.join(dbDir, "custom.db");
const hashMarkerFile = path.join(dbDir, ".seed-sync-hash");

const SEED_WATCH_FILES = [
  "scripts/data/curriculum-seed.json",
  "scripts/seed-courses.ts",
  "scripts/seed-en-translations.ts",
  "scripts/seed-course-articles.ts",
  "src/lib/quick-bank-seed.ts",
  "src/lib/exam-seed-data.ts",
  "src/lib/permissions.ts",
  "src/lib/menu-defaults.ts",
];

function computeSeedFingerprint() {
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

function run(cmd) {
  execSync(cmd, { cwd: root, stdio: "inherit" });
}

const hasDb = fs.existsSync(dbFile) && fs.statSync(dbFile).size > 4096;

const localPrismaBin = path.join(root, "node_modules", ".bin", "prisma");
const localPrismaJs = path.join(root, "node_modules", "prisma", "build", "index.js");
const prismaClientPkg = path.join(root, "node_modules", "@prisma", "client");

if (!fs.existsSync(prismaClientPkg) || (!fs.existsSync(localPrismaBin) && !fs.existsSync(localPrismaJs))) {
  console.log("[ensure-db] Missing Prisma dependencies — running npm install...");
  run("npm install");
}

const prismaBin = fs.existsSync(localPrismaBin)
  ? `"${localPrismaBin}"`
  : fs.existsSync(localPrismaJs)
    ? `"${process.execPath}" "${localPrismaJs}"`
    : "npx --no-install prisma";

if (!fs.existsSync(path.join(root, "node_modules", ".prisma"))) {
  run(`${prismaBin} generate`);
}

if (!hasDb) {
  console.log("[ensure-db] Initializing missing SQLite database at db/custom.db...");
  fs.mkdirSync(dbDir, { recursive: true });

  const hasBun = (() => {
    try {
      execSync("command -v bun", { stdio: "ignore" });
      return true;
    } catch {
      return false;
    }
  })();

  run(`${prismaBin} db push --accept-data-loss`);
  if (hasBun) {
    run("bun scripts/seed.ts");
  } else {
    try {
      run("npx tsx scripts/seed.ts");
    } catch {
      console.warn("[ensure-db] scripts/seed.ts skipped (no bun/tsx); running catalog sync...");
    }
  }
  run(`node scripts/sync-catalog-runner.mjs --mode=FULL_CATALOG --force`);
  console.log("[ensure-db] Database initialized and seeded.");
} else {
  const expectedHash = computeSeedFingerprint();
  let savedHash = "";
  try {
    savedHash = fs.readFileSync(hashMarkerFile, "utf8").trim();
  } catch {
    savedHash = "";
  }
  if (savedHash !== expectedHash) {
    console.log("[ensure-db] Catalog seed dataset changed; reconciling updates safely...");
    try {
      run(`node scripts/sync-catalog-runner.mjs --if-changed`);
    } catch (err) {
      console.warn(
        "[ensure-db] Catalog sync warning:",
        err instanceof Error ? err.message : String(err),
      );
    }
  }
}
