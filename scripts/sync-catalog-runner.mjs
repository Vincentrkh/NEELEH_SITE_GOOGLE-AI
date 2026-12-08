#!/usr/bin/env node
/**
 * Cross-runtime launcher for scripts/sync-catalog.ts.
 * Uses `bun` when present, or transpiles relative TypeScript modules in-process
 * via the installed `typescript` compiler on plain Node.js — requiring neither
 * `bun` nor `tsx` in production containers or VPS servers.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import Module, { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const rootArg = process.argv.find((a) => a.startsWith("--root="));
const root = rootArg ? path.resolve(rootArg.slice("--root=".length)) : path.resolve(here, "..");
const entryTs = path.join(root, "scripts", "sync-catalog.ts");
const args = process.argv.slice(2);
if (!rootArg) args.push(`--root=${root}`);

function hasBun() {
  if (process.env.NEELEH_SYNC_NO_BUN === "1") return false;
  try {
    execFileSync("bun", ["--version"], { stdio: "ignore", timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

if (hasBun()) {
  try {
    execFileSync("bun", [entryTs, ...args], {
      cwd: root,
      stdio: "inherit",
      env: process.env,
    });
    process.exit(0);
  } catch (err) {
    process.exit(typeof err?.status === "number" ? err.status : 1);
  }
}

// Fallback: Node.js + installed `typescript` package CJS transpile hook
const require = createRequire(path.join(root, "package.json"));
const ts = require("typescript");

function registerTsHook() {
  const prevResolve = Module._resolveFilename;
  Module._resolveFilename = function patchedResolve(request, parent, isMain, options) {
    const isRelative = request.startsWith("./") || request.startsWith("../");
    if (isRelative && parent?.filename && !path.extname(request)) {
      const base = path.resolve(path.dirname(parent.filename), request);
      if (fs.existsSync(`${base}.ts`)) return `${base}.ts`;
      if (fs.existsSync(path.join(base, "index.ts"))) return path.join(base, "index.ts");
    }
    return prevResolve.call(this, request, parent, isMain, options);
  };

  require.extensions[".ts"] = function compileTs(mod, filename) {
    const source = fs.readFileSync(filename, "utf8");
    const rewritten = source.replace(/import\.meta\.url/g, JSON.stringify(`file://${filename}`));
    const { outputText } = ts.transpileModule(rewritten, {
      fileName: filename,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
        resolveJsonModule: true,
        skipLibCheck: true,
      },
    });
    return mod._compile(outputText, filename);
  };
}

registerTsHook();
process.argv = [process.execPath, entryTs, ...args];
require(entryTs);
