# NEELEH Production Support CRM — Phase 1 SQLite Runbook

> **Scope:** SQLite (`db/custom.db`) Phase 1A + Phase 1B foundation only. Do **not** migrate to PostgreSQL, do **not** run destructive resets, and always rehearse on an isolated disposable database first.

## 1. Isolated Test Database Setup (Zero Touch to Production)

```bash
# Create an isolated directory outside the project DB folder
mkdir -p /tmp/neeleh-crm-phase1-test
rm -f /tmp/neeleh-crm-phase1-test/test.db

# Create base schema without copying db/custom.db or .env
DATABASE_URL="file:/tmp/neeleh-crm-phase1-test/test.db" npx prisma generate
```

To rehearse the exact upgrade path from the pre-Phase-1 schema:
1. Build an empty SQLite DB matching the prior migrations (`20261219093000_add_production_support` + `20261220000000_add_production_intake_fields`) plus minimal `User`, `Role`, `Permission`, `UserRole`, `RolePermission`, `AuditLog`, and Academy `Lead` tables.
2. Seed synthetic `@example.test` records (zero real customer data).
3. Apply `prisma/migrations/20261222120000_phase1a_crm_foundation/migration.sql` (purely additive).
4. Apply `prisma/migrations/20261222120100_phase1b_crm_integrity_constraints/migration.sql` (SQLite table redefinition preserving all IDs and switching FKs to `ON DELETE RESTRICT`).
5. Run the idempotent backfill script:
   ```bash
   npx tsx scripts/backfill-production-crm-phase1.ts --db file:/tmp/neeleh-crm-phase1-test/test.db --dry-run
   npx tsx scripts/backfill-production-crm-phase1.ts --db file:/tmp/neeleh-crm-phase1-test/test.db
   ```
6. Re-run the backfill script a second time to confirm zero duplicate companies, contacts, or revisions are created.

## 2. Running Automated Phase 1 Tests

```bash
# Pure domain + validation unit tests
npx tsx --test src/lib/domain/production-support.test.ts src/lib/validation/production-support.test.ts

# Isolated SQLite migration, backfill, immutability, RBAC, transaction rollback & rollback rehearsal tests
npx tsx --test scripts/test-production-crm-phase1.ts
```

## 3. Production Rollout Checklist (Only After Separate Approval)

1. Take a verified cold/WAL-safe backup:
   ```bash
   cp db/custom.db "db/custom.db.bak-$(date -u +%Y%m%dT%H%M%SZ)"
   # Verify sqlite3 PRAGMA integrity_check on the backup
   ```
2. Check for any duplicate `(requestId, version)` rows in `ProductionProposal`:
   ```sql
   SELECT "requestId", "version", COUNT(*) AS cnt
   FROM "ProductionProposal"
   GROUP BY "requestId", "version"
   HAVING COUNT(*) > 1;
   ```
   Must return 0 rows before running Migration `20261222120100`.
3. Apply `20261222120000_phase1a_crm_foundation/migration.sql` and `20261222120100_phase1b_crm_integrity_constraints/migration.sql`.
4. Verify `PRAGMA foreign_key_check;` returns 0 rows and `PRAGMA integrity_check;` returns `ok`.
5. Run `backfill-production-crm-phase1.ts --dry-run`, inspect `ambiguousMatches`, then apply with `--allow-production-db`.
6. Run `npx prisma generate` and restart the server.

## 4. Rollback Instructions

### Safe Snapshot Rollback (Recommended)
1. Stop the application server cleanly.
2. Preserve the failed DB for forensics: `mv db/custom.db db/custom.db.failed`
3. Restore the pre-migration snapshot: `cp db/custom.db.bak-<TIMESTAMP> db/custom.db`
4. Roll back application code to the pre-Phase-1 commit, run `npx prisma generate`, and restart.

### Application-Only Rollback (After Phase 1A Additive Migration Only)
If only `20261222120000_phase1a_crm_foundation` has been applied, the legacy application code remains 100% compatible with the new nullable columns and extra tables — simply redeploy the previous app version without touching the database.
