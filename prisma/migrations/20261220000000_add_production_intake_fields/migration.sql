-- Strictly additive migration for NEELEH Production Support optional intake fields.
-- Does not alter, lock destructively, or remove any existing rows or tables.

ALTER TABLE "ProductionLead" ADD COLUMN "companyWebsite" TEXT;
ALTER TABLE "ProductionRequest" ADD COLUMN "budgetRange" TEXT;
ALTER TABLE "ProductionRequest" ADD COLUMN "preferredTimezone" TEXT;
