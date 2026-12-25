# NEELEH PRODUCTION SUPPORT — FINAL IMPLEMENTATION & GO-LIVE READINESS REPORT

**Report Type:** Read-Only Verification & Readiness Audit (no source code, schema, DB, Git, or service modifications performed during this audit)  
**Audit Date:** December 24, 2026 (`2026-12-24`)  
**Workspace Audited:** `/app/applet` (isolated development container)  
**External Systems (VPS, Staging, GitHub Live, Cloudflare):** Not directly accessible from this container — marked `NOT VERIFIED` where direct evidence is unavailable.

---

## Status Dashboard

| Dimension | Status | Score / Summary |
| :--- | :--- | :--- |
| **Overall Launch Decision** | **NO-GO** | Technical CRM MVP is largely complete for **internal pilot/staging**; **NO-GO** for paid international commercial launch until P0 security, legal, sanctions, payment, SMTP, and production verification blockers are closed. |
| **Overall Completion (Weighted)** | **PARTIAL** | **59.7% (~60%)** across all 5 launch pillars (methodology in Section 1). |
| **Engineering & CRM Core (30%)** | **PASS / PARTIAL** | **88%** — Core B2B intake, CRM, proposals, atomic acceptance, projects, tasks, deliverables, QC gate, offline payments, printable HTML sheets, CSV export built. Client portal & uploads intentionally disabled. |
| **Database & Migrations (20%)** | **PASS / PARTIAL** | **82%** — 69 tables intact, partial unique index & immutability triggers verified locally, 7 additive SQL migration files present. Production DB, staging DB, backups, restore rehearsal, and `_prisma_migrations` tracking remain `NOT VERIFIED`. |
| **Testing & QA (15%)** | **PARTIAL** | **55%** — 19/19 domain, validation & isolated SQLite Go-Live tests passed (`2026-12-23`); build & lint passed (0 errors, 5 pre-existing warnings, `2026-12-24`). E2E, RTL/mobile visual QA, performance, Phase 1/1.1 standalone suites, and live regression suites not run in this snapshot. |
| **Security & Infrastructure (20%)** | **FAIL / BLOCKED** | **28%** — Prior audit found `db/custom.db` in 19 historical public Git commits; Strix not installed/executed (`NOT VERIFIED`); `scripts/restore-db.sh` still calls `prisma db push --accept-data-loss`; live VPS/Cloudflare/SSL/502 resolution unverified. |
| **Legal, Privacy & Commercial (15%)** | **BLOCKED** | **20%** — Bilingual B2B disclosure pages exist with honest disclaimers, but legal entity ID, address, tax ID, counsel review, NDA/MSA/SOW/DPA, sanctions clearance, and permitted cross-border payment route are all unresolved. |
| **Public Repo Exposure Risk** | **FAIL** | Historical `db/custom.db` across 19 commits (prior audit) requires credential rotation, `SESSION_SECRET` rotation, session purge, and owner history-scrub decision. |
| **Strix Security Scan** | **NOT VERIFIED** | Not installed and not executed in this workspace (`STRIX_NOT_INSTALLED`). |
| **Live Production VPS / 502 Incident** | **NOT VERIFIED** | No SSH/remote access from this container. |

> **Status Legend:** `PASS` = Verified complete · `PARTIAL` = Implemented but incomplete · `FAIL` = Verified failure · `NOT VERIFIED` = Evidence unavailable · `BLOCKED` = Requires external decision, credential, or authorization.

---

## 1. Executive Summary

### Overall Completion Percentage & Methodology

Completion is calculated transparently using weighted launch pillars reflecting real B2B commercial operation (not UI completion alone):

| Pillar | Weight | Readiness % | Weighted Score | Basis |
| :--- | :---: | :---: | :---: | :--- |
| Engineering & CRM Core | 30% | 88% | 26.40% | Full internal CRM/ops routes, APIs, domain rules, and bilingual UI built; external portal, uploads, and SMTP relay intentionally deferred/unconfigured. |
| Database & Migrations | 20% | 82% | 16.40% | SQLite schema, 7 additive migrations, partial unique index, immutability triggers, and local integrity verified; `_prisma_migrations` absent and prod/staging DBs/backups unverified. |
| Testing & QA | 15% | 55% | 8.25% | 19/19 automated unit + isolated SQLite tests passed; production build & ESLint passed (0 errors); E2E, mobile/RTL visual QA, API HTTP integration suite, and performance tests not run. |
| Security & Production Infrastructure | 20% | 28% | 5.60% | Strong app-level controls (`escapeHtml`, CSP, CSV neutralization, RBAC, rate limiting, scrypt), offset by unverified VPS/Cloudflare, unexecuted Strix, public-repo historical DB exposure, and lingering `db push` scripts. |
| Legal, Privacy & Commercial Readiness | 15% | 20% | 3.00% | Standalone bilingual legal framework disclosures published (`v1.1`), but zero counsel-approved contracts, unconfirmed legal entity/tax ID, unresolved sanctions/payment routing, and missing signed NDA/MSA/SOW assets. |
| **Total** | **100%** | — | **59.65% (~60%)** | **Honest commercial Go-Live readiness** |

### Readiness Summary
- **Current Business Readiness (`PARTIAL` / `BLOCKED`):** Able to capture non-confidential B2B scoping requests and manage them internally inside the CRM. Cannot yet lawfully contract, invoice, or process confidential client files internationally.
- **Technical Readiness (`PARTIAL` — Strong Internal Core):** Core internal CRM & operations platform compiles cleanly, passes ESLint (0 errors), passes 19/19 isolated domain/validation/SQLite tests, and serves local HTTP 200 on public pages. However, SMTP is unconfigured, file uploads and client portal are intentionally disabled, and lingering `db push` scripts must be cleaned up.
- **Security Readiness (`FAIL` / `NOT VERIFIED`):** Application-layer defenses are well designed, but Strix has not been run, live VPS headers/TLS are unverified, `scripts/restore-db.sh` still contains `prisma db push --accept-data-loss`, and prior audit confirmed `db/custom.db` exposure across 19 public Git commits (remediation unverified).
- **Commercial Readiness (`BLOCKED`):** Service catalog and internal workflow exist, but formal pricing sheets, counsel-reviewed MSA/SOW/NDA/DPA templates, legal entity verification, sanctions compliance, and a permitted international settlement channel are absent.
- **Production Deployment Readiness (`NOT VERIFIED` / `FAIL`):** Cannot verify live VPS state, active commit, backups, restore rehearsal, or resolution of the prior Cloudflare 502 incident. Also, `.git` metadata is absent in this workspace snapshot.

### Final Recommendation: **NO-GO** (for Paid International Commercial Launch)
*(Suitable only for **internal staging / non-confidential inquiry intake** once P0 security rotations and deployment verification are complete.)*

