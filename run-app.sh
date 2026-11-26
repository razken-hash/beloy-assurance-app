#!/usr/bin/env bash
# Run kLoy locally with Node (no Docker): installs dependencies if needed, starts the server
# (API + static frontend) and opens the browser once it answers.
# Usage: ./run-app.sh               (defaults: 127.0.0.1:4000)
#        PORT=8080 ./run-app.sh
#        NO_OPEN=1 ./run-app.sh     (don't open the browser)
set -euo pipefail

export PORT="${PORT:-4000}"
export HOST="${HOST:-127.0.0.1}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

command -v node >/dev/null || { echo "Error: Node.js is not installed (Node 18+ required)." >&2; exit 1; }
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "Error: Node 18+ required, found $(node -v)." >&2; exit 1
fi

if [ ! -d node_modules ] || [ package.json -nt node_modules ]; then
  echo "==> Installing dependencies"
  if [ -f package-lock.json ]; then npm ci; else npm install; fi
fi

if lsof -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Error: port ${PORT} is already in use. Try: PORT=8080 ./run-app.sh" >&2; exit 1
fi

URL="http://${HOST}:${PORT}"
echo "==> Starting kLoy on ${URL} (Ctrl+C to stop)"
node backend/server.js &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' INT TERM EXIT

for _ in $(seq 1 30); do
  if curl -fs -o /dev/null "$URL"; then
    echo "==> kLoy is running → ${URL}"
    if [ -z "${NO_OPEN:-}" ]; then
      if command -v open >/dev/null; then open "$URL"
      elif command -v xdg-open >/dev/null; then xdg-open "$URL" >/dev/null 2>&1
      fi
    fi
    break
  fi
  kill -0 "$SERVER_PID" 2>/dev/null || { echo "Error: the server exited during startup." >&2; exit 1; }
  sleep 1
done

wait "$SERVER_PID"
