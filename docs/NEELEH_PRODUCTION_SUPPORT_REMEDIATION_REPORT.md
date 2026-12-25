# NEELEH PRODUCTION SUPPORT — CONSOLIDATED REMEDIATION & OPERATIONAL READINESS REPORT

**Date:** `2026-12-24`  
**Scope:** Unified internal remediation across source control, operational scripts, database migration engineering, HTTP/E2E testing, security hardening, SMTP readiness, legal/commercial drafts, confidential storage architecture, and VPS verification planning.  
**External Actions Taken:** **NONE.** No production database modified, no production migrations run, no live services restarted, no Git history rewritten/pushed, no repository visibility changed, no live credentials rotated, no customer emails sent, no deployment performed.

> **FINAL DECISION:** **`NO-GO`** for paid international commercial launch · **`CONDITIONAL GO`** for isolated internal staging / non-confidential pilot only.  
> Engineering, security-code, migration-rehearsal, script-hygiene, and HTTP E2E blockers resolvable inside this development environment have been remediated and verified. Remaining blockers are external (public repo scrubbing & live credential rotation, unverified live VPS & prior 502 incident, unexecuted Strix staging scan, live SMTP/DNS credentials, and counsel/sanctions/payment sign-off).

---

## 1. Updated Git Status & Commit Hash

| Item | Evidence | Status |
|---|---|---|
| Verified Upstream Repository | `https://github.com/Vincentrkh/NEELEH_SITE_GOOGLE-AI.git` (**public**, `private: false`) | `PASS` |
| Upstream `origin/main` Commit | `02258e70b09fff4c75dc0579d8384cf84aeed426` (`chore(db): update seed sync hash`, `2026-12-23T18:47:34Z`) | `PASS` |
| Local `main` Branch | Aligned to `origin/main` (`02258e70b09fff4c75dc0579d8384cf84aeed426`) | `PASS` |
| Development Branch | `feature/production-support-go-live` (created locally from verified upstream base) | `PASS` |
| Remediation Commit Hash | `1715cf4786f516221a50caed4225c2219e9f94d4` (followed by commit adding this report) | `PASS` |
| Branch Pushed to GitHub? | **NO** — intentionally kept local pending owner review/authorization | `BLOCKED` |
| Sensitive Files Staged/Tracked? | **0** — verified clean (`.gitignore` hardened to exclude `*.db*`, `*.sqlite*`, `.env`, `.env.*` except `.env.example`, `*.pem`, `*.key`, `*.bak`, `*.dump`, `db/.session_secret`, `db/backups/`) | `PASS` |
| **Upstream Reconciliation Warning** | **15 files** exist in `origin/main` (`02258e70b09f`) that were absent from this container snapshot (`src/app/dashboard/roles/page.tsx`, `src/app/dashboard/automation/page.tsx`, `src/app/dashboard/illustration-style/page.tsx`, `src/app/api/dashboard/illustration-style/route.ts`, `src/components/roles-manager.tsx`, `src/components/automation-center-client.tsx`, `src/components/illustration-style-editor.tsx`, `src/app/dashboard/dashboard-city.css`, and 7 files in `src/components/dashboard-city/`). **They appear as deletions relative to `origin/main` in commit `1715cf47` and MUST be reviewed/restored selectively before merging to `main`.** | `PARTIAL` |

---

## 2. Public Repository Security Remediation Status

**Status:** **`PARTIAL` / `BLOCKED`** (Repo cleanup prepared and documented; live visibility change, history rewrite, and credential rotation require owner execution.)

- **Verified Read-Only GitHub API Findings (no secret values exposed):**
  - `db/custom.db`: **20 commit events** in public Git history (present across 19 commits through `33153d8dff1b`, removed in `6b0def408432` on `2026-12-02`). **Absent** at `HEAD` (`02258e70b09f`, only `db/.seed-sync-hash` exists).
  - `.env`: `0` commits found on exact path `.env`.
  - `db/.session_secret`: `0` commits found on exact path `db/.session_secret`.