**Top 5 Reasons:**
1. **Unresolved public repository security exposure** (`db/custom.db` in 19 historical commits per prior audit) with no verified evidence of password rotation, `SESSION_SECRET` rotation, or active `Session` purge.
2. **Unresolved legal, entity, sanctions, and cross-border payment eligibility** — zero verified registered entity ID, tax ID, street-level service address, governing law, counsel-approved MSA/SOW/NDA/DPA, or permitted international payment route.
3. **Production infrastructure & database completely unverified** — no remote access to live VPS, Cloudflare, SSL/TLS, production DB, backup integrity, restore rehearsal, or prior 502 incident resolution; no `.git` history in current workspace snapshot.
4. **No independent security scan (Strix `NOT VERIFIED`)** and lingering destructive/unsafe scripts (`scripts/restore-db.sh` still invokes `bunx prisma db push --accept-data-loss` and references hardcoded dev credentials; `scripts/zero-downtime-update.{sh,ps1}` still invoke `prisma db push`).
5. **Outbound email (`SMTP_*`) is unconfigured** in workspace `.env`, and confidential file uploads, automated online payments, and external client portal are intentionally disabled pending prerequisites.

---

## 2. GitHub and Source Code Status

| Item | Status | Evidence / Detail |
| :--- | :--- | :--- |
| **Verified GitHub Repository URL** | `PARTIAL` | Prior-session audit recorded `https://github.com/Vincentrkh/NEELEH_SITE_GOOGLE-AI.git`. Cannot be re-verified from current container (`NO_GIT_DIR`). |
| **Current Branch** | `NOT VERIFIED` | `.git` directory is **absent** in `/app/applet` (`NO_GIT_DIR` on `2026-12-24`). Prior report referenced `feature/production-support-go-live`. |
| **Current Commit Hash** | `NOT VERIFIED` | No `.git` metadata present in this workspace snapshot; no new commit or push could be executed or verified here. |
| **Latest Upstream `main` Commit** | `NOT VERIFIED` | Prior-session audit recorded `27a1896d3f8e8191636ac70be7b8a8b0d0169ffb`. Cannot re-query remote from current container. |
| **All Implementation Changes Committed?** | `NOT VERIFIED` | Cannot confirm without `.git`; local edits from prior turns (`src/app/**/[id]/**`, `prisma/schema.prisma`, `scripts/ensure-db.mjs`, `scripts/build-standalone.mjs`, `scripts/test-production-crm-golive.ts`, `docs/production-support-golive-report.md`) exist on disk only. |
| **Development Branch Pushed?** | `NOT VERIFIED` | No `.git` remote access in current container. |
| **Uncommitted / Untracked Files** | `NOT VERIFIED` | `git status` unavailable without `.git`. All Production Support paths are present and clean of URL-encoded `%` directories (`find src/app -name "*%*"` returned empty). |
| **Production Source Matches Verified Commit?** | `NOT VERIFIED` | No SSH/remote access to production VPS. |

### Public Repository Security Findings (Prior Audit + Current Workspace Verification)

| Exposure Category | Status | Actual Finding (No Secret Values Exposed) |
| :--- | :--- | :--- |
| **SQLite Databases (`db/custom.db`)** | **FAIL** | Prior-session audit of `https://github.com/Vincentrkh/NEELEH_SITE_GOOGLE-AI.git` identified `db/custom.db` committed across **19 historical commits** (`b9c5d9bd...` through `33153d8d...`), later removed from HEAD in commit `6b0def4`. Current `.gitignore` ignores `db/*.db` and `db/backups/`. |
| **User Records & Password Hashes** | **FAIL** | Latest historical snapshot (`33153d8d...`, 978,944 bytes) contained `User` (6 rows with emails, phone numbers, scrypt password hashes), `Session` (62 rows), Academy `Lead` (4 rows), `Registration` (3 rows), and `Setting` (29 rows). |
| **Administrator Credentials in Source** | **FAIL** | While `README.md` removed the hardcoded password example (per prior report), `scripts/restore-db.sh` (lines 27, 35, 49) **still contains** a hardcoded admin phone/password reference in the dev restore helper, and `scripts/seed.ts` (line 12) **still retains** a hardcoded fallback default if `ADMIN_PASSWORD` is unset. **Values intentionally omitted from this report.** |
| **Session Secrets** | `PARTIAL` | `src/lib/auth.ts` reads `SESSION_SECRET` from env or generates a random 256-bit secret saved to `db/.session_secret` (`mode 0600`). No hardcoded secret in `auth.ts`. Production rotation remains unverified. |
| **API Keys / System Tokens** | `PARTIAL` | Prior snapshot inspection of `SystemUpdateConfig` (1 row) showed empty `encryptedToken`, `tokenHint`, and `encryptedWebhookKey`. Workspace `.env` contains only `DATABASE_URL` and `NEXT_PUBLIC_SITE_URL` (no API keys present). Historical scan of all other 18 commits not re-run in this container (`NOT VERIFIED`). |
| **Environment Files (`.env`)** | `PASS` / `NOT VERIFIED` | `.gitignore` excludes `.env`. No real secrets present in current `.env` or `.env.example`. Full historical `.env` commit audit cannot be re-run without `.git`. |
| **Backups (`db/backups/`)** | `PASS` / `NOT VERIFIED` | `.gitignore` excludes `db/backups/`; no `db/backups/` directory exists in current container. |
| **Confidential Customer Information** | `PARTIAL` | Academy `Lead` (4 rows) and `Registration` (3 rows) were present in the historical public snapshot; no confidential B2B CAD/BIM drawings were ever stored in the repo (uploads disabled). Privacy notification requirement requires owner/legal review. |

**Credentials Requiring Immediate Rotation / Revocation:**
1. **All user/admin passwords** that existed in the historical `db/custom.db` snapshot (especially any account sharing the legacy default password in `scripts/seed.ts` / `scripts/restore-db.sh`).
2. **`SESSION_SECRET`** (replace with a new random 256-bit hex value) and delete/revoke all existing `Session` records in production.
3. Evaluate whether a coordinated `git-filter-repo` history scrub is required on the public GitHub repository (never force-push `main` without owner approval).

---

## 3. Final Application Implementation (Feature Inventory)

All paths verified directly in `/app/applet` on `2026-12-24` (zero URL-encoded `%5Bid%5D` path defects remaining).

