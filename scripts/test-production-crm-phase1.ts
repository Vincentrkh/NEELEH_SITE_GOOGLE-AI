/**
 * Isolated SQLite Phase 1 integration & migration test suite.
 *
 * Uses strictly disposable temporary SQLite databases under /tmp/neeleh-crm-phase1-test
 * and synthetic @example.test fixtures. NEVER opens or modifies db/custom.db or .env.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { PrismaClient } from "@prisma/client";
import { runProductionCrmBackfill } from "./backfill-production-crm-phase1.ts";
import {
  extractCompanyDomain,
  normalizeBusinessEmail,
  normalizeCompanyName,
} from "../src/lib/domain/production-support.ts";
import { recordAuditLogTx } from "../src/lib/events/dispatcher.ts";
import {
  listEligibleProductionAssignees,
  validateProductionAssignee,
} from "../src/lib/production-support-auth.ts";
import { createProposalWithRevision } from "../src/lib/production-support-revisions.ts";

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
CREATE TABLE "Role" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL UNIQUE,
  "label" TEXT NOT NULL,
  "description" TEXT,
  "isSystem" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "Permission" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "key" TEXT NOT NULL UNIQUE,
  "label" TEXT NOT NULL
);
CREATE TABLE "UserRole" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "roleId" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE,
  FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE
);
CREATE UNIQUE INDEX "UserRole_userId_roleId_key" ON "UserRole"("userId", "roleId");
CREATE TABLE "RolePermission" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "roleId" TEXT NOT NULL,
  "permissionId" TEXT NOT NULL,
  FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE,
  FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE CASCADE
);
CREATE UNIQUE INDEX "RolePermission_roleId_permissionId_key" ON "RolePermission"("roleId", "permissionId");
CREATE TABLE "Lead" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "email" TEXT,
  "message" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'NEW',
  "note" TEXT,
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `neeleh-crm-${prefix}-`));
  const dbPath = path.join(dir, "test.db");
  const dbUrl = `file:${dbPath}`;
  const prisma = new PrismaClient({ datasources: { db: { url: dbUrl } } });
  await prisma.$executeRawUnsafe("PRAGMA foreign_keys = ON;");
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

async function seedRolesAndUsers(prisma: PrismaClient) {
  await prisma.permission.createMany({
    data: [
      { id: "perm-pv", key: "production.view", label: "View CRM" },
      { id: "perm-pm", key: "production.manage", label: "Manage CRM" },
      { id: "perm-pp", key: "production.proposal.manage", label: "Manage Proposals" },
    ],
  });
  await prisma.role.createMany({
    data: [
      { id: "role-admin", name: "ADMIN", label: "Admin", isSystem: true },
      { id: "role-student", name: "STUDENT", label: "Student", isSystem: true },
      { id: "role-editor", name: "EDITOR", label: "Editor", isSystem: true },
      { id: "role-prod", name: "PROD_OPS", label: "Production Ops", isSystem: false },
    ],
  });
  await prisma.rolePermission.createMany({
    data: [
      { id: "rp-1", roleId: "role-prod", permissionId: "perm-pv" },
      { id: "rp-2", roleId: "role-prod", permissionId: "perm-pm" },
      { id: "rp-3", roleId: "role-prod", permissionId: "perm-pp" },
    ],
  });
  await prisma.user.createMany({
    data: [
      {
        id: "user-admin",
        phone: "09000000001",
        email: "admin@example.test",
        name: "Synthetic Admin",
        nameEn: "Synthetic Admin",
        password: "salt:hash-placeholder",
      },
      {
        id: "user-prod",
        phone: "09000000002",
        email: "ops@example.test",
        name: "Synthetic Ops",
        nameEn: "Synthetic Ops",
        password: "salt:hash-placeholder",
      },
      {
        id: "user-student",
        phone: "09000000003",
        email: "student@example.test",
        name: "Synthetic Student",
        nameEn: "Synthetic Student",
        password: "salt:hash-placeholder",
      },
      {
        id: "user-editor-noprod",
        phone: "09000000004",
        email: "editor@example.test",
        name: "Synthetic Editor NoProd",
        nameEn: "Synthetic Editor NoProd",
        password: "salt:hash-placeholder",
      },
    ],
  });
  await prisma.userRole.createMany({
    data: [
      { id: "ur-admin", userId: "user-admin", roleId: "role-admin" },
      { id: "ur-prod", userId: "user-prod", roleId: "role-prod" },
      { id: "ur-student", userId: "user-student", roleId: "role-student" },
      { id: "ur-editor", userId: "user-editor-noprod", roleId: "role-editor" },
    ],
  });
}

test("empty-database migration, empty backfill no-op, Academy isolation, and rollback rehearsal", async () => {
  const ctx = await makeTempDb("empty-mig");
  try {
    for (const stmt of splitSqlStatements(BASE_SHARED_TABLES_SQL)) {
      await ctx.prisma.$executeRawUnsafe(stmt);
    }
    await seedRolesAndUsers(ctx.prisma);
    await execSqlFile(ctx.prisma, MIG_20261219);
    await execSqlFile(ctx.prisma, MIG_20261220);

    // Existing Academy lead + User must stay intact across migration & rollback
    await ctx.prisma.lead.create({
      data: {
        id: "acad-lead-1",
        name: "Academy Applicant",
        phone: "09120000000",
        email: "learner@example.test",
        message: "Synthetic Academy inquiry",
      },
    });

    // Take pre-migration snapshot for rollback rehearsal
    const backupPath = path.join(ctx.dir, "pre-phase1.db");
    fs.copyFileSync(ctx.dbPath, backupPath);

    await execSqlFile(ctx.prisma, MIG_PHASE1A);
    await execSqlFile(ctx.prisma, MIG_PHASE1B);

    const fkCheck = (await ctx.prisma.$queryRawUnsafe("PRAGMA foreign_key_check;")) as unknown[];
    assert.equal(fkCheck.length, 0);
    const integrity = (await ctx.prisma.$queryRawUnsafe("PRAGMA integrity_check;")) as Array<{
      integrity_check: string;
    }>;
    assert.equal(integrity[0]?.integrity_check, "ok");

    const backfill = await runProductionCrmBackfill(ctx.prisma, { databaseUrl: ctx.dbUrl });
    assert.equal(backfill.counts.leadsScanned, 0);
    assert.equal(backfill.counts.companiesCreated, 0);
    assert.equal(backfill.ambiguousMatches.length, 0);

    // Academy lead untouched
    const acad = await ctx.prisma.lead.findUnique({ where: { id: "acad-lead-1" } });
    assert.equal(acad?.email, "learner@example.test");
    assert.equal(await ctx.prisma.user.count(), 4);

    // Rehearse snapshot rollback
    await ctx.prisma.$disconnect();
    fs.copyFileSync(backupPath, ctx.dbPath);
    const restored = new PrismaClient({ datasources: { db: { url: ctx.dbUrl } } });
    try {
      const tables = (await restored.$queryRawUnsafe(
        `SELECT name FROM sqlite_master WHERE type='table' AND name='ProductionCompany'`,
      )) as Array<{ name: string }>;
      assert.equal(tables.length, 0);
      assert.equal(await restored.lead.count(), 1);
      assert.equal(await restored.user.count(), 4);
    } finally {
      await restored.$disconnect();
    }
  } finally {
    fs.rmSync(ctx.dir, { recursive: true, force: true });
  }
});

test("populated legacy DB upgrade, idempotent backfill, ambiguity flagging, and full Phase 1 integrity matrix", async () => {
  const ctx = await makeTempDb("full-matrix");
  try {
    for (const stmt of splitSqlStatements(BASE_SHARED_TABLES_SQL)) {
      await ctx.prisma.$executeRawUnsafe(stmt);
    }
    await seedRolesAndUsers(ctx.prisma);
    await execSqlFile(ctx.prisma, MIG_20261219);
    await execSqlFile(ctx.prisma, MIG_20261220);

    const now = new Date("2026-12-22T10:00:00.000Z");

    // Seed legacy pre-Phase-1 CRM rows (synthetic @example.test)
    await ctx.prisma.$executeRawUnsafe(
      `INSERT INTO "ProductionLead" (id, contactName, companyName, businessEmail, companyCountry, companyWebsite, preferredContactMethod, source, locale, status, notes, consentProcessingAt, authorizedConfirmedAt, createdAt, updatedAt)
       VALUES
         ('lead-nordic-1', 'Maya Lind', 'Nordic Frame Studio', 'Maya@NordicFrame.example.test', 'Germany', 'https://nordicframe.example.test', 'EMAIL', 'web:en:start-project', 'en', 'NEW', 'Legacy note', ?, ?, ?, ?),
         ('lead-nordic-2', 'Jonas Berg', 'Nordic Frame Studio GmbH', 'jonas@nordicframe.example.test', 'Germany', 'https://nordicframe.example.test', 'VIDEO_CALL', 'web:en:start-project', 'en', 'QUALIFIED', NULL, ?, ?, ?, ?),
         ('lead-ambig-gmail', 'Alex Free', 'Nordic Frame Studio', 'alex.free@gmail.com', 'Germany', NULL, 'EMAIL', 'web:en:start-project', 'en', 'NEW', NULL, ?, ?, ?, ?),
         ('lead-atlas-1', 'Sara Kiani', 'Atlas Civic Architects', 'sara@atlascivic.example.test', 'UAE', 'https://atlascivic.example.test', 'EMAIL', 'web:en:start-project', 'en', 'NEW', NULL, ?, ?, ?, ?)`,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
    );

    await ctx.prisma.$executeRawUnsafe(
      `INSERT INTO "ProductionRequest" (id, referenceCode, leadId, serviceCategory, softwareAndVersion, projectCountry, projectStatus, expectedDeadline, estimatedWorkScope, projectDescription, workflowStatus, locale, consentProcessingAt, authorizedConfirmedAt, createdAt, updatedAt)
       VALUES
         ('req-1', 'PS-2026-TST001', 'lead-nordic-1', 'BIM_CAD_DOCS', 'Revit 2024', 'Germany', 'DELAYED', ?, '12 sheets', 'Synthetic brief for Nordic request 1.', 'NEW', 'en', ?, ?, ?, ?),
         ('req-2', 'PS-2026-TST002', 'lead-nordic-2', 'PROJECT_RECOVERY', 'Revit 2025', 'Germany', 'UNFINISHED_HANDOFF', ?, '8 sheets', 'Synthetic brief for Nordic request 2.', 'TECHNICAL_REVIEW', 'en', ?, ?, ?, ?)`,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
      now,
    );

    await ctx.prisma.$executeRawUnsafe(
      `INSERT INTO "ProductionProposal" (id, proposalNumber, requestId, version, estimatedHours, proposedPrice, currency, scope, deliverables, status, createdById, createdAt, updatedAt)
       VALUES
         ('prop-legacy-1', 'PROP-2026-LEG001', 'req-1', 1, 40, 2800, 'USD', 'Legacy BIM sheet recovery scope', 'Coordinated PDF + RVT', 'DRAFT', 'user-admin', ?, ?)`,
      now,
      now,
    );

    await ctx.prisma.$executeRawUnsafe(
      `INSERT INTO "ProductionActivity" (id, requestId, actorId, kind, message, createdAt)
       VALUES
         ('act-legacy-1', 'req-1', NULL, 'CREATED', 'Legacy intake activity', ?)`,
      now,
    );

    // Apply Phase 1A + Phase 1B migrations
    await execSqlFile(ctx.prisma, MIG_PHASE1A);
    await execSqlFile(ctx.prisma, MIG_PHASE1B);

    const fkCheck = (await ctx.prisma.$queryRawUnsafe("PRAGMA foreign_key_check;")) as unknown[];
    assert.equal(fkCheck.length, 0);

    // Verify row preservation after SQLite table redefinition
    assert.equal(await ctx.prisma.productionLead.count(), 4);
    assert.equal(await ctx.prisma.productionRequest.count(), 2);
    assert.equal(await ctx.prisma.productionProposal.count(), 1);
    assert.equal(await ctx.prisma.productionActivity.count(), 1);

    // Run idempotent backfill twice
    const run1 = await runProductionCrmBackfill(ctx.prisma, { databaseUrl: ctx.dbUrl });
    assert.equal(run1.counts.companiesCreated, 2); // Nordic + Atlas
    assert.equal(run1.counts.contactsCreated, 3); // Maya + Jonas + Sara
    assert.equal(run1.counts.revisionsCreated, 1);
    assert.equal(run1.ambiguousMatches.length, 1); // gmail lead sharing exact name flagged, NOT merged!
    assert.equal(run1.ambiguousMatches[0]?.id, "lead-ambig-gmail");

    const run2 = await runProductionCrmBackfill(ctx.prisma, { databaseUrl: ctx.dbUrl });
    assert.equal(run2.counts.companiesCreated, 0);
    assert.equal(run2.counts.contactsCreated, 0);
    assert.equal(run2.counts.revisionsCreated, 0);

    // 1. Multiple contacts & requests linked to one company via corporate domain
    const nordic = await ctx.prisma.productionCompany.findUnique({
      where: { companyDomain: "nordicframe.example.test" },
      include: { contacts: true, requests: true, leads: true },
    });
    assert.ok(nordic);
    assert.equal(nordic.contacts.length, 2);
    assert.equal(nordic.requests.length, 2);
    assert.equal(nordic.leads.length, 2);

    // 2. Duplicate normalized email rejected by unique index
    await assert.rejects(
      () =>
        ctx.prisma.productionContact.create({
          data: {
            companyId: nordic.id,
            fullName: "Duplicate Maya",
            businessEmail: "MAYA@NORDICFRAME.EXAMPLE.TEST",
            normalizedEmail: normalizeBusinessEmail("MAYA@NORDICFRAME.EXAMPLE.TEST"),
          },
        }),
      (err: unknown) => Boolean(err && (err as { code?: string }).code === "P2002"),
    );

    // 3. Company domain extraction & uniqueness
    assert.equal(
      extractCompanyDomain("ops@nordicframe.example.test"),
      "nordicframe.example.test",
    );
    await assert.rejects(
      () =>
        ctx.prisma.productionCompany.create({
          data: {
            name: "Duplicate Domain Co",
            normalizedName: normalizeCompanyName("Duplicate Domain Co"),
            companyDomain: "nordicframe.example.test",
            country: "Germany",
          },
        }),
      (err: unknown) => Boolean(err && (err as { code?: string }).code === "P2002"),
    );

    // 4. Proposal revision immutability enforced by SQLite triggers
    const legacyRev = await ctx.prisma.productionProposalRevision.findUnique({
      where: { proposalId_revisionNumber: { proposalId: "prop-legacy-1", revisionNumber: 1 } },
    });
    assert.ok(legacyRev);
    await assert.rejects(
      () =>
        ctx.prisma.$executeRawUnsafe(
          `UPDATE "ProductionProposalRevision" SET "proposedPrice" = 9999 WHERE "id" = ?`,
          legacyRev.id,
        ),
      /immutable/i,
    );
    await assert.rejects(
      () =>
        ctx.prisma.$executeRawUnsafe(
          `DELETE FROM "ProductionProposalRevision" WHERE "id" = ?`,
          legacyRev.id,
        ),
      /immutable/i,
    );

    // 5. Proposal version uniqueness & concurrency-safe creation helper
    await assert.rejects(
      () =>
        ctx.prisma.productionProposal.create({
          data: {
            proposalNumber: "PROP-2026-DUP001",
            requestId: "req-1",
            version: 1,
            estimatedHours: 10,
            proposedPrice: 500,
            currency: "USD",
            scope: "Duplicate version attempt",
            deliverables: "PDF",
            status: "DRAFT",
          },
        }),
      (err: unknown) => Boolean(err && (err as { code?: string }).code === "P2002"),
    );

    const createdProp = await createProposalWithRevision(ctx.prisma, {
      requestId: "req-1",
      actorId: "user-admin",
      estimatedHours: 24,
      proposedPrice: 1900,
      currency: "USD",
      scope: "Phase 2 sheet coordination",
      deliverables: "RVT + PDF sheets",
      deadline: null,
      status: "DRAFT",
    });
    assert.equal(createdProp.version, 2);
    assert.equal(createdProp.revisions.length, 1);
    assert.equal(createdProp.currentRevisionId, createdProp.revisions[0]?.id);

    // 6. Referential integrity: ON DELETE RESTRICT blocks hard deletion of referenced entities
    await assert.rejects(() => ctx.prisma.productionLead.delete({ where: { id: "lead-nordic-1" } }));
    await assert.rejects(() => ctx.prisma.productionRequest.delete({ where: { id: "req-1" } }));
    await assert.rejects(() =>
      ctx.prisma.productionProposal.delete({ where: { id: "prop-legacy-1" } }),
    );
    await assert.rejects(() =>
      ctx.prisma.productionCompany.delete({ where: { id: nordic.id } }),
    );

    // 7. CHECK constraint rejects orphan ProductionActivity with all targets null
    await assert.rejects(
      () =>
        ctx.prisma.$executeRawUnsafe(
          `INSERT INTO "ProductionActivity" (id, kind, message) VALUES ('act-orphan', 'NOTE', 'Invalid orphan')`,
        ),
      /CHECK/i,
    );

    // 8. Lead-only activity logging works WITHOUT any requestId
    const leadOnlyAct = await ctx.prisma.productionActivity.create({
      data: {
        leadId: "lead-atlas-1",
        requestId: null,
        actorId: "user-prod",
        kind: "LEAD_UPDATED",
        message: "Qualified Atlas lead without creating a request.",
      },
    });
    assert.equal(leadOnlyAct.requestId, null);
    assert.equal(leadOnlyAct.leadId, "lead-atlas-1");

    // 9. Strict transactional AuditLog rollback when AuditLog write fails
    const beforeNotes = await ctx.prisma.productionActivity.count();
    await assert.rejects(async () => {
      await ctx.prisma.$transaction(async (tx) => {
        await tx.productionActivity.create({
          data: {
            leadId: "lead-atlas-1",
            actorId: "user-admin",
            kind: "NOTE",
            message: "Should roll back when audit fails",
          },
        });
        await recordAuditLogTx(
          {
            auditLog: {
              create: async () => {
                throw new Error("Simulated AuditLog write failure");
              },
            },
          },
          {
            actorId: "user-admin",
            action: "production.note.created",
            entityType: "ProductionActivity",
            entityId: "simulated",
          },
        );
      });
    }, /Simulated AuditLog write failure/);
    assert.equal(await ctx.prisma.productionActivity.count(), beforeNotes);

    // 10. Invalid assignee & STUDENT role restriction
    const missingUser = await validateProductionAssignee(ctx.prisma, "non-existent-user");
    assert.equal(missingUser.ok, false);
    if (!missingUser.ok) assert.equal(missingUser.code, "NOT_FOUND");

    const studentUser = await validateProductionAssignee(ctx.prisma, "user-student");
    assert.equal(studentUser.ok, false);
    if (!studentUser.ok) assert.equal(studentUser.code, "INELIGIBLE_ROLE");

    const editorNoProd = await validateProductionAssignee(ctx.prisma, "user-editor-noprod");
    assert.equal(editorNoProd.ok, false);

    const adminUser = await validateProductionAssignee(ctx.prisma, "user-admin");
    assert.equal(adminUser.ok, true);

    const customProdUser = await validateProductionAssignee(ctx.prisma, "user-prod");
    assert.equal(customProdUser.ok, true);

    const eligibleList = await listEligibleProductionAssignees(ctx.prisma);
    const eligibleIds = eligibleList.map((u) => u.id).sort();
    assert.deepEqual(eligibleIds, ["user-admin", "user-prod"]);

    // 11. Request detail query compatibility with legacy + new fields & archived proposal filter
    const detail = await ctx.prisma.productionRequest.findUnique({
      where: { id: "req-1" },
      include: {
        lead: true,
        company: true,
        contact: true,
        proposals: { where: { archivedAt: null }, include: { revisions: true } },
        activities: true,
      },
    });
    assert.ok(detail);
    assert.equal(detail.lead.companyName, "Nordic Frame Studio");
    assert.equal(detail.company?.companyDomain, "nordicframe.example.test");
    assert.equal(detail.proposals.length, 2);

    // 12. Soft archival preserves commercial row + immutable revisions while hiding from active filter
    await ctx.prisma.productionProposal.update({
      where: { id: createdProp.id },
      data: { archivedAt: new Date(), archiveReason: "Synthetic archive test" },
    });
    const activeProps = await ctx.prisma.productionProposal.findMany({
      where: { requestId: "req-1", archivedAt: null },
    });
    assert.equal(activeProps.length, 1);
    assert.equal(await ctx.prisma.productionProposal.count({ where: { requestId: "req-1" } }), 2);
  } finally {
    await ctx.cleanup();
  }
});
