#!/bin/sh
# Pull the newest Dosha quiz image and restart the container if it changed.
# Run it every 15 minutes from a systemd timer or cron (see deploy/README.md).
#
# Settings (environment variables):
#   DOSHA_DIR      folder that holds docker-compose.yml (default: /opt/apps/dosha-quiz)
#   DOSHA_SERVICE  service name in docker-compose.yml   (default: dosha)
set -eu

DOSHA_DIR=${DOSHA_DIR:-/opt/apps/dosha-quiz}
DOSHA_SERVICE=${DOSHA_SERVICE:-dosha}
LOCK=/tmp/dosha-update.lock

log() { echo "$(date '+%Y-%m-%d %H:%M:%S') dosha-update: $*"; }

# Skip this run if the last one is still going.
exec 9>"$LOCK"
if ! flock -n 9; then
    log "another update is still running, skipping"
    exit 0
fi

cd "$DOSHA_DIR"

image_id() {
    docker compose images -q "$DOSHA_SERVICE" 2>/dev/null | head -n 1
}

before=$(image_id)
docker compose pull --quiet "$DOSHA_SERVICE"
# "up -d" recreates the container only when the image or config changed.
docker compose up -d "$DOSHA_SERVICE"
after=$(image_id)

if [ "$before" != "$after" ]; then
    log "updated ${before:-none} -> $after"
    # Remove the old, now unused image so the disk does not fill up.
    docker image prune -f >/dev/null
else
    log "already up to date ($after)"
fi