- **Critical Caveat:** Historical `db/custom.db` data (user records, emails, phone numbers, `scrypt` password hashes, sessions, Academy `Lead`/`Registration` rows) **remains retrievable in public Git history** until rewritten with `git-filter-repo` and purged by GitHub Support (and/or repository made private).
- **Deliverable:** Full `git-filter-repo` procedure and credential-rotation/session-revocation runbook saved to `docs/SECURITY_REPO_REMEDIATION_AND_ROTATION.md`.

---

## 3. Fixed Scripts & Hardcoded Credential Removal

**Status:** **`PASS`** (Repo-wide grep confirms zero active `prisma db push`, `--accept-data-loss`, or hardcoded `Neeleh@` password literals remain outside defensive refusal messages/docs.)

| File | Remediation Applied |
|---|---|
| `scripts/restore-db.sh` | Removed `bunx prisma db push --accept-data-loss` and hardcoded phone/password literals; refuses `NODE_ENV=production` and PostgreSQL URLs; requires `ADMIN_PHONE` + `ADMIN_PASSWORD` (≥ 12 chars) and `--confirm-wipe` for non-empty DBs; creates mode `0600` pre-restore backup; uses `scripts/ensure-db.mjs` + `prisma generate`. |
| `scripts/zero-downtime-update.sh` | Removed `npx prisma db push`; engine-aware `prisma migrate deploy` (fails safely on `P3005` pointing to runbook); takes SQLite backup + `PRAGMA integrity_check` before migration and verifies `integrity_check`, `foreign_key_check`, partial unique index, and both revision triggers after migration. |
| `scripts/zero-downtime-update.ps1` | Removed `npx prisma db push`; engine-aware `prisma migrate deploy` with pre-migration backup and explicit `P3005` refusal. |
| `scripts/seed.ts` | Removed hardcoded `ADMIN_PHONE` / `ADMIN_PASSWORD` fallbacks; fails safely if unset or password < 12 chars; removed plaintext password console logs. |
| `scripts/shots-final.sh` | Removed hardcoded admin phone/password; requires `ADMIN_PHONE` and `ADMIN_PASSWORD` from env. |
| `scripts/shots-en-prefix.sh` | Removed hardcoded admin phone/password; requires `ADMIN_PHONE` and `ADMIN_PASSWORD` from env. |
| `scripts/backup-db.sh` | Upgraded to SQLite atomic online backup API (`sqlite3.Connection.backup`), enforces mode `0600`, and validates `PRAGMA integrity_check` on every backup. |
| `src/lib/installer.ts` | Replaced `npx prisma db push --accept-data-loss` (line 292) with `npx prisma migrate deploy`. |
| `src/lib/system-updater.ts` | Removed `prisma db push` fallback on `P3005` (lines 1281–1288); fails safely with explicit message pointing to `docs/SQLITE_MIGRATION_AND_ROLLBACK_RUNBOOK.md`; updated doc comment (line 814). |
| `README.md` | Replaced `bunx prisma db push` (line 330) with `bunx prisma migrate deploy` and parameterized `ADMIN_PHONE`/`ADMIN_PASSWORD` seed command. |
| `.gitignore` | Expanded to block `*.db*`, `*.sqlite*`, `.env`, `.env.*` (`!.env.example`), `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.bak`, `*.dump`, `*.sql.gz`. |

---

## 4. Database Migration Compatibility

**Status:** **`PASS`** (SQLite dev/rehearsal) · **`NOT VERIFIED`** (Live production VPS)

