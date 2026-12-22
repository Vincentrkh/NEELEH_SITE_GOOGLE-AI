-- Phase 1B: SQLite referential integrity & constraint upgrade.
--
-- Why table redefinition is required on SQLite:
--   SQLite does not support ALTER TABLE ... ALTER COLUMN or changing foreign-key
--   ON DELETE actions in place. This migration follows Prisma's standard safe
--   redefine pattern:
--     1. Disable FK enforcement temporarily during copy/swap.
--     2. Create new_* tables with ON DELETE RESTRICT, nullable ProductionActivity.requestId,
--        polymorphic target FKs + CHECK constraint, and UNIQUE(requestId, version).
--     3. Copy every existing row verbatim preserving all primary keys and values.
--     4. Swap tables cleanly and rebuild every index.
--     5. Re-enable FK enforcement.
--
-- IMPORTANT: Always back up db/custom.db before running this migration in production.
-- Precondition: no duplicate (requestId, version) rows exist in ProductionProposal.

PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

-- RedefineTable: ProductionLead (adds FK constraints for companyId/contactId)
CREATE TABLE "new_ProductionLead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "companyId" TEXT,
    "contactId" TEXT,
    "contactName" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "businessEmail" TEXT NOT NULL,
    "normalizedEmail" TEXT,
    "companyDomain" TEXT,
    "companyCountry" TEXT NOT NULL,
    "companyWebsite" TEXT,
    "preferredContactMethod" TEXT NOT NULL DEFAULT 'EMAIL',
    "source" TEXT NOT NULL DEFAULT 'production-support-form',
    "locale" TEXT NOT NULL DEFAULT 'en',
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "notes" TEXT,
    "consentProcessingAt" DATETIME NOT NULL,
    "authorizedConfirmedAt" DATETIME NOT NULL,
    "archivedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductionLead_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "ProductionCompany" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ProductionLead_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "ProductionContact" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_ProductionLead" (
    "id", "companyId", "contactId", "contactName", "companyName", "businessEmail",
    "normalizedEmail", "companyDomain", "companyCountry", "companyWebsite",
    "preferredContactMethod", "source", "locale", "status", "notes",
    "consentProcessingAt", "authorizedConfirmedAt", "archivedAt", "createdAt", "updatedAt"
) SELECT
    "id", "companyId", "contactId", "contactName", "companyName", "businessEmail",
    "normalizedEmail", "companyDomain", "companyCountry", "companyWebsite",
    "preferredContactMethod", "source", "locale", "status", "notes",
    "consentProcessingAt", "authorizedConfirmedAt", "archivedAt", "createdAt", "updatedAt"
FROM "ProductionLead";
DROP TABLE "ProductionLead";
ALTER TABLE "new_ProductionLead" RENAME TO "ProductionLead";
CREATE INDEX "ProductionLead_businessEmail_idx" ON "ProductionLead"("businessEmail");
CREATE INDEX "ProductionLead_normalizedEmail_idx" ON "ProductionLead"("normalizedEmail");
CREATE INDEX "ProductionLead_companyDomain_idx" ON "ProductionLead"("companyDomain");
CREATE INDEX "ProductionLead_companyId_idx" ON "ProductionLead"("companyId");
CREATE INDEX "ProductionLead_contactId_idx" ON "ProductionLead"("contactId");
CREATE INDEX "ProductionLead_companyCountry_idx" ON "ProductionLead"("companyCountry");
CREATE INDEX "ProductionLead_status_createdAt_idx" ON "ProductionLead"("status", "createdAt");
CREATE INDEX "ProductionLead_archivedAt_idx" ON "ProductionLead"("archivedAt");

-- RedefineTable: ProductionRequest (changes leadId ON DELETE CASCADE -> RESTRICT, adds companyId/contactId FKs)
CREATE TABLE "new_ProductionRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "referenceCode" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "companyId" TEXT,
    "contactId" TEXT,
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
    "archivedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductionRequest_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "ProductionLead" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProductionRequest_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "ProductionCompany" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ProductionRequest_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "ProductionContact" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ProductionRequest_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_ProductionRequest" (
    "id", "referenceCode", "leadId", "companyId", "contactId", "serviceCategory",
    "softwareAndVersion", "projectCountry", "projectStatus", "expectedDeadline",
    "estimatedWorkScope", "budgetRange", "preferredTimezone", "projectDescription",
    "technicalRequirements", "workflowStatus", "assignedToId", "locale",
    "consentProcessingAt", "authorizedConfirmedAt", "archivedAt", "createdAt", "updatedAt"
) SELECT
    "id", "referenceCode", "leadId", "companyId", "contactId", "serviceCategory",
    "softwareAndVersion", "projectCountry", "projectStatus", "expectedDeadline",
    "estimatedWorkScope", "budgetRange", "preferredTimezone", "projectDescription",
    "technicalRequirements", "workflowStatus", "assignedToId", "locale",
    "consentProcessingAt", "authorizedConfirmedAt", "archivedAt", "createdAt", "updatedAt"
