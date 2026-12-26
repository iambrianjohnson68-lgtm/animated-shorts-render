#!/bin/bash
# 3D frames on GitHub: 3D-leg/tools/run3d.sh <outdir> <frames> [pct 50] [samples 32] [shards 6] [shot hand]   (commit + push first)
cd "$(dirname "$0")/../.." || exit 1; G=code/tools/ghp.sh; O=$1; T0=$(date -u +%Y-%m-%dT%H:%M:%SZ)
$G workflow run render3d.yml -f frames="$2" -f pct="${3:-50}" -f samples="${4:-32}" -f shards="${5:-6}" -f shot="${6:-hand}" >/dev/null || exit 1
until R=$($G run list --workflow render3d.yml --created ">=$T0" --limit 1 --json databaseId --jq '.[0].databaseId') && [ -n "$R" ]; do sleep 3; done; echo "run $R"
until [ "$($G run view $R --json status --jq .status 2>/dev/null)" = completed ]; do sleep 10; done
$G run view $R --json conclusion,jobs --jq '.conclusion, (.jobs[]|select(.conclusion!="success")|.name)'
$G run view $R --log 2>/dev/null | grep -aE "FRAME [0-9]+ |rror|BUILD" | sed 's/.*Z //' | sort -u | head -30 | cut -c1-200
mkdir -p "$O"; $G run download $R -n out3d -D "$O" && ls "$O"
