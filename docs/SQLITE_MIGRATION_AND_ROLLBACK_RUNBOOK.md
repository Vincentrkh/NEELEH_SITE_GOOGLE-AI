# SQLite Migration, Baseline Tracking & Rollback Runbook

> **ENGINE NOTICE:** Production is reported as **SQLite** (`db/custom.db`, `migration_lock.toml` = `provider = "sqlite"`). Live VPS configuration remains **`NOT VERIFIED`**.  
> **NEVER** execute SQLite partial unique indexes, `PRAGMA` statements, or `SELECT RAISE(ABORT, ...)` triggers against PostgreSQL. The two engines are **NOT** interchangeable.

---

## 1. Verified Inventory of All 7 Migration Files

Rehearsed end-to-end on a disposable copy using `scripts/rehearse-sqlite-migrations.py` (SQLite `3.40.1`):

| # | Migration Directory | Lines | Stmts | Contains `DROP TABLE`? | Purpose |
|---|---|---|---|---|---|
| 1 | `20261219093000_add_production_support` | 115 | 16 | No | Initial 4 `Production*` tables + indexes |
| 2 | `20261220000000_add_production_intake_fields` | 6 | 3 | No | Adds `companyWebsite`, `budgetRange`, `preferredTimezone` |
| 3 | `20261222120000_phase1a_crm_foundation` | 111 | 35 | No | Adds `ProductionCompany`, `ProductionContact`, `ProductionProposalRevision`, triggers, additive FK columns |
| 4 | `20261222120100_phase1b_crm_integrity_constraints` | 209 | 46 | **Yes** (shadow-table rebuild only) | Rebuilds `ProductionLead`, `ProductionRequest`, `ProductionProposal` with strict FKs/indexes (`PRAGMA defer_foreign_keys=ON`, copies all rows) |
| 5 | `20261222120200_phase1_1_one_accepted_proposal` | 20 | 1 | No | Creates SQLite partial unique index `ProductionProposal_one_accepted_per_request` |
| 6 | `20261222140000_phase2_golive_crm_ops` | 204 | 50 | No | Adds Phase 2 CRM ops columns + 6 new tables (`ProductionProject`, `ProductionTask`, `ProductionDeliverable`, `ProductionQcReview`, `ProductionPaymentRecord`, `ProductionCommunicationLog`, `ProductionProjectFile`) |
| 7 | `20261222140100_proposal_revision_triggers` | 15 | 2 | No | Ensures `ProductionProposalRevision_no_update` and `_no_delete` immutability triggers exist (idempotent) |

**Automated Rehearsal Evidence (`scripts/rehearse-sqlite-migrations.py`):**
- All 7 migrations applied cleanly in order on synthetic pre-Phase-1 DB.
- `PRAGMA integrity_check` → `ok`
- `PRAGMA foreign_key_check` → `[]` (0 violations)
- Duplicate active `ACCEPTED` proposal blocked by `ProductionProposal_one_accepted_per_request` (`partial=1, unique=1`).
- Archived `ACCEPTED` proposal (`archivedAt IS NOT NULL`) allowed.
- `UPDATE` and `DELETE` on `ProductionProposalRevision` blocked by triggers.
- Legacy `User` and Academy `Lead` row counts unchanged.
- `Production*` tables and columns match local dev `db/custom.db` with **0 schema diffs**.
- Pre-migration backup restored to separate file passed `PRAGMA integrity_check` with identical pre-migration row counts.

---

## 2. Safely Baselining an Existing SQLite DB Missing `_prisma_migrations`

If `db/custom.db` was previously created without Prisma migration history (`prisma migrate deploy` returns **`P3005`**):

> **NEVER run `prisma db push` or `prisma db push --accept-data-loss`.**

1. **Take an atomic backup first** (and verify it):
   ```bash
   bash scripts/backup-db.sh
   BACKUP_FILE="$(ls -1t db/backups/custom-*.db | head -n1)"
   python3 -c "import sqlite3; c=sqlite3.connect('$BACKUP_FILE'); print(c.execute('PRAGMA integrity_check;').fetchall())"
   ```
2. **Inspect which of the 7 migrations are already present on a COPY (`/tmp/inspect.db`)** before marking anything applied:
   ```bash
   cp db/custom.db /tmp/inspect.db
   python3 - <<'PYEOF'
   import sqlite3
   c = sqlite3.connect("file:/tmp/inspect.db?mode=ro", uri=True)
   tables = {r[0] for r in c.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()}
   idxs = {r[0] for r in c.execute("SELECT name FROM sqlite_master WHERE type='index'").fetchall()}
   trigs = {r[0] for r in c.execute("SELECT name FROM sqlite_master WHERE type='trigger'").fetchall()}
   print("Has _prisma_migrations:", "_prisma_migrations" in tables)
   print("Has ProductionLead:", "ProductionLead" in tables)
   print("Has ProductionCompany:", "ProductionCompany" in tables)
   print("Has ProductionProject:", "ProductionProject" in tables)
   print("Has partial unique index:", "ProductionProposal_one_accepted_per_request" in idxs)
   print("Triggers:", sorted(t for t in trigs if "ProductionProposalRevision" in t))
   PYEOF
   rm -f /tmp/inspect.db
   ```
