import { db } from "@/lib/db";

/**
 * Strictly additive, idempotent SQLite DDL matching
 * `prisma/migrations/20261219093000_add_production_support/migration.sql`.
 * Never alters or drops any existing table or row.
 */
export const PRODUCTION_SUPPORT_SQLITE_DDL: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS "ProductionLead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contactName" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "businessEmail" TEXT NOT NULL,
    "companyCountry" TEXT NOT NULL,
    "companyWebsite" TEXT,
    "preferredContactMethod" TEXT NOT NULL DEFAULT 'EMAIL',
    "source" TEXT NOT NULL DEFAULT 'production-support-form',
    "locale" TEXT NOT NULL DEFAULT 'en',
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "notes" TEXT,
    "consentProcessingAt" DATETIME NOT NULL,
    "authorizedConfirmedAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "ProductionRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "referenceCode" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "serviceCategory" TEXT NOT NULL,
    "softwareAndVersion" TEXT NOT NULL,
    "projectCountry" TEXT NOT NULL,
    "projectStatus" TEXT NOT NULL,
    "expectedDeadline" DATETIME,
    "estimatedWorkScope" TEXT NOT NULL,
    "budgetRange" TEXT,
    "preferredTimezone" TEXT,
    "projectDescription" TEXT NOT NULL,
    "technicalRequirements" TEXT,
    "workflowStatus" TEXT NOT NULL DEFAULT 'NEW',
    "assignedToId" TEXT,
    "locale" TEXT NOT NULL DEFAULT 'en',
    "consentProcessingAt" DATETIME NOT NULL,
    "authorizedConfirmedAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductionRequest_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "ProductionLead" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ProductionRequest_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "ProductionProposal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "proposalNumber" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "estimatedHours" REAL NOT NULL,
    "proposedPrice" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "scope" TEXT NOT NULL,
    "deliverables" TEXT NOT NULL,
    "deadline" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdById" TEXT,
    "sentAt" DATETIME,
    "respondedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductionProposal_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "ProductionRequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ProductionProposal_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "ProductionActivity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "requestId" TEXT NOT NULL,
    "actorId" TEXT,
    "kind" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT,
    "metaJson" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProductionActivity_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "ProductionRequest" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ProductionActivity_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
  )`,
  `CREATE INDEX IF NOT EXISTS "ProductionLead_businessEmail_idx" ON "ProductionLead"("businessEmail")`,
  `CREATE INDEX IF NOT EXISTS "ProductionLead_companyCountry_idx" ON "ProductionLead"("companyCountry")`,
  `CREATE INDEX IF NOT EXISTS "ProductionLead_status_createdAt_idx" ON "ProductionLead"("status", "createdAt")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "ProductionRequest_referenceCode_key" ON "ProductionRequest"("referenceCode")`,
  `CREATE INDEX IF NOT EXISTS "ProductionRequest_workflowStatus_createdAt_idx" ON "ProductionRequest"("workflowStatus", "createdAt")`,
  `CREATE INDEX IF NOT EXISTS "ProductionRequest_serviceCategory_workflowStatus_idx" ON "ProductionRequest"("serviceCategory", "workflowStatus")`,
  `CREATE INDEX IF NOT EXISTS "ProductionRequest_leadId_idx" ON "ProductionRequest"("leadId")`,
  `CREATE INDEX IF NOT EXISTS "ProductionRequest_assignedToId_idx" ON "ProductionRequest"("assignedToId")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "ProductionProposal_proposalNumber_key" ON "ProductionProposal"("proposalNumber")`,
  `CREATE INDEX IF NOT EXISTS "ProductionProposal_requestId_status_idx" ON "ProductionProposal"("requestId", "status")`,
  `CREATE INDEX IF NOT EXISTS "ProductionActivity_requestId_createdAt_idx" ON "ProductionActivity"("requestId", "createdAt")`,
  `CREATE INDEX IF NOT EXISTS "ProductionActivity_actorId_idx" ON "ProductionActivity"("actorId")`,
];

export type ProductionSchemaIssueCode = "CLIENT_STALE" | "TABLE_MISSING" | "UNAVAILABLE";

export class ProductionSchemaUnavailableError extends Error {
  readonly code: ProductionSchemaIssueCode;

  constructor(code: ProductionSchemaIssueCode, message: string) {
    super(message);
    this.name = "ProductionSchemaUnavailableError";
    this.code = code;
  }
}

export function isPostgresDatabase(): boolean {
  const url = (process.env.DATABASE_URL ?? "").trim().toLowerCase();
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

export function hasProductionDelegates(): boolean {
  const client = db as unknown as Record<string, { findMany?: unknown } | undefined>;
  return Boolean(
    typeof client.productionLead?.findMany === "function" &&
      typeof client.productionRequest?.findMany === "function" &&
      typeof client.productionProposal?.findMany === "function" &&
      typeof client.productionActivity?.findMany === "function",
  );
}

export function isMissingProductionTableError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as { code?: unknown }).code;
  const message = err instanceof Error ? err.message : String(err);
  if (code === "P2021" || code === "P2022") return true;
  if (/no such table:\s*["'`]?Production(Lead|Request|Proposal|Activity)/i.test(message)) {
    return true;
  }
  if (/(no such column|does not exist).*(companyWebsite|budgetRange|preferredTimezone)/i.test(message)) {
    return true;
  }
  if (/does not exist in the current database/i.test(message) && /Production/i.test(message)) {
    return true;
  }
  return false;
}

