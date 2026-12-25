#!/usr/bin/env bash
# Safely initialize or restore a NON-PRODUCTION local SQLite dev DB.
# NEVER run against production databases.
# Required environment variables:
#   ADMIN_PHONE, ADMIN_PASSWORD (>= 12 chars)
# Usage:
#   ADMIN_PHONE="..." ADMIN_PASSWORD="..." bash scripts/restore-db.sh [--confirm-wipe]
set -euo pipefail
cd "$(dirname "$0")/.."

if [ "${NODE_ENV:-development}" = "production" ]; then
  echo "❌ Refusing to run scripts/restore-db.sh when NODE_ENV=production." >&2
  exit 1
fi

case "${DATABASE_URL:-file:../db/custom.db}" in
  postgres://*|postgresql://*)
    echo "❌ scripts/restore-db.sh only supports local SQLite dev databases. Use versioned PostgreSQL migrations instead." >&2
    exit 1
    ;;
esac

if [ -z "${ADMIN_PHONE:-}" ] || [ -z "${ADMIN_PASSWORD:-}" ]; then
  echo "❌ Missing required ADMIN_PHONE or ADMIN_PASSWORD environment variable." >&2
  exit 1
fi
if [ "${#ADMIN_PASSWORD}" -lt 12 ]; then
  echo "❌ ADMIN_PASSWORD must be at least 12 characters." >&2
  exit 1
fi

CONFIRM_WIPE=false
for arg in "$@"; do
  if [ "$arg" = "--confirm-wipe" ]; then
    CONFIRM_WIPE=true
  fi
done

if [ -s "db/custom.db" ] && [ "$CONFIRM_WIPE" != "true" ]; then
  echo "❌ db/custom.db already exists and is non-empty. Pass --confirm-wipe only for a disposable local dev DB after taking a backup." >&2
  exit 1
fi

if [ -s "db/custom.db" ]; then
  mkdir -p db/backups
  STAMP=$(date -u +%Y%m%dT%H%M%SZ)
  cp db/custom.db "db/backups/pre-restore-${STAMP}.db"
  chmod 600 "db/backups/pre-restore-${STAMP}.db" || true
  echo "📦 Saved pre-restore backup: db/backups/pre-restore-${STAMP}.db"
fi

echo "🧹 Removing stale local SQLite sidecars..."
rm -f db/custom.db db/custom.db-wal db/custom.db-shm

echo "📤 Initializing local SQLite dev schema non-destructively (no prisma db push)..."
bunx prisma generate 2>&1 | tail -3
node scripts/ensure-db.mjs

echo "🌱 Seeding base (admin, roles, perms, theme, settings, menu)..."
bun scripts/seed.ts 2>&1 | tail -5

echo "🌱 Seeding courses (FA)..."
bun scripts/seed-courses.ts 2>&1 | tail -3

echo "🌱 Seeding EN course translations..."
bun scripts/seed-en-translations.ts 2>&1 | tail -3

echo "🌐 Verifying admin login against local dev server (without logging credentials)..."
LOGIN_PAYLOAD="$(python3 - <<'PYEOF'
import json, os
print(json.dumps({"phone": os.environ["ADMIN_PHONE"], "password": os.environ["ADMIN_PASSWORD"]}))
PYEOF
)"
LOGIN=$(curl -sS -X POST http://localhost:3000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d "$LOGIN_PAYLOAD")
if ! echo "$LOGIN" | grep -q '"roles"'; then
  echo "❌ Login failed — ensure the local dev server is running on :3000 and ADMIN_PHONE/ADMIN_PASSWORD match." >&2
  exit 1
fi

echo "🌱 Seeding categories, posts, static pages via API..."
node scripts/seed-content.mjs 2>&1 | tail -5

echo "🌱 Seeding EN cats/tags, posts, page excerpts..."
bun scripts/seed-en-cats-tags.ts 2>&1 | tail -2
bun scripts/seed-en-posts.ts 2>&1 | tail -3
bun scripts/seed-en-excerpts.ts 2>&1 | tail -2

echo "📦 Taking local backup..."
mkdir -p db/backups
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
cp db/custom.db "db/backups/custom-${STAMP}.db"
chmod 600 "db/backups/custom-${STAMP}.db" || true
echo "  ✔ db/backups/custom-${STAMP}.db"

echo ""
echo "✅ Local dev DB restored. Sign in using the ADMIN_PHONE / ADMIN_PASSWORD supplied in your environment."
