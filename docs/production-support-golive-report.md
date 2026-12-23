# NEELEH Production Support — Go-Live Implementation & Readiness Report

Branch: `feature/production-support-go-live`  
Upstream base commit (prior session audit): `27a1896d3f8e8191636ac70be7b8a8b0d0169ffb`  
Workspace snapshot note: **`.git` metadata and `db/custom.db` are absent in this workspace snapshot** — no new commit/push was made here, and automated tests run strictly against isolated disposable SQLite DBs under `/tmp/neeleh-crm-golive-*`.  
Production DB / VPS status: **Untouched** (no production push, deploy, or migration executed)

---

## 1. Critical Public Repository Security Review

Audit of `https://github.com/Vincentrkh/NEELEH_SITE_GOOGLE-AI.git` history identified:
- `db/custom.db` was committed across **19 historical commits** (`b9c5d9bd23514007f5c1daa93869d80e814cb1b5` through `33153d8dff1bb506537ba668e3c169518e5ef68e`), then removed from HEAD in `6b0def4`.
- The latest historical snapshot (`33153d8d...`, 978,944 bytes) contained:
  - `User`: 6 rows (emails, phone numbers, scrypt password hashes)
  - `Session`: 62 rows
  - `Lead` (Academy): 4 rows
  - `Registration`: 3 rows
  - `Setting`: 29 rows
  - `SystemUpdateConfig`: 1 row (`encryptedToken`: empty, `tokenHint`: empty, `encryptedWebhookKey`: empty)
- `README.md` previously included `prisma db push --accept-data-loss`, a hardcoded `ADMIN_PASSWORD=Neeleh@1404` example, and claimed `db/custom.db` ships with the repo. These have been removed on this branch.
- `package.json` (`db:push`) and `scripts/ensure-db.mjs` previously invoked `prisma db push --accept-data-loss`. Both have been removed on this branch.

### Required Repository Owner Remediation (Do NOT Skip)
1. **Rotate credentials immediately:** Change passwords for all accounts that existed in the historical snapshot and rotate `SESSION_SECRET` to a new random 256-bit value (`openssl rand -hex 32`).
2. **Invalidate sessions:** Purge/revoke all existing `Session` rows in production.
3. **Personal data review:** Assess whether any historical `Lead` or `Registration` rows require notification under applicable privacy laws.
4. **History scrub decision:** Coordinate a planned maintenance window if rewriting public Git history with `git-filter-repo` (never force-push `main` without owner approval).
5. **Protect secrets:** Keep `db/*.db`, `db/backups/`, `.env`, `.next-static-preserve/`, and `public/uploads/` ignored in `.gitignore`.

---

## 2. Architecture Decisions for Go-Live MVP

### 2.1 Confidential File Uploads — Intentionally Disabled
- Public confidential drawing/BIM uploads remain **disabled**.
- `ProductionProjectFile` metadata schema is in place with `storageProvider = "DISABLED_INTERIM_TRANSFER"` default.
- **Interim process:** Transfer CAD/BIM packages only via an approved, access-controlled external transfer channel after NDA/contract execution.
- **Prerequisites before enabling uploads:** Private non-public object storage bucket, encryption at rest, signed expiring URLs, malware scanning, hosting region & DPA verification, retention/deletion workflow.

### 2.2 External Client Portal — Intentionally Disabled (MVP)
- Internal CRM accounts (`User`) do **not** currently enforce company-level isolation (`companyId`).
- Exposing `/dashboard/production-support` externally would risk cross-company data leakage.
- Therefore, the external client portal remains **disabled** for this go-live release.
- **Prerequisites for future portal release:** Dedicated company-scoped authentication & `companyId` authorization middleware, server-side projection stripping `internalNotes` and `INTERNAL` communications, explicit `clientVisible` enforcement, and cross-tenant pen-testing.

### 2.3 Online Payment Collection — Disabled
- No online payment gateway is enabled.
- Commercial proposals and `ProductionPaymentRecord` track offline/manual settlements (`BANK_TRANSFER`, `INVOICE`, `CHECK`, `OTHER`) with **strict currency isolation** — USD, EUR, GBP, and IRR are never summed together.

