# Public Repository Exposure Remediation & Credential Rotation Runbook

**Status:** `PARTIAL` / `BLOCKED` (Owner authorization required before rewriting public Git history, changing repository visibility, or rotating live production credentials.)  
**Repository:** `https://github.com/Vincentrkh/NEELEH_SITE_GOOGLE-AI.git` (currently **public**, `private: false`)  
**Verified Upstream `main` Commit (2026-12-24):** `02258e70b09fff4c75dc0579d8384cf84aeed426` (`chore(db): update seed sync hash`, pushed `2026-12-23T18:47:35Z`)

> **CRITICAL:** Removing `db/custom.db` from `HEAD` does **NOT** erase historical copies from Git history, GitHub caches, forks, search indexes, or third-party mirrors.

---

## 1. Verified Historical Exposure Summary

Checked read-only against GitHub API on `2026-12-24` (no secret values reproduced):

| Artifact | Historical Presence | Current `HEAD` (`02258e70b09f`) | Exposure Risk |
|---|---|---|---|
| `db/custom.db` | **20 commit events** (19 commits containing the DB snapshot through `33153d8dff1b`, removed in `6b0def408432` on `2026-12-02`) | **ABSENT** (only `db/.seed-sync-hash` exists) | **CRITICAL** — User records, emails, phone numbers, `scrypt` password hashes, active/old session tokens, Academy `Lead` and `Registration` records |
| `.env` | `0` commits found on exact path `.env` | **ABSENT** | Low (unverified if ever committed under another filename) |
| `db/.session_secret` | `0` commits found on exact path | **ABSENT** | Low (verify rotation on VPS anyway) |
| Hardcoded dev password in operational scripts | Previously present in `scripts/restore-db.sh`, `scripts/seed.ts`, `scripts/shots-final.sh`, `scripts/shots-en-prefix.sh` | **REMOVED on remediation branch** (still in public Git history until scrubbed) | **HIGH** — Any account still using the legacy default password is compromised |
| `prisma db push --accept-data-loss` | Previously in `scripts/restore-db.sh` and `src/lib/installer.ts` | **REMOVED on remediation branch** | Operational data-loss risk eliminated on branch |

**Note on `.gitignore`:** Hardened on this branch to exclude `.env`, `.env.*` (except `.env.example`), `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.db`, `*.db-wal`, `*.db-shm`, `*.db-journal`, `*.sqlite`, `*.sqlite3`, `*.bak`, `*.dump`, `*.sql.gz`, `db/.session_secret`, and `db/backups/`.

---

## 2. Potentially Affected Secrets & Records

Assume the following are exposed or at risk until rotated:

1. **All User/Admin Passwords** present in the historical `db/custom.db` snapshot — especially any account matching or derived from the legacy default seed password.
2. **All Session Records (`Session` table)** and **`SESSION_SECRET`** — revoke all sessions immediately.
3. **Academy `Lead` and `Registration` records** present in the historical snapshot — owner + legal counsel must evaluate privacy/breach notification obligations.
4. **External API / Integration Credentials** if ever stored in the `Setting` table or `.env` on the host:
   - `SETTINGS_ENCRYPTION_KEY`
   - `SMTP_PASS` / `SMTP_USER`
   - `GEMINI_API_KEY`
   - `GITHUB_UPDATE_TOKEN`
   - `UPDATE_WEBHOOK_SECRET`
   - `CRON_SECRET`
   - `TURNSTILE_SECRET_KEY`
   - `SMS_API_KEY`
   - `ZARINPAL_MERCHANT_ID`
   - `CHAMILO_API_KEY`
   - `TELEGRAM_BOT_TOKEN`
   - `CRM_WEBHOOK_URL` (verify no secret token in query string)

---

## 3. Credential Rotation & Session Revocation Runbook (Owner Executes on VPS)

> **Do NOT paste real secrets into chat, commits, or tickets.**

1. **Immediately rotate all account passwords** (admin, editors, staff, any test accounts present in production):
   - Use unique, 20+ character passwords stored in a password manager.
   - Disable or remove any unused legacy/demo accounts.
2. **Rotate `SESSION_SECRET`** in production `.env`:
   ```bash
   openssl rand -hex 32
   # Set SESSION_SECRET="<new-64-hex-chars>" in production .env (chmod 600 .env)
   # If db/.session_secret exists and SESSION_SECRET is now set, securely delete db/.session_secret
   ```
3. **Purge all active sessions** (after taking a verified backup):
   ```bash
   sqlite3 db/custom.db "DELETE FROM Session;"
   ```
4. **Rotate external API/provider keys** at each provider dashboard (GitHub PAT, Gemini, SMTP, Turnstile, SMS, payment, Telegram, Chamilo), then update production `.env`.
5. **Re-encrypt or clear stored secrets** in the `Setting` table if rotating `SETTINGS_ENCRYPTION_KEY`.
6. **Restart the application service** so the new `SESSION_SECRET` and env vars take effect, then verify old cookies return `401`.
7. **Inspect server & access logs** for anomalous logins, downloads, or unauthorized admin actions since `2026-11-25`.

---

## 4. `git-filter-repo` History Remediation Procedure (Requires Owner Authorization!)

> **DO NOT EXECUTE WITHOUT:** (a) owner authorization, (b) switching the repo to **private** first (recommended), and (c) notifying all collaborators that commit SHAs will change.

1. **Install `git-filter-repo`** locally (`pip install git-filter-repo` or OS package manager).
2. **Make the GitHub repository Private first** (Settings → Danger Zone → Change repository visibility) while rotating credentials.
3. **Create a fresh bare mirror clone** (never rewrite your only working copy):
   ```bash
   git clone --mirror https://github.com/Vincentrkh/NEELEH_SITE_GOOGLE-AI.git neeleh-mirror.git
   cd neeleh-mirror.git
   ```
4. **Back up the mirror** offline (`tar -czf ../neeleh-mirror-backup.tgz .`).
5. **Prepare replacement text file** (locally, never commit!) to scrub any historical literal passwords/tokens:
   ```text
   <LEGACY_PASSWORD_LITERAL>==>REDACTED_LEGACY_PASSWORD
   ```
6. **Run `git-filter-repo`** to strip database files, env files, backups, and literal secrets from ALL commits/refs:
   ```bash
   git filter-repo \
     --invert-paths \
     --path db/custom.db \
     --path db/custom.db-wal \
     --path db/custom.db-shm \
     --path db/.session_secret \
     --path-glob '*.db' \
     --path-glob '*.sqlite*' \
     --path-glob 'db/backups/*' \
     --path .env \
     --replace-text /path/to/replacements.txt
   ```
7. **Verify history is clean:**
   ```bash
   git log --all --full-history -- 'db/custom.db' '*.sqlite*' '.env'
   # Expected: zero output
   ```
8. **Only after owner sign-off**, force-push rewritten history:
   ```bash
   git push --force --all origin
   git push --force --tags origin
   ```
9. **Contact GitHub Support** (if the repo remains/was public) to purge unreachable cached objects/PR diffs containing sensitive data.
10. **Instruct all developers & VPS deploy scripts** to re-clone cleanly (do NOT merge old history back into rewritten history).
