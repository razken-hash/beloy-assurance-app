#!/usr/bin/env bash
# Build the kLoy image, (re)start the container, export the image to dist/ and print the URL.
# Usage: ./docker-run.sh            (defaults: port 4000)
#        PORT=8080 ./docker-run.sh
#        SKIP_EXPORT=1 ./docker-run.sh
set -euo pipefail

IMAGE_NAME="${IMAGE_NAME:-kloy}"
IMAGE_TAG="${IMAGE_TAG:-latest}"
CONTAINER_NAME="${CONTAINER_NAME:-kloy}"
PORT="${PORT:-4000}"
EXPORT_DIR="${EXPORT_DIR:-dist}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

command -v docker >/dev/null || { echo "Error: docker is not installed." >&2; exit 1; }
docker info >/dev/null 2>&1 || { echo "Error: the Docker daemon is not running." >&2; exit 1; }

echo "==> Building image ${IMAGE_NAME}:${IMAGE_TAG}"
docker build -t "${IMAGE_NAME}:${IMAGE_TAG}" .

if docker ps -a --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; then
  echo "==> Removing existing container ${CONTAINER_NAME}"
  docker rm -f "$CONTAINER_NAME" >/dev/null
fi

echo "==> Starting container ${CONTAINER_NAME} on port ${PORT}"
docker run -d --name "$CONTAINER_NAME" -p "${PORT}:4000" --restart unless-stopped \
  "${IMAGE_NAME}:${IMAGE_TAG}" >/dev/null

URL="http://localhost:${PORT}"
printf "==> Waiting for the app"
READY=""
for _ in $(seq 1 30); do
  if curl -fs -o /dev/null "$URL"; then READY=1; echo " ready."; break; fi
  if [ "$(docker inspect -f '{{.State.Running}}' "$CONTAINER_NAME")" != "true" ]; then
    echo; echo "Error: container stopped. Logs:" >&2; docker logs "$CONTAINER_NAME" >&2; exit 1
  fi
  printf "."; sleep 1
done
if [ -z "$READY" ]; then
  echo; echo "Error: the app did not answer on ${URL} within 30s. Logs:" >&2
  docker logs "$CONTAINER_NAME" >&2; exit 1
fi

if [ -z "${SKIP_EXPORT:-}" ]; then
  mkdir -p "$EXPORT_DIR"
  ARCHIVE="${EXPORT_DIR}/${IMAGE_NAME}-${IMAGE_TAG}.tar.gz"
  echo "==> Exporting image to ${ARCHIVE}"
  docker save "${IMAGE_NAME}:${IMAGE_TAG}" | gzip > "$ARCHIVE"
  echo "    Load it elsewhere with: docker load -i ${ARCHIVE}"
fi

echo
echo "kLoy is running → ${URL}"
echo "Logs: docker logs -f ${CONTAINER_NAME}   Stop: docker rm -f ${CONTAINER_NAME}"
