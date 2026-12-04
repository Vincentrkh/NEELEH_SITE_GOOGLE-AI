import { PrismaClient } from "@prisma/client";

/**
 * Client singleton برای Prisma. در محیط توسعه از متغیر گلوبال استفاده می‌کنیم
 * تا از ساخته‌شدن چندین کانکشن در HMR جلوگیری شود.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveDatasourceUrl(): string | undefined {
  if (typeof window !== "undefined") return undefined;
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw || !raw.startsWith("file:")) return undefined;

  const filePart = raw.slice("file:".length).split("?")[0];
  if (!filePart || filePart === ":memory:") return undefined;

  const getBuiltin = (
    process as unknown as {
      getBuiltinModule?: <T = unknown>(id: string) => T | undefined;
    }
  ).getBuiltinModule;
  const pathMod = getBuiltin?.<typeof import("path")>("path");
  const fsMod = getBuiltin?.<typeof import("fs")>("fs");
  if (!pathMod) return undefined;

  const appRoot = process.env.NEELEH_APP_ROOT || process.cwd();
  const absPath = pathMod.isAbsolute(filePart)
    ? filePart
    : pathMod.resolve(appRoot, "prisma", filePart);

  try {
    if (fsMod) {
      const dir = pathMod.dirname(absPath);
      if (!fsMod.existsSync(dir)) {
        fsMod.mkdirSync(dir, { recursive: true });
      }
    }
  } catch {
    // ignore read-only environments
  }

  const queryIdx = raw.indexOf("?");
  const query = queryIdx >= 0 ? raw.slice(queryIdx) : "";
  return `file:${absPath}${query}`;
}

function createPrismaClient(): PrismaClient {
  try {
    const resolvedUrl = resolveDatasourceUrl();
    return new PrismaClient({
      ...(resolvedUrl ? { datasources: { db: { url: resolvedUrl } } } : {}),
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  } catch {
    console.warn("[AI Studio] Database not connected — using mock");
    const noOp = {
      findMany: async () => [],
      findFirst: async () => null,
      findUnique: async () => null,
      count: async () => 0,
      create: async (d: { data?: Record<string, unknown> }) => d?.data ?? {},
      createMany: async () => ({ count: 0 }),
      update: async (d: { data?: Record<string, unknown> }) => d?.data ?? {},
      upsert: async (d: { create?: Record<string, unknown> }) => d?.create ?? {},
      delete: async () => ({}),
      deleteMany: async () => ({ count: 0 }),
    };
    return new Proxy({} as PrismaClient, {
      get: (_target, prop) => {
        if (prop === "$transaction") return async (ops: Promise<unknown>[]) => Promise.all(ops);
        if (prop === "$connect" || prop === "$disconnect") return async () => {};
        return noOp;
      },
    });
  }
}

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
