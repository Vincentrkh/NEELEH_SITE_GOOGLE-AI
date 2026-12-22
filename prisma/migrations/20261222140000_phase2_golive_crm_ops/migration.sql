-- Strictly additive Go-Live migration for NEELEH Production Support CRM & Operations.
-- Zero table rebuilds, zero destructive statements.

ALTER TABLE "ProductionCompany" ADD COLUMN "industry" TEXT;
ALTER TABLE "ProductionCompany" ADD COLUMN "companySize" TEXT;
ALTER TABLE "ProductionCompany" ADD COLUMN "timezone" TEXT;

ALTER TABLE "ProductionContact" ADD COLUMN "phone" TEXT;

ALTER TABLE "ProductionLead" ADD COLUMN "ownerId" TEXT REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ProductionLead" ADD COLUMN "salesStage" TEXT NOT NULL DEFAULT 'NEW_LEAD';
ALTER TABLE "ProductionLead" ADD COLUMN "leadScore" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "ProductionLead" ADD COLUMN "qualificationStatus" TEXT NOT NULL DEFAULT 'UNQUALIFIED';
ALTER TABLE "ProductionLead" ADD COLUMN "nextFollowUpAt" DATETIME;
ALTER TABLE "ProductionLead" ADD COLUMN "lastContactedAt" DATETIME;
ALTER TABLE "ProductionLead" ADD COLUMN "lostReason" TEXT;
ALTER TABLE "ProductionLead" ADD COLUMN "convertedAt" DATETIME;

CREATE INDEX IF NOT EXISTS "ProductionLead_ownerId_idx" ON "ProductionLead"("ownerId");
CREATE INDEX IF NOT EXISTS "ProductionLead_salesStage_nextFollowUpAt_idx" ON "ProductionLead"("salesStage", "nextFollowUpAt");

ALTER TABLE "ProductionProposal" ADD COLUMN "voidedAt" DATETIME;
ALTER TABLE "ProductionProposal" ADD COLUMN "voidReason" TEXT;

ALTER TABLE "ProductionActivity" ADD COLUMN "projectId" TEXT REFERENCES "ProductionProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX IF NOT EXISTS "ProductionActivity_projectId_createdAt_idx" ON "ProductionActivity"("projectId", "createdAt");

