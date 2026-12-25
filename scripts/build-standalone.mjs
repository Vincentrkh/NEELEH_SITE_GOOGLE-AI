#!/usr/bin/env node
import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";

const root = process.cwd();
const isWin = process.platform === "win32";
const distDir = process.env.NEXT_DIST_DIR || ".next";

const PRESERVE_MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;
const preserveDir = path.join(root, ".next-static-preserve");
const distStaticDir = path.join(root, distDir, "static");

function isHashedStaticAsset(relPath) {
  const norm = relPath.replace(/\\/g, "/");
  if (
    norm.startsWith("chunks/") ||
    norm.startsWith("css/") ||
    norm.startsWith("media/")
  ) {
    return /\.(css|js|mjs|woff2?|ttf|otf|svg|png|jpg|jpeg|webp|avif)$/i.test(norm);
  }
  return false;
}

function copyTreeSafe(src, dst, opts = {}) {
  if (!fs.existsSync(src)) return;
  const { skipNames, onlyNew = false, filterRel, relBase = "", maxAgeMs = 0 } = opts;
  fs.mkdirSync(dst, { recursive: true });
  const now = Date.now();

  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (skipNames && skipNames.has(entry.name)) continue;
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      copyTreeSafe(s, d, { skipNames, onlyNew, filterRel, relBase: rel, maxAgeMs });
    } else if (entry.isFile()) {
      if (filterRel && !filterRel(rel)) continue;
      if (onlyNew && fs.existsSync(d)) continue;
      if (maxAgeMs > 0) {
        try {
          const st = fs.statSync(s);
          if (now - st.mtimeMs > maxAgeMs) continue;
        } catch {
          continue;
        }
      }
      try {
        fs.copyFileSync(s, d);
      } catch (err) {
        if (err && (err.code === "EBUSY" || err.code === "EPERM")) {
          continue;
        }
        throw err;
      }
    }
  }
}

function hasCompiledCss(dir) {
  if (!fs.existsSync(dir)) return false;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (hasCompiledCss(full)) return true;
    } else if (entry.isFile() && entry.name.endsWith(".css")) {
      try {
        if (fs.statSync(full).size > 0) return true;
      } catch {
        // ignore
      }
    }
  }
  return false;
}

function createCleanBuildEnv(targetDistDir) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (key.startsWith("__NEXT_PRIVATE_") || key.startsWith("NEXT_PRIVATE_")) {
      delete env[key];
    }
  }
  delete env.NEXT_RUNTIME;
  delete env.NEXT_PHASE;
  env.NODE_ENV = "production";
  env.NEXT_DIST_DIR = targetDistDir;
  return env;
}

// Preserve recent hashed CSS/JS chunks before Next clears distDir
fs.rmSync(preserveDir, { recursive: true, force: true });
if (fs.existsSync(distStaticDir)) {
  copyTreeSafe(distStaticDir, preserveDir, {
    filterRel: isHashedStaticAsset,
    maxAgeMs: PRESERVE_MAX_AGE_MS,
  });
}

const localNextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
if (!fs.existsSync(localNextBin)) {
  const hasBunLock = fs.existsSync(path.join(root, "bun.lock"));
  const installer = hasBunLock ? "bun" : isWin ? "npm.cmd" : "npm";
  console.log(
    `[build-standalone] Local node_modules/next missing — running "${installer} install" before build...`,
  );
  const installRes = spawnSync(installer, ["install"], {
    cwd: root,
    stdio: "inherit",
    shell: isWin,
  });
  if (installRes.status !== 0 && hasBunLock) {
    console.warn("[build-standalone] bun install failed; falling back to npm install...");
    spawnSync(isWin ? "npm.cmd" : "npm", ["install"], {
      cwd: root,
      stdio: "inherit",
      shell: isWin,
    });
  }
}

const prismaClientIndex = path.join(root, "node_modules", ".prisma", "client", "index.d.ts");
const needsPrismaGenerate =
  !fs.existsSync(prismaClientIndex) ||
  !fs.readFileSync(prismaClientIndex, "utf8").includes("productionProject");
