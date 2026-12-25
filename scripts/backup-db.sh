#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# بکاپ دیتابیس آکادمی نیله (SQLite)
# اجرا:  npm run backup      یا      bash scripts/backup-db.sh
#
# - از db/*.db یک اسنپ‌شات با تاریخ می‌سازد در db/backups/
# - با «checkpoint» والنتور WAL، فایل بکاپ سالم و یکپارچه است حتی هنگام کار سرور
# - فقط N بکاپ آخر را نگه می‌دارد (پیش‌فرض ۱۴) — بقیه حذف می‌شوند
# - اگر هیچ فایل .db پیدا نشد، با خطا خارج می‌شود
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DB_DIR="$ROOT/db"
BACKUP_DIR="$DB_DIR/backups"
KEEP="${BACKUP_KEEP:-14}"
STAMP="$(date +%Y%m%d-%H%M%S)"

mkdir -p "$BACKUP_DIR"

shopt -s nullglob
DBS=("$DB_DIR"/*.db)
shopt -u nullglob

if [ ${#DBS[@]} -eq 0 ]; then
  echo "❌ هیچ فایل دیتابیس در db/ پیدا نشد." >&2
  exit 1
fi

# ابزار checkpoint: sqlite3 اگر نبود، از Node + better approach استفاده کن.
# sqlite3 CLI معمولاً نصب نیست؛ پس با Node و Prisma (که همراه پروژه است) انجام می‌دهیم.
for dbfile in "${DBS[@]}"; do
  name="$(basename "$dbfile" .db)"
  target="$BACKUP_DIR/${name}-${STAMP}.db"

  python3 - "$dbfile" "$target" <<'PYEOF'
import os, shutil, sqlite3, sys
src, target = sys.argv[1], sys.argv[2]
with open(src, "rb") as f:
    header = f.read(16)
if not header.startswith(b"SQLite format 3"):
    print(f"❌ {src} فایل SQLite معتبر نیست.", file=sys.stderr)
    sys.exit(1)
try:
    src_conn = sqlite3.connect(f"file:{src}?mode=ro", uri=True, timeout=10)
    dst_conn = sqlite3.connect(target)
    src_conn.backup(dst_conn)
    dst_conn.close()
    src_conn.close()
except Exception:
    shutil.copy2(src, target)
    for ext in ("-wal", "-shm"):
        if os.path.exists(src + ext):
            shutil.copy2(src + ext, target + ext)
os.chmod(target, 0o600)
chk = sqlite3.connect(f"file:{target}?mode=ro", uri=True)
res = chk.execute("PRAGMA integrity_check;").fetchall()
chk.close()
if res != [("ok",)]:
    print(f"❌ Backup integrity_check failed for {target}: {res}", file=sys.stderr)
    sys.exit(1)
PYEOF

  size="$(du -h "$target" | cut -f1)"
  echo "✅ ${target} (${size}, integrity_check=ok, mode=600)"
done

# چرخش: فقط KEEP نسخه آخر از هر دیتابیس بماند
for name in $(basename "${DBS[@]}" .db | sort -u); do
  ls -1t "$BACKUP_DIR/${name}-"*.db 2>/dev/null | tail -n +"$((KEEP + 1))" | while read -r old; do
    rm -f "$old" "$old-wal" "$old-shm"
    echo "🗑️  حذف بکاپ قدیمی: $(basename "$old")"
  done
done

echo "✔ بکاپ کامل شد — $KEEP نسخه آخر در db/backups/ نگه داشته می‌شود."
