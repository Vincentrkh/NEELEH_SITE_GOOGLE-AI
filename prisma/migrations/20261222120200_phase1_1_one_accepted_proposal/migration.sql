-- Phase 1.1: Enforce at most one active (non-archived) ACCEPTED proposal per request.
--
-- Compatibility notes:
--   - SQLite supports partial unique indexes since v3.8.0 (verified here on SQLite 3.46.0
--     bundled with Prisma 6.19.3 and Python sqlite3 3.40.1).
--   - Prisma ORM 6.19.3 does not support `partialIndexes` / `WHERE` clauses inside
--     schema.prisma `@@unique`, so this database-level index is maintained via raw SQL
--     migration without upgrading Prisma.
--
-- Preflight requirement (must return 0 rows before applying):
--   SELECT "requestId", COUNT(*)
--   FROM "ProductionProposal"
--   WHERE "status" = 'ACCEPTED' AND "archivedAt" IS NULL
--   GROUP BY "requestId"
--   HAVING COUNT(*) > 1;

CREATE UNIQUE INDEX "ProductionProposal_one_accepted_per_request"
ON "ProductionProposal" ("requestId")
WHERE "status" = 'ACCEPTED'
AND "archivedAt" IS NULL;