const OPTIONAL_SQLITE_COLUMNS: readonly { table: string; column: string; sqlType: string }[] = [
  { table: "ProductionLead", column: "companyWebsite", sqlType: "TEXT" },
  { table: "ProductionRequest", column: "budgetRange", sqlType: "TEXT" },
  { table: "ProductionRequest", column: "preferredTimezone", sqlType: "TEXT" },
];

async function ensureOptionalColumnsSqlite(): Promise<void> {
  for (const spec of OPTIONAL_SQLITE_COLUMNS) {
    const info = (await db.$queryRawUnsafe(
      `PRAGMA table_info("${spec.table}")`,
    )) as Array<{ name?: string }>;
    const exists = Array.isArray(info) && info.some((col) => col.name === spec.column);
    if (!exists) {
      await db.$executeRawUnsafe(
        `ALTER TABLE "${spec.table}" ADD COLUMN "${spec.column}" ${spec.sqlType}`,
      );
    }
  }
}

const globalSchemaState = globalThis as unknown as {
  __neelehProductionSchemaReady?: boolean;
  __neelehProductionSchemaPromise?: Promise<void> | null;
};

/**
 * Safely creates the 4 Production Support tables, indexes & additive optional columns
 * in SQLite if missing. Idempotent and memoized across the running process.
 */
export async function ensureProductionSupportSchema(): Promise<void> {
  if (isPostgresDatabase()) {
    throw new ProductionSchemaUnavailableError(
      "TABLE_MISSING",
      "Production Support tables or columns are missing on PostgreSQL; run the migration manually.",
    );
  }
  if (globalSchemaState.__neelehProductionSchemaReady) return;
  if (globalSchemaState.__neelehProductionSchemaPromise) {
    return globalSchemaState.__neelehProductionSchemaPromise;
  }

  const run = (async () => {
    for (const stmt of PRODUCTION_SUPPORT_SQLITE_DDL) {
      await db.$executeRawUnsafe(stmt);
    }
    await ensureOptionalColumnsSqlite();
    globalSchemaState.__neelehProductionSchemaReady = true;
  })();

  globalSchemaState.__neelehProductionSchemaPromise = run;
  try {
    await run;
  } catch (err) {
    globalSchemaState.__neelehProductionSchemaPromise = null;
    globalSchemaState.__neelehProductionSchemaReady = false;
    throw err;
  }
}

/**
 * Runs a Production Support Prisma operation with automatic, strictly additive
 * SQLite table creation on `P2021` (e.g. immediately after updating an existing site
 * whose `db/custom.db` predates Phase 1).
 */
export async function withProductionSchema<T>(fn: () => Promise<T>): Promise<T> {
  if (!hasProductionDelegates()) {
    throw new ProductionSchemaUnavailableError(
      "CLIENT_STALE",
      "Prisma Client has not been regenerated with Production Support models.",
    );
  }

  try {
    return await fn();
  } catch (err) {
    if (!isMissingProductionTableError(err)) {
      throw err;
    }
    try {
      globalSchemaState.__neelehProductionSchemaReady = false;
      await ensureProductionSupportSchema();
    } catch (initErr) {
      if (initErr instanceof ProductionSchemaUnavailableError) throw initErr;
      throw new ProductionSchemaUnavailableError(
        "TABLE_MISSING",
        initErr instanceof Error
          ? initErr.message
          : "Failed to initialize Production Support tables.",
      );
    }
    return await fn();
  }
}
