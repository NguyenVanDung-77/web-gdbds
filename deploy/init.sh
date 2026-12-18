#!/bin/sh
# First-time VPS bootstrap helper. Run from a checkout or unpacked copy:
#   sh deploy/init.sh /opt/gdbds
# It prepares directories and a local .env template; it never imports or
# overwrites the private SQL dump. Place the real dump in
# /opt/gdbds/db/001-web_gdbds.sql before the first deployment.
set -eu

APP_DIR="${1:-/opt/gdbds}"
SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
REPO_DIR="$(dirname "$SCRIPT_DIR")"

case "$APP_DIR" in
  /*) ;;
  *) echo "APP_DIR must be an absolute path" >&2; exit 1 ;;
esac

command -v docker >/dev/null 2>&1 || {
  echo "docker is required" >&2
  exit 1
}
docker compose version >/dev/null 2>&1 || {
  echo "Docker Compose v2 is required" >&2
  exit 1
}
command -v openssl >/dev/null 2>&1 || {
  echo "openssl is required" >&2
  exit 1
}

umask 022
mkdir -p "$APP_DIR/releases" "$APP_DIR/backups" "$APP_DIR/db"

if [ ! -f "$APP_DIR/.env" ]; then
  umask 077
  cp "$REPO_DIR/.env.example" "$APP_DIR/.env"
  for key in DB_PASSWORD DB_ROOT_PASSWORD JWT_SECRET; do
    value="$(openssl rand -hex 32)"
    sed -i "s/^$key=.*/$key=$value/" "$APP_DIR/.env"
  done
fi
chmod 600 "$APP_DIR/.env"

if [ ! -f "$APP_DIR/db/001-web_gdbds.sql" ]; then
  echo "Private SQL not found yet: copy it to $APP_DIR/db/001-web_gdbds.sql" >&2
fi

echo "Bootstrap directories ready at $APP_DIR."
echo "Edit $APP_DIR/.env (domain, Turnstile, Google, mail, news) before enabling CD."