FROM "ProductionRequest";
DROP TABLE "ProductionRequest";
ALTER TABLE "new_ProductionRequest" RENAME TO "ProductionRequest";
CREATE UNIQUE INDEX "ProductionRequest_referenceCode_key" ON "ProductionRequest"("referenceCode");
CREATE INDEX "ProductionRequest_workflowStatus_createdAt_idx" ON "ProductionRequest"("workflowStatus", "createdAt");
CREATE INDEX "ProductionRequest_serviceCategory_workflowStatus_idx" ON "ProductionRequest"("serviceCategory", "workflowStatus");
CREATE INDEX "ProductionRequest_leadId_idx" ON "ProductionRequest"("leadId");
CREATE INDEX "ProductionRequest_companyId_idx" ON "ProductionRequest"("companyId");
CREATE INDEX "ProductionRequest_contactId_idx" ON "ProductionRequest"("contactId");
CREATE INDEX "ProductionRequest_assignedToId_idx" ON "ProductionRequest"("assignedToId");
CREATE INDEX "ProductionRequest_archivedAt_idx" ON "ProductionRequest"("archivedAt");

-- RedefineTable: ProductionProposal (changes requestId ON DELETE CASCADE -> RESTRICT, adds UNIQUE(requestId, version))
CREATE TABLE "new_ProductionProposal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "proposalNumber" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "currentRevisionId" TEXT,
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
    "archivedAt" DATETIME,
    "archiveReason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductionProposal_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "ProductionRequest" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProductionProposal_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_ProductionProposal" (
    "id", "proposalNumber", "requestId", "version", "currentRevisionId",
    "estimatedHours", "proposedPrice", "currency", "scope", "deliverables",
    "deadline", "status", "createdById", "sentAt", "respondedAt",
    "archivedAt", "archiveReason", "createdAt", "updatedAt"
) SELECT
    "id", "proposalNumber", "requestId", "version", "currentRevisionId",
    "estimatedHours", "proposedPrice", "currency", "scope", "deliverables",
    "deadline", "status", "createdById", "sentAt", "respondedAt",
    "archivedAt", "archiveReason", "createdAt", "updatedAt"
FROM "ProductionProposal";
DROP TABLE "ProductionProposal";
ALTER TABLE "new_ProductionProposal" RENAME TO "ProductionProposal";
CREATE UNIQUE INDEX "ProductionProposal_proposalNumber_key" ON "ProductionProposal"("proposalNumber");
CREATE UNIQUE INDEX "ProductionProposal_requestId_version_key" ON "ProductionProposal"("requestId", "version");
CREATE INDEX "ProductionProposal_requestId_status_idx" ON "ProductionProposal"("requestId", "status");
CREATE INDEX "ProductionProposal_currentRevisionId_idx" ON "ProductionProposal"("currentRevisionId");
CREATE INDEX "ProductionProposal_archivedAt_idx" ON "ProductionProposal"("archivedAt");

-- RedefineTable: ProductionActivity (nullable requestId, polymorphic target FKs with ON DELETE RESTRICT, CHECK at least one target)
CREATE TABLE "new_ProductionActivity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "requestId" TEXT,
    "companyId" TEXT,
    "contactId" TEXT,
    "leadId" TEXT,
    "proposalId" TEXT,
    "actorId" TEXT,
    "kind" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT,
    "metaJson" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProductionActivity_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "ProductionRequest" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProductionActivity_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "ProductionCompany" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProductionActivity_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "ProductionContact" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProductionActivity_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "ProductionLead" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProductionActivity_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "ProductionProposal" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProductionActivity_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ProductionActivity_at_least_one_target_chk" CHECK (
        "requestId" IS NOT NULL OR
        "companyId" IS NOT NULL OR
        "contactId" IS NOT NULL OR
        "leadId" IS NOT NULL OR
        "proposalId" IS NOT NULL
    )
);
INSERT INTO "new_ProductionActivity" (
    "id", "requestId", "companyId", "contactId", "leadId", "proposalId",
    "actorId", "kind", "message", "fromStatus", "toStatus", "metaJson", "createdAt"
) SELECT
    "id", "requestId", NULL, NULL, NULL, NULL,
    "actorId", "kind", "message", "fromStatus", "toStatus", "metaJson", "createdAt"
FROM "ProductionActivity";
DROP TABLE "ProductionActivity";
ALTER TABLE "new_ProductionActivity" RENAME TO "ProductionActivity";
CREATE INDEX "ProductionActivity_requestId_createdAt_idx" ON "ProductionActivity"("requestId", "createdAt");
CREATE INDEX "ProductionActivity_companyId_createdAt_idx" ON "ProductionActivity"("companyId", "createdAt");
CREATE INDEX "ProductionActivity_contactId_createdAt_idx" ON "ProductionActivity"("contactId", "createdAt");
CREATE INDEX "ProductionActivity_leadId_createdAt_idx" ON "ProductionActivity"("leadId", "createdAt");
CREATE INDEX "ProductionActivity_proposalId_createdAt_idx" ON "ProductionActivity"("proposalId", "createdAt");
CREATE INDEX "ProductionActivity_actorId_idx" ON "ProductionActivity"("actorId");

PRAGMA foreign_keys=ON;
