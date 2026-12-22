-- Phase 1A: Strictly additive SQLite CRM foundation migration.
-- Does NOT drop, alter destructively, or reset any existing table or row.
-- Preserves all Academy tables, User records, and legacy denormalized Production* columns.

-- CreateTable: ProductionCompany
CREATE TABLE "ProductionCompany" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "normalizedName" TEXT NOT NULL,
    "companyDomain" TEXT,
    "country" TEXT NOT NULL,
    "website" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "archivedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable: ProductionContact
CREATE TABLE "ProductionContact" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "companyId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "businessEmail" TEXT NOT NULL,
    "normalizedEmail" TEXT NOT NULL,
    "roleTitle" TEXT,
    "preferredContactMethod" TEXT NOT NULL DEFAULT 'EMAIL',
    "locale" TEXT NOT NULL DEFAULT 'en',
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "consentProcessingAt" DATETIME,
    "authorizedConfirmedAt" DATETIME,
    "archivedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductionContact_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "ProductionCompany" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable: ProductionProposalRevision (immutable snapshot table)
CREATE TABLE "ProductionProposalRevision" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "proposalId" TEXT NOT NULL,
    "revisionNumber" INTEGER NOT NULL,
    "estimatedHours" REAL NOT NULL,
    "proposedPrice" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "scope" TEXT NOT NULL,
    "deliverables" TEXT NOT NULL,
    "deadline" DATETIME,
    "statusSnapshot" TEXT NOT NULL DEFAULT 'DRAFT',
    "changeSummary" TEXT,
    "createdById" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProductionProposalRevision_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "ProductionProposal" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProductionProposalRevision_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Immutability guards at the SQLite engine level (prevent updates or deletes on revision snapshots)
CREATE TRIGGER "ProductionProposalRevision_no_update"
BEFORE UPDATE ON "ProductionProposalRevision"
BEGIN
    SELECT RAISE(ABORT, 'ProductionProposalRevision rows are immutable and cannot be updated');
END;

CREATE TRIGGER "ProductionProposalRevision_no_delete"
BEFORE DELETE ON "ProductionProposalRevision"
BEGIN
    SELECT RAISE(ABORT, 'ProductionProposalRevision rows are immutable and cannot be deleted');
END;

-- Indexes for new tables
CREATE UNIQUE INDEX "ProductionCompany_companyDomain_key" ON "ProductionCompany"("companyDomain");
CREATE INDEX "ProductionCompany_normalizedName_country_idx" ON "ProductionCompany"("normalizedName", "country");
CREATE INDEX "ProductionCompany_status_archivedAt_idx" ON "ProductionCompany"("status", "archivedAt");

CREATE UNIQUE INDEX "ProductionContact_normalizedEmail_key" ON "ProductionContact"("normalizedEmail");
CREATE INDEX "ProductionContact_companyId_idx" ON "ProductionContact"("companyId");
CREATE INDEX "ProductionContact_archivedAt_idx" ON "ProductionContact"("archivedAt");

CREATE UNIQUE INDEX "ProductionProposalRevision_proposalId_revisionNumber_key" ON "ProductionProposalRevision"("proposalId", "revisionNumber");
CREATE INDEX "ProductionProposalRevision_proposalId_createdAt_idx" ON "ProductionProposalRevision"("proposalId", "createdAt");
CREATE INDEX "ProductionProposalRevision_createdById_idx" ON "ProductionProposalRevision"("createdById");

-- Strictly additive nullable columns on existing Production* tables
ALTER TABLE "ProductionLead" ADD COLUMN "companyId" TEXT;
ALTER TABLE "ProductionLead" ADD COLUMN "contactId" TEXT;
ALTER TABLE "ProductionLead" ADD COLUMN "normalizedEmail" TEXT;
ALTER TABLE "ProductionLead" ADD COLUMN "companyDomain" TEXT;
ALTER TABLE "ProductionLead" ADD COLUMN "archivedAt" DATETIME;

ALTER TABLE "ProductionRequest" ADD COLUMN "companyId" TEXT;
ALTER TABLE "ProductionRequest" ADD COLUMN "contactId" TEXT;
ALTER TABLE "ProductionRequest" ADD COLUMN "archivedAt" DATETIME;

ALTER TABLE "ProductionProposal" ADD COLUMN "currentRevisionId" TEXT;
ALTER TABLE "ProductionProposal" ADD COLUMN "archivedAt" DATETIME;
ALTER TABLE "ProductionProposal" ADD COLUMN "archiveReason" TEXT;

-- Additive indexes for existing tables
CREATE INDEX "ProductionLead_normalizedEmail_idx" ON "ProductionLead"("normalizedEmail");
CREATE INDEX "ProductionLead_companyDomain_idx" ON "ProductionLead"("companyDomain");
CREATE INDEX "ProductionLead_companyId_idx" ON "ProductionLead"("companyId");
CREATE INDEX "ProductionLead_contactId_idx" ON "ProductionLead"("contactId");
CREATE INDEX "ProductionLead_archivedAt_idx" ON "ProductionLead"("archivedAt");

CREATE INDEX "ProductionRequest_companyId_idx" ON "ProductionRequest"("companyId");
CREATE INDEX "ProductionRequest_contactId_idx" ON "ProductionRequest"("contactId");
CREATE INDEX "ProductionRequest_archivedAt_idx" ON "ProductionRequest"("archivedAt");

CREATE INDEX "ProductionProposal_currentRevisionId_idx" ON "ProductionProposal"("currentRevisionId");
CREATE INDEX "ProductionProposal_archivedAt_idx" ON "ProductionProposal"("archivedAt");
