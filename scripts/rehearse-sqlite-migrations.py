#!/usr/bin/env python3
"""
Automated SQLite migration, integrity, restore, and rollback rehearsal.
NEVER modifies db/custom.db or any external production database.
Works exclusively inside a temporary directory (/tmp/neeleh-mig-rehearsal-*).
"""
import json
import os
import re
import shutil
import sqlite3
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MIGRATIONS_DIR = ROOT / "prisma" / "migrations"
SOURCE_DEV_DB = ROOT / "db" / "custom.db"

MIGRATION_ORDER = [
    "20261219093000_add_production_support",
    "20261220000000_add_production_intake_fields",
    "20261222120000_phase1a_crm_foundation",
    "20261222120100_phase1b_crm_integrity_constraints",
    "20261222120200_phase1_1_one_accepted_proposal",
    "20261222140000_phase2_golive_crm_ops",
    "20261222140100_proposal_revision_triggers",
]


def split_sql_statements(sql: str) -> list[str]:
    cleaned = re.sub(r"--.*$", "", sql, flags=re.MULTILINE)
    statements: list[str] = []
    current: list[str] = []
    in_trigger = False
    for raw_line in cleaned.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if re.match(r"^CREATE\s+TRIGGER\b", line, flags=re.IGNORECASE):
            in_trigger = True
        current.append(raw_line)
        if in_trigger:
            if re.match(r"^END\s*;\s*$", line, flags=re.IGNORECASE):
                statements.append("\n".join(current).strip().rstrip(";"))
                current = []
                in_trigger = False
        elif line.endswith(";"):
            statements.append("\n".join(current).strip().rstrip(";"))
            current = []
    if current:
        statements.append("\n".join(current).strip().rstrip(";"))
    return statements


def list_tables(conn: sqlite3.Connection) -> list[str]:
    return [
        r[0]
        for r in conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
        ).fetchall()
    ]


def table_columns(conn: sqlite3.Connection, table: str) -> list[str]:
    return [r[1] for r in conn.execute(f'PRAGMA table_info("{table}")').fetchall()]


def count_all_tables(conn: sqlite3.Connection) -> dict[str, int]:
    counts: dict[str, int] = {}
    for t in list_tables(conn):
        counts[t] = conn.execute(f'SELECT COUNT(*) FROM "{t}"').fetchone()[0]
    return counts


def apply_migration_file(conn: sqlite3.Connection, mig_name: str) -> list[str]:
    sql_path = MIGRATIONS_DIR / mig_name / "migration.sql"
    assert sql_path.exists(), f"Missing migration file: {sql_path}"
    sql = sql_path.read_text(encoding="utf-8")
    stmts = split_sql_statements(sql)
    for stmt in stmts:
        conn.execute(stmt)
    return stmts


