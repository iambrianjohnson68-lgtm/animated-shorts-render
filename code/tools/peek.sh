#!/bin/bash
# full-size frames out of a finished render, cut on GitHub:  tools/peek.sh <run> <out.jpg> <height> <frame,frame,...>
cd "$(dirname "$0")/../.." || exit 1; G=code/tools/ghp.sh; T="peek $1 $4"
$G workflow run peek.yml -f run=$1 -f frames=$4 -f height=$3 >/dev/null || exit 1; for i in $(seq 12); do sleep 5; ID=$($G run list --workflow peek.yml --limit 10 --json databaseId,displayTitle --jq ".[]|select(.displayTitle==\"$T\")|.databaseId" | head -1); [ -n "$ID" ] && break; done
until [ "$($G run view $ID --json status --jq .status)" = completed ]; do sleep 5; done; D=$(mktemp -d); $G run download $ID -n peek -D "$D" && mkdir -p "$(dirname "$2")" && mv "$D/peek.jpg" "$2" && echo "$2"