| Feature | Implementation Category | Status | Verified Code & Backend Evidence |
| :--- | :--- | :--- | :--- |
| **Production Support Public Pages** | Implemented but not fully tested (visual/E2E pending) | `PASS` | `/en/office/production-support/` & `/fa/office/production-support/` return HTTP 200; backed by `src/components/tm/production-support-landing.tsx`, `production-support-intake-form.tsx`, and `POST /api/production-support/requests` (rate-limited, honeypot, Zod, optional Turnstile, DB transaction). |
| **EN & FA Localization** | Implemented but not fully tested (visual RTL QA pending) | `PARTIAL` | Dedicated `/en/` and `/fa/` routes, bilingual config (`src/config/production-support.ts`, `legal-framework.ts`), bilingual CRM nav & templates (`src/lib/production-support-comms.ts`). Comprehensive visual RTL/mobile QA not yet run. |
| **CRM Dashboard Overview** | Implemented but not fully tested | `PASS` | `/dashboard/production-support/page.tsx` + `crm-overview.tsx` + `/dashboard/production-support/readiness/page.tsx` (auth-gated; returns HTTP 307 when unauthenticated). |
| **Company Management** | Implemented but not fully tested | `PASS` | `/dashboard/production-support/companies/page.tsx`, `[id]/page.tsx`, `companies-manager.tsx`, `company-detail-client.tsx`; APIs `companies/route.ts` & `companies/[id]/route.ts`. Duplicate/ambiguous name detection via `classifyCompanyMatch()` (never auto-merges). |
| **Contact Management** | Implemented but not fully tested | `PASS` | APIs `contacts/route.ts` & `contacts/[id]/route.ts` with unique `normalizedEmail` and multi-contact-per-company relation. |
| **Lead Management** | Implemented but not fully tested | `PASS` | `/dashboard/production-support/leads/[id]/page.tsx`, `lead-detail-client.tsx`; APIs `leads/route.ts` & `leads/[id]/route.ts`. Supports `salesStage`, `leadScore`, `qualificationStatus`, `ownerId`, `nextFollowUpAt`, `lostReason`, `convertedAt`. |
| **Sales Pipeline** | Implemented but not fully tested | `PASS` | `/dashboard/production-support/pipeline/page.tsx` + `sales-pipeline-board.tsx` covering 8 stages (`NEW_LEAD`, `CONTACTED`, `QUALIFIED`, `DISCOVERY`, `PROPOSAL`, `WON`, `LOST`, `ON_HOLD`). |
| **Project Requests** | Implemented but not fully tested | `PASS` | `/dashboard/production-support/[id]/page.tsx` + `request-detail-workspace.tsx`; APIs `requests/route.ts`, `requests/[id]/route.ts` (includes `company`, `contact`, `project`, `proposals.revisions`), `requests/[id]/notes/route.ts`, `requests/[id]/proposals/route.ts`. 11 workflow statuses with server-side transition checks. |
| **Proposal Management** | Fully implemented and tested (unit + route hardened) | `PASS` | APIs `proposals/[id]/route.ts`, `void/route.ts`, `accept/route.ts`, `document/route.ts`. `PATCH` treats `VOIDED` as terminal and rejects direct changes to `ACCEPTED`/`VOIDED`; `DELETE` blocks archiving `SENT`/`ACCEPTED` proposals. |
| **Proposal Revisions** | Fully implemented and tested | `PASS` | `ProductionProposalRevision` model with `@@unique([proposalId, revisionNumber])` and SQLite `BEFORE UPDATE` / `BEFORE DELETE` immutability triggers (verified in DB and isolated test suite). |
| **Proposal Acceptance** | Fully implemented and tested | `PASS` | `src/lib/production-support-acceptance.ts` (`acceptProposalAtomically()`) + `POST proposals/[id]/accept/route.ts`. Atomic transaction: validates manager (`!= STUDENT`), creates immutable `ACCEPTED` revision, updates proposal/request/lead, creates exactly 1 `ProductionProject`, writes activities + `AuditLog`, rolls back completely on failure. Tested (`2026-12-23`). |
| **Project Creation** | Fully implemented and tested | `PASS` | Automatically triggered by `acceptProposalAtomically()`; DB enforces unique `sourceRequestId` and unique `acceptedProposalId` on `ProductionProject`. |
| **Project Management** | Implemented but not fully tested | `PASS` | `/dashboard/production-support/projects/page.tsx`, `[id]/page.tsx`, `project-detail-client.tsx`; APIs `projects/route.ts` & `projects/[id]/route.ts`. 6 ops stages (`APPROVED` → `CLOSED`), currency-isolated payment totals (`USD`/`EUR`/`GBP`/`IRR` never summed together). |
| **Tasks & Assignments** | Implemented but not fully tested | `PASS` | APIs `projects/[id]/tasks/route.ts` & `tasks/[taskId]/route.ts`. Rejects `STUDENT` assignees via `validateProductionAssignee()`. |
| **Deliverables** | Implemented but not fully tested | `PASS` | APIs `projects/[id]/deliverables/route.ts` & `deliverables/[deliverableId]/route.ts`. Tracks required flag, revision label, QC status, reviewer, `clientVisible`. |
| **Quality Control (QC)** | Fully implemented and tested (gate logic) | `PASS` | API `projects/[id]/qc-reviews/route.ts` + `canMarkProjectDelivered()`. Blocks `DELIVERED`/`CLOSED` transitions while any required non-archived deliverable has `qcStatus !== "APPROVED"`. Tested (`2026-12-23`). |
| **Activity & Audit Logs** | Fully implemented and tested (acceptance rollback) | `PASS` | `ProductionActivity` linked to company/contact/lead/request/proposal/project; `AuditLog` written inside same transaction via `recordAuditLogTx()`. Verified rollback on simulated `AuditLog` trigger failure. |
| **User Permissions (RBAC)** | Partially tested (unit + route checks) | `PASS` | 10 `production.*` keys registered in `src/lib/permissions.ts` (`view`, `manage`, `lead.manage`, `company.manage`, `proposal.manage`, `project.manage`, `task.assign`, `qc.review`, `export`, `settings.manage`) + `hasProductionAccess()`. All 41 permissions seeded in local DB. |
| **Customer Portal** | Disabled pending operational/security approval | `BLOCKED` | Intentionally **disabled** for MVP — `User` lacks `companyId` tenant isolation; exposing `/dashboard/production-support` externally would risk cross-company data leakage. |
| **Email Notifications** | Partially implemented / unconfigured | `BLOCKED` | Real `dispatchEmailNotification()` integration exists in `communications/route.ts` with 7 bilingual templates (`src/lib/production-support-comms.ts`). Workspace `.env` has no `SMTP_*` keys; system truthfully logs `NOT_CONFIGURED` and never fabricates delivery. |
| **PDF Documents** | Implemented (HTML print-to-PDF) | `PARTIAL` | `GET /api/dashboard/production-support/proposals/[id]/document?type=...` renders printable branded HTML sheets (`assessment`, `proposal`, `agreement-sheet`, `progress`, `delivery`) escaped with `escapeHtml()` under strict CSP (`default-src 'none'`). Browser print-to-PDF only; no server-side PDF binary renderer. Zero fabricated legal details. |
| **File Management (Confidential Uploads)** | Disabled pending security/legal approval | `BLOCKED` | `ProductionProjectFile` metadata table exists with `storageProvider = "DISABLED_INTERIM_TRANSFER"`. Public confidential CAD/BIM uploads are intentionally **disabled** until private encrypted storage, malware scanning, region/DPA verification, and retention workflow are ready. |
| **Online Payment Gateway** | Disabled pending legal/payment approval | `BLOCKED` | No online gateway enabled. `ProductionPaymentRecord` & `projects/[id]/payments/route.ts` track offline/manual settlements (`BANK_TRANSFER`, `WIRE_INTERNATIONAL`, `CHECK`, `CASH_OFFLINE`, `OTHER_OFFLINE`) with strict currency isolation. |
| **Automation** | Partially implemented | `PARTIAL` | Optional HTTPS-only `CRM_WEBHOOK_URL` notification hook exists in `src/app/api/production-support/requests/route.ts` (no-op when unset) and `src/instrumentation.ts` runs periodic update scheduler. No automated follow-up drip, SLA escalation, or recurring invoicing engine. |
| **CSV Export** | Implemented and unit-tested | `PASS` | `GET /api/dashboard/production-support/export` gated by `PRODUCTION_EXPORT`/`PRODUCTION_MANAGE`; formula-injection neutralized via `neutralizeCsvCell()` (verified in test suite). |

---

## 4. Database and Migration Status

