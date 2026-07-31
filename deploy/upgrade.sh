#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="/opt/farmpilot"
SOURCE_ROOT=""

while (($#)); do
  case "$1" in
    --source-dir) SOURCE_ROOT="${2:?missing value}"; shift 2 ;;
    --install-dir) APP_DIR="${2:?missing value}"; shift 2 ;;
    --help|-h) echo "Usage: sudo ./deploy/upgrade.sh [--source-dir PATH] [--install-dir PATH]"; exit 0 ;;
    *) echo "Unknown option: $1" >&2; exit 2 ;;
  esac
done

[[ "${EUID}" -eq 0 ]] || { echo "Run this upgrade with sudo." >&2; exit 1; }
[[ -f "${APP_DIR}/.farmpilot-install" ]] || { echo "FarmPilot is not installed at ${APP_DIR}." >&2; exit 1; }
if [[ -z "${SOURCE_ROOT}" ]]; then
  script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  SOURCE_ROOT="$(cd "${script_dir}/.." && pwd)"
else
  SOURCE_ROOT="$(cd "${SOURCE_ROOT}" && pwd)"
fi

DEPLOY_DIR="${APP_DIR}/app/deploy"
timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
echo "Creating a pre-upgrade database backup..."
docker compose --project-directory "${DEPLOY_DIR}" --env-file "${DEPLOY_DIR}/.env" -f "${DEPLOY_DIR}/compose.yml" exec -T backup /usr/local/bin/farmpilot-backup

install -m 0750 -d "${APP_DIR}/source-backups/${timestamp}"
tar -C "${APP_DIR}/app" \
  --exclude='node_modules' --exclude='dist' --exclude='deploy/runtime' --exclude='deploy/.env' \
  -czf "${APP_DIR}/source-backups/${timestamp}/source.tgz" .

tar -C "${SOURCE_ROOT}" \
  --exclude='.git' --exclude='node_modules' --exclude='.npm-cache' --exclude='dist' \
  --exclude='work' --exclude='outputs' --exclude='deploy/runtime' --exclude='deploy/.env' \
  -cf - . | tar -C "${APP_DIR}/app" -xf -

docker compose --project-directory "${DEPLOY_DIR}" --env-file "${DEPLOY_DIR}/.env" -f "${DEPLOY_DIR}/compose.yml" up -d --build --remove-orphans
docker compose --project-directory "${DEPLOY_DIR}" --env-file "${DEPLOY_DIR}/.env" -f "${DEPLOY_DIR}/compose.yml" restart caddy
echo "FarmPilot upgrade complete."
