#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mode="${1:-create}"
email="${2:-admin@vantinland.com}"
case "$mode" in create|password) ;; *) echo "Usage: bash deploy/admin.sh create|password [email]"; exit 1;; esac
docker compose exec -T db true
docker build -q -t gdbds-admin-helper:local deploy/admin-helper >/dev/null
trap 'unset password confirm; stty echo 2>/dev/null || true' EXIT
read -r -s -p "Password (8-72 bytes): " password
printf '\n'
read -r -s -p "Confirm password: " confirm
printf '\n'
[ "$password" = "$confirm" ] || { echo "Passwords do not match"; exit 1; }
sql=$(printf '%s' "$password" | docker run --rm -i --network none gdbds-admin-helper:local "$mode" "$email")
unset password confirm
printf '%s\n' "$sql" | docker compose exec -T db sh -c 'exec mariadb --default-character-set=utf8mb4 -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"'
echo "Check changed_rows=1 above. Login at /login, then open /admin."