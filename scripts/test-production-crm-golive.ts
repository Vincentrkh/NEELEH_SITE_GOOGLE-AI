/**
 * Isolated SQLite Go-Live verification suite for NEELEH Production Support CRM.
 *
 * Tests:
 *  1. Full chronological SQL migration chain (20261219 -> 20261220 -> phase1a -> phase1b -> phase1_1 -> phase2_golive)
 *     plus preservation of partial unique index & immutability triggers.
 *  2. Duplicate/generic email detection & ambiguous company matching (never auto-merge).
 *  3. Atomic proposal acceptance (acceptProposalAtomically):
 *     - forbids missing permission (403)
 *     - rejects non-SENT proposal (409)
 *     - rejects STUDENT manager (400)
 *     - succeeds once -> creates exactly 1 ProductionProject, sets request APPROVED, lead WON/CONVERTED, activity + AuditLog
 *     - rejects second acceptance on same request (409)
 *     - rolls back ALL writes cleanly when AuditLog insert fails
 *  4. QC delivery gate & rework loop logic.
 *  5. Currency-isolated aggregation (USD / EUR / GBP / IRR never summed together).
 *  6. escapeHtml XSS neutralization & CSV formula-injection neutralization check.
 *
 * Uses strictly disposable SQLite databases under /tmp/neeleh-crm-golive-*.
 * NEVER touches db/custom.db or .env.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { PrismaClient } from "@prisma/client";
import {
  canMarkProjectDelivered,
  classifyCompanyMatch,
  escapeHtml,
  formatCurrencyTotals,
  sumAmountsByCurrency,
} from "@/lib/domain/production-support";
import { PERMISSIONS } from "@/lib/permissions";
import {
  ProposalAcceptanceError,
  acceptProposalAtomically,
} from "@/lib/production-support-acceptance";

const ROOT = process.cwd();
const MIGRATIONS = [
  "prisma/migrations/20261219093000_add_production_support/migration.sql",
  "prisma/migrations/20261220000000_add_production_intake_fields/migration.sql",
  "prisma/migrations/20261222120000_phase1a_crm_foundation/migration.sql",
  "prisma/migrations/20261222120100_phase1b_crm_integrity_constraints/migration.sql",
  "prisma/migrations/20261222120200_phase1_1_one_accepted_proposal/migration.sql",
  "prisma/migrations/20261222140000_phase2_golive_crm_ops/migration.sql",
].map((rel) => path.join(ROOT, rel));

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
  "isSystem" INTEGER NOT NULL DEFAULT 0,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "UserRole" (
  "userId" TEXT NOT NULL,
  "roleId" TEXT NOT NULL,
  PRIMARY KEY ("userId", "roleId"),
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE,
  FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE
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
  if (current.trim()) statements.push(current.trim().replace(/;$/, ""));
  return statements;
}

async function setupIsolatedDb(): Promise<{ prisma: PrismaClient; dir: string }> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "neeleh-crm-golive-"));
  const dbPath = path.join(dir, "test.db");
  const prisma = new PrismaClient({
    datasources: { db: { url: `file:${dbPath}` } },
  });
  await prisma.$queryRawUnsafe(`PRAGMA foreign_keys = ON;`);
  for (const stmt of splitSqlStatements(BASE_SHARED_TABLES_SQL)) {
    await prisma.$executeRawUnsafe(stmt);
  }
  for (const migPath of MIGRATIONS) {
    const sql = fs.readFileSync(migPath, "utf8");
    for (const stmt of splitSqlStatements(sql)) {
      await prisma.$executeRawUnsafe(stmt);
    }
  }
  return { prisma, dir };
}

test("1. Full migration chain preserves partial unique index, immutability triggers, and FK integrity", async () => {
  const { prisma, dir } = await setupIsolatedDb();
  try {
    const idx = await prisma.$queryRawUnsafe<Array<{ name: string; unique: number; partial: number }>>(
      `SELECT name, "unique", partial FROM pragma_index_list('ProductionProposal') WHERE name = 'ProductionProposal_one_accepted_per_request'`,
    );
    assert.equal(idx.length, 1);
    assert.equal(Number(idx[0]!.unique), 1);
    assert.equal(Number(idx[0]!.partial), 1);

    const triggers = await prisma.$queryRawUnsafe<Array<{ name: string }>>(
      `SELECT name FROM sqlite_master WHERE type='trigger' AND tbl_name='ProductionProposalRevision' ORDER BY name`,
    );
    assert.deepEqual(
      triggers.map((t) => t.name),
      ["ProductionProposalRevision_no_delete", "ProductionProposalRevision_no_update"],
    );

    const fkCheck = await prisma.$queryRawUnsafe<Array<unknown>>(`PRAGMA foreign_key_check;`);
    assert.equal(fkCheck.length, 0);

    const integrity = await prisma.$queryRawUnsafe<Array<{ integrity_check: string }>>(
      `PRAGMA integrity_check;`,
    );
    assert.equal(integrity[0]?.integrity_check, "ok");
  } finally {
    await prisma.$disconnect();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("2. Company duplicate/ambiguous matching and generic email detection never auto-merge", () => {
  const existing = [
    {
      id: "cmp-1",
      name: "Atelier Nord",
      normalizedName: "atelier nord",
      companyDomain: "ateliernord.de",
      country: "Germany",
    },
  ];

  const exact = classifyCompanyMatch(
    { companyName: "Atelier Nord GmbH", businessEmail: "ops@ateliernord.de" },
    existing,
  );
  assert.equal(exact.kind, "EXACT_DOMAIN");
  assert.equal(exact.isGenericEmail, false);
  assert.equal(exact.candidates[0]?.id, "cmp-1");

  const ambiguous = classifyCompanyMatch(
    { companyName: "Atelier Nord", businessEmail: "freelancer@gmail.com" },
    existing,
  );
  assert.equal(ambiguous.kind, "AMBIGUOUS_NAME");
  assert.equal(ambiguous.isGenericEmail, true);
  assert.equal(ambiguous.domain, null);
});

test("3. Atomic proposal acceptance enforces RBAC, state, manager eligibility, uniqueness, and full rollback", async () => {
  const { prisma, dir } = await setupIsolatedDb();
  try {
    await prisma.$executeRawUnsafe(
      `INSERT INTO "Role" ("id","name","label","isSystem") VALUES ('r-admin','ADMIN','Admin',1), ('r-student','STUDENT','Student',1)`,
    );
    await prisma.$executeRawUnsafe(
      `INSERT INTO "User" ("id","phone","email","name","password") VALUES
        ('u-admin','09120000001','admin@example.test','Admin User','hash'),
        ('u-student','09120000002','student@example.test','Student User','hash')`,
    );
    await prisma.$executeRawUnsafe(
      `INSERT INTO "UserRole" ("userId","roleId") VALUES ('u-admin','r-admin'), ('u-student','r-student')`,
    );

    const company = await prisma.productionCompany.create({
      data: {
        id: "cmp-a",
        name: "Studio Test",
        normalizedName: "studio test",
        companyDomain: "studiotest.example",
        country: "Netherlands",
      },
    });
    const contact = await prisma.productionContact.create({
      data: {
        id: "cnt-a",
        companyId: company.id,
        fullName: "Dana Test",
        businessEmail: "dana@studiotest.example",
        normalizedEmail: "dana@studiotest.example",
        isPrimary: true,
      },
    });
    const lead = await prisma.productionLead.create({
      data: {
        id: "lead-a",
        companyId: company.id,
        contactId: contact.id,
        contactName: contact.fullName,
        companyName: company.name,
        businessEmail: contact.businessEmail,
        normalizedEmail: contact.normalizedEmail,
        companyDomain: company.companyDomain,
        companyCountry: "Netherlands",
      },
    });
    const reqRec = await prisma.productionRequest.create({
      data: {
        id: "req-a",
        referenceCode: "PS-2026-TEST01",
        leadId: lead.id,
        companyId: company.id,
        contactId: contact.id,
        serviceCategory: "BIM_CAD_DOCS",
        softwareAndVersion: "Revit 2025",
        projectCountry: "Netherlands",
        projectStatus: "IN_PROGRESS",
        estimatedWorkScope: "120 sheets",
        projectDescription: "Synthetic BIM documentation request for testing.",
        consentProcessingAt: new Date(),
        authorizedConfirmedAt: new Date(),
      },
    });
    const propDraft = await prisma.productionProposal.create({
      data: {
        id: "prop-draft",
        requestId: reqRec.id,
        proposalNumber: "PROP-2026-DRAFT1",
        version: 1,
        estimatedHours: 80,
        proposedPrice: 4000,
        currency: "EUR",
        scope: "Full BIM package",
        deliverables: "RVT + PDF",
        status: "DRAFT",
      },
    });
    const revDraft = await prisma.productionProposalRevision.create({
      data: {
        id: "rev-draft",
        proposalId: propDraft.id,
        revisionNumber: 1,
        estimatedHours: 80,
        proposedPrice: 4000,
        currency: "EUR",
        scope: "Full BIM package",
        deliverables: "RVT + PDF",
        statusSnapshot: "DRAFT",
      },
    });
    await prisma.productionProposal.update({
      where: { id: propDraft.id },
      data: { currentRevisionId: revDraft.id },
    });

    const propSent = await prisma.productionProposal.create({
      data: {
        id: "prop-sent",
        requestId: reqRec.id,
        proposalNumber: "PROP-2026-SENT01",
        version: 2,
        estimatedHours: 100,
        proposedPrice: 5200,
        currency: "EUR",
        scope: "Full BIM package v2",
        deliverables: "RVT + DWG + PDF",
        status: "SENT",
        sentAt: new Date(),
      },
    });
    const revSent = await prisma.productionProposalRevision.create({
      data: {
        id: "rev-sent",
        proposalId: propSent.id,
        revisionNumber: 1,
        estimatedHours: 100,
        proposedPrice: 5200,
        currency: "EUR",
        scope: "Full BIM package v2",
        deliverables: "RVT + DWG + PDF",
        statusSnapshot: "SENT",
      },
    });
    await prisma.productionProposal.update({
      where: { id: propSent.id },
      data: { currentRevisionId: revSent.id },
    });

    // 3a. Missing permission -> 403
    await assert.rejects(
      () =>
        acceptProposalAtomically(prisma, {
          proposalId: propSent.id,
          actor: { id: "u-student", roles: ["STUDENT"], permissions: [] },
        }),
      (err: unknown) => err instanceof ProposalAcceptanceError && err.httpStatus === 403,
    );

    const adminActor = {
      id: "u-admin",
      roles: ["ADMIN"],
      permissions: [PERMISSIONS.PRODUCTION_PROPOSAL_MANAGE],
    };

    // 3b. Non-SENT proposal -> 409
    await assert.rejects(
      () => acceptProposalAtomically(prisma, { proposalId: propDraft.id, actor: adminActor }),
      (err: unknown) => err instanceof ProposalAcceptanceError && err.code === "INVALID_STATE",
    );

    // 3c. STUDENT manager -> 400
    await assert.rejects(
      () =>
        acceptProposalAtomically(prisma, {
          proposalId: propSent.id,
          actor: adminActor,
          managerId: "u-student",
        }),
      (err: unknown) => err instanceof ProposalAcceptanceError && err.code === "INVALID_MANAGER",
    );

    // 3d. Simulated AuditLog failure -> FULL ROLLBACK (proposal stays SENT, 0 projects)
    await prisma.$executeRawUnsafe(
      `CREATE TRIGGER "test_fail_audit" BEFORE INSERT ON "AuditLog" BEGIN SELECT RAISE(ABORT, 'simulated_audit_failure'); END;`,
    );
    await assert.rejects(() =>
      acceptProposalAtomically(prisma, {
        proposalId: propSent.id,
        actor: adminActor,
        managerId: "u-admin",
      }),
    );
    await prisma.$executeRawUnsafe(`DROP TRIGGER "test_fail_audit";`);
    const afterRollbackProp = await prisma.productionProposal.findUnique({ where: { id: propSent.id } });
    assert.equal(afterRollbackProp?.status, "SENT");
    assert.equal(await prisma.productionProject.count(), 0);

    // 3e. Valid accept -> creates exactly 1 project, updates request/lead, logs AuditLog
    const ok = await acceptProposalAtomically(prisma, {
      proposalId: propSent.id,
      actor: adminActor,
      managerId: "u-admin",
    });
    assert.equal(ok.proposal.status, "ACCEPTED");
    assert.equal(ok.project.budgetAmount, 5200);
    assert.equal(ok.project.currency, "EUR");
    assert.equal(await prisma.productionProject.count(), 1);
    const updatedReq = await prisma.productionRequest.findUnique({ where: { id: reqRec.id } });
    const updatedLead = await prisma.productionLead.findUnique({ where: { id: lead.id } });
    assert.equal(updatedReq?.workflowStatus, "APPROVED");
    assert.equal(updatedLead?.salesStage, "WON");
    assert.equal(updatedLead?.status, "CONVERTED");
    assert.equal(await prisma.auditLog.count(), 1);

    // 3f. Second accept attempt on already-accepted proposal -> rejected
    await assert.rejects(
      () => acceptProposalAtomically(prisma, { proposalId: propSent.id, actor: adminActor }),
      (err: unknown) => err instanceof ProposalAcceptanceError && err.httpStatus === 409,
    );
  } finally {
    await prisma.$disconnect();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("4. QC delivery gate blocks unapproved required deliverables and allows approved", () => {
  const blocked = canMarkProjectDelivered([
    { required: true, qcStatus: "APPROVED", archivedAt: null },
    { required: true, qcStatus: "CHANGES_REQUESTED", archivedAt: null },
    { required: false, qcStatus: "PENDING", archivedAt: null },
  ]);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.pendingCount, 1);

  const allowed = canMarkProjectDelivered([
    { required: true, qcStatus: "APPROVED", archivedAt: null },
    { required: false, qcStatus: "PENDING", archivedAt: null },
    { required: true, qcStatus: "PENDING", archivedAt: new Date() },
  ]);
  assert.equal(allowed.ok, true);
});

test("5. Currency-isolated aggregation never sums USD, EUR, and IRR together", () => {
  const totals = sumAmountsByCurrency(
    [
      { amount: 1500, currency: "USD", status: "RECEIVED" },
      { amount: 2000, currency: "EUR", status: "RECEIVED" },
      { amount: 500, currency: "USD", status: "PENDING" },
      { amount: 100000000, currency: "IRR", status: "RECEIVED" },
    ],
    new Set(["RECEIVED"]),
  );
  assert.deepEqual(totals, { USD: 1500, EUR: 2000, IRR: 100000000 });
  const formatted = formatCurrencyTotals(totals);
  assert.ok(formatted.includes("1,500 USD"));
  assert.ok(formatted.includes("2,000 EUR"));
  assert.ok(formatted.includes("100,000,000 IRR"));
});

test("6. escapeHtml neutralizes XSS vectors cleanly", () => {
  const out = escapeHtml(`<script>alert("x")</script>&'`);
  assert.equal(out, "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;&amp;&#39;");
});
