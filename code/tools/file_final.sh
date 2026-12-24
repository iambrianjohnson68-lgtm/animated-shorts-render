#!/bin/bash
# put a checked full HD video in renders/<story>/ and archive it with its story, script and data (never overwrites)
# tools/file_final.sh <run> <story> <version, e.g. v3>
cd "$(dirname "$0")/../.." || exit 1; R=$1 V=$2 N=$3; S="code/out/final_$R/${V}_Video.mp4"; A="archive/$V/$N"; F="renders/$V/${V}_${N}_FULL_HD.mp4"
[ -f "$S" ] || { echo "no $S"; exit 1; }; [ -e "$A" ] && { echo "$A exists already, nothing changed"; exit 1; }; [ -e "$F" ] && { echo "$F exists already, nothing changed"; exit 1; }
mkdir -p "$A" "renders/$V"; cp -n "$S" "$F"; cp -n "$S" "$A/"; cp -rn "code/src/videos/$V" "$A/story"; cp -rn "code/data/$V" "$A/data"; cp -rn "code/public/$V" "$A/public"; cp -n code/out/final_$R/sheet_*.jpg "$A/"; code/tools/ghp.sh run view $R --json headSha --jq .headSha > "$A/commit.txt"
cmp "$S" "$F" && cmp "$S" "$A/${V}_Video.mp4" && echo "same bytes: $F and $A"; ls "$A"; du -sh "$A" | cut -f1
