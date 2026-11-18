
#!/usr/bin/env bash
set -Eeuo pipefail

COMPOSE_FILE="infra/compose/app.yaml"
SERVICE="nextjs"

log() {
  echo
  echo "[$(date '+%H:%M:%S')] $1"
}

trap 'echo "[FAILED] Local deployment failed."' ERR

log "1/5 Validating code"
pnpm exec biome ci .
pnpm exec tsc --noEmit

log "2/5 Building Docker image"
docker compose -f "$COMPOSE_FILE" build "$SERVICE"

log "3/5 Applying Drizzle migrations"
pnpm exec drizzle-kit migrate

log "4/5 Deploying Next.js"
docker compose -f "$COMPOSE_FILE" up \
  -d \
  --no-deps \
  --wait \
  --wait-timeout 60 \
  "$SERVICE"

log "5/5 Checking container status"
docker compose -f "$COMPOSE_FILE" ps

log "Deployment completed successfully"
echo "Commit: $(git rev-parse --short HEAD)"
echo "Application: http://localhost:3400"
