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
  console.error(
    "[ensure-db] Missing Prisma dependencies in node_modules. Wait for dependency installation (bun install) to finish before starting the dev server.",
  );
  process.exit(1);
}

const prismaBin = fs.existsSync(localPrismaBin)
  ? `"${localPrismaBin}"`
  : fs.existsSync(localPrismaJs)
    ? `"${process.execPath}" "${localPrismaJs}"`
    : "npx --no-install prisma";

const prismaClientIndex = path.join(root, "node_modules", ".prisma", "client", "index.d.ts");
const clientMissingProdModels =
  fs.existsSync(prismaClientIndex) &&
  !fs.readFileSync(prismaClientIndex, "utf8").includes("productionProject");

if (!fs.existsSync(path.join(root, "node_modules", ".prisma")) || clientMissingProdModels) {
  run(`${prismaBin} generate`);
}

function splitSqlStatements(sql) {
  const cleaned = sql.replace(/--.*$/gm, "");
  const statements = [];
  let current = "";
  let inTriggerBlock = false;
  for (const rawLine of cleaned.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/^CREATE\s+TRIGGER\b/i.test(line)) inTriggerBlock = true;
    current += (current ? "\n" : "") + rawLine;
    if (inTriggerBlock) {
      if (/^END\s*;\s*$/i.test(line)) {
        statements.push(current.trim().replace(/;$/, ""));
        current = "";
        inTriggerBlock = false;
      }
    } else if (line.endsWith(";")) {
      statements.push(current.trim().replace(/;$/, ""));
      current = "";
    }
  }
  if (current.trim()) statements.push(current.trim().replace(/;$/, ""));
  return statements;
}

