#!/bin/bash
# test frames on GitHub: tools/stills.sh <video> <outdir> <scale> <frame,frame,...>   (commit + push first)
cd "$(dirname "$0")/../.." || exit 1; G=code/tools/ghp.sh; V=$1 O=$2; $G workflow run stills.yml -f video=$V -f scale=$3 -f frames=$4 >/dev/null || exit 1; sleep 6
R=$($G run list --workflow stills.yml --limit 1 --json databaseId --jq '.[0].databaseId'); echo "run $R"
until [ "$($G run view $R --json status --jq .status 2>/dev/null)" = completed ]; do sleep 12; done
$G run view $R --json conclusion,jobs --jq '.conclusion, (.jobs[]|select(.conclusion!="success")|.name)'; mkdir -p "$O"; $G run download $R -n sheet -D "$O" || exit 1
$G run view $R --log 2>/dev/null | grep -aE "frame [0-9]+: |rror:|shader" | sed 's/.*Z //' | sort -u | head -20 | cut -c1-260
ls "$O"
