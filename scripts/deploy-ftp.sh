#!/usr/bin/env bash
# Upload dist/ to Hostinger over FTPS with lftp (reliable TLS data connections, retries).
# Usage: scripts/deploy-ftp.sh <local-dir> <remote-dir>
# Needs FTP_SERVER, FTP_USERNAME, FTP_PASSWORD in the environment.
# .htaccess is uploaded LAST, so the server never runs the new rules without the new pages in place.
# Nothing is deleted on the server (no --delete), except the stray '<remote>/dist' folder from the 30 Nov 2026 upload.
set -euo pipefail
LOCAL="${1:?local dir}"; REMOTE="${2:?remote dir}"
# lftp appends the source folder name when the target ends with "/" (that created a stray "dist/" on 30 Nov 2026).
LOCAL="${LOCAL%/}"; REMOTE="${REMOTE%/}"; [ -z "$REMOTE" ] && REMOTE="."
LFTP_SETTINGS="set ftp:ssl-allow true; set ftp:ssl-force true; set ftp:ssl-protect-data true; set ssl:verify-certificate no;
set net:max-retries 8; set net:reconnect-interval-base 5; set net:reconnect-interval-max 30; set net:timeout 40; set cmd:fail-exit true"
lftp -u "$FTP_USERNAME,$FTP_PASSWORD" "$FTP_SERVER" -e "
  $LFTP_SETTINGS;
  mkdir -p -f '$REMOTE';
  rm -r -f '$REMOTE/dist';
  mirror -R --parallel=3 --no-perms --exclude-glob .htaccess --exclude-glob build-info.json --verbose=1 '$LOCAL' '$REMOTE';
  put -O '$REMOTE' '$LOCAL/.htaccess';
  quit"
echo "Uploaded $(find "$LOCAL" -type f ! -name build-info.json | wc -l) files to '$REMOTE'"
