#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="__APP_DIR__"
DEPLOY_DIR="${APP_DIR}/app/deploy"
# shellcheck disable=SC1091
source "${DEPLOY_DIR}/.env"

before="$(stat -c %Y "${DEPLOY_DIR}/runtime/letsencrypt/live/${PUBLIC_IP}/fullchain.pem")"
docker run --rm \
  -v "${DEPLOY_DIR}/runtime/letsencrypt:/etc/letsencrypt" \
  -v "${DEPLOY_DIR}/runtime/acme-webroot:/var/www/acme" \
  certbot/certbot:latest renew --non-interactive --webroot --webroot-path /var/www/acme
after="$(stat -c %Y "${DEPLOY_DIR}/runtime/letsencrypt/live/${PUBLIC_IP}/fullchain.pem")"

if [[ "${before}" != "${after}" ]]; then
  install -m 0644 "${DEPLOY_DIR}/runtime/letsencrypt/live/${PUBLIC_IP}/fullchain.pem" "${DEPLOY_DIR}/runtime/tls/fullchain.pem"
  install -m 0640 "${DEPLOY_DIR}/runtime/letsencrypt/live/${PUBLIC_IP}/privkey.pem" "${DEPLOY_DIR}/runtime/tls/privkey.pem"
  chown -R 1883:1883 "${DEPLOY_DIR}/runtime/tls"
  docker compose --project-directory "${DEPLOY_DIR}" --env-file "${DEPLOY_DIR}/.env" -f "${DEPLOY_DIR}/compose.yml" restart caddy mosquitto
fi
