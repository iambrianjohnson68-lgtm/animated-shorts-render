#!/bin/bash
echo "Blocked: nothing is rendered on this PC. Use tools/stills.sh or the render workflow (GitHub)." >&2; exit 1
# resumable local render in chunks: tools/render_local.sh <video> <Preview|Video> <chunk frames> <tag>. Finished chunks are kept.
V=$1; C=$2; S=$3; T=$4; export VIDEO=$V REMOTION_LOOK=full; D=out/${V}_$T; mkdir -p "$D"
N=$(grep -o 'OLD_TOTAL = [0-9]*' src/videos/$V/timeline.ts | grep -o '[0-9]*')
for ((a=0; a<N; a+=S)); do b=$((a+S-1)); ((b>N-1)) && b=$((N-1)); f=$(printf "$D/c%05d.mp4" $a); [ -s "$f" ] && continue
  s=$(date +%s); npx remotion render src/index.ts $C "$D/tmp.mp4" --frames=$a-$b --muted --codec h264 --crf 13 --concurrency=2 --timeout=240000 2>&1 | grep -iE "rror" | grep -v THREE | head -4; [ -s "$D/tmp.mp4" ] && mv "$D/tmp.mp4" "$f"; echo "$a-$b $(( $(date +%s)-s ))s"; done
for f in "$D"/c*.mp4; do echo "file '$(basename $f)'"; done > "$D/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$D/list.txt" -i public/$V/mix.wav -map 0:v -map 1:a -c:v libx264 -profile:v high -preset medium -crf 17 -pix_fmt yuv420p -r 30 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart "$D/${V}_$T.mp4" && ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames:format=duration -of default=nw=1 "$D/${V}_$T.mp4"