- `prisma/migrations/migration_lock.toml`: `provider = "sqlite"` (NOT interchangeable with PostgreSQL).
- All 7 migration directories audited:
  1. `20261219093000_add_production_support` (16 stmts, additive)
  2. `20261220000000_add_production_intake_fields` (3 stmts, additive)
  3. `20261222120000_phase1a_crm_foundation` (35 stmts, additive + triggers)
  4. `20261222120100_phase1b_crm_integrity_constraints` (46 stmts, SQLite shadow-table rebuild preserving all rows)
  5. `20261222120200_phase1_1_one_accepted_proposal` (1 stmt, SQLite partial unique index `ProductionProposal_one_accepted_per_request`)
  6. `20261222140000_phase2_golive_crm_ops` (50 stmts, additive)
  7. `20261222140100_proposal_revision_triggers` (2 stmts, idempotent immutability triggers)
- Complete baseline tracking procedure for DBs lacking `_prisma_migrations` (`P3005`), deployment sequence, rollback steps, and PostgreSQL non-interchangeability note saved in `docs/SQLITE_MIGRATION_AND_ROLLBACK_RUNBOOK.md`.

---

## 5. Automated Migration Rehearsal Results

**Status:** **`PASS`** — Executed via `python3 scripts/rehearse-sqlite-migrations.py` on a disposable temp copy (SQLite `3.40.1`); `db/custom.db` untouched.

| Check | Result |
|---|---|
| All 7 migrations present & executed in chronological order | `PASS` |
| `PRAGMA integrity_check` | `ok` |
| `PRAGMA foreign_key_check` | `empty (0 violations)` |
| Legacy `User` & Academy `Lead` row counts preserved | `PASS` (`1 -> 1`, `1 -> 1`) |
| Partial unique index `ProductionProposal_one_accepted_per_request` (`partial=true, unique=true`) | `PASS` |
| Second active `ACCEPTED` proposal blocked (`IntegrityError`) | `PASS` |
| Archived `ACCEPTED` proposal (`archivedAt IS NOT NULL`) allowed | `PASS` |
| `ProductionProposalRevision` `UPDATE` & `DELETE` triggers block mutation | `PASS` |
| Production* table/column schema matches local dev `db/custom.db` | `PASS` (0 diffs) |
| Backup & rollback restore to pre-migration snapshot | `PASS` (`integrity_check=ok`, exact pre-counts) |

---

## 6. Test Suite Totals & Exact Results

| Suite | Command | Result | Status |
|---|---|---|---|
| Domain & Validation Unit Tests | `bun test src/lib/domain/production-support.test.ts src/lib/validation/production-support.test.ts` | **13 passed, 0 failed** | `PASS` |
| Go-Live Isolated SQLite DB Suite | `bun test ./scripts/test-production-crm-golive.ts` | **6 passed, 0 failed** | `PASS` |
| SSRF, SMTP Capture, Rejection & 14 Bilingual Templates | `bun scripts/test-smtp-and-security.ts` | **7 passed, 0 failed** | `PASS` |
| Live HTTP API, Auth, RBAC, CSRF, E2E, XSS/CSP, CSV & Regression | `bun scripts/test-production-crm-http-e2e.mjs` | **20 passed, 0 failed** | `PASS` |
| Legacy Phase 1 Isolated Script | `bun test ./scripts/test-production-crm-phase1.ts` | **0 passed, 2 failed** (`P2022`: historical test applies only Phase 1 migrations while Prisma Client targets Phase 2 `ownerId` column) | `FAIL` (stale pre-Phase-2 test script) |
| Legacy Phase 1.1 Isolated Script | `bun test ./scripts/test-production-crm-phase1-1.ts` | **1 passed, 2 failed** (`P2022`: historical test applies only Phase 1.1 migrations while Prisma Client targets Phase 2 `salesStage` column) | `FAIL` (stale pre-Phase-2 test script) |
| Production Standalone Build | `compile_applet` (`npm run build`) | Build succeeded | `PASS` |
| ESLint | `lint_applet` (`eslint .`) | **0 errors, 5 pre-existing unrelated warnings** | `PASS` |

*Note: Post-test `db/custom.db` verified clean (`User count: 1`, `remaining rem_* users: 0`, `remaining rem_* requests: 0`, `integrity_check: ok`, `foreign_key_check: []`, both revision triggers active).*

---

## 7. HTTP & E2E Testing Coverage

