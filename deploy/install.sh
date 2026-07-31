#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="/opt/farmpilot"
PUBLIC_IP=""
LETSENCRYPT_EMAIL=""
SOURCE_ROOT=""
SKIP_CERTIFICATE="false"

usage() {
  cat <<'EOF'
FarmPilot Debian 13 installer

Usage:
  sudo ./deploy/install.sh --public-ip 203.0.113.10 --email admin@example.com

Options:
  --public-ip IP       Public IPv4 address of this VPS
  --email EMAIL        Let's Encrypt expiry/security contact
  --source-dir PATH    FarmPilot source directory (defaults to this repository)
  --install-dir PATH   Installation directory (default: /opt/farmpilot)
  --skip-certificate   Use a local certificate only (browser warning; development)
  --help               Show this message
EOF
}

while (($#)); do
  case "$1" in
    --public-ip) PUBLIC_IP="${2:?missing value}"; shift 2 ;;
    --email) LETSENCRYPT_EMAIL="${2:?missing value}"; shift 2 ;;
    --source-dir) SOURCE_ROOT="${2:?missing value}"; shift 2 ;;
    --install-dir) APP_DIR="${2:?missing value}"; shift 2 ;;
    --skip-certificate) SKIP_CERTIFICATE="true"; shift ;;
    --help|-h) usage; exit 0 ;;
    *) echo "Unknown option: $1" >&2; usage; exit 2 ;;
  esac
done

[[ "${EUID}" -eq 0 ]] || { echo "Run this installer with sudo." >&2; exit 1; }
[[ -r /etc/os-release ]] || { echo "Cannot identify this operating system." >&2; exit 1; }
# shellcheck disable=SC1091
source /etc/os-release
[[ "${ID:-}" == "debian" && "${VERSION_ID:-}" == "13" ]] || {
  echo "FarmPilot requires Debian 13. Detected: ${PRETTY_NAME:-unknown}." >&2
  exit 1
}

if [[ -z "${SOURCE_ROOT}" ]]; then
  script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  SOURCE_ROOT="$(cd "${script_dir}/.." && pwd)"
else
  SOURCE_ROOT="$(cd "${SOURCE_ROOT}" && pwd)"
fi
[[ -f "${SOURCE_ROOT}/deploy/compose.yml" && -f "${SOURCE_ROOT}/Dockerfile" ]] || {
  echo "The source directory does not contain a FarmPilot deployment." >&2
  exit 1
}

if [[ -z "${PUBLIC_IP}" ]]; then
  PUBLIC_IP="$(curl -4fsS --max-time 10 https://api.ipify.org || true)"
fi
[[ "${PUBLIC_IP}" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]] || {
  echo "Provide the VPS public IPv4 address with --public-ip." >&2
  exit 1
}

if [[ "${SKIP_CERTIFICATE}" != "true" && -z "${LETSENCRYPT_EMAIL}" ]]; then
  echo "Provide a Let's Encrypt contact using --email." >&2
  exit 1
fi

if [[ -e "${APP_DIR}" && ! -f "${APP_DIR}/.farmpilot-install" ]]; then
  echo "Refusing to use ${APP_DIR}: it is not an existing FarmPilot installation." >&2
  exit 1
fi
if [[ -f "${APP_DIR}/.farmpilot-install" ]]; then
  echo "FarmPilot is already installed. Use ${APP_DIR}/app/deploy/upgrade.sh." >&2
  exit 1
fi

echo "Installing required system packages..."
apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get install -y ca-certificates curl gnupg openssl python3 tar

install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
cat >/etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/debian
Suites: ${VERSION_CODENAME}
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
apt-get update -y
DEBIAN_FRONTEND=noninteractive apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
systemctl enable --now docker

echo "Preparing FarmPilot..."
install -m 0750 -d "${APP_DIR}/app"
tar -C "${SOURCE_ROOT}" \
  --exclude='.git' --exclude='node_modules' --exclude='.npm-cache' --exclude='dist' \
  --exclude='work' --exclude='outputs' --exclude='deploy/runtime' \
  -cf - . | tar -C "${APP_DIR}/app" -xf -
touch "${APP_DIR}/.farmpilot-install"

DEPLOY_DIR="${APP_DIR}/app/deploy"
install -m 0750 -d \
  "${DEPLOY_DIR}/runtime/acme-webroot/.well-known/acme-challenge" \
  "${DEPLOY_DIR}/runtime/letsencrypt" \
  "${DEPLOY_DIR}/runtime/mosquitto" \
  "${DEPLOY_DIR}/runtime/tls" \
  "${DEPLOY_DIR}/runtime/backups"

