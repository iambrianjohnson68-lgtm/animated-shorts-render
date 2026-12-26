#!/bin/bash
# all frames of the newest (or given) render3d run as one big labelled sheet: sheet.sh <outdir> <columns> [run] [tile WxH]
cd "$(dirname "$0")/../.." || exit 1; G=code/tools/ghp.sh; O=$1; R=${3:-$($G run list --workflow render3d.yml --limit 1 --json databaseId --jq '.[0].databaseId')}; M="/c/Program Files/ImageMagick-7.1.2-Q16-HDRI/magick.exe"
rm -rf "$O/f"; mkdir -p "$O/f"; $G run download $R -p 'f3d-*' -D "$O/f" >/dev/null; mkdir -p "$O/n"; cp -f "$O"/f/*/*.jpg "$O/n/"; "$M" montage -label '%t' "$O"/n/*.jpg -geometry ${4:-300x533}+2+2 -tile $2x -quality 88 "$O/big.jpg"; ls "$O/n" | wc -l
