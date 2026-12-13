#!/usr/bin/env bash
# Runs the migrations and the security test on a throwaway local Postgres.
# Needs Postgres 15+ installed (initdb, pg_ctl, psql). Nothing touches Supabase.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PGBIN="${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
DATA="$(mktemp -d)"
PORT="${PORT:-54329}"
cleanup() { "$PGBIN/pg_ctl" -D "$DATA" stop -m fast >/dev/null 2>&1 || true; rm -rf "$DATA"; }
trap cleanup EXIT
"$PGBIN/initdb" -D "$DATA" -U postgres -A trust >/dev/null
"$PGBIN/pg_ctl" -D "$DATA" -o "-p $PORT -k $DATA" -l "$DATA/log" start >/dev/null
PSQL=(psql -h "$DATA" -p "$PORT" -U postgres -v ON_ERROR_STOP=1 -q)
"${PSQL[@]}" -c 'create database spark' >/dev/null
"${PSQL[@]}" -d spark -f "$HERE/local_supabase_stubs.sql"
for f in "$HERE"/../migrations/*.sql; do "${PSQL[@]}" -d spark -f "$f"; done
"${PSQL[@]}" -d spark -t -A -f "$HERE/rls_test.sql" 2>&1 | sed 's/^psql:[^ ]* NOTICE:  //'