### A. Development Workspace (`/app/applet`)
- **Engine & Version:** SQLite `3.40.1`
- **Location:** `db/custom.db` (`2,064,384` bytes; configured via `.env`: `DATABASE_URL="file:../db/custom.db"`)
- **Current Schema Version:** All 69 tables matching `prisma/schema.prisma` (Phase 2 Go-Live schema).
- **Applied Migrations Tracking:** `Has _prisma_migrations: False`. This local container DB was bootstrapped non-destructively via `prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script` inside `scripts/ensure-db.mjs`, followed by raw SQL application of the partial unique index and immutability triggers.
- **Migration Files Present on Disk (`prisma/migrations/`):**
  1. `20261219093000_add_production_support`
  2. `20261220000000_add_production_intake_fields`
  3. `20261222120000_phase1a_crm_foundation`
  4. `20261222120100_phase1b_crm_integrity_constraints`
  5. `20261222120200_phase1_1_one_accepted_proposal`
  6. `20261222140000_phase2_golive_crm_ops`
  7. `20261222140100_proposal_revision_triggers`
- **Pending Migrations (dev DB):** None structurally (schema matches all 7 migrations), though `_prisma_migrations` history table is absent.
- **Database Integrity:** `PRAGMA integrity_check;` → **`ok`** (`PASS`).
- **Foreign-Key Integrity:** `PRAGMA foreign_key_check;` → **`[]` (0 violations)** (`PASS`).
- **Partial Unique Index (`ProductionProposal_one_accepted_per_request`):** Present (`unique=1, partial=1`) (`PASS`).
- **Immutability Triggers (`ProductionProposalRevision_no_delete`, `ProductionProposalRevision_no_update`):** Both present (`PASS`).
- **Backup Status (dev):** No `db/backups/` directory exists in container (`NOT VERIFIED`).
- **Restore-Test Status (dev):** Not performed (`NOT VERIFIED`).

### B. Staging Environment
- **Status:** **`NOT VERIFIED`** — No staging environment credentials, URL, or database access exist in this workspace.

### C. Production VPS
- **Status:** **`NOT VERIFIED`** — No SSH or database access to production VPS. Prior report indicates production uses SQLite `db/custom.db` and remains untouched. All 7 Production Support migration statuses, integrity checks, backups, and restore rehearsals on production are **`NOT VERIFIED`**.

### Data Preservation Verification (Development DB Snapshot — Read-Only Counts)
| Domain / Table | Row Count (Local Dev) | Preservation Status |
| :--- | :---: | :--- |
| `User` | 1 | Local dev admin seeded on `2026-12-24`; production users `NOT VERIFIED`. |
| `Role` / `Permission` / `RolePermission` | 3 / 41 / 58 | All Academy + 10 `production.*` permissions present (`PASS` locally). |
| `UserRole` / `Session` | 1 / 0 | Local auth tested & active; production sessions `NOT VERIFIED`. |
| Academy `Course` / `Registration` / `Lead` / `Post` | 27 / 0 / 0 / 0 | Academy tables intact & separate from `Production*` models (`PASS` schema isolation). |
| `MenuItem` / `Setting` / `ThemeSetting` | 30 / 23 / 1 | Seeded & intact locally. |
| `AuditLog` | 0 | Table intact (fresh dev DB). |
| Existing Office projects (`Production*` — 14 tables) | 0 each | All 14 `Production*` tables exist with proper FKs/indexes (fresh dev DB; production rows `NOT VERIFIED`). |

### Verification of `prisma db push --accept-data-loss` Removal
- **Status: `PARTIAL` / `FAIL` (Action Required)**
- `package.json`: **`PASS`** — `"db:push"` removed; `"db:migrate:deploy": "prisma migrate deploy"` present.
- `scripts/ensure-db.mjs`: **`PASS`** — Refuses `prisma db push --accept-data-loss` (uses non-destructive `prisma migrate diff --from-empty` strictly for missing/0-byte non-production SQLite dev DBs).
- `scripts/restore-db.sh` (line 12): **`FAIL`** — **Still executes `bunx prisma db push --accept-data-loss 2>&1 | tail -3`**.
- `scripts/zero-downtime-update.sh` (line 65) & `scripts/zero-downtime-update.ps1` (line 62): **`FAIL`** — **Still execute `npx prisma db push`** during automated updates (risky on SQLite with partial unique indexes and raw SQL triggers).
- `README.md` (line 330): **`PARTIAL`** — Still mentions `bunx prisma db push` in a command cheat sheet.

---

## 5. Testing and Quality Assurance

| Test Group | Command / Suite | Total | Passed | Failed | Skipped | Not Run | Date | Status / Evidence |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **Domain Unit Tests** | `npx tsx --test src/lib/domain/production-support.test.ts` | 8 | 8 | 0 | 0 | 0 | 2026-12-23 | `PASS` (verified in session test run) |
| **Validation Unit Tests** | `npx tsx --test src/lib/validation/production-support.test.ts` | 5 | 5 | 0 | 0 | 0 | 2026-12-23 | `PASS` (verified in session test run) |
| **Isolated Go-Live Integration Suite** (migration chain, partial index, triggers, company matching, atomic acceptance, AuditLog rollback, QC gate, currency isolation, XSS, CSV formula injection) | `npx tsx --test scripts/test-production-crm-golive.ts` | 6 | 6 | 0 | 0 | 0 | 2026-12-23 | `PASS` (isolated `/tmp/neeleh-crm-golive-*` SQLite DBs) |
| **Phase 1 Migration/Backfill Suite** | `scripts/test-production-crm-phase1.ts` (2 tests defined) | 2 | — | — | — | 2 | — | `NOT VERIFIED` (not executed in current turns) |
| **Phase 1.1 Uniqueness Suite** | `scripts/test-production-crm-phase1-1.ts` (3 tests defined) | 3 | — | — | — | 3 | — | `NOT VERIFIED` (not executed in current turns) |
| **API / HTTP Endpoint Smoke Checks** | Read-only `curl` on `127.0.0.1:3000` (9 paths) | 9 | 9 | 0 | 0 | 0 | 2026-12-24 | `PASS` (7 public/legal routes → 200; 2 dashboard routes → 307 redirect to login). Authenticated CRUD API suite not re-run. |
| **Auth Login/Session Smoke Check** | `POST /api/auth/login/`, `GET /api/auth/me/`, `GET /dashboard/production-support/`, `POST /api/auth/logout/` | 4 | 4 | 0 | 0 | 0 | 2026-12-23 | `PASS` (verified in prior turn on local dev DB) |
| **End-to-End Browser Tests (Playwright/etc.)** | None executed | — | — | — | — | All | — | `NOT VERIFIED` |
| **Customer Data Isolation Tests** | N/A (external portal disabled; no `User.companyId`) | — | — | — | — | All | — | `BLOCKED` (prerequisite not built) |
| **EN/FA Localization & RTL/Mobile QA** | Manual browser inspection | — | — | — | — | All | — | `NOT VERIFIED` |
| **Academy & Office Regression Tests** | Full automated regression | — | — | — | — | All | — | `NOT VERIFIED` (local DB schema isolation verified; `/` returns 200) |
| **Production Build** | `compile_applet` (`bun run build` / `scripts/build-standalone.mjs`) | 1 | 1 | 0 | 0 | 0 | 2026-12-24 | `PASS` (`.next/standalone/server.js` built cleanly) |
| **ESLint** | `lint_applet` (`eslint .`) | 1 | 1 | 0 | 0 | 0 | 2026-12-24 | `PASS` (0 errors; 5 pre-existing warnings in unrelated components) |
| **Performance / Load Tests** | None executed | — | — | — | — | All | — | `NOT VERIFIED` |