All **20/20** checks executed live against `http://127.0.0.1:3000` with synthetic data only:

- **Academy regression:** `/`, `/courses/`, `/blog/` → HTTP `200` (`PASS`). *(Note: standalone `/en/` and `/fa/` root paths return `404` — English/Persian routes live under `/en/office/...` and `/fa/office/...`.)*
- **Office & Legal regression + RTL/LTR + Mobile viewport:** `/en/office/production-support/`, `/fa/office/production-support/`, `/en/office/legal/terms/`, `/fa/office/legal/terms/`, `/en/office/legal/privacy/`, `/fa/office/legal/privacy/` → HTTP `200`, verified `dir="ltr"` / `dir="rtl"`, `width=device-width`, and `X-Content-Type-Options: nosniff` (`PASS`).
- **Auth redirects & unauthenticated APIs:** `/dashboard/production-support/` & `/readiness/` → `307` to `/login/`; all 7 CRM API endpoints → `401` (`PASS`).
- **CSRF protection:** Cross-origin `POST` with `Origin: https://evil-attacker.example` → `403` (`PASS`).
- **Auth & RBAC:** Invalid login → `401`; valid temp ADMIN/STUDENT login sets `HttpOnly` cookie; `STUDENT` → `403` on all 7 CRM endpoints; logout revokes session (`401` afterward) (`PASS`).
- **Intake & spam protection:** Invalid payload → `400` + `fieldErrors`; honeypot silently discarded (`PS-RECEIVED`); valid request persisted + 5-min duplicate prevented; rapid submissions hit sliding-window `429` + `Retry-After` (`PASS`).
- **CRM workflow:** Company & Contact CRUD + Lead update (`PASS`); Proposal creation (`200`), revision snapshot, XSS escaped + CSP verified (`PASS`); atomic proposal acceptance creating Project + second `ACCEPTED` rejected with `409` (`PASS`); task assignment rejects `STUDENT` and accepts `ADMIN` (`PASS`); deliverable QC rejection/rework loop, project state transitions (`APPROVED → PLANNING → IN_PRODUCTION → QUALITY_CONTROL → DELIVERED`), and delivery gate enforcement (`PASS`).
- **CSV export:** Raw UTF-8 BOM (`0xEF 0xBB 0xBF`), `Content-Disposition: attachment`, formula injection payload `=CMD|...` neutralized to `"'=CMD|...` (`PASS`).
- **Email dispatch truthfulness:** Runtime sandbox process had unreachable SMTP env vars injected, so server truthfully timed out and stored `deliveryStatus: "FAILED"` (`Connection timeout`) — never fabricated `"SENT"` (`PASS`).

---

## 8. Security Findings & Hardening Applied

