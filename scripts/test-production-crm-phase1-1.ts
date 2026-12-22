/**
 * Isolated SQLite Phase 1.1 test suite: partial unique index enforcement for
 * `ProductionProposal_one_accepted_per_request`.
 *
 * Uses strictly disposable temporary SQLite databases under /tmp/neeleh-crm-phase1-1-*
 * and synthetic @example.test fixtures. NEVER opens or modifies db/custom.db or .env.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { PrismaClient } from "@prisma/client";

const ROOT = process.cwd();
const MIG_20261219 = path.join(
  ROOT,
  "prisma/migrations/20261219093000_add_production_support/migration.sql",
);
const MIG_20261220 = path.join(
  ROOT,
  "prisma/migrations/20261220000000_add_production_intake_fields/migration.sql",
);
const MIG_PHASE1A = path.join(
  ROOT,
  "prisma/migrations/20261222120000_phase1a_crm_foundation/migration.sql",
);
const MIG_PHASE1B = path.join(
  ROOT,
  "prisma/migrations/20261222120100_phase1b_crm_integrity_constraints/migration.sql",
);
const MIG_PHASE1_1 = path.join(
  ROOT,
  "prisma/migrations/20261222120200_phase1_1_one_accepted_proposal/migration.sql",
);

const BASE_SHARED_TABLES_SQL = `
CREATE TABLE "User" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "phone" TEXT NOT NULL UNIQUE,
  "email" TEXT,
  "name" TEXT NOT NULL,
  "nameEn" TEXT,
  "password" TEXT NOT NULL,
  "avatarUrl" TEXT,
  "field" TEXT,
  "education" TEXT,
  "bio" TEXT,
  "bioEn" TEXT,
  "telegram" TEXT,
  "whatsapp" TEXT,
  "eitaa" TEXT,
  "bale" TEXT,
  "instagram" TEXT,
  "linkedin" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "actorId" TEXT,
  "action" TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "beforeJson" TEXT,
  "afterJson" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`;

function splitSqlStatements(sql: string): string[] {
  const cleaned = sql.replace(/--.*$/gm, "");
  const statements: string[] = [];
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
  if (current.trim()) {
    statements.push(current.trim().replace(/;$/, ""));
  }
  return statements;
}

async function execSqlFile(prisma: PrismaClient, filePath: string) {
  const sql = fs.readFileSync(filePath, "utf8");
  for (const stmt of splitSqlStatements(sql)) {
    await prisma.$executeRawUnsafe(stmt);
  }
}

async function makeTempDb(prefix: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `neeleh-crm-phase1-1-${prefix}-`));
  const dbPath = path.join(dir, "test.db");
  const dbUrl = `file:${dbPath}`;
  const prisma = new PrismaClient({ datasources: { db: { url: dbUrl } } });
  await prisma.$executeRawUnsafe("PRAGMA foreign_keys = ON;");
  await prisma.$queryRawUnsafe("PRAGMA journal_mode = WAL;");
  await prisma.$queryRawUnsafe("PRAGMA busy_timeout = 5000;");

  for (const stmt of splitSqlStatements(BASE_SHARED_TABLES_SQL)) {
    await prisma.$executeRawUnsafe(stmt);
  }
  await execSqlFile(prisma, MIG_20261219);
  await execSqlFile(prisma, MIG_20261220);
  await execSqlFile(prisma, MIG_PHASE1A);
  await execSqlFile(prisma, MIG_PHASE1B);
  await execSqlFile(prisma, MIG_PHASE1_1);

  return {
    dir,
    dbPath,
    dbUrl,
    prisma,
    async cleanup() {
      await prisma.$disconnect();
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

async function seedRequests(prisma: PrismaClient) {
  const now = new Date("2026-12-22T12:00:00.000Z");
  await prisma.user.create({
    data: {
      id: "user-admin",
      phone: "09000000001",
      email: "admin@example.test",
      name: "Synthetic Admin",
      password: "salt:hash-placeholder",
    },
  });
  await prisma.productionLead.createMany({
    data: [
      {
        id: "lead-a",
        contactName: "Lead A",
        companyName: "Studio A",
        businessEmail: "a@studio-a.example.test",
        normalizedEmail: "a@studio-a.example.test",
        companyCountry: "Germany",
        consentProcessingAt: now,
        authorizedConfirmedAt: now,
      },
      {
        id: "lead-b",
        contactName: "Lead B",
        companyName: "Studio B",
        businessEmail: "b@studio-b.example.test",
        normalizedEmail: "b@studio-b.example.test",
        companyCountry: "UAE",
        consentProcessingAt: now,
        authorizedConfirmedAt: now,
      },
    ],
  });
  await prisma.productionRequest.createMany({
    data: [
      {
        id: "req-a",
        referenceCode: "PS-2026-P11A",
        leadId: "lead-a",
        serviceCategory: "BIM_CAD_DOCS",
        softwareAndVersion: "Revit 2024",
        projectCountry: "Germany",
        projectStatus: "DELAYED",
        estimatedWorkScope: "10 sheets",
        projectDescription: "Synthetic request A",
        consentProcessingAt: now,
        authorizedConfirmedAt: now,
      },
      {
        id: "req-b",
        referenceCode: "PS-2026-P11B",
        leadId: "lead-b",
        serviceCategory: "PROJECT_RECOVERY",
        softwareAndVersion: "Revit 2025",
        projectCountry: "UAE",
        projectStatus: "DELAYED",
        estimatedWorkScope: "8 sheets",
        projectDescription: "Synthetic request B",
        consentProcessingAt: now,
        authorizedConfirmedAt: now,
      },
    ],
  });
}

function isUniqueError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as { code?: unknown }).code;
  const message = err instanceof Error ? err.message : String(err);
  return code === "P2002" || /UNIQUE constraint failed/i.test(message);
}

test("SQLite metadata confirms partial unique index definition and integrity", async () => {
  const ctx = await makeTempDb("metadata");
  try {
    const indexes = (await ctx.prisma.$queryRawUnsafe(
      `PRAGMA index_list("ProductionProposal");`,
    )) as Array<{
      name: string;
      unique: number | bigint;
      partial: number | bigint;
    }>;

    const target = indexes.find(
      (idx) => idx.name === "ProductionProposal_one_accepted_per_request",
    );
    assert.ok(target, "Expected ProductionProposal_one_accepted_per_request in PRAGMA index_list");
    assert.equal(Number(target.unique), 1, "Index must be unique");
    assert.equal(Number(target.partial), 1, "Index must be partial");

    const masterRows = (await ctx.prisma.$queryRawUnsafe(
      `SELECT name, tbl_name, sql FROM sqlite_master WHERE type = 'index' AND name = 'ProductionProposal_one_accepted_per_request';`,
    )) as Array<{ name: string; tbl_name: string; sql: string }>;

    assert.equal(masterRows.length, 1);
    assert.equal(masterRows[0]?.tbl_name, "ProductionProposal");
    const sqlNorm = (masterRows[0]?.sql ?? "").replace(/\s+/g, " ").trim();
    assert.match(sqlNorm, /CREATE UNIQUE INDEX "ProductionProposal_one_accepted_per_request"/);
    assert.match(sqlNorm, /ON "ProductionProposal" \("requestId"\)/);
    assert.match(sqlNorm, /WHERE "status" = 'ACCEPTED' AND "archivedAt" IS NULL/);

    const fkCheck = (await ctx.prisma.$queryRawUnsafe("PRAGMA foreign_key_check;")) as unknown[];
    assert.equal(fkCheck.length, 0);
    const integrity = (await ctx.prisma.$queryRawUnsafe("PRAGMA integrity_check;")) as Array<{
      integrity_check: string;
    }>;
    assert.equal(integrity[0]?.integrity_check, "ok");
  } finally {
    await ctx.cleanup();
  }
});

test("partial unique index enforces all 5 functional rules", async () => {
  const ctx = await makeTempDb("rules");
  try {
    await seedRequests(ctx.prisma);

    // 1. One active ACCEPTED proposal per request succeeds.
    const a1 = await ctx.prisma.productionProposal.create({
      data: {
        proposalNumber: "PROP-P11-A1",
        requestId: "req-a",
        version: 1,
        estimatedHours: 20,
        proposedPrice: 1500,
        currency: "USD",
        scope: "Scope A1",
        deliverables: "PDF",
        status: "ACCEPTED",
        createdById: "user-admin",
      },
    });
    assert.equal(a1.status, "ACCEPTED");

    // 2. Second active ACCEPTED proposal for the same request fails at DB level.
    await assert.rejects(
      () =>
        ctx.prisma.productionProposal.create({
          data: {
            proposalNumber: "PROP-P11-A2",
            requestId: "req-a",
            version: 2,
            estimatedHours: 25,
            proposedPrice: 1800,
            currency: "USD",
            scope: "Scope A2",
            deliverables: "PDF",
            status: "ACCEPTED",
            createdById: "user-admin",
          },
        }),
      isUniqueError,
    );

    // Also verify UPDATE of a SENT proposal to ACCEPTED fails when another is already active.
    const a2Draft = await ctx.prisma.productionProposal.create({
      data: {
        proposalNumber: "PROP-P11-A2-SENT",
        requestId: "req-a",
        version: 2,
        estimatedHours: 25,
        proposedPrice: 1800,
        currency: "USD",
        scope: "Scope A2",
        deliverables: "PDF",
        status: "SENT",
        createdById: "user-admin",
      },
    });
    await assert.rejects(
      () =>
        ctx.prisma.productionProposal.update({
          where: { id: a2Draft.id },
          data: { status: "ACCEPTED" },
        }),
      isUniqueError,
    );

    // 3. Active ACCEPTED proposal on a different request succeeds.
    const b1 = await ctx.prisma.productionProposal.create({
      data: {
        proposalNumber: "PROP-P11-B1",
        requestId: "req-b",
        version: 1,
        estimatedHours: 30,
        proposedPrice: 2200,
        currency: "USD",
        scope: "Scope B1",
        deliverables: "RVT + PDF",
        status: "ACCEPTED",
        createdById: "user-admin",
      },
    });
    assert.equal(b1.requestId, "req-b");

    // 4. Archived ACCEPTED proposals do NOT block a new active ACCEPTED proposal
    //    (including multiple archived ACCEPTED rows for the same request).
    await ctx.prisma.productionProposal.update({
      where: { id: a1.id },
      data: { archivedAt: new Date("2026-12-22T12:05:00.000Z"), archiveReason: "Superseded" },
    });
    const a3Archived = await ctx.prisma.productionProposal.create({
      data: {
        proposalNumber: "PROP-P11-A3-ARCH",
        requestId: "req-a",
        version: 3,
        estimatedHours: 15,
        proposedPrice: 1200,
        currency: "USD",
        scope: "Archived accepted history",
        deliverables: "PDF",
        status: "ACCEPTED",
        archivedAt: new Date("2026-12-22T12:06:00.000Z"),
        archiveReason: "Historical test row",
        createdById: "user-admin",
      },
    });
    assert.ok(a3Archived.archivedAt);

    const a2Accepted = await ctx.prisma.productionProposal.update({
      where: { id: a2Draft.id },
      data: { status: "ACCEPTED" },
    });
    assert.equal(a2Accepted.status, "ACCEPTED");

    // Unarchiving a previously archived ACCEPTED proposal while another is active must fail!
    await assert.rejects(
      () =>
        ctx.prisma.productionProposal.update({
          where: { id: a1.id },
          data: { archivedAt: null, archiveReason: null },
        }),
      isUniqueError,
    );

    // 5. Multiple DRAFT / SENT / INTERNAL_REVIEW / REJECTED / EXPIRED proposals remain unaffected.
    const nonAcceptedStatuses = [
      "DRAFT",
      "DRAFT",
      "INTERNAL_REVIEW",
      "SENT",
      "SENT",
      "REJECTED",
      "EXPIRED",
    ] as const;
    let nextVersion = 4;
    for (const status of nonAcceptedStatuses) {
      const created = await ctx.prisma.productionProposal.create({
        data: {
          proposalNumber: `PROP-P11-NA-${nextVersion}`,
          requestId: "req-a",
          version: nextVersion,
          estimatedHours: 10,
          proposedPrice: 700,
          currency: "USD",
          scope: `Non-accepted ${status}`,
          deliverables: "PDF",
          status,
          createdById: "user-admin",
        },
      });
      assert.equal(created.status, status);
      nextVersion += 1;
    }

    const activeAcceptedCountA = await ctx.prisma.productionProposal.count({
      where: { requestId: "req-a", status: "ACCEPTED", archivedAt: null },
    });
    assert.equal(activeAcceptedCountA, 1);
  } finally {
    await ctx.cleanup();
  }
});

test("concurrent acceptance attempts across separate connections never create two active ACCEPTED proposals", async () => {
  const ctx = await makeTempDb("concurrency");
  const client1 = new PrismaClient({ datasources: { db: { url: ctx.dbUrl } } });
  const client2 = new PrismaClient({ datasources: { db: { url: ctx.dbUrl } } });

  try {
    await client1.$executeRawUnsafe("PRAGMA foreign_keys = ON;");
    await client1.$queryRawUnsafe("PRAGMA busy_timeout = 5000;");
    await client2.$executeRawUnsafe("PRAGMA foreign_keys = ON;");
    await client2.$queryRawUnsafe("PRAGMA busy_timeout = 5000;");

    await seedRequests(ctx.prisma);

    const p1 = await ctx.prisma.productionProposal.create({
      data: {
        proposalNumber: "PROP-CONC-1",
        requestId: "req-a",
        version: 1,
        estimatedHours: 20,
        proposedPrice: 1500,
        currency: "USD",
        scope: "Concurrent candidate 1",
        deliverables: "PDF",
        status: "SENT",
        createdById: "user-admin",
      },
    });
    const p2 = await ctx.prisma.productionProposal.create({
      data: {
        proposalNumber: "PROP-CONC-2",
        requestId: "req-a",
        version: 2,
        estimatedHours: 22,
        proposedPrice: 1650,
        currency: "USD",
        scope: "Concurrent candidate 2",
        deliverables: "PDF",
        status: "SENT",
        createdById: "user-admin",
      },
    });

    // Run simultaneous transactions simulating two concurrent PATCH .../proposals/[id] accepts.
    const results = await Promise.allSettled([
      client1.$transaction(async (tx) => {
        const revAgg = await tx.productionProposalRevision.aggregate({
          where: { proposalId: p1.id },
          _max: { revisionNumber: true },
        });
        const rev = await tx.productionProposalRevision.create({
          data: {
            proposalId: p1.id,
            revisionNumber: (revAgg._max.revisionNumber ?? 0) + 1,
            estimatedHours: p1.estimatedHours,
            proposedPrice: p1.proposedPrice,
            currency: p1.currency,
            scope: p1.scope,
            deliverables: p1.deliverables,
            statusSnapshot: "ACCEPTED",
            changeSummary: "Concurrent accept 1",
            createdById: "user-admin",
          },
        });
        return tx.productionProposal.update({
          where: { id: p1.id },
          data: { status: "ACCEPTED", respondedAt: new Date(), currentRevisionId: rev.id },
        });
      }),
      client2.$transaction(async (tx) => {
        const revAgg = await tx.productionProposalRevision.aggregate({
          where: { proposalId: p2.id },
          _max: { revisionNumber: true },
        });
        const rev = await tx.productionProposalRevision.create({
          data: {
            proposalId: p2.id,
            revisionNumber: (revAgg._max.revisionNumber ?? 0) + 1,
            estimatedHours: p2.estimatedHours,
            proposedPrice: p2.proposedPrice,
            currency: p2.currency,
            scope: p2.scope,
            deliverables: p2.deliverables,
            statusSnapshot: "ACCEPTED",
            changeSummary: "Concurrent accept 2",
            createdById: "user-admin",
          },
        });
        return tx.productionProposal.update({
          where: { id: p2.id },
          data: { status: "ACCEPTED", respondedAt: new Date(), currentRevisionId: rev.id },
        });
      }),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    assert.equal(fulfilled.length, 1, "Exactly one concurrent accept must succeed");
    assert.equal(rejected.length, 1, "The second concurrent accept must fail");

    const reason = (rejected[0] as PromiseRejectedResult).reason;
    const msg = reason instanceof Error ? reason.message : String(reason);
    const code = (reason as { code?: unknown } | null)?.code;
    assert.ok(
      code === "P2002" || /UNIQUE constraint failed|locked|busy/i.test(msg),
      `Unexpected rejection reason: ${msg}`,
    );

    const activeAccepted = await ctx.prisma.productionProposal.findMany({
      where: { requestId: "req-a", status: "ACCEPTED", archivedAt: null },
    });
    assert.equal(activeAccepted.length, 1);

    // Losing transaction must have rolled back its revision snapshot as well.
    const loserId = activeAccepted[0]?.id === p1.id ? p2.id : p1.id;
    const loserRevisions = await ctx.prisma.productionProposalRevision.count({
      where: { proposalId: loserId },
    });
    assert.equal(loserRevisions, 0, "Losing accept transaction must roll back cleanly");
  } finally {
    await client1.$disconnect();
    await client2.$disconnect();
    await ctx.cleanup();
  }
});