CREATE TABLE IF NOT EXISTS "ProductionProject" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "projectCode" TEXT NOT NULL UNIQUE,
  "companyId" TEXT,
  "primaryContactId" TEXT,
  "sourceRequestId" TEXT NOT NULL UNIQUE,
  "acceptedProposalId" TEXT NOT NULL UNIQUE,
  "acceptedRevisionId" TEXT,
  "title" TEXT NOT NULL,
  "managerId" TEXT,
  "status" TEXT NOT NULL DEFAULT 'APPROVED',
  "budgetAmount" REAL NOT NULL DEFAULT 0,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "targetDeliveryAt" DATETIME,
  "actualDeliveryAt" DATETIME,
  "internalNotes" TEXT,
  "archivedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("companyId") REFERENCES "ProductionCompany"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY ("primaryContactId") REFERENCES "ProductionContact"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY ("sourceRequestId") REFERENCES "ProductionRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("acceptedProposalId") REFERENCES "ProductionProposal"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("acceptedRevisionId") REFERENCES "ProductionProposalRevision"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("managerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "ProductionProject_companyId_idx" ON "ProductionProject"("companyId");
CREATE INDEX IF NOT EXISTS "ProductionProject_primaryContactId_idx" ON "ProductionProject"("primaryContactId");
CREATE INDEX IF NOT EXISTS "ProductionProject_managerId_idx" ON "ProductionProject"("managerId");
CREATE INDEX IF NOT EXISTS "ProductionProject_status_targetDeliveryAt_idx" ON "ProductionProject"("status", "targetDeliveryAt");
CREATE INDEX IF NOT EXISTS "ProductionProject_archivedAt_idx" ON "ProductionProject"("archivedAt");

CREATE TABLE IF NOT EXISTS "ProductionTask" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "projectId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "priority" TEXT NOT NULL DEFAULT 'MEDIUM',
  "assigneeId" TEXT,
  "estimatedHours" REAL NOT NULL DEFAULT 0,
  "actualHours" REAL NOT NULL DEFAULT 0,
  "deadlineAt" DATETIME,
  "status" TEXT NOT NULL DEFAULT 'TODO',
  "completedAt" DATETIME,
  "archivedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("projectId") REFERENCES "ProductionProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("assigneeId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "ProductionTask_projectId_status_idx" ON "ProductionTask"("projectId", "status");
CREATE INDEX IF NOT EXISTS "ProductionTask_assigneeId_idx" ON "ProductionTask"("assigneeId");
CREATE INDEX IF NOT EXISTS "ProductionTask_deadlineAt_idx" ON "ProductionTask"("deadlineAt");
CREATE INDEX IF NOT EXISTS "ProductionTask_archivedAt_idx" ON "ProductionTask"("archivedAt");

CREATE TABLE IF NOT EXISTS "ProductionDeliverable" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "projectId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "fileFormat" TEXT NOT NULL,
  "specification" TEXT,
  "revisionLabel" TEXT NOT NULL DEFAULT 'R01',
  "required" BOOLEAN NOT NULL DEFAULT 1,
  "submittedAt" DATETIME,
  "qcStatus" TEXT NOT NULL DEFAULT 'PENDING',
  "reviewerId" TEXT,
  "reviewNotes" TEXT,
  "reviewedAt" DATETIME,
  "approvedAt" DATETIME,
  "clientVisible" BOOLEAN NOT NULL DEFAULT 0,
  "clientAcceptedAt" DATETIME,
  "archivedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("projectId") REFERENCES "ProductionProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "ProductionDeliverable_projectId_qcStatus_idx" ON "ProductionDeliverable"("projectId", "qcStatus");
CREATE INDEX IF NOT EXISTS "ProductionDeliverable_reviewerId_idx" ON "ProductionDeliverable"("reviewerId");
CREATE INDEX IF NOT EXISTS "ProductionDeliverable_clientVisible_idx" ON "ProductionDeliverable"("clientVisible");
CREATE INDEX IF NOT EXISTS "ProductionDeliverable_archivedAt_idx" ON "ProductionDeliverable"("archivedAt");

CREATE TABLE IF NOT EXISTS "ProductionQcReview" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "projectId" TEXT NOT NULL,
  "deliverableId" TEXT,
  "taskId" TEXT,
  "reviewerId" TEXT,
  "decision" TEXT NOT NULL,
  "checklistJson" TEXT NOT NULL DEFAULT '[]',
  "notes" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("projectId") REFERENCES "ProductionProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("deliverableId") REFERENCES "ProductionDeliverable"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("taskId") REFERENCES "ProductionTask"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "ProductionQcReview_projectId_createdAt_idx" ON "ProductionQcReview"("projectId", "createdAt");
CREATE INDEX IF NOT EXISTS "ProductionQcReview_deliverableId_createdAt_idx" ON "ProductionQcReview"("deliverableId", "createdAt");
CREATE INDEX IF NOT EXISTS "ProductionQcReview_taskId_createdAt_idx" ON "ProductionQcReview"("taskId", "createdAt");

CREATE TABLE IF NOT EXISTS "ProductionPaymentRecord" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "projectId" TEXT NOT NULL,
  "proposalId" TEXT,
  "amount" REAL NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "method" TEXT NOT NULL DEFAULT 'BANK_TRANSFER',
  "referenceNumber" TEXT,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "paidAt" DATETIME,
  "notes" TEXT,
  "recordedById" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("projectId") REFERENCES "ProductionProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("proposalId") REFERENCES "ProductionProposal"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "ProductionPaymentRecord_projectId_currency_idx" ON "ProductionPaymentRecord"("projectId", "currency");
CREATE INDEX IF NOT EXISTS "ProductionPaymentRecord_status_idx" ON "ProductionPaymentRecord"("status");

CREATE TABLE IF NOT EXISTS "ProductionCommunicationLog" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "companyId" TEXT,
  "contactId" TEXT,
  "leadId" TEXT,
  "requestId" TEXT,
  "proposalId" TEXT,
  "projectId" TEXT,
  "channel" TEXT NOT NULL DEFAULT 'EMAIL',
  "visibility" TEXT NOT NULL DEFAULT 'INTERNAL',
  "templateKey" TEXT,
  "recipientEmail" TEXT,
  "subject" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "deliveryStatus" TEXT NOT NULL DEFAULT 'DRAFT',
  "errorMessage" TEXT,
  "sentById" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("companyId") REFERENCES "ProductionCompany"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY ("contactId") REFERENCES "ProductionContact"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY ("leadId") REFERENCES "ProductionLead"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY ("requestId") REFERENCES "ProductionRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY ("proposalId") REFERENCES "ProductionProposal"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY ("projectId") REFERENCES "ProductionProject"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY ("sentById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "ProductionCommunicationLog_projectId_createdAt_idx" ON "ProductionCommunicationLog"("projectId", "createdAt");
CREATE INDEX IF NOT EXISTS "ProductionCommunicationLog_requestId_createdAt_idx" ON "ProductionCommunicationLog"("requestId", "createdAt");
CREATE INDEX IF NOT EXISTS "ProductionCommunicationLog_leadId_createdAt_idx" ON "ProductionCommunicationLog"("leadId", "createdAt");
CREATE INDEX IF NOT EXISTS "ProductionCommunicationLog_companyId_createdAt_idx" ON "ProductionCommunicationLog"("companyId", "createdAt");
CREATE INDEX IF NOT EXISTS "ProductionCommunicationLog_visibility_idx" ON "ProductionCommunicationLog"("visibility");

CREATE TABLE IF NOT EXISTS "ProductionProjectFile" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "projectId" TEXT NOT NULL,
  "deliverableId" TEXT,
  "fileName" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "sha256Checksum" TEXT,
  "versionNumber" INTEGER NOT NULL DEFAULT 1,
  "storageProvider" TEXT NOT NULL DEFAULT 'DISABLED_INTERIM_TRANSFER',
  "objectKey" TEXT,
  "scanStatus" TEXT NOT NULL DEFAULT 'PENDING',
  "retentionUntil" DATETIME,
  "clientVisible" BOOLEAN NOT NULL DEFAULT 0,
  "uploadedById" TEXT,
  "archivedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("projectId") REFERENCES "ProductionProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("deliverableId") REFERENCES "ProductionDeliverable"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "ProductionProjectFile_projectId_archivedAt_idx" ON "ProductionProjectFile"("projectId", "archivedAt");
CREATE INDEX IF NOT EXISTS "ProductionProjectFile_deliverableId_idx" ON "ProductionProjectFile"("deliverableId");