| Control | Status | Evidence / Fix Applied |
|---|---|---|
| SSRF / Webhook Egress | `PASS` | Hardened `src/lib/security.ts` with `isSafeOutboundHttpsUrl()` blocking `http:`, credentials, `localhost`, `127.*`, `0.0.0.0`, `10.*`, `172.16-31.*`, `192.168.*`, `169.254.*`, `100.64-127.*`, `::1`, `fe80::`, `fc/fd::`, `.local`, `.internal`, plus `redirect: "error"`. Verified in `test-smtp-and-security.ts`. |
| Proposal Document CSP & XSS | `PASS` | Removed `script-src 'unsafe-inline'` in `src/app/api/dashboard/production-support/proposals/[id]/document/route.ts`, replaced inline `onclick` with SHA-256-hashed `<script>`, added `frame-ancestors 'none'` and `Referrer-Policy: no-referrer`. Verified live in HTTP E2E test. |
| Authentication & Sessions | `PASS` | `scrypt` with random salt + `timingSafeEqual`; DB-backed HMAC session cookies (`HttpOnly`); logout revokes DB row. |
| Authorization / RBAC / IDOR | `PASS` | All Production Support endpoints check `getCurrentUser()` and explicit `production.*` permissions; `STUDENT` blocked (`403`). External Customer Portal remains **disabled**. |
| CSRF | `PASS` | `src/proxy.ts` blocks cross-origin state-changing `/api/*` requests (`403`). |
| SQL Injection | `PASS` | Parameterized Prisma ORM queries across routes; only `production-support-schema.ts` uses hardcoded DDL strings. |
| CSV Formula Injection | `PASS` | Verified live (`=CMD|...` prefixed with `'`). |
| Rate Limiting & Anti-Spam | `PASS` | In-memory dual sliding-window limiter (`429`) + honeypot trap + optional Turnstile. *(Note: in-memory limiter resets on restart / single-node.)* |
| Secrets Management | `PARTIAL` | All hardcoded passwords removed from source/scripts; `.env` not tracked. **Historical public GitHub `db/custom.db` exposure remains an open `BLOCKED` owner action.** |
| Global Site CSP | `PARTIAL` | `next.config.ts` serves `Content-Security-Policy-Report-Only` on general pages (enforced strict CSP on `/uploads/` and proposal document sheets). Enforce after staging validation. |
| Confidential Uploads | `PASS` (disabled) | Kept disabled; target architecture documented in `docs/SECURE_STORAGE_ARCHITECTURE.md`. |
| Dependency Audit | `NOT VERIFIED` | Not executed in this remediation pass. |

---

## 9. Strix Security Testing Status

- **Status:** **`NOT VERIFIED`** — `strix` CLI is **not installed** in this environment (`which strix` empty) and was **not executed**.
- **Action Taken:** Created `docs/STRIX_STAGING_SECURITY_PROCEDURE.md` defining prerequisites, approved staging scope, explicit prohibition on targeting production `neeleh.com`, and Critical/High release gates.

---

## 10. SMTP & Email Readiness

- **Code, Validation & Templates:** **`PASS`**
  - Upgraded `src/lib/messaging.ts` with `validateSmtpConfig()` (never exposes secrets), safe loopback-only no-auth support for Mailpit (`127.0.0.1`/`localhost`/`::1`), and strict provider acceptance verification (`info.accepted.length > 0 && info.rejected.length === 0`) before ever returning `"SENT"`.
  - Updated `src/app/api/dashboard/production-support/communications/route.ts` to expose `smtpMode` and report exact missing env variable names without leaking secrets.
  - Verified all **14 rendered bilingual templates** (7 keys × `en`/`fa`) against a local loopback SMTP capture server; verified `550` rejection truthfully returns `"FAILED"`.
- **Live External SMTP Relay & DNS (SPF/DKIM/DMARC):** **`BLOCKED`** — Owner must provide real SMTP credentials directly in production `.env` and configure DNS records per `docs/SMTP_MAILPIT_AND_DNS_GUIDE.md`.

---

## 11. Legal, Commercial & Storage Documentation

**Status:** **`PARTIAL`** (Complete editable operational drafts created; legally **NOT approved** until owner + counsel review.)

Created in `docs/legal-templates/`:
1. `01_MASTER_SERVICES_AGREEMENT_DRAFT.md`
2. `02_STATEMENT_OF_WORK_DRAFT.md`
3. `03_MUTUAL_NDA_DRAFT.md`
4. `04_DATA_PROCESSING_AGREEMENT_DRAFT.md`
5. `05_COMMERCIAL_PROPOSAL_TEMPLATE.md`
6. `06_TECHNICAL_ASSESSMENT_TEMPLATE.md`
7. `07_PROJECT_PROGRESS_REPORT_TEMPLATE.md`
8. `08_DELIVERY_REPORT_TEMPLATE.md`
9. `LEGAL_AND_SANCTIONS_REVIEW_CHECKLIST.md`

Plus `docs/SECURE_STORAGE_ARCHITECTURE.md` (confidential file uploads and external Customer Portal remain **disabled**; no fabricated registrations, addresses, payment eligibility, or certifications; international payment collection remains **disabled**).

---

## 12. Production Infrastructure Status

