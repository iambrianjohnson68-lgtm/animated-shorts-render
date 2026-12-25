#!/bin/bash
# wait for a preview run, download it, put it into "renders/Non finalized/<story>/<name>.mp4", print GitHub's checks
# tools/fetch_preview.sh <run id> <story> <file name>
cd "$(dirname "$0")/../.." || exit 1; G=code/tools/ghp.sh; R=$1 V=$2 N=$3; until [ "$($G run view $R --json status --jq .status 2>/dev/null)" = completed ]; do sleep 45; done
$G run view $R --json conclusion,jobs --jq '.conclusion, (.jobs[]|select(.conclusion!="success")|[.name,.conclusion]|@tsv)'; D=code/out/prev_$R; mkdir -p "$D" "renders/Non finalized/$V"
for a in sheets-$V-Preview final-$V-Preview; do for n in 1 2 3; do $G run download $R -n $a -D "$D" && break; sleep 15; done; done; cp -n "$D/${V}_Preview.mp4" "renders/Non finalized/$V/$N"
J=$($G run view $R --json jobs --jq '.jobs[]|select(.name=="join")|.databaseId'); $G api repos/iambrianjohnson68-lgtm/animated-shorts-render/actions/jobs/$J/logs | grep -aE 'frames written|black patches|frozen stretches|duration=' | sed 's/.*Z //'; ls -la "$D"
$G run download $R -n qa-$V-Preview -D "$D/qa" 2>/dev/null; [ -f "$D/qa/qa.md" ] && cat "$D/qa/qa.md"
