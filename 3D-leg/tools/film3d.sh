#!/bin/bash
# subtitles + sound over rendered frames, on GitHub: 3D-leg/tools/film3d.sh <outdir> <run,run,...> [0-298] [stills: 12,40,...] [scale 0.5] [remap 0]   (commit + push first)
cd "$(dirname "$0")/../.." || exit 1; G=code/tools/ghp.sh; O=$1; T0=$(date -u +%Y-%m-%dT%H:%M:%SZ)
$G workflow run compose3d.yml -f runs="$2" -f span="${3:-0-298}" -f stills="$4" -f scale="${5:-0.5}" -f remap="${6:-0}" >/dev/null || exit 1
until R=$($G run list --workflow compose3d.yml --created ">=$T0" --limit 1 --json databaseId --jq '.[0].databaseId') && [ -n "$R" ]; do sleep 3; done; echo "run $R"
until [ "$($G run view $R --json status --jq .status 2>/dev/null)" = completed ]; do sleep 8; done; $G run view $R --json conclusion --jq .conclusion
$G run view $R --log 2>/dev/null | grep -aE "rror|effects,|subtitle \"" | sed 's/.*Z //' | sort -u | head -12 | cut -c1-240; mkdir -p "$O"; $G run download $R -n film3d -D "$O" && ls "$O"