*(No test results invented. Total executed & passed automated `node:test` assertions in verified session log: **19/19**.)*

---

## 6. Security Audit and Strix

### Strix Penetration Testing
- **Status: `NOT VERIFIED`**
- Strix is **not installed** (`which strix` → `STRIX_NOT_INSTALLED`) and was **not executed** against this workspace, staging, or production.
- Version, target, scan mode, model provider, date, budget, findings, verified vulnerabilities, and false positives: **N/A — not executed**.

### Application Security Control Review (Static & Code-Evidence Basis Only)

| Control Area | Status | Evidence & Remaining Risks |
| :--- | :--- | :--- |
| **Authentication** | `PASS` | `scrypt` password hashing with random salt + `timingSafeEqual`; DB-backed HMAC-signed session tokens (`httpOnly`, `sameSite=none` + `secure` + `partitioned` on HTTPS/run.app). **Risk:** Historical `db/custom.db` exposure requires rotation. |
| **Authorization (RBAC)** | `PASS` | Server-side `hasProductionAccess()` checks across dashboard pages and API routes using 10 granular `production.*` permissions; `STUDENT` accounts blocked from assignments. |
| **IDOR** | `PARTIAL` | Internal CRM routes restrict access by role/permission; task/deliverable/QC routes scope queries by `projectId`. External client portal is disabled because `User.companyId` isolation does not yet exist. |
| **API Security & Validation** | `PASS` | Zod validation on all Phase 2 routes; state transitions validated server-side; direct `PATCH` to `ACCEPTED`/`VOIDED` and `DELETE` of `SENT`/`ACCEPTED` blocked. |
| **SQL Injection** | `PASS` | Prisma parameterized queries across all CRM API routes. Only `src/lib/production-support-schema.ts` uses `$queryRawUnsafe`/`$executeRawUnsafe` (hardcoded schema DDL strings, no user input interpolated). |
| **XSS** | `PASS` | Zero `dangerouslySetInnerHTML` / `innerHTML` / `eval(` in Production Support files. Printable HTML sheets escape all interpolated DB fields via `escapeHtml()` and set strict CSP (`default-src 'none'`). |
| **CSRF** | `PARTIAL` | Uses `SameSite=Lax` (HTTP) / `SameSite=None; Secure; Partitioned` (HTTPS iframe) cookies + JSON `Content-Type` APIs. No explicit synchronizer CSRF token middleware inspected (`NOT VERIFIED` against cross-origin POST forms). |
| **SSRF** | `PASS` / `PARTIAL` | `CRM_WEBHOOK_URL` documented as HTTPS-only (`src/lib/security.ts`); intake `companyWebsite` rejects non-HTTP(S) schemes (`javascript:`, `data:`). Full private-IP egress block on webhooks not re-audited. |
| **Privilege Escalation** | `PASS` / `NOT VERIFIED` | `STUDENT` rejected from CRM permissions/assignments. Full dynamic pen-test not performed (`NOT VERIFIED`). |
| **Sensitive Data Exposure** | `FAIL` (Historical) / `PASS` (Runtime) | No secret values exposed in runtime responses or current `.env`; CSV formula injection neutralized (`neutralizeCsvCell`). Historical public repo DB exposure remains **unremediated/unverified**. |
| **Customer Isolation** | `BLOCKED` | No external customer accounts exist; client portal intentionally disabled until `companyId` scoping is built and pen-tested. |
| **Rate Limiting** | `PASS` | `checkSlidingRateLimit()` active on `/api/auth/login/` (6/min, 12/10m per IP; 8/10m per phone) and `/api/production-support/requests/` (4/min, 12/10m per IP) + honeypot `websiteTrap` + optional Turnstile. In-memory limiter resets on restart (multi-instance caveat). |
| **Security Headers** | `PASS` (Configured) / `NOT VERIFIED` (Live) | `next.config.ts` sets `X-Content-Type-Options: nosniff`, `X-DNS-Prefetch-Control: off`, `Referrer-Policy`, `Permissions-Policy`, sandbox CSP on `/uploads/*`, and `Content-Security-Policy-Report-Only` globally. **Recommendation:** Enforce CSP (move off Report-Only) after verifying no breakage. |
| **Secrets Management** | `PARTIAL` | `auth.ts` avoids hardcoded secrets (`SESSION_SECRET` or `db/.session_secret` 0600). **Outstanding:** `scripts/restore-db.sh` and `scripts/seed.ts` still reference a hardcoded dev default password string; clean up both. |

> **Important:** Automated tests passing does **not** prove the platform is free of vulnerabilities. Independent security testing (e.g., Strix or third-party pen-test) is required prior to handling confidential client data.

---

## 7. Infrastructure and Deployment

### Current Inspected Container (Development / Preview Only)
- **OS / Kernel:** `Linux localhost 4.19.0-gvisor x86_64 GNU/Linux` (sandboxed container, not production VPS)
- **Next.js:** `16.5.1` (declared `^16.1.1`)
- **Node.js / Bun:** Node `v22.24.0` / Bun `1.4.5`
- **Prisma:** Declared `^6.11.1` (generated client v6.19.3 noted in earlier CLI output)
- **Listening Ports (dev container):** `0.0.0.0:3000` (`next-server`), `0.0.0.0:8080` (`nginx`), `*:8000` (`control-plane-api`).
- **Reverse Proxy Config in Repo:** `Caddyfile` exists (`:81` proxying to `localhost:3000`); `next.config.ts` configures `output: "standalone"` and `trailingSlash: true`.
- **Environment Configuration (`.env`):** Only `DATABASE_URL` and `NEXT_PUBLIC_SITE_URL` set. Missing optional/production vars: `SESSION_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `PRODUCTION_NOTIFY_EMAIL`, `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `SETTINGS_ENCRYPTION_KEY`, `CRM_WEBHOOK_URL`.
- **Database Engine:** SQLite `3.40.1` (`db/custom.db`).
- **Build Guard Fix Verified:** `scripts/build-standalone.mjs` checks and runs `prisma generate` before `next build` if `@prisma/client` lacks `productionProject`. `scripts/ensure-db.mjs` safely auto-bootstraps missing/0-byte SQLite DBs strictly in non-production environments.

### Production VPS Infrastructure Status
| Component | Status | Notes |
| :--- | :--- | :--- |
| Hosting provider, OS, live Node/Bun version | `NOT VERIFIED` | No remote VPS access from this container. |
| Caddy / Nginx reverse proxy & service manager | `NOT VERIFIED` | No remote access. |
| Application service status & listening ports | `NOT VERIFIED` | No remote access. |
| Cloudflare configuration & SSL/TLS | `NOT VERIFIED` | No remote access. |
| Production env completeness | `NOT VERIFIED` | No remote access. |
| Automated backup system & off-site copies | `NOT VERIFIED` | `scripts/backup-db.sh` exists (copies `.db`/`.wal`/`.shm`, retains 14 copies, checks SQLite header), but does not run `sqlite3 PRAGMA integrity_check` or off-site encrypted sync. |
| Log monitoring & error monitoring (Sentry/etc.) | `NOT VERIFIED` | Console logging only observed in API routes; no external APM/alerting configured in repo. |
| **Previous Cloudflare 502 Incident** | `NOT VERIFIED` | Cannot inspect live Cloudflare/VPS logs or perform external health checks from this isolated container. |