secret() { openssl rand -hex "${1}"; }
POSTGRES_PASSWORD="$(secret 32)"
MQTT_PASSWORD="$(secret 24)"
SESSION_SECRET="$(secret 32)"
ENCRYPTION_KEY="$(secret 32)"
cat >"${DEPLOY_DIR}/.env" <<EOF
PUBLIC_IP=${PUBLIC_IP}
FARMPILOT_VERSION=initial
POSTGRES_DB=farmpilot
POSTGRES_USER=farmpilot
POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
MQTT_USERNAME=farmpilot_gateway
MQTT_PASSWORD=${MQTT_PASSWORD}
SESSION_SECRET=${SESSION_SECRET}
ENCRYPTION_KEY=${ENCRYPTION_KEY}
BACKUP_RETENTION_DAYS=14
TRIAL_MODE=true
EOF
chmod 0600 "${DEPLOY_DIR}/.env"

docker run --rm \
  -v "${DEPLOY_DIR}/runtime/mosquitto:/mosquitto/config" \
  eclipse-mosquitto:2 mosquitto_passwd -b -c /mosquitto/config/passwd farmpilot_gateway "${MQTT_PASSWORD}"
chmod 0640 "${DEPLOY_DIR}/runtime/mosquitto/passwd"
chown 1883:1883 "${DEPLOY_DIR}/runtime/mosquitto/passwd"

cleanup_bootstrap() {
  docker rm -f farmpilot-acme-bootstrap >/dev/null 2>&1 || true
}
trap cleanup_bootstrap EXIT

if [[ "${SKIP_CERTIFICATE}" == "true" ]]; then
  echo "Generating a development certificate..."
  cert_dir="${DEPLOY_DIR}/runtime/letsencrypt/live/${PUBLIC_IP}"
  install -m 0750 -d "${cert_dir}"
  openssl req -x509 -newkey rsa:3072 -sha256 -nodes -days 30 \
    -subj "/CN=${PUBLIC_IP}" -addext "subjectAltName=IP:${PUBLIC_IP}" \
    -keyout "${cert_dir}/privkey.pem" -out "${cert_dir}/fullchain.pem"
else
  echo "Requesting a publicly trusted IP-address certificate..."
  docker run -d --name farmpilot-acme-bootstrap --restart=no \
    -p 80:80 \
    -v "${DEPLOY_DIR}/runtime/acme-webroot:/srv:ro" \
    caddy:2.10-alpine caddy file-server --root /srv --listen :80 >/dev/null
  sleep 2
  docker run --rm \
    -v "${DEPLOY_DIR}/runtime/letsencrypt:/etc/letsencrypt" \
    -v "${DEPLOY_DIR}/runtime/acme-webroot:/var/www/acme" \
    certbot/certbot:latest certonly \
      --non-interactive --agree-tos --email "${LETSENCRYPT_EMAIL}" \
      --preferred-profile shortlived --webroot --webroot-path /var/www/acme \
      --ip-address "${PUBLIC_IP}"
  cleanup_bootstrap
fi

install -m 0644 "${DEPLOY_DIR}/runtime/letsencrypt/live/${PUBLIC_IP}/fullchain.pem" "${DEPLOY_DIR}/runtime/tls/fullchain.pem"
install -m 0640 "${DEPLOY_DIR}/runtime/letsencrypt/live/${PUBLIC_IP}/privkey.pem" "${DEPLOY_DIR}/runtime/tls/privkey.pem"
chown -R 1883:1883 "${DEPLOY_DIR}/runtime/tls"

echo "Building and starting FarmPilot..."
docker compose --project-directory "${DEPLOY_DIR}" --env-file "${DEPLOY_DIR}/.env" -f "${DEPLOY_DIR}/compose.yml" up -d --build

install -m 0755 "${DEPLOY_DIR}/renew-certificate.sh" /usr/local/sbin/farmpilot-renew-certificate
install -m 0644 "${DEPLOY_DIR}/systemd/farmpilot-cert-renew.service" /etc/systemd/system/farmpilot-cert-renew.service
install -m 0644 "${DEPLOY_DIR}/systemd/farmpilot-cert-renew.timer" /etc/systemd/system/farmpilot-cert-renew.timer
sed -i "s|__APP_DIR__|${APP_DIR}|g" /usr/local/sbin/farmpilot-renew-certificate /etc/systemd/system/farmpilot-cert-renew.service
if [[ "${SKIP_CERTIFICATE}" != "true" ]]; then
  systemctl daemon-reload
  systemctl enable --now farmpilot-cert-renew.timer
fi

echo "Waiting for the platform health check..."
for _ in {1..60}; do
  if curl -kfsS "https://${PUBLIC_IP}/" >/dev/null; then
    echo
    echo "FarmPilot is ready: https://${PUBLIC_IP}/"
    echo "Encrypted gateway MQTT: mqtts://${PUBLIC_IP}:8883"
    echo "Installation directory: ${APP_DIR}"
    exit 0
  fi
  sleep 3
done

echo "FarmPilot started but did not become healthy in time." >&2
echo "Inspect it with: cd ${DEPLOY_DIR} && docker compose ps" >&2
exit 1
