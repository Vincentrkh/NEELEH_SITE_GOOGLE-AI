# Production VPS Read-Only Verification Checklist

**Current Status:** **`NOT VERIFIED`** — Authorized SSH credentials and VPS access are unavailable in this environment. No production server, database, DNS, or Cloudflare setting was accessed, modified, restarted, or deployed.

Run **only** these read-only inspection commands once authorized SSH access is available. Capture output privately (never paste `.env` values or secrets into public chats/tickets).

---

## Read-Only Inspection Commands

| # | Check Item | Read-Only Command | Expected Evidence | Status |
|---|---|---|---|---|
| 1 | Ubuntu / OS version | `lsb_release -a && uname -a` | Supported LTS kernel/OS | `NOT VERIFIED` |
| 2 | Next.js version | `node -p "require('./node_modules/next/package.json').version"` | Matches verified build (`16.x`) | `NOT VERIFIED` |
| 3 | Node / Bun versions | `node -v; bun -v 2>/dev/null \|\| true` | Supported LTS versions | `NOT VERIFIED` |
| 4 | App service / process manager | `systemctl list-units '*neeleh*' --no-pager; pm2 list 2>/dev/null \|\| true; ps aux \| grep -E 'next|prod-server' \| grep -v grep` | Active managed process, no crash-loops | `NOT VERIFIED` |
| 5 | Caddy / reverse proxy config | `systemctl status caddy --no-pager; caddy version; caddy validate --config /etc/caddy/Caddyfile` | Valid config routing to app port, zero syntax errors | `NOT VERIFIED` |
| 6 | Listening ports | `ss -tulpn` | App port (`3000`) bound to `127.0.0.1` only; only `80`/`443` public | `NOT VERIFIED` |
| 7 | Cloudflare & DNS | Verify externally via Cloudflare dashboard (Proxy mode, SSL Full Strict, WAF/Rate-Limit rules) | Full (Strict) TLS, origin locked to Cloudflare IPs | `NOT VERIFIED` |
| 8 | SSL / TLS certificate | `echo \| openssl s_client -servername neeleh.com -connect neeleh.com:443 2>/dev/null \| openssl x509 -noout -dates -issuer` | Valid, unexpired cert matching domain | `NOT VERIFIED` |
| 9 | Environment variables (keys ONLY — never values!) | `cut -d= -f1 .env \| sort` and `stat -c '%a %U:%G %n' .env` | Mode `600`; confirms `DATABASE_URL`, `SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`, `SMTP_*` keys present | `NOT VERIFIED` |
| 10 | Database engine & version | `grep '^DATABASE_URL=' .env \| sed 's/:[^@]*@/:***@/'` and `sqlite3 --version` (if SQLite) | Confirms SQLite vs PostgreSQL definitively; checks SQLite ≥ 3.8.0 (partial indexes) | `NOT VERIFIED` |
| 11 | Disk, memory & swap | `df -h && free -h && swapon --show` | Adequate free disk for backups/builds and RAM headroom | `NOT VERIFIED` |
| 12 | Backup configuration | `crontab -l; ls -lh db/backups/ 2>/dev/null; find /var/backups -maxdepth 2 2>/dev/null` | Scheduled off-box encrypted backups + recent successful restore test | `NOT VERIFIED` |
| 13 | Logging & retention | `journalctl -u caddy -n 50 --no-pager; journalctl -u neeleh -n 50 --no-pager` | Structured logs, logrotate active, no secret leakage | `NOT VERIFIED` |
| 14 | Prior 502 incident root cause | `journalctl -u caddy --since "14 days ago" --no-pager \| grep -iE '502\|bad gateway\|connection refused\|oom' \| tail -n 50` and `dmesg -T \| grep -i oom \| tail -n 20` | Confirmed cause (e.g., OOM kill, port mismatch, restart race) and verified fix | `NOT VERIFIED` |
| 15 | Git commit & clean working tree | `git rev-parse HEAD && git status -s` | Matches approved release commit; no untracked secrets or `.db` tracked | `NOT VERIFIED` |
| 16 | Database integrity & migration state | Run read-only Python check on a **copy** in `/tmp` (never lock live DB unnecessarily) | `integrity_check=ok`, `foreign_key_check=[]`, `_prisma_migrations` state documented | `NOT VERIFIED` |
