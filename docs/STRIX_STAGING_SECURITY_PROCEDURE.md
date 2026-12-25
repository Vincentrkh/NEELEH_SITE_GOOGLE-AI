# Strix Staging Security Testing Procedure

**Current Strix Status:** **`NOT VERIFIED`** — Strix is **not installed** in this development environment (`which strix` returned empty) and has **not been executed**. Do **not** claim independent penetration testing has passed until Strix runs against an approved isolated staging target and its findings are remediated.

> **STRICT AUTHORIZATION RULE:** **NEVER** run Strix or any active scanner against live production `https://neeleh.com`. Scan **only** an isolated staging environment loaded with synthetic data and dummy SMTP (Mailpit).

---

## 1. Prerequisites

1. **Isolated Staging Environment** running the exact release candidate commit (`feature/production-support-go-live`):
   - Disposable SQLite copy containing **synthetic data only** (no real customer emails, names, phone numbers, or drawings).
   - Mailpit (or null SMTP) bound to loopback.
   - All optional webhooks (`CRM_WEBHOOK_URL`) and external payments disabled.
   - Separate `SESSION_SECRET` and test-only credentials for `ADMIN`, `EDITOR`, and `STUDENT` roles.
2. **Strix CLI / Container Runtime** installed on an authorized security-testing host (requires Python / Docker per upstream Strix docs and owner-supplied LLM API key if using Strix AI-assisted triage).
3. **Written Owner Authorization** specifying:
   - Exact staging base URL (e.g., `http://127.0.0.1:3001` or `https://staging-internal.example`).
   - Approved test window and rate limit cap.
   - Confirmation that production domains (`neeleh.com`) are explicitly **out of scope**.

---

## 2. Approved Staging Scan Scope

- **Public surface:** `/`, `/en/office/production-support/`, `/fa/office/production-support/`, `/en/office/legal/*`, `/fa/office/legal/*`, `POST /api/production-support/requests/`
- **Authentication & session:** `/login/`, `POST /api/auth/login/`, `POST /api/auth/logout/`, cookie attributes, session revocation
- **Production Support CRM API (authenticated RBAC matrix):**
  - Companies, Contacts, Leads, Requests, Notes, Proposals, Revisions, Accept, Void, Document HTML sheet (`CSP` + XSS escaping), Projects, Tasks, Deliverables, QC Reviews, Payments, Communications, CSV Export
- **Focus classes:** Auth/Session bypass, IDOR/horizontal & vertical privilege escalation (`STUDENT` → `ADMIN`), CSRF, stored/reflected XSS, SSRF (`CRM_WEBHOOK_URL`), SQL injection, CSV formula injection, rate-limit bypass, security headers, sensitive info disclosure, audit-log gaps.

---

## 3. Execution Steps (Run Only on Approved Staging Host)

```bash
# 1. Verify target is NOT production
echo "$STAGING_URL" | grep -qv "neeleh.com"

# 2. Verify Strix binary is installed
strix --version

# 3. Run Strix against isolated staging target (adjust flags to installed Strix version)
strix --target "$STAGING_URL" \
  --instruction "Test NEELEH Production Support CRM using synthetic credentials only. Focus on Auth, RBAC (STUDENT vs ADMIN), IDOR, CSRF, XSS on proposal documents, SSRF, SQLi, CSV formula injection, rate limiting, and headers. Do not target external domains." \
  --output ./strix-staging-report-$(date -u +%Y%m%d)
```

---

## 4. Triage & Release Gate

| Finding Severity | Release Gate Policy |
|---|---|
| **Critical** | **HARD STOP** — Must fix, add regression test, and re-verify on staging before launch. |
| **High** | **HARD STOP** — Must fix and re-verify (or formally mitigate with owner sign-off if non-exploitable). |
| **Medium** | Remediate prior to international commercial launch or schedule tracked fix with compensating control. |
| **Low / Informational** | Log in backlog and track for post-launch hardening. |

Preserve the raw Strix report offline (do **not** commit exploit payloads or session cookies to a public GitHub repository).
