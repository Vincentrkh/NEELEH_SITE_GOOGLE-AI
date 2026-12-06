#!/usr/bin/env node
/**
 * Ensures the SQLite database (`db/custom.db`) exists, matches the Prisma schema,
 * and is seeded before `next dev` starts—preventing Error code 14 after snapshot resets.
 * Fast-path (<10ms) when `db/custom.db` already exists and is non-empty.
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dbDir = path.join(root, "db");
const dbFile = path.join(dbDir, "custom.db");

function run(cmd) {
  execSync(cmd, { cwd: root, stdio: "inherit" });
}

const hasDb = fs.existsSync(dbFile) && fs.statSync(dbFile).size > 4096;

const localPrisma = path.join(root, "node_modules", ".bin", "prisma");
const prismaBin = fs.existsSync(localPrisma) ? `"${localPrisma}"` : "npx --no-install prisma";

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

  const runner = hasBun ? "bun" : "npx tsx";

  run(`${prismaBin} db push --accept-data-loss`);
  run(`${runner} scripts/seed.ts`);
  run(`${runner} scripts/seed-courses.ts`);
  run(`${runner} scripts/seed-en-translations.ts`);
  run(`${runner} scripts/seed-course-articles.ts`);
  run(`${runner} scripts/seed-quick-bank.ts`);
  run(
    `${runner} -e 'import { ensureDefaultCourseExams } from "./src/lib/exam-seed"; ensureDefaultCourseExams().then(() => process.exit(0));'`,
  );
  console.log("[ensure-db] Database initialized and seeded.");
}
