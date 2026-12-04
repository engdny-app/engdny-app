#!/usr/bin/env bash
# Refresh site-engdny/files/*.dat from the newest GitHub releases before any
# local `firebase deploy --only hosting:site`. A local deploy uploads the repo
# copy of files/, which goes stale because the CI workflows never commit the
# new .dat back; without this the live download silently reverts.
set -euo pipefail
REPO="engdny-app/engdny-app"
TOK="${GH_TOKEN:-$(cat /tmp/gh/token)}"
auth=(-H "Authorization: token $TOK")
latest() { curl -s "${auth[@]}" "https://api.github.com/repos/$REPO/releases?per_page=50" | jq -r "sort_by(.published_at) | reverse | $1" | head -1; }
APP_TAG=$(latest '.[] | select(.tag_name|startswith("v9")) | .tag_name')
DOC_TAG=$(latest '.[] | select(.tag_name|startswith("doctor")) | .tag_name')
echo "app=$APP_TAG doctor=$DOC_TAG"
curl -fsSL -o site-engdny/files/engdny-app.dat "https://github.com/$REPO/releases/download/$APP_TAG/engdny.apk"
curl -fsSL -o site-engdny/files/engdny-doctor.dat "https://github.com/$REPO/releases/download/$DOC_TAG/engdny-doctor.apk"
sha256sum site-engdny/files/engdny-app.dat site-engdny/files/engdny-doctor.dat
