#!/bin/bash
# wait for a full HD run, download it into code/out/final_<run>, copy it (never overwriting) to renders/Non finalized/<story>/<name>, print GitHub's checks
# tools/fetch_final.sh <run id> <story> <file name>
cd "$(dirname "$0")/../.." || exit 1; G=code/tools/ghp.sh; R=$1 V=$2 N=$3; until [ "$($G run view $R --json status --jq .status 2>/dev/null)" = completed ]; do sleep 90; done
$G run view $R --json conclusion,jobs --jq '.conclusion, (.jobs[]|select(.conclusion!="success")|[.name,.conclusion]|@tsv)'; D=code/out/final_$R; mkdir -p "$D" "renders/Non finalized/$V"
for a in sheets-$V-Video final-$V-Video; do for n in 1 2 3; do $G run download $R -n $a -D "$D" && break; sleep 20; done; done; [ "$($G run view $R --json conclusion --jq .conclusion)" = success ] && cp -n "$D/${V}_Video.mp4" "renders/Non finalized/$V/$N"
J=$($G run view $R --json jobs --jq '.jobs[]|select(.name=="join")|.databaseId'); $G api repos/iambrianjohnson68-lgtm/animated-shorts-render/actions/jobs/$J/logs | grep -aE 'frames written|black patches|frozen stretches|duration=' | sed 's/.*Z //'
ffprobe -v error -select_streams v -show_entries stream=codec_name,profile,width,height,pix_fmt,color_space,color_transfer,color_primaries,r_frame_rate,nb_frames -of default=nw=1 "$D/${V}_Video.mp4"; ls -la "$D"
$G run download $R -n qa-$V-Video -D "$D/qa" 2>/dev/null; [ -f "$D/qa/qa.md" ] && cat "$D/qa/qa.md"
