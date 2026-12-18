#!/usr/bin/env bash
set -Eeuo pipefail

SHA="${1:?release sha is required}"
PUBLIC_URL="${2:?public base url is required}"
APP_DIR="${3:-/opt/gdbds}"
PUBLIC_URL="${PUBLIC_URL%/}"

fail() {
  echo "Release failed: $*" >&2
  exit 1
}

[[ "$SHA" =~ ^[0-9a-f]{40}$ ]] || fail "invalid release sha"
[[ "$PUBLIC_URL" =~ ^https://[A-Za-z0-9.-]+(:[0-9]+)?$ ]] \
  || fail "PROD_BASE_URL must be https://host without a path"
[[ "$APP_DIR" =~ ^/[A-Za-z0-9._/-]+$ ]] \
  || fail "VPS_APP_DIR contains invalid characters"
case "$APP_DIR" in
  *..*) fail "VPS_APP_DIR must not contain .." ;;
esac

RELEASE="$APP_DIR/releases/$SHA"
ENV_FILE="$APP_DIR/.env"
BACKUP_DIR="$APP_DIR/backups"

[ -d "$RELEASE" ] || fail "missing release directory: $RELEASE"
[ -f "$RELEASE/compose.yaml" ] || fail "missing $RELEASE/compose.yaml"
[ -f "$ENV_FILE" ] || fail "missing $ENV_FILE"
docker image inspect "gdbds-backend:$SHA" >/dev/null 2>&1 \
  || fail "missing image gdbds-backend:$SHA"
docker image inspect "gdbds-web:$SHA" >/dev/null 2>&1 \
  || fail "missing image gdbds-web:$SHA"

APP_PORT="$(sed -n 's/^APP_PORT=//p' "$ENV_FILE" | tail -n 1 | tr -d '[:space:]')"
APP_PORT="${APP_PORT:-18763}"
[[ "$APP_PORT" =~ ^[0-9]+$ ]] || fail "invalid APP_PORT in $ENV_FILE"

mkdir -p "$BACKUP_DIR"

COMPOSE_COMMON=(
  docker compose
  --project-name gdbds
  --project-directory "$APP_DIR"
  --env-file "$ENV_FILE"
)

compose_release() {
  local release_dir="$1"
  shift
  local tag
  tag="$(basename "$release_dir")"
  IMAGE_TAG="$tag" APP_BUILD_SHA="$tag" \
    GDBDS_ENV_FILE="$ENV_FILE" GDBDS_INITDB_DIR="$APP_DIR/db" \
    "${COMPOSE_COMMON[@]}" -f "$release_dir/compose.yaml" "$@"
}

wait_health() {
  local base="$1"
  local expected="$2"
  local label="$3"
  local body
  for _ in $(seq 1 30); do
    body="$(curl -fsS --max-time 10 "$base/api/health" 2>/dev/null || true)"
    if printf '%s' "$body" | grep -Eq '"status"[[:space:]]*:[[:space:]]*"OK"' \
      && printf '%s' "$body" | grep -Eq '"sha"[[:space:]]*:[[:space:]]*"'"$expected"'"'; then
      echo "$label health OK (sha $expected)"
      return 0
    fi
    sleep 2
  done
  echo "$label health check failed (expected sha $expected)" >&2
  return 1
}

verify_release() {
  local sha="$1"
  local body

  wait_health "http://127.0.0.1:$APP_PORT" "$sha" "localhost" || return 1
  wait_health "$PUBLIC_URL" "$sha" "public" || return 1

  curl -fsS --max-time 15 "$PUBLIC_URL/" >/dev/null || {
    echo "Public homepage check failed" >&2
    return 1
  }

  body="$(curl -fsS --max-time 15 "$PUBLIC_URL/api/properties" 2>/dev/null || true)"
  printf '%s' "$body" | grep -q '"content"' || {
    echo "Public properties API check failed" >&2
    return 1
  }

  body="$(curl -fsS --max-time 15 "$PUBLIC_URL/api/projects" 2>/dev/null || true)"
  printf '%s' "$body" | grep -q '\[' || {
    echo "Public projects API check failed" >&2
    return 1
  }

  return 0
}

backup_existing() {
  if [ -z "$PREV_DIR" ]; then
    echo "No previous release; skipping pre-update backup (first deployment)."
    return 0
  fi

  local stamp db_cid prev_tag backup uploads_backup backup_name
  stamp="$(date -u +%Y%m%dT%H%M%SZ)"
  db_cid="$(compose_release "$PREV_DIR" ps -q db 2>/dev/null | head -n 1 || true)"

  if [ -n "$db_cid" ] \
    && [ "$(docker inspect -f '{{.State.Running}}' "$db_cid" 2>/dev/null || echo false)" = "true" ]; then
    backup="$BACKUP_DIR/db-${stamp}-before-${SHA}.sql"
    umask 077
    if ! docker exec "$db_cid" sh -c \
      'export MYSQL_PWD="$MARIADB_ROOT_PASSWORD"; exec mariadb-dump --single-transaction --routines --triggers -uroot "$MARIADB_DATABASE"' \
      > "$backup"; then
      umask 022
      fail "database backup failed"
    fi
    umask 022
    [ -s "$backup" ] || fail "database backup is empty"
    echo "Backup saved: $backup"
  else
    echo "Database container is not running; skipping SQL backup."
  fi

  prev_tag="$(basename "$PREV_DIR")"
  if docker volume inspect gdbds_uploads >/dev/null 2>&1; then
    uploads_backup="$BACKUP_DIR/uploads-${stamp}-before-${SHA}.tar.gz"
    backup_name="$(basename "$uploads_backup")"
    umask 077
    if ! docker run --rm --entrypoint sh \
      -e "BACKUP_NAME=$backup_name" \
      -v gdbds_uploads:/uploads:ro \
      -v "$BACKUP_DIR:/backup" \
      "gdbds-web:$prev_tag" \
      -c 'umask 077 && tar -czf "/backup/$BACKUP_NAME" -C /uploads .'; then
      umask 022
      fail "uploads backup failed"
    fi
    umask 022
    [ -s "$uploads_backup" ] || fail "uploads backup is empty"
    echo "Backup saved: $uploads_backup"
  fi
}

CURRENT_DIR=""
if [ -L "$APP_DIR/current" ]; then
  CURRENT_DIR="$(readlink -f "$APP_DIR/current" 2>/dev/null || true)"
fi

PREV_DIR=""
if [ -n "$CURRENT_DIR" ] && [ "$CURRENT_DIR" != "$RELEASE" ] \
  && [ -f "$CURRENT_DIR/compose.yaml" ]; then
  PREV_DIR="$CURRENT_DIR"
fi

if [ -z "$PREV_DIR" ] && [ -L "$APP_DIR/previous" ]; then
  CANDIDATE_DIR="$(readlink -f "$APP_DIR/previous" 2>/dev/null || true)"
  if [ -n "$CANDIDATE_DIR" ] && [ "$CANDIDATE_DIR" != "$RELEASE" ] \
    && [ -f "$CANDIDATE_DIR/compose.yaml" ]; then
    PREV_DIR="$CANDIDATE_DIR"
  fi
fi

backup_existing

echo "Starting release $SHA"
if ! compose_release "$RELEASE" up -d --no-build --remove-orphans; then
  echo "docker compose up failed for $SHA" >&2
  if [ -n "$PREV_DIR" ]; then
    PREV_SHA="$(basename "$PREV_DIR")"
    echo "Attempting rollback to $PREV_SHA" >&2
    if compose_release "$PREV_DIR" up -d --no-build --remove-orphans \
      && verify_release "$PREV_SHA"; then
      ln -sfn "$PREV_DIR" "$APP_DIR/current.tmp"
      mv -Tf "$APP_DIR/current.tmp" "$APP_DIR/current"
      echo "Rollback succeeded to $PREV_SHA." >&2
    else
      echo "Rollback failed." >&2
    fi
  fi
  exit 1
fi

if verify_release "$SHA"; then
  if [ -n "$PREV_DIR" ]; then
    ln -sfn "$PREV_DIR" "$APP_DIR/previous.tmp"
    mv -Tf "$APP_DIR/previous.tmp" "$APP_DIR/previous"
  fi
  ln -sfn "$RELEASE" "$APP_DIR/current.tmp"
  mv -Tf "$APP_DIR/current.tmp" "$APP_DIR/current"
  echo "Release $SHA is live."
  exit 0
fi

echo "Post-deploy verification failed for $SHA" >&2
if [ -n "$PREV_DIR" ]; then
  PREV_SHA="$(basename "$PREV_DIR")"
  echo "Rolling back to $PREV_SHA (database is not restored automatically)" >&2
  if compose_release "$PREV_DIR" up -d --no-build --remove-orphans \
    && verify_release "$PREV_SHA"; then
    ln -sfn "$PREV_DIR" "$APP_DIR/current.tmp"
    mv -Tf "$APP_DIR/current.tmp" "$APP_DIR/current"
    echo "Rollback succeeded to $PREV_SHA." >&2
  else
    echo "Rollback verification failed." >&2
    exit 2
  fi
else
  echo "No previous release available for rollback." >&2
fi

exit 1