3. **Check for duplicate active `ACCEPTED` proposals before applying `120200`:**
   ```bash
   python3 -c "import sqlite3; c=sqlite3.connect('db/custom.db'); print(c.execute(\"SELECT requestId, COUNT(*) FROM ProductionProposal WHERE status='ACCEPTED' AND archivedAt IS NULL GROUP BY requestId HAVING COUNT(*) > 1\").fetchall())"
   # MUST return []! If non-empty, STOP and resolve manually with owner review.
   ```
4. **Mark ONLY verified-already-applied migrations as resolved** (one command per verified migration):
   ```bash
   npx prisma migrate resolve --applied <migration_directory_name>
   ```
   *Do NOT mark a migration `--applied` unless every table/column/index/trigger it creates is verified present.*
5. **Rehearse the remaining migrations on a temp copy first:**
   ```bash
   cp db/custom.db /tmp/neeleh-rehearsal.db
   DATABASE_URL="file:/tmp/neeleh-rehearsal.db" npx prisma migrate deploy
   python3 -c "import sqlite3; c=sqlite3.connect('/tmp/neeleh-rehearsal.db'); print('ic:', c.execute('PRAGMA integrity_check;').fetchall(), 'fk:', c.execute('PRAGMA foreign_key_check;').fetchall())"
   rm -f /tmp/neeleh-rehearsal.db
   ```

---

## 3. Approved Production Deployment Sequence (SQLite Only — Do NOT Run Without Owner Cutover Approval)

```bash
# 1. Stop writes / enter maintenance window
# 2. Create verified atomic backup (mode 0600)
bash scripts/backup-db.sh
BACKUP_FILE="$(ls -1t db/backups/custom-*.db | head -n1)"

# 3. Apply pending versioned migrations (after baseline check)
npx prisma migrate deploy
npx prisma generate

# 4. Run backfill in dry-run mode first, inspect output, then execute if needed
npx tsx scripts/backfill-production-crm-phase1.ts --db file:./db/custom.db --dry-run

# 5. Post-migration integrity & constraint checks
python3 - <<'PYEOF'
import sqlite3, sys
c = sqlite3.connect("db/custom.db")
assert c.execute("PRAGMA integrity_check;").fetchall() == [("ok",)]
assert c.execute("PRAGMA foreign_key_check;").fetchall() == []
assert c.execute("SELECT name, partial, \"unique\" FROM pragma_index_list('ProductionProposal') WHERE name='ProductionProposal_one_accepted_per_request'").fetchall()
trigs = [r[0] for r in c.execute("SELECT name FROM sqlite_master WHERE type='trigger' AND tbl_name='ProductionProposalRevision' ORDER BY name").fetchall()]
assert len(trigs) == 2, f"Expected 2 triggers, got {trigs}"
print("POST-MIGRATION CHECKS PASSED:", trigs)
PYEOF

# 6. Build & restart service, run smoke checks
npm run build
```

---

## 4. Rollback Procedure

If any migration or post-migration check fails:

```bash
# 1. Stop the application process immediately
# 2. Preserve the failed DB for forensic inspection (do NOT delete it)
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
mv db/custom.db "db/custom.db.failed-${STAMP}"
rm -f db/custom.db-wal db/custom.db-shm

# 3. Restore from the verified pre-migration backup
cp "$BACKUP_FILE" db/custom.db
chmod 600 db/custom.db

# 4. Verify restored DB integrity
python3 -c "import sqlite3; c=sqlite3.connect('db/custom.db'); print(c.execute('PRAGMA integrity_check;').fetchall(), c.execute('PRAGMA foreign_key_check;').fetchall())"

# 5. Roll back application release to the previous build & restart
```

---

## 5. PostgreSQL Compatibility Note

If the live VPS audit reveals PostgreSQL instead of SQLite:
- Do **NOT** run `prisma/migrations/*` (locked to `sqlite`).
- Generate a dedicated PostgreSQL migration branch (`prisma/migrations-pg/`), translate partial unique index syntax (`CREATE UNIQUE INDEX ... WHERE "status" = 'ACCEPTED' AND "archivedAt" IS NULL;`), replace SQLite triggers with PL/pgSQL `BEFORE UPDATE OR DELETE` trigger functions raising an exception, and rehearse end-to-end on a disposable staging PostgreSQL instance.
