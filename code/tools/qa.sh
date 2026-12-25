#!/bin/bash
# the whole QA of one video: tools/qa.sh <video.mp4> <story> <Preview|Video> <out dir>   (runs on GitHub: render.yml after every render, or qa.yml for a finished run)
set -o pipefail; M=$(realpath "$1") V=$2 C=$3; mkdir -p "$4"; O=$(realpath "$4"); cd "$(dirname "$0")/.." || exit 1
VIDEO=$V npx tsx --tsconfig src/videos/$V/tsconfig.json src/engine/check/qa_plan.ts "$O/plan.json" --soft || exit 1
python3 tools/qa_video.py "$M" "$O/plan.json" "$O" $([ "$C" = Video ] && echo --final); R=$?
[ -n "$GITHUB_STEP_SUMMARY" ] && cat "$O/qa.md" >> "$GITHUB_STEP_SUMMARY"; exit $R