if (needsPrismaGenerate) {
  const localPrismaJs = path.join(root, "node_modules", "prisma", "build", "index.js");
  if (fs.existsSync(localPrismaJs)) {
    console.log("[build-standalone] Generating Prisma Client before build...");
    const genRes = spawnSync(process.execPath, [localPrismaJs, "generate"], {
      cwd: root,
      stdio: "inherit",
    });
    if (genRes.status !== 0) {
      process.exit(genRes.status ?? 1);
    }
  }
}

const cleanEnv = createCleanBuildEnv(distDir);
const buildRes = fs.existsSync(localNextBin)
  ? spawnSync(process.execPath, [localNextBin, "build"], {
      cwd: root,
      stdio: "inherit",
      env: cleanEnv,
    })
  : (() => {
      console.error(
        "[build-standalone] Local Next.js binary is still missing after install (expected node_modules/next/dist/bin/next).",
      );
      return { status: 1 };
    })();

if (buildRes.status !== 0) {
  if (fs.existsSync(preserveDir)) {
    copyTreeSafe(preserveDir, distStaticDir, { onlyNew: true });
    fs.rmSync(preserveDir, { recursive: true, force: true });
  }
  process.exit(buildRes.status ?? 1);
}

// Verify that compiled CSS assets actually exist in the finished bundle
if (!hasCompiledCss(distStaticDir)) {
  console.error(
    `[build-standalone] Build verification failed: no compiled .css files found in ${distStaticDir}`,
  );
  if (fs.existsSync(preserveDir)) {
    copyTreeSafe(preserveDir, distStaticDir, { onlyNew: true });
    fs.rmSync(preserveDir, { recursive: true, force: true });
  }
  process.exit(1);
}

// Restore previous non-colliding hashed CSS/JS assets so active HTML / proxy caches never hit 404
if (fs.existsSync(preserveDir)) {
  copyTreeSafe(preserveDir, distStaticDir, { onlyNew: true });
  fs.rmSync(preserveDir, { recursive: true, force: true });
}

const standaloneDir = path.join(root, distDir, "standalone");
const standaloneNextDir = path.join(standaloneDir, distDir);
const staticDst = path.join(standaloneNextDir, "static");
const publicSrc = path.join(root, "public");
const publicDst = path.join(standaloneDir, "public");

if (fs.existsSync(standaloneDir)) {
  copyTreeSafe(distStaticDir, staticDst);
  copyTreeSafe(publicSrc, publicDst, { skipNames: new Set(["uploads"]) });
  // Ensure standalone never carries stale database or secret snapshots
  for (const stale of ["db", ".env", ".env.local"]) {
    fs.rmSync(path.join(standaloneDir, stale), { recursive: true, force: true });
  }
}

// When building into .next-blue, mirror hashed static CSS/JS chunks additively into .next/static
// so Nginx/reverse proxies aliasing /_next/static to .next/static continue serving styles cleanly.
if (distDir === ".next-blue") {
  const canonicalStatic = path.join(root, ".next", "static");
  copyTreeSafe(distStaticDir, canonicalStatic, {
    onlyNew: true,
    filterRel: isHashedStaticAsset,
  });
}

// Keep tsconfig.json clean from temporary .next-blue type includes so `git pull --ff-only` never hits dirty tracked files
if (distDir === ".next-blue") {
  const tsconfigPath = path.join(root, "tsconfig.json");
  try {
    if (fs.existsSync(tsconfigPath)) {
      const raw = fs.readFileSync(tsconfigPath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.include)) {
        const filtered = parsed.include.filter(
          (item) => typeof item !== "string" || !item.startsWith(".next-blue/"),
        );
        if (filtered.length !== parsed.include.length) {
          parsed.include = filtered;
          fs.writeFileSync(tsconfigPath, JSON.stringify(parsed, null, 2) + "\n", "utf8");
        }
      }
    }
  } catch {
    // non-fatal
  }
}

// Keep db/.active-dist synchronized with the most recently verified production build
// so manual CLI `npm run build` + `systemctl restart` never boots an older `.next-blue` slot.
try {
  const dbDir = path.join(root, "db");
  fs.mkdirSync(dbDir, { recursive: true });
  fs.writeFileSync(path.join(dbDir, ".active-dist"), distDir, "utf8");
} catch {
  // ignore read-only build environments
}

console.log(`[build-standalone] Next.js production bundle ready in ${distDir}.`);
