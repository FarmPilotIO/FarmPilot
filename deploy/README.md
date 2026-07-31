# FarmPilot Debian 13 deployment

This package installs the FarmPilot platform, PostgreSQL, an MQTT broker, HTTPS proxy, certificate renewal and daily database backups on a single Debian 13 VPS.

## Requirements

- A clean Debian 13 VPS with a public, static IPv4 address
- At least 2 CPU cores, 4 GB RAM and 30 GB storage
- Inbound TCP ports 80, 443 and 8883 open at the VPS provider
- SSH access with `sudo`
- An email address for Let's Encrypt notices

Do not publish PostgreSQL. The supplied deployment keeps it on a private container network.

## Install

Copy or clone the repository onto the VPS, then run:

```bash
sudo ./deploy/install.sh \
  --public-ip 203.0.113.10 \
  --email admin@example.com
```

The installer verifies Debian 13, installs Docker from Docker's official repository, generates secrets, obtains an IP-address certificate, builds the platform, starts all services and installs automatic certificate renewal.

When complete:

- Web platform: `https://YOUR_IP/`
- Gateway MQTT: `mqtts://YOUR_IP:8883`

The MQTT username and generated password are stored in `/opt/farmpilot/app/deploy/.env`, readable only by root. In the first product release, gateway registration will replace this shared bootstrap credential with a unique certificate or token for each gateway.

## Development-only certificate

If the VPS is not publicly reachable yet, use:

```bash
sudo ./deploy/install.sh --public-ip 192.0.2.10 --skip-certificate
```

This produces HTTPS with a self-signed certificate and therefore shows a browser warning. It is not suitable for production.

## Status and logs

```bash
cd /opt/farmpilot/app/deploy
sudo docker compose ps
sudo docker compose logs --tail=200 platform caddy mosquitto
```

## Upgrade from a checked-out release

```bash
sudo ./deploy/upgrade.sh --source-dir "$PWD"
```

The upgrade creates a database backup before replacing application containers.

## Backups

PostgreSQL backups run daily and are retained for 14 days under `/opt/farmpilot/app/deploy/runtime/backups`. A production deployment should additionally copy these encrypted backups to storage outside the VPS.

## HTTPS by IP address

Let's Encrypt IP-address certificates are short-lived and require frequent automated renewal. The installer creates a daily system timer and restarts only the HTTPS and MQTT services when a renewed certificate is installed. A domain name can be added later without changing the application architecture.