async function bootstrapEmptyDevDb(absDbFile) {
  fs.mkdirSync(path.dirname(absDbFile), { recursive: true });
  if (fs.existsSync(absDbFile) && fs.statSync(absDbFile).size > 0) {
    throw new Error(`Refusing to bootstrap non-empty database: ${absDbFile}`);
  }
  console.log("[ensure-db] Bootstrapping empty local dev SQLite DB non-destructively from prisma/schema.prisma...");
  const { execSync: exec } = await import("node:child_process");
  const ddl = exec(
    `${prismaBin} migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script`,
    { cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  );
  if (/\bDROP\s+TABLE\b/i.test(ddl)) {
    throw new Error("Refusing to apply generated DDL containing DROP TABLE.");
  }

  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient({
    datasources: { db: { url: `file:${absDbFile}` } },
  });
  try {
    const existingTables = await prisma.$queryRawUnsafe(
      `SELECT name FROM sqlite_master WHERE type = 'table'`,
    );
    if (Array.isArray(existingTables) && existingTables.length > 0) {
      throw new Error(`Refusing to bootstrap DB with ${existingTables.length} existing table(s).`);
    }
    await prisma.$queryRawUnsafe(`PRAGMA foreign_keys = ON;`);
    for (const stmt of splitSqlStatements(ddl)) {
      await prisma.$executeRawUnsafe(stmt);
    }
    const extraMigrations = [
      "prisma/migrations/20261222120200_phase1_1_one_accepted_proposal/migration.sql",
      "prisma/migrations/20261222140100_proposal_revision_triggers/migration.sql",
    ];
    for (const rel of extraMigrations) {
      const full = path.join(root, rel);
      if (!fs.existsSync(full)) continue;
      const sql = fs.readFileSync(full, "utf8");
      for (const stmt of splitSqlStatements(sql)) {
        await prisma.$executeRawUnsafe(stmt);
      }
    }
    console.log("[ensure-db] Empty local dev SQLite DB initialized cleanly.");
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}

async function ensureAdditiveProductionTables(absDbFile) {
  const migrationFile = path.join(
    root,
    "prisma",
    "migrations",
    "20261219093000_add_production_support",
    "migration.sql",
  );
  if (!fs.existsSync(migrationFile)) return;
  if (process.env.DATABASE_URL?.trim().toLowerCase().startsWith("postgres")) return;

  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient({
    datasources: { db: { url: `file:${absDbFile}` } },
  });
  try {
    const rows = await prisma.$queryRawUnsafe(
      `SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('ProductionLead','ProductionRequest','ProductionProposal','ProductionActivity')`,
    );
    const existing = new Set((rows || []).map((r) => r.name));
    const tablesReady =
      existing.has("ProductionLead") &&
      existing.has("ProductionRequest") &&
      existing.has("ProductionProposal") &&
      existing.has("ProductionActivity");

    if (!tablesReady) {
      console.log("[ensure-db] Adding missing Production Support tables safely (additive SQL)...");
      const rawSql = fs.readFileSync(migrationFile, "utf8");
      const statements = rawSql
        .replace(/--.*$/gm, "")
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) =>
          s
            .replace(/^CREATE\s+TABLE\s+"/i, 'CREATE TABLE IF NOT EXISTS "')
            .replace(/^CREATE\s+UNIQUE\s+INDEX\s+"/i, 'CREATE UNIQUE INDEX IF NOT EXISTS "')
            .replace(/^CREATE\s+INDEX\s+"/i, 'CREATE INDEX IF NOT EXISTS "'),
        );

      for (const stmt of statements) {
        await prisma.$executeRawUnsafe(stmt);
      }
    }

    const phase1aFile = path.join(
      root,
      "prisma",
      "migrations",
      "20261222120000_phase1a_crm_foundation",
      "migration.sql",
    );
    const phase1Rows = await prisma.$queryRawUnsafe(
      `SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('ProductionCompany','ProductionContact','ProductionProposalRevision')`,
    );
    const existingP1 = new Set((phase1Rows || []).map((r) => r.name));
    if (
      fs.existsSync(phase1aFile) &&
      (!existingP1.has("ProductionCompany") ||
        !existingP1.has("ProductionContact") ||
        !existingP1.has("ProductionProposalRevision"))
    ) {
      const p1Sql = fs.readFileSync(phase1aFile, "utf8");
      const p1Statements = p1Sql
        .replace(/--.*$/gm, "")
        .split(/;\s*\n/)
        .map((s) => s.trim())
        .filter((s) => /^CREATE\s+TABLE\b/i.test(s))
        .map((s) => s.replace(/^CREATE\s+TABLE\s+"/i, 'CREATE TABLE IF NOT EXISTS "'));
      for (const stmt of p1Statements) {
        await prisma.$executeRawUnsafe(stmt);
      }
    }

    const additiveCols = [
      { table: "ProductionLead", column: "companyWebsite", sqlType: "TEXT" },
      { table: "ProductionLead", column: "companyId", sqlType: "TEXT" },
      { table: "ProductionLead", column: "contactId", sqlType: "TEXT" },
      { table: "ProductionLead", column: "normalizedEmail", sqlType: "TEXT" },
      { table: "ProductionLead", column: "companyDomain", sqlType: "TEXT" },
      { table: "ProductionLead", column: "archivedAt", sqlType: "DATETIME" },
      { table: "ProductionRequest", column: "budgetRange", sqlType: "TEXT" },
      { table: "ProductionRequest", column: "preferredTimezone", sqlType: "TEXT" },
      { table: "ProductionRequest", column: "companyId", sqlType: "TEXT" },
      { table: "ProductionRequest", column: "contactId", sqlType: "TEXT" },
      { table: "ProductionRequest", column: "archivedAt", sqlType: "DATETIME" },
      { table: "ProductionProposal", column: "currentRevisionId", sqlType: "TEXT" },
      { table: "ProductionProposal", column: "archivedAt", sqlType: "DATETIME" },
      { table: "ProductionProposal", column: "archiveReason", sqlType: "TEXT" },
      { table: "ProductionActivity", column: "companyId", sqlType: "TEXT" },
      { table: "ProductionActivity", column: "contactId", sqlType: "TEXT" },
      { table: "ProductionActivity", column: "leadId", sqlType: "TEXT" },
      { table: "ProductionActivity", column: "proposalId", sqlType: "TEXT" },
    ];
    for (const col of additiveCols) {
      const info = await prisma.$queryRawUnsafe(`PRAGMA table_info("${col.table}")`);
      const hasCol = Array.isArray(info) && info.some((r) => r.name === col.column);
      if (!hasCol) {
        await prisma.$executeRawUnsafe(
          `ALTER TABLE "${col.table}" ADD COLUMN "${col.column}" ${col.sqlType}`,
        );
      }
    }
    if (!tablesReady) {
      console.log("[ensure-db] Production Support tables verified.");
    }
  } catch (err) {
    console.warn(
      "[ensure-db] Production Support table check warning:",
      err instanceof Error ? err.message : String(err),
    );
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}

const isPostgres = process.env.DATABASE_URL?.trim().toLowerCase().startsWith("postgres");
const canBootstrapEmpty =
  !isPostgres &&
  process.env.NODE_ENV !== "production" &&
  (!fs.existsSync(dbFile) || fs.statSync(dbFile).size === 0);

if (!hasDb) {
  if (canBootstrapEmpty) {
    await bootstrapEmptyDevDb(dbFile);
    try {
      run(`node scripts/sync-catalog-runner.mjs`);
    } catch (err) {
      console.warn(
        "[ensure-db] Initial catalog sync warning:",
        err instanceof Error ? err.message : String(err),
      );
    }
  } else {
    console.error(
      "[ensure-db] Missing db/custom.db. Refusing to run destructive 'prisma db push --accept-data-loss'. Apply versioned SQL migrations or 'npx prisma migrate deploy', then run seed scripts.",
    );
    process.exit(1);
  }
} else {
  await ensureAdditiveProductionTables(dbFile);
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
