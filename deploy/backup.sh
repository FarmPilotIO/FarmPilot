#!/bin/sh
set -eu

timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
umask 077
pg_dump --format=custom --compress=9 --file="/backups/farmpilot-${timestamp}.dump"
find /backups -type f -name 'farmpilot-*.dump' -mtime "+${BACKUP_RETENTION_DAYS:-14}" -delete
