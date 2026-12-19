-- CreateTable
CREATE TABLE "ProductionLead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contactName" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "businessEmail" TEXT NOT NULL,
    "companyCountry" TEXT NOT NULL,
    "preferredContactMethod" TEXT NOT NULL DEFAULT 'EMAIL',
    "source" TEXT NOT NULL DEFAULT 'production-support-form',
    "locale" TEXT NOT NULL DEFAULT 'en',
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "notes" TEXT,
    "consentProcessingAt" DATETIME NOT NULL,
    "authorizedConfirmedAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ProductionRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "referenceCode" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "serviceCategory" TEXT NOT NULL,
    "softwareAndVersion" TEXT NOT NULL,
    "projectCountry" TEXT NOT NULL,
    "projectStatus" TEXT NOT NULL,
    "expectedDeadline" DATETIME,
    "estimatedWorkScope" TEXT NOT NULL,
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
);

-- CreateTable
CREATE TABLE "ProductionProposal" (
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
);

-- CreateTable
CREATE TABLE "ProductionActivity" (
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
);

-- CreateIndex
CREATE INDEX "ProductionLead_businessEmail_idx" ON "ProductionLead"("businessEmail");

-- CreateIndex
CREATE INDEX "ProductionLead_companyCountry_idx" ON "ProductionLead"("companyCountry");

-- CreateIndex
CREATE INDEX "ProductionLead_status_createdAt_idx" ON "ProductionLead"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ProductionRequest_referenceCode_key" ON "ProductionRequest"("referenceCode");

-- CreateIndex
CREATE INDEX "ProductionRequest_workflowStatus_createdAt_idx" ON "ProductionRequest"("workflowStatus", "createdAt");

-- CreateIndex
CREATE INDEX "ProductionRequest_serviceCategory_workflowStatus_idx" ON "ProductionRequest"("serviceCategory", "workflowStatus");

-- CreateIndex
CREATE INDEX "ProductionRequest_leadId_idx" ON "ProductionRequest"("leadId");

-- CreateIndex
CREATE INDEX "ProductionRequest_assignedToId_idx" ON "ProductionRequest"("assignedToId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductionProposal_proposalNumber_key" ON "ProductionProposal"("proposalNumber");

-- CreateIndex
CREATE INDEX "ProductionProposal_requestId_status_idx" ON "ProductionProposal"("requestId", "status");

-- CreateIndex
CREATE INDEX "ProductionActivity_requestId_createdAt_idx" ON "ProductionActivity"("requestId", "createdAt");

-- CreateIndex
CREATE INDEX "ProductionActivity_actorId_idx" ON "ProductionActivity"("actorId");

