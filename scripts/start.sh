#!/bin/sh
set -e

if [ -z "$GGE_API_URL" ] && [ -n "$API_PATH_SECRET" ]; then
  export GGE_API_URL="http://127.0.0.1:${PORT:-3000}/${API_PATH_SECRET}"
fi
export GGE_API_TOKEN="${GGE_API_TOKEN:-$API_KEY}"

API_PID=""
TUNNEL_PID=""

if [ "${START_EMPIRE_API:-1}" = "1" ]; then
  node apps/empire-api/server.js &
  API_PID=$!
fi

if [ -n "${BRIDGE_SSH_HOST:-}" ] && [ -n "${BRIDGE_SSH_KEY:-}" ]; then
  KEY_FILE=/tmp/bridge_key
  printf '%s\n' "$BRIDGE_SSH_KEY" > "$KEY_FILE"
  chmod 600 "$KEY_FILE"
  ssh -i "$KEY_FILE" -p "${BRIDGE_SSH_PORT:-22}" \
    -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
    -o ServerAliveInterval=30 -o ExitOnForwardFailure=yes \
    -N -L 4444:127.0.0.1:4444 \
    "${BRIDGE_SSH_USER:-root}@${BRIDGE_SSH_HOST}" &
  TUNNEL_PID=$!
  sleep 3
fi

node apps/collector/dist/index.js &
COLLECTOR_PID=$!

term() {
  [ -n "$API_PID" ] && kill "$API_PID" 2>/dev/null || true
  [ -n "$TUNNEL_PID" ] && kill "$TUNNEL_PID" 2>/dev/null || true
  kill "$COLLECTOR_PID" 2>/dev/null || true
}
trap term TERM INT

wait -n 2>/dev/null || wait
term