**Status:** **`NOT VERIFIED`** — Authorized SSH credentials and VPS access are unavailable. All 16 read-only checks (Ubuntu, Next.js, Node/Bun, service manager, Caddy, listening ports, Cloudflare, SSL/TLS, `.env` keys, DB engine/version, disk/RAM, backups, logs, prior 502 incident, Git HEAD, DB integrity) are documented in `docs/VPS_READ_ONLY_AUDIT_CHECKLIST.md`.

---

## 13. Exact Unresolved Owner-Only Actions

1. **Review the 15 upstream-only files** (`src/app/dashboard/roles/page.tsx`, `automation`, `illustration-style`, `dashboard-city/*`) shown as deletions relative to `origin/main` before pushing/merging `feature/production-support-go-live`.
2. **Secure public GitHub repo & rotate credentials:** Switch repo visibility to private and/or authorize `git-filter-repo` history cleanup (`docs/SECURITY_REPO_REMEDIATION_AND_ROTATION.md`), rotate all passwords/`SESSION_SECRET`/API keys, purge production `Session` rows, and evaluate breach-notice obligations for historical Academy `Lead`/`Registration` records.
3. **Complete read-only VPS & 502 audit** (`docs/VPS_READ_ONLY_AUDIT_CHECKLIST.md`) and confirm SQLite vs PostgreSQL definitively.
4. **Provision real SMTP credentials & SPF/DKIM/DMARC DNS records** (`docs/SMTP_MAILPIT_AND_DNS_GUIDE.md`) directly in production `.env`.
5. **Run approved Strix security scan on isolated staging** (`docs/STRIX_STAGING_SECURITY_PROCEDURE.md`) and close any Critical/High findings.
6. **Complete counsel, sanctions, export-control, privacy/DPA, and international payment review** (`docs/legal-templates/LEGAL_AND_SANCTIONS_REVIEW_CHECKLIST.md`) and finalize the 8 draft templates.
7. **Authorize the SQLite production migration & cutover window** only after verified off-box backup + restore test and written sign-off on items 1–6.

---

## 14. Final Deployment Instructions (Do Not Execute Without Owner Approval)

1. Resolve items 1–3 above; verify `origin/main` reconciliation and backup production `db/custom.db` with `bash scripts/backup-db.sh`.
2. Follow `docs/SQLITE_MIGRATION_AND_ROLLBACK_RUNBOOK.md` step-by-step (check `_prisma_migrations`, check duplicate active `ACCEPTED` proposals, rehearse on `/tmp/neeleh-rehearsal.db` first, baseline only verified-applied migrations via `prisma migrate resolve --applied`, then run `npx prisma migrate deploy` and `npx prisma generate`).
3. Verify `PRAGMA integrity_check = ok`, `PRAGMA foreign_key_check = []`, partial unique index `ProductionProposal_one_accepted_per_request`, and both `ProductionProposalRevision` immutability triggers.
4. Build (`npm run build`), start/reload service cleanly, and verify smoke checks + Mailpit/SMTP header auth (`SPF/DKIM/DMARC: PASS`).

---

## 15. Final Decision

| Launch Gate | Decision | Reason |
|---|---|---|
| **Internal Staging / Non-Confidential Pilot** | **`CONDITIONAL GO`** | Codebase compiles cleanly (`0` lint errors), all **46/46** active tests pass (13 unit + 6 Go-Live DB + 7 SMTP/SSRF/templates + 20 live HTTP E2E), SQLite 7-migration & rollback rehearsal passes, all unsafe `db push`/hardcoded passwords removed, and security hardenings verified. Condition: review the 15 upstream-only files and use synthetic/non-confidential data only. |
| **Paid International Commercial Launch** | **`NO-GO`** | Blocked by unresolved historical public DB exposure & live credential rotation, unverified live VPS & 502 root cause, unexecuted Strix staging security scan, unconfigured live SMTP/DNS, and open legal, sanctions, privacy, and international payment sign-offs. |
