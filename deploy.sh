#!/usr/bin/env bash
#
# deploy.sh — deploy / update PumpBoard on a VPS with Docker.
#
# Brings up two containers via Docker Compose (see docker-compose.yml):
#   * pumpboard-api — FastAPI backend on :8000
#   * pumpboard-web — Next.js standalone server on :3000
# Both join the shared `web` network so the GLOBAL Caddy can route to them.
# Nothing is published on the host.
#
# Usage:
#   ./deploy.sh              # build + (re)start
#   ./deploy.sh --pull       # git pull first, then build + restart
#   ./deploy.sh --logs       # after a successful deploy, tail the logs
#   ./deploy.sh logs         # tail the logs
#   ./deploy.sh down         # stop + remove the containers (data is kept)
#   ./deploy.sh local        # run on this machine at http://localhost:8080
#   ./deploy.sh local-down   # stop the local run
#
set -euo pipefail

# Always operate from the directory this script lives in.
cd "$(dirname "$0")"

log()  { printf '\033[1;32m==>\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[warn]\033[0m %s\n' "$*"; }
die()  { printf '\033[1;31m[error]\033[0m %s\n' "$*" >&2; exit 1; }

# --- Resolve the compose command (v2 plugin vs legacy v1) -------------------
if docker compose version >/dev/null 2>&1; then
  COMPOSE="docker compose"
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE="docker-compose"
else
  die "Docker Compose not found. Install Docker Engine + the compose plugin."
fi

# --- Subcommands ------------------------------------------------------------
case "${1:-}" in
  down) log "Stopping PumpBoard (backend/data and backend/uploads are kept)…"; $COMPOSE down; exit 0 ;;
  logs) exec $COMPOSE logs -f --tail=100 ;;
  local)
    # Run on this machine with a stand-in for the global Caddy (compose.local.yml).
    docker network inspect web >/dev/null 2>&1 || docker network create web >/dev/null
    $COMPOSE -f docker-compose.yml -f compose.local.yml up -d --build --remove-orphans
    log "Open http://localhost:${LOCAL_PORT:-8080}  (stop with: ./deploy.sh local-down)"
    exit 0 ;;
  local-down) $COMPOSE -f docker-compose.yml -f compose.local.yml down; exit 0 ;;
esac

PULL=0
TAIL=0
for arg in "$@"; do
  case "$arg" in
    --pull) PULL=1 ;;
    --logs) TAIL=1 ;;
    *) warn "ignoring unknown argument: $arg" ;;
  esac
done

# --- Preflight --------------------------------------------------------------
docker network inspect web >/dev/null 2>&1 \
  || die "Docker network 'web' not found. The global Caddy should already be on it; otherwise: docker network create web"

# Value of KEY in FILE (last occurrence, quotes stripped), empty if absent.
env_val() { [ -f "$2" ] && grep -E "^$1=" "$2" | tail -1 | cut -d= -f2- | tr -d '"'"'" || true; }

# backend/.env holds the backend's own config.
if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
  sed -i.bak "s|^ADMIN_KEY=.*|ADMIN_KEY=$(openssl rand -hex 16)|; s|^CORS_ORIGINS=.*|CORS_ORIGINS=https://pumpboard.dev,https://www.pumpboard.dev|" backend/.env
  rm -f backend/.env.bak
  log "Created backend/.env with a generated ADMIN_KEY: $(env_val ADMIN_KEY backend/.env)"
  warn "Save that key (admin panel). Add GITHUB_TOKEN to backend/.env for higher GitHub rate limits."
fi
[ -n "$(env_val ADMIN_KEY backend/.env)" ] \
  || die "ADMIN_KEY is empty in backend/.env — set one (openssl rand -hex 16) before deploying."
[ -n "$(env_val GITHUB_TOKEN backend/.env)" ] \
  || warn "GITHUB_TOKEN is empty in backend/.env — GitHub limits you to 60 requests/hour."

# ./.env holds the secrets the frontend and backend share. Generate any that
# are missing, reusing a value already set in backend/.env so nothing changes.
touch .env
for key in VISIT_SECRET REVALIDATE_SECRET; do
  if [ -z "$(env_val "$key" .env)" ]; then
    val="$(env_val "$key" backend/.env)"
    [ -n "$val" ] || val="$(openssl rand -hex 32)"
    printf '%s=%s\n' "$key" "$val" >> .env
    log "Set $key in .env"
  fi
done

if grep -qE '^COMPOSE_PROFILES=.*outreach' .env && [ ! -f outreach-bot/.env ]; then
  printf 'TELEGRAM_BOT_TOKEN=\n' > outreach-bot/.env
  die "The outreach profile is on but outreach-bot/.env was missing — created it; paste the bot token from @BotFather and re-run."
fi

mkdir -p backend/data backend/uploads

# --- Optionally pull the latest code ----------------------------------------
if [ "$PULL" -eq 1 ]; then
  if git rev-parse --git-dir >/dev/null 2>&1; then
    log "Pulling latest code…"
    git pull --ff-only
  else
    warn "--pull requested but this isn't a git checkout; skipping."
  fi
fi

# --- Build & start ----------------------------------------------------------
log "Building images…"
$COMPOSE build

log "Starting containers…"
$COMPOSE up -d --remove-orphans

# --- Wait for both containers to report healthy -----------------------------
health() { docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$1" 2>/dev/null || echo missing; }

log "Waiting for pumpboard-api and pumpboard-web to become healthy…"
for _ in $(seq 1 45); do
  api="$(health pumpboard-api)"; web="$(health pumpboard-web)"
  if [ "$api" = healthy ] && [ "$web" = healthy ]; then
    # The path the browser takes: frontend container → backend by name.
    if docker exec pumpboard-web node -e "fetch('http://pumpboard-api:8000/api/stats').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"; then
      log "Frontend reaches the backend over the internal network."
    else
      warn "Both containers are healthy but the frontend cannot reach http://pumpboard-api:8000."
    fi
    $COMPOSE ps
    cat <<'EOF'

Make sure the global Caddy has this site block, then reload it:

    pumpboard.dev, www.pumpboard.dev {
        @backend path /api/* /admin /admin/* /uploads/*
        handle @backend {
            reverse_proxy pumpboard-api:8000
        }
        handle {
            reverse_proxy pumpboard-web:3000
        }
    }

EOF
    [ "$TAIL" -eq 1 ] && exec $COMPOSE logs -f
    exit 0
  fi
  sleep 2
done

warn "Not healthy after ~90s (api: $api, web: $web). Recent logs:"
$COMPOSE logs --tail=50 backend frontend
die "Deployment finished but the health check failed — see the logs above."