### 2.4 Outbound SMTP Notifications — Honest Status
- Workspace `.env` does not configure `SMTP_*` variables.
- The communication module uses real `dispatchEmailNotification` only when SMTP is configured; otherwise it honestly records `NOT_CONFIGURED` and never fabricates delivery success.

---

## 3. Data Integrity & Security Controls Implemented

- **SQLite Partial Unique Index:** `ProductionProposal_one_accepted_per_request` (`unique=1, partial=1`) prevents more than one non-archived `ACCEPTED` proposal per request.
- **Immutable Proposal Revisions:** SQLite `BEFORE UPDATE` / `BEFORE DELETE` triggers (`ProductionProposalRevision_no_update`, `ProductionProposalRevision_no_delete`).
- **Atomic Acceptance & Lifecycle Hardening:** `acceptProposalAtomically()` performs proposal validation, status update to `ACCEPTED`, request update to `APPROVED`, lead update to `WON`/`CONVERTED`, creation of **exactly 1** `ProductionProject`, `ProductionActivity`, and `AuditLog` in a single `db.$transaction` (full rollback on failure). `PATCH /proposals/[id]` treats `VOIDED` as terminal and rejects direct transitions to `ACCEPTED` or `VOIDED` (directing callers to `/accept` and `/void`). `DELETE /proposals/[id]` blocks direct archival of `SENT` and `ACCEPTED` proposals.
- **QC Delivery Gate:** Project transitions to `DELIVERED` or `CLOSED` are blocked server-side while any required non-archived deliverable has `qcStatus !== "APPROVED"`. Failed QC (`CHANGES_REQUESTED`) automatically moves the deliverable to `CHANGES_REQUESTED` and linked task to `REWORK_REQUIRED`.
- **RBAC & Assignee Validation:** Granular `production.*` permissions (`view`, `manage`, `proposal.manage`, `lead.manage`, `company.manage`, `project.manage`, `task.assign`, `qc.review`, `export`, `settings.manage`). `STUDENT` accounts are rejected from CRM assignments.
- **Safe Document & Export Rendering:** Printable HTML/PDF documents use `escapeHtml` and strict CSP headers with zero fabricated legal details. CSV exports require `PRODUCTION_EXPORT` / `PRODUCTION_MANAGE` and neutralize spreadsheet formula injection.

---

## 4. Human Verification Checklist (Legal, Privacy & International Operations)

Before opening live international B2B contracts, a qualified human owner/counsel must verify and approve:
- Actual contracting legal entity name, commercial registration number, registered address, and tax ID.
- Governing law, dispute resolution venue, NDA, MSA/SOW templates, and liability caps.
- Sanctions, export-control, and cross-border banking/invoicing compliance for target client jurisdictions.
- Privacy Policy, Cookie disclosure, Data Processing Agreement (DPA), retention schedule, and deletion workflow.
- Verified SMTP sender domain with SPF, DKIM, and DMARC.
- Private encrypted object storage + malware scanning before enabling confidential file uploads.

---

## 5. Exact Future Production Migration Order (Do NOT Run Without Backup & Approval)

Always create and verify a fresh SQLite backup first, stop/drain writes if needed, and rehearse on an isolated copy before running against live `db/custom.db`:

```bash
# 1. Backup production DB and verify SHA-256 + integrity
bash scripts/backup-db.sh
sqlite3 db/custom.db "PRAGMA integrity_check;"

# 2. Apply additive migrations in strict chronological order (skip any already applied)
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261219093000_add_production_support/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261220000000_add_production_intake_fields/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261222120000_phase1a_crm_foundation/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261222120100_phase1b_crm_integrity_constraints/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261222120200_phase1_1_one_accepted_proposal/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261222140000_phase2_golive_crm_ops/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261222140100_proposal_revision_triggers/migration.sql

# 3. Verify integrity, partial unique index, and triggers
sqlite3 db/custom.db "PRAGMA integrity_check; PRAGMA foreign_key_check;"
sqlite3 db/custom.db "SELECT name, partial, \"unique\" FROM pragma_index_list('ProductionProposal');"
sqlite3 db/custom.db "SELECT name FROM sqlite_master WHERE type='trigger' AND tbl_name='ProductionProposalRevision';"

# 4. Regenerate Prisma Client and rebuild
npx prisma generate
npm run build
```
