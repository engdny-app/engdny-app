#!/usr/bin/env bash
# The ONLY safe way to deploy the marketing site locally.
# `firebase deploy --only hosting:site` uploads the working tree, including
# site-engdny/files/*.dat. Those binaries are not tracked in git, so a stale
# copy in the working tree silently reverts the live download links.
# This script refreshes them from the newest releases first, then deploys.
set -euo pipefail
cd "$(dirname "$0")"
./sync-dat.sh
GOOGLE_APPLICATION_CREDENTIALS=/tmp/sa.json \
  node /tmp/fb/node_modules/firebase-tools/lib/bin/firebase.js deploy \
  --only hosting:site --project engdny-app --non-interactive
