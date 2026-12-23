#!/bin/bash
echo "Blocked: nothing is rendered on this PC. Use tools/stills.sh or the render workflow (GitHub)." >&2; exit 1
# stills of chosen frames in ONE bundle/browser: tools/shots.sh <video> <outdir> <start> <end> <step> [comp=Preview]
export VIDEO=$1 REMOTION_LOOK=${REMOTION_LOOK:-full}; rm -rf "$2"; mkdir -p "$2"
npx remotion render src/index.ts ${6:-Preview} "$2" --sequence --frames=$3-$4 --every-nth-frame=$5 --image-format=jpeg --jpeg-quality=92 --concurrency=${CONC:-2} --muted --timeout=180000 --scale=${SCALE:-1} ${PROPS:+--props="$PROPS"} 2>&1 | grep -iE "error|fail|rror:" | grep -v THREE | head -8
ls "$2" | wc -l