---

## 8. Legal, Privacy and International Business Readiness

### Implemented Website Disclosures (Self-Drafted, Version `v1.1`, `2026-12-20`)
- Standalone bilingual routes live locally (HTTP 200): `/en/office/legal/terms/`, `/fa/office/legal/terms/`, `/en/office/legal/privacy/`, `/fa/office/legal/privacy/`, plus `/en/office/legal/data-handling/` and `/fa/office/legal/data-handling/`.
- Explicitly separated from Neeleh Academy terms/enrollment policies.
- Discloses operator baseline transparently: *"Neeleh Architecture Office (Founder-led practice, Damghan, Semnan Province, Iran)"* — no fabricated foreign office, shell registration, or ISO/SOC2/GDPR certification claims.
- Explicitly flags itself as non-legal-advice operational standards requiring executed written agreements (`MSA`/`SOW`, `NDA`, `DPA`) reviewed by counsel.

### Unresolved Legal, Privacy & Financial Blockers (`BLOCKED`)
All 6 items in `LEGAL_PENDING_CONFIRMATION` (`src/config/legal-framework.ts`) remain **unconfirmed / unreviewed by external legal counsel**:
1. **Registered Legal Entity Name:** Pending confirmation (sole proprietorship vs. registered company).
2. **Commercial / Tax Registration ID:** Pending confirmation (none fabricated).
3. **Official Postal / Service Address:** Currently discloses city/province only (Damghan, Semnan Province, Iran).
4. **Dedicated Legal & Privacy Contact Email / DPO Determination:** Currently routes through general `/contact/`.
5. **Hosting Provider, Server Region, Backup Storage Location & SMTP Relay DPA:** Pending deployment verification.
6. **Governing Law, Arbitration Seat, Cross-Border Data Transfer Mechanism & Sanctions/Export-Control Counsel:** Pending external professional review.
7. **Permitted International Payment & Settlement Route:** Unresolved — no online gateway active; cross-border banking/invoicing eligibility must be verified lawfully before accepting international payments.
8. **Legally Reviewed Contract Templates:** No executed/counsel-approved `MSA`, `SOW`, `Mutual NDA`, or `DPA` templates exist in the repository.

---

## 9. Commercial Launch Readiness

| Commercial Asset | Status | Detail |
| :--- | :--- | :--- |
| **Service Catalog** | `PASS` | 4 clear B2B service lines defined in EN & FA (`Project Recovery`, `BIM & CAD Documentation`, `Production Overflow`, `Monthly Studio Support`). |
| **Pricing Framework** | `PARTIAL` | Intake captures budget bands (`UNDER_1500` to `15000_PLUS`, `TO_BE_SCOPED`); proposals support arbitrary currency (`USD`, `EUR`, `GBP`, `IRR`). No standardized rate card or minimum assessment fee sheet verified. |
| **Assessment Process** | `PASS` | 6-step documented workflow + CRM feasibility/compliance review stages + printable `assessment` HTML sheet. |
| **Proposal Template** | `PARTIAL` | Branded printable HTML proposal sheet (`proposals/[id]/document?type=proposal`) exists; requires verified legal entity/tax/payment footer and counsel-approved commercial terms before external binding use. |
| **Contract Template (MSA/SOW)** | `FAIL` | Missing counsel-reviewed downloadable/signable MSA & SOW templates. |
| **NDA Template** | `FAIL` | Missing counsel-reviewed Mutual NDA template (mandatory before receiving confidential drawings). |
| **Company Profile** | `PARTIAL` | Public landing & About copy present; no verified downloadable B2B PDF capability deck found in `public/`. |
| **Portfolio & Case Studies** | `PARTIAL` | Office portfolio routes exist in app (`/portfolio`), but B2B Production Support–specific case studies with written client publication permission are not verified. |
| **Client Onboarding** | `PARTIAL` | Internal CRM onboarding stages exist; external portal and secure file transfer channel are not provisioned. |
| **Project Execution Workflow** | `PASS` | `ProductionProject` → `ProductionTask` → `ProductionDeliverable` → `ProductionQcReview` workflow implemented server-side. |
| **Quality Control Checklist** | `PASS` / `PARTIAL` | `ProductionQcReview` stores structured `checklistJson` and blocks delivery until required deliverables are `APPROVED`; standardized discipline-specific Revit/AutoCAD QA checklist PDF/template not verified in repo. |
| **Delivery Report** | `PASS` | Printable HTML delivery sheet (`proposals/[id]/document?type=delivery`) renders deliverable revisions & QC status table. |
| **Customer Communication** | `BLOCKED` | 7 EN/FA templates ready; **SMTP unconfigured** so outbound email cannot send from app yet. |
| **CRM Lead Tracking** | `PASS` | Multi-contact companies, duplicate/ambiguous matching, 8-stage pipeline, follow-up dates, notes, activity timeline, and audit trail implemented. |

**Can the business accept and fulfill its first legitimate B2B order today?**  
**No for international paid contracts** (blocked by legal/sanctions/payment/entity/NDA/SMTP requirements). **Yes for a non-confidential internal pilot or scoping review** once P0 security items are closed.

---

## 10. Final Go-Live Checklist (P0 / P1 / P2)

### P0 — Must Be Resolved Before Commercial Launch
| # | Description | Status | Evidence | Required Action | Owner | Blocks Launch? |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| P0-1 | Rotate all exposed passwords & `SESSION_SECRET`; purge active `Session` rows | `FAIL` / `BLOCKED` | `db/custom.db` in 19 historical public Git commits (prior audit) | Rotate passwords, generate new 256-bit `SESSION_SECRET`, truncate `Session` table on production, assess privacy notice obligations. | Owner | **YES** |
| P0-2 | Remove hardcoded password references & `prisma db push --accept-data-loss` from operational scripts | `FAIL` | `scripts/restore-db.sh:12,27,35,49`, `scripts/zero-downtime-update.sh:65`, `scripts/zero-downtime-update.ps1:62`, `scripts/seed.ts:12`, `README.md:330` | Replace `db push` with versioned migration steps; remove hardcoded credentials from `restore-db.sh` and `seed.ts` fallback. | Engineering | **YES** |
| P0-3 | Establish verified Git commit/branch parity & inspect production VPS | `NOT VERIFIED` | No `.git` in snapshot; no VPS access | Commit & push reviewed code to feature branch, verify exact deployed commit, resolve/confirm Cloudflare 502 status, verify TLS/headers. | Owner + DevOps | **YES** |
| P0-4 | Production DB backup, integrity check, restore rehearsal & migration | `NOT VERIFIED` | Prod DB not inspected | Take cold/WAL-safe backup, verify SHA-256 + `PRAGMA integrity_check`, rehearse restore & 7 SQL migrations on copy first. | Owner + DevOps | **YES** |
| P0-5 | Legal entity, tax ID, address, governing law, sanctions & payment route clearance | `BLOCKED` | `LEGAL_PENDING_CONFIRMATION` (6 open items) | Engage qualified legal/tax counsel; confirm contracting entity, sanctions eligibility, permitted settlement channel, and sign MSA/SOW/NDA/DPA templates. | Owner + Counsel | **YES** |
| P0-6 | Configure verified SMTP relay (SPF/DKIM/DMARC) | `BLOCKED` | `.env` has no `SMTP_*` variables | Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `PRODUCTION_NOTIFY_EMAIL` and verify real send test. | Owner + DevOps | **YES** |
| P0-7 | Decide public Git history scrubbing | `BLOCKED` | 19 historical commits hold `db/custom.db` | Schedule maintenance window for `git-filter-repo` (or make repo private + rotate everything). | Owner | **YES** |