def main() -> int:
    tmpdir = Path(tempfile.mkdtemp(prefix="neeleh-mig-rehearsal-"))
    report: dict[str, object] = {
        "sqlite_version": sqlite3.sqlite_version,
        "migrations_checked": [],
        "checks": {},
    }
    try:
        # 1. Inspect migration files on disk
        lock_file = MIGRATIONS_DIR / "migration_lock.toml"
        lock_text = lock_file.read_text(encoding="utf-8").strip() if lock_file.exists() else ""
        report["migration_lock"] = lock_text
        for mig in MIGRATION_ORDER:
            p = MIGRATIONS_DIR / mig / "migration.sql"
            assert p.exists(), f"Missing {p}"
            text = p.read_text(encoding="utf-8")
            stmts = split_sql_statements(text)
            report["migrations_checked"].append({
                "name": mig,
                "lines": len(text.splitlines()),
                "statements": len(stmts),
                "has_drop_table": bool(re.search(r"\bDROP\s+TABLE\b", text, re.IGNORECASE)),
            })

        # 2. Build a synthetic pre-Phase-1 production-like SQLite DB (no _prisma_migrations)
        sim_db = tmpdir / "pre-phase1-sim.db"
        conn = sqlite3.connect(sim_db)
        conn.execute("PRAGMA foreign_keys = ON;")
        conn.executescript(
            """
            CREATE TABLE "User" (
              "id" TEXT NOT NULL PRIMARY KEY,
              "phone" TEXT NOT NULL UNIQUE,
              "name" TEXT NOT NULL,
              "password" TEXT NOT NULL,
              "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
              "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE "Lead" (
              "id" TEXT NOT NULL PRIMARY KEY,
              "name" TEXT NOT NULL,
              "phone" TEXT NOT NULL
            );
            INSERT INTO "User" ("id", "phone", "name", "password") VALUES ('u_synth_1', '09000000001', 'Synthetic Ops', 'scrypt:dummy');
            INSERT INTO "Lead" ("id", "name", "phone") VALUES ('l_acad_1', 'Academy Synthetic', '09000000002');
            """
        )
        conn.commit()
        pre_counts = count_all_tables(conn)

        # Save pre-migration backup snapshot (for rollback rehearsal)
        backup_db = tmpdir / "pre-migration-backup.db"
        bconn = sqlite3.connect(backup_db)
        conn.backup(bconn)
        bconn.close()

        # 3. Apply all 7 migrations in exact chronological order
        applied_log = []
        for mig in MIGRATION_ORDER:
            # Apply additive migrations; note 120100 rebuilds tables with PRAGMA foreign_keys=OFF
            stmts = apply_migration_file(conn, mig)
            conn.commit()
            conn.execute("PRAGMA foreign_keys = ON;")
            applied_log.append({"migration": mig, "statements_executed": len(stmts)})

            # Seed legacy data right after 120000/120100 baseline to verify row preservation & constraints
            if mig == "20261219093000_add_production_support":
                conn.execute(
                    """INSERT INTO "ProductionLead" ("id","contactName","companyName","businessEmail","companyCountry","consentProcessingAt","authorizedConfirmedAt","updatedAt")
                       VALUES ('pl_1','Alex Synth','Synth Studio','alex@synth.example','DE','2026-12-20T00:00:00Z','2026-12-20T00:00:00Z','2026-12-20T00:00:00Z')"""
                )
                conn.execute(
                    """INSERT INTO "ProductionRequest" ("id","referenceCode","leadId","serviceCategory","softwareAndVersion","projectCountry","projectStatus","estimatedWorkScope","projectDescription","consentProcessingAt","authorizedConfirmedAt","updatedAt")
                       VALUES ('pr_1','PS-SYNTH-001','pl_1','BIM_DOCUMENTATION','Revit 2025','DE','CONCEPT','20 sheets','Synthetic BIM documentation','2026-12-20T00:00:00Z','2026-12-20T00:00:00Z','2026-12-20T00:00:00Z')"""
                )
                conn.execute(
                    """INSERT INTO "ProductionProposal" ("id","proposalNumber","requestId","version","estimatedHours","proposedPrice","currency","scope","deliverables","status","updatedAt")
                       VALUES ('pp_1','PRP-SYNTH-001','pr_1',1,40,3200,'USD','Base scope','RVT+PDF','ACCEPTED','2026-12-20T00:00:00Z')"""
                )
                conn.commit()

        post_counts = count_all_tables(conn)
        ic = conn.execute("PRAGMA integrity_check;").fetchall()
        fk = conn.execute("PRAGMA foreign_key_check;").fetchall()
        assert ic == [("ok",)], f"integrity_check failed: {ic}"
        assert fk == [], f"foreign_key_check failed: {fk}"
        assert post_counts["User"] == pre_counts["User"], "User count changed!"
        assert post_counts["Lead"] == pre_counts["Lead"], "Academy Lead count changed!"
        assert post_counts["ProductionLead"] == 1
        assert post_counts["ProductionRequest"] == 1
        assert post_counts["ProductionProposal"] == 1

        # 4. Verify partial unique index exists and enforces constraint
        idx_rows = conn.execute(
            """SELECT name, partial, "unique" FROM pragma_index_list('ProductionProposal')
               WHERE name='ProductionProposal_one_accepted_per_request'"""
        ).fetchall()
        assert len(idx_rows) == 1 and idx_rows[0][1] == 1 and idx_rows[0][2] == 1, f"Bad partial index: {idx_rows}"

        dup_accepted_blocked = False
        try:
            conn.execute(
                """INSERT INTO "ProductionProposal" ("id","proposalNumber","requestId","version","estimatedHours","proposedPrice","currency","scope","deliverables","status","updatedAt")
                   VALUES ('pp_dup','PRP-SYNTH-DUP','pr_1',2,20,1600,'USD','Dup scope','PDF','ACCEPTED','2026-12-20T00:00:00Z')"""
            )
            conn.commit()
        except sqlite3.IntegrityError:
            dup_accepted_blocked = True
            conn.rollback()
        assert dup_accepted_blocked, "Partial unique index FAILED to block second ACCEPTED proposal!"

        # Archived ACCEPTED proposal MUST be allowed
        conn.execute(
            """INSERT INTO "ProductionProposal" ("id","proposalNumber","requestId","version","estimatedHours","proposedPrice","currency","scope","deliverables","status","archivedAt","updatedAt")
               VALUES ('pp_arch','PRP-SYNTH-ARCH','pr_1',2,20,1600,'USD','Archived accepted','PDF','ACCEPTED','2026-12-21T00:00:00Z','2026-12-21T00:00:00Z')"""
        )
        conn.commit()

        # 5. Verify proposal revision immutability triggers
        trigs = [
            r[0]
            for r in conn.execute(
                "SELECT name FROM sqlite_master WHERE type='trigger' AND tbl_name='ProductionProposalRevision' ORDER BY name"
            ).fetchall()
        ]
        assert trigs == ["ProductionProposalRevision_no_delete", "ProductionProposalRevision_no_update"], f"Bad triggers: {trigs}"

        conn.execute(
            """INSERT INTO "ProductionProposalRevision" ("id","proposalId","revisionNumber","estimatedHours","proposedPrice","currency","scope","deliverables","statusSnapshot")
               VALUES ('ppr_1','pp_1',1,40,3200,'USD','Frozen scope','RVT+PDF','ACCEPTED')"""
        )
        conn.commit()

        rev_update_blocked = False
        try:
            conn.execute("""UPDATE "ProductionProposalRevision" SET "proposedPrice"=9999 WHERE "id"='ppr_1'""")
            conn.commit()
        except sqlite3.IntegrityError:
            rev_update_blocked = True
            conn.rollback()

        rev_delete_blocked = False
        try:
            conn.execute("""DELETE FROM "ProductionProposalRevision" WHERE "id"='ppr_1'""")
            conn.commit()
        except sqlite3.IntegrityError:
            rev_delete_blocked = True
            conn.rollback()

        assert rev_update_blocked and rev_delete_blocked, "Immutability triggers FAILED!"

        # 6. Compare Production* schema against local dev db/custom.db (read-only!)
        schema_diffs: list[str] = []
        if SOURCE_DEV_DB.exists():
            dev_copy = tmpdir / "dev-ro-copy.db"
            shutil.copy2(SOURCE_DEV_DB, dev_copy)
            dconn = sqlite3.connect(f"file:{dev_copy}?mode=ro", uri=True)
            prod_tables = [t for t in list_tables(conn) if t.startswith("Production")]
            dev_prod_tables = [t for t in list_tables(dconn) if t.startswith("Production")]
            if prod_tables != dev_prod_tables:
                schema_diffs.append(f"Table mismatch: rehearsal={prod_tables} dev={dev_prod_tables}")
            for t in set(prod_tables) & set(dev_prod_tables):
                rc = set(table_columns(conn, t))
                dc = set(table_columns(dconn, t))
                if rc != dc:
                    schema_diffs.append(f"Column diff in {t}: only_rehearsal={sorted(rc-dc)} only_dev={sorted(dc-rc)}")
            dconn.close()

        conn.close()

        # 7. Restore & rollback rehearsal (restore pre-migration backup into a separate target)
        rollback_target = tmpdir / "rollback-restored.db"
        shutil.copy2(backup_db, rollback_target)
        rconn = sqlite3.connect(f"file:{rollback_target}?mode=ro", uri=True)
        ric = rconn.execute("PRAGMA integrity_check;").fetchall()
        rcounts = count_all_tables(rconn)
        rconn.close()
        assert ric == [("ok",)] and rcounts == pre_counts, "Rollback restore verification FAILED!"

        report["applied_sequence"] = applied_log
        report["pre_counts"] = pre_counts
        report["post_counts"] = post_counts
        report["partial_unique_index"] = {"name": idx_rows[0][0], "partial": bool(idx_rows[0][1]), "unique": bool(idx_rows[0][2])}
        report["revision_triggers"] = trigs
        report["schema_diffs_vs_dev"] = schema_diffs
        report["checks"] = {
            "all_7_migrations_present": True,
            "integrity_check": "ok",
            "foreign_key_check": "empty (0 violations)",
            "duplicate_accepted_proposal_blocked": dup_accepted_blocked,
            "archived_accepted_proposal_allowed": True,
            "revision_update_blocked": rev_update_blocked,
            "revision_delete_blocked": rev_delete_blocked,
            "backup_and_rollback_restore": "PASS",
            "legacy_user_and_academy_rows_preserved": True,
            "schema_matches_dev_production_tables": len(schema_diffs) == 0,
        }
        print(json.dumps(report, indent=2))
        return 0 if len(schema_diffs) == 0 else 2
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