### P1 — Must Be Resolved Before Confidential Project Files Are Accepted
| # | Description | Status | Evidence | Required Action | Owner | Blocks Launch? |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| P1-1 | Execute independent security testing (Strix or third-party pen-test) | `NOT VERIFIED` | `STRIX_NOT_INSTALLED` | Run authorized scan against staging; remediate Critical/High findings. | Security | Confidential files |
| P1-2 | Provision private encrypted object storage + malware scanning + signed URLs | `BLOCKED` | `storageProvider = "DISABLED_INTERIM_TRANSFER"` | Configure non-public bucket, encryption at rest, AV scan, hosting region/DPA verification, retention/deletion jobs. | DevOps + Legal | Confidential files |
| P1-3 | Executed Mutual NDA + DPA workflow per client | `BLOCKED` | No templates in repo | Execute signed NDA/DPA before authorizing interim external file transfer. | Owner + Counsel | Confidential files |
| P1-4 | External client portal tenant isolation (if portal is later enabled) | `BLOCKED` | `User` lacks `companyId` | Add `companyId` auth middleware, strip `internalNotes`/`INTERNAL` comms, enforce `clientVisible`, run cross-tenant tests. | Engineering | Portal launch |
| P1-5 | Off-site encrypted backups & `PRAGMA integrity_check` automation | `PARTIAL` | `scripts/backup-db.sh` copies locally only | Add SQLite integrity check post-backup + encrypted off-site sync + monthly restore drill. | DevOps | Confidential files |

### P2 — Recommended Post-Launch Improvements
| # | Description | Status | Evidence | Required Action | Owner | Blocks Launch? |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| P2-1 | Move `Content-Security-Policy-Report-Only` to enforced CSP | `PARTIAL` | `next.config.ts:60` | Collect violation reports, then switch to enforcing header. | Engineering | No |
| P2-2 | Add external error/uptime monitoring & alerting | `NOT VERIFIED` | Console logging only | Add uptime probe on `/en/office/production-support/` + structured error alerts. | DevOps | No |
| P2-3 | Run full Playwright E2E, RTL/mobile visual QA & Phase 1/1.1 standalone suites | `NOT VERIFIED` | Suites exist on disk, not all run | Integrate CI pipeline covering all unit/integration/E2E suites. | QA / Engineering | No |
| P2-4 | Replace in-memory rate limiter with Redis/shared store if horizontally scaling | `PARTIAL` | `src/lib/security.ts` | Back rate limits with shared store before multi-instance deployment. | Engineering | No |
| P2-5 | Server-side PDF renderer, standardized rate card PDF & B2B capability deck | `PARTIAL` | Printable HTML only | Produce polished B2B PDF kit once legal details are confirmed. | Owner + Design | No |
| P2-6 | Align `_prisma_migrations` baseline tracking on SQLite DBs | `PARTIAL` | Local DB has no `_prisma_migrations` table | Baseline with `prisma migrate resolve --applied` when ready. | Engineering | No |
| P2-7 | Fix 5 pre-existing ESLint warnings in unrelated Academy/sandbox components | `PARTIAL` | `lint_applet` output | Clean unused `eslint-disable` directives and `window.location.assign`. | Engineering | No |

---

## 11. Production Deployment Runbook (SQLite `db/custom.db` — Do NOT Execute Without Approval & Verified Backup)

> **Engine Notice:** Production is documented as **SQLite** (`db/custom.db`). Do **NOT** apply these commands to PostgreSQL — SQLite partial unique indexes, `PRAGMA` checks, and `BEGIN ... SELECT RAISE(ABORT, ...)` triggers are SQLite-specific.

### 1. Pre-Conditions
- Verified Git commit hash pushed to release branch (reconcile `.git` first; do not deploy from an unversioned snapshot).
- P0-1, P0-2, P0-5, and P0-6 signed off.
- Maintenance window communicated; write traffic drained or paused cleanly.

### 2. Pre-Migration Backup & Integrity Verification
```bash
# 1. Take timestamped backup (also verify -wal / -shm if present)
bash scripts/backup-db.sh
BACKUP_FILE="$(ls -1t db/backups/custom-*.db | head -n 1)"

# 2. Compute checksum & verify backup integrity
sha256sum "$BACKUP_FILE" | tee "${BACKUP_FILE}.sha256"
sqlite3 "$BACKUP_FILE" "PRAGMA integrity_check; PRAGMA foreign_key_check;"

# 3. Restore rehearsal on an isolated copy (MUST pass before touching prod!)
cp "$BACKUP_FILE" /tmp/neeleh-rehearsal.db
```

### 3. Rehearse & Apply Additive SQL Migrations (Strict Chronological Order)
Check which tables/columns already exist first and skip any migration already applied:
```bash
# Rehearse against /tmp/neeleh-rehearsal.db first, then repeat against db/custom.db once approved:
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261219093000_add_production_support/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261220000000_add_production_intake_fields/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261222120000_phase1a_crm_foundation/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261222120100_phase1b_crm_integrity_constraints/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261222120200_phase1_1_one_accepted_proposal/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261222140000_phase2_golive_crm_ops/migration.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/migrations/20261222140100_proposal_revision_triggers/migration.sql

# Optional dry-run backfill check for pre-Phase-1 leads/requests (never auto-merges ambiguous names)
npx tsx scripts/backfill-production-crm-phase1.ts --db file:./db/custom.db --dry-run
```

### 4. Post-Migration Database Integrity Verification
```bash
sqlite3 db/custom.db "PRAGMA integrity_check; PRAGMA foreign_key_check;"
sqlite3 db/custom.db "SELECT name, partial, \"unique\" FROM pragma_index_list('ProductionProposal') WHERE name='ProductionProposal_one_accepted_per_request';"
sqlite3 db/custom.db "SELECT name FROM sqlite_master WHERE type='trigger' AND tbl_name='ProductionProposalRevision' ORDER BY name;"
# Confirm row counts for User, Course, Registration, Lead match pre-migration snapshot.
```

### 5. Application Build & Zero-Downtime Deployment Commands
```bash
# NEVER run prisma db push --accept-data-loss
bun install --frozen-lockfile   # or npm ci if package-lock.json is used
npx prisma generate
npm run build                   # executes scripts/build-standalone.mjs -> .next/standalone/server.js
# Trigger supervisor reload or service manager restart per live VPS setup
```

### 6. Health Checks & Smoke Tests
- `GET /` → HTTP 200
- `GET /en/office/production-support/` → HTTP 200
- `GET /fa/office/production-support/` → HTTP 200
- `GET /en/office/legal/terms/` and `/en/office/legal/privacy/` → HTTP 200
- `GET /dashboard/production-support/` (unauthenticated) → HTTP 307 redirect to `/login`
- Authenticated admin login → verify `GET /dashboard/production-support/readiness/`, companies, pipeline, projects, and verify SMTP test send if configured.
- Submit one synthetic test intake (using `@example.test`, archived afterward) and confirm DB record + `AuditLog`.
- Confirm Cloudflare returns 200 (no 502) and SSL/TLS is valid.

### 7. Rollback Commands
```bash
# 1. Stop application service cleanly
# 2. Preserve failed DB for forensic inspection
mv db/custom.db "db/custom.db.failed-$(date -u +%Y%m%dT%H%M%SZ)"
rm -f db/custom.db-wal db/custom.db-shm
# 3. Restore verified backup (verify checksum first!)
sha256sum -c "${BACKUP_FILE}.sha256"
cp "$BACKUP_FILE" db/custom.db
sqlite3 db/custom.db "PRAGMA integrity_check;"
# 4. Redeploy previous verified Git commit, run npx prisma generate, rebuild, restart
```

---

## 12. First 30-Day Business Activation Plan (Post-P0 Clearance Only)

> **Compliance Guardrail:** Do **not** launch outreach for paid cross-border engagements until P0 legal, sanctions, entity identity, and permitted payment-route checks are completed by qualified counsel. Keep messaging strictly honest about the founder-led Damghan, Iran operating base and project-based specialist support — never imply foreign registration or unverified certifications.

### Target Customer Profile & Prioritized Markets
- **Target Profile:** Small-to-mid-sized architectural, interior, and BIM studios (5–40 staff) experiencing documentation bottlenecks, delayed permit/tender packages, or partial team handoffs.
- **Prioritized Markets (subject to legal/sanctions clearance):**
  1. **Persian-speaking market** (immediate launch readiness once legal/invoicing confirmed — Iran-based studios, diaspora-connected practices where lawful).
  2. **Regional / international markets** (only where sanctions, export controls, banking, and client-side procurement policies expressly permit engaging an Iran-based studio).

### Initial Service Pricing & First Paid Assessment Offer
*(Indicative scoping structure only — owner must finalize final rates after cost/tax/payment-route review; do not advertise unverified guarantees.)*
- **Entry Offer — Fixed-Fee Technical Package Audit / Recovery Assessment:** Scope audit of existing Revit/Archicad/AutoCAD files (sheet inventory, standards gaps, risk list, recovery plan). Delivered via the app's `assessment` sheet + written scope proposal. (Priced to match `UNDER_1500` band once owner confirms exact fee & currency.)
- **Core Project Packages:** `Project Recovery`, `BIM & CAD Documentation`, `Production Overflow` (milestone-based, `1500_5000` / `5000_15000` indicative bands).
- **Recurring Capacity:** `Monthly Studio Support` (fixed written hour allocation, billed offline per agreed schedule).

### 30-Day Execution Cadence & Capacity Limits
- **Delivery Capacity Limit (MVP):** Founder-led capacity — **maximum 1–2 concurrent active production packages** (plus 1 assessment slot) until project-based specialist QA workflows are proven on real deliveries.
- **Days 1–7 (Foundation & First 30 Prospects):** Build a researched list of **30 qualified B2B prospects** (15 Persian-speaking, 15 eligible international studios showing active hiring for Revit/BIM drafters or tight tender activity). Finalize capability deck, NDA/MSA/SOW, and rate card. Log all 30 leads inside CRM (`NEW_LEAD` stage) with corporate domains (never auto-merge free email accounts).
- **Days 8–14 (Personalized Outreach Sequence):**
  - *Touch 1 (Email / LinkedIn message):* Specific observation about studio's project type + founder-led BIM/CAD overflow & recovery value proposition + transparent base & non-binding scoping offer.
  - *Touch 2 (Day +4, Email):* Short follow-up offering a 20-minute technical feasibility call (`DISCOVERY_CALL` template).
  - *Touch 3 (Day +10, LinkedIn/Email):* Case-study/sample-sheet link (only with approved portfolio assets) + clean opt-out line.
- **Days 15–21 (Qualification & Proposals):** Qualify via software version, LOD standard, deadline, legal eligibility, and budget band. Move qualified leads → `DISCOVERY` → `PROPOSAL`, issue versioned proposals via CRM (preserving immutable revisions). Execute Mutual NDA before receiving any client CAD/BIM package.
- **Days 22–30 (First Pilot Close & Controlled Execution):** Close 1 paid assessment or small recovery pilot via `acceptProposalAtomically()`. Track tasks, deliverables, QC checklist, and offline payment milestones (currency-isolated).

### KPIs (First 30 Days)
- Qualified prospects logged in CRM: **30**
- Outreach reply rate: **≥ 15%** (target 4–5 replies)
- Discovery calls completed: **3–5**
- Proposals issued (`SENT`): **2–3**
- First paid assessment / pilot closed (`WON`): **1** (within safe founder capacity)
- On-time QC-passed deliverable rate: **100%** (zero unapproved required deliverables released)
- Security/privacy incidents: **0**

---

## 13. Final Decision: **NO-GO** (Commercial Launch) · **CONDITIONAL READY** (Internal Staging Only)

- **Commercial Paid International Launch:** **`NO-GO`** — Critical P0 security exposure remediation, operational script cleanup (`restore-db.sh` / `zero-downtime-update.*`), live VPS/Cloudflare verification, SMTP setup, legal/entity/sanctions clearance, NDA/MSA/SOW templates, and permitted payment-route verification remain unresolved.
- **Internal Staging / Non-Confidential CRM Pilot:** **`CONDITIONAL GO`** — The engineering core is built, compiles cleanly, passes ESLint (0 errors), passes 19/19 isolated domain/validation/SQLite tests, and runs cleanly locally with working RBAC, atomic proposal acceptance, immutable revisions, partial unique index, and QC delivery gate. Proceed to staging only after completing P0-1, P0-2, and P0-4.

---

## Actions Requiring Direct Owner Involvement Only

1. **Rotate all credentials immediately:** Change passwords for all accounts that existed in the historical public `db/custom.db` snapshot (19 commits), rotate `SESSION_SECRET` to a new random 256-bit value, and purge all active `Session` rows in production.
2. **Decide on public GitHub history cleanup:** Authorize whether to make the repo private and/or schedule a maintenance window to scrub `db/custom.db` from Git history (`git-filter-repo`), and assess whether privacy notification is required for the 4 historical Academy `Lead` / 3 `Registration` records.
3. **Complete legal, tax, sanctions, and payment sign-off:** Confirm registered legal entity name, commercial/tax registration ID, official postal address, dedicated privacy contact email, governing law/arbitration seat, sanctions/export-control eligibility, and permitted cross-border payment route; approve formal `MSA`/`SOW`, `Mutual NDA`, and `DPA` templates via qualified counsel.
4. **Provide production infrastructure access & credentials:** Verify live VPS state, resolve/confirm the prior Cloudflare 502 incident, confirm exact hosting/backup regions, and supply production `SMTP_*` relay credentials (with SPF/DKIM/DMARC).
5. **Approve production migration & cutover window:** Authorize final rehearsal and execution of the 7 additive SQL migrations on live `db/custom.db` only after verified backup + restore test.
6. **Keep high-risk features disabled until approved:** Keep confidential file uploads, external client portal, and automated online payment collection disabled until P1 storage/AV/DPA and tenant-isolation prerequisites are funded and signed off.
7. **Approve commercial launch assets:** Set final service pricing/minimum assessment fee, approve portfolio case studies with written client permission, and authorize outreach target markets.
