#!/usr/bin/env bash
# Encodes the recorded frames and lays the game's music under them.
# Usage: video/build.sh <output dir from record.js> <output mp4>
set -euo pipefail
OUT="$1"; MP4="$2"
HERE="$(cd "$(dirname "$0")" && pwd)"; AUDIO="$HERE/../public/audio"
X=1.5   # crossfade into SPRINGTIME at the Scene 10 cut
read TOTAL SPRING A1END A2LEN A2OUT DELAY < <(python3 -c "
import json,sys; t=json.load(open(sys.argv[1])); T,S,X=t['total'],t['spring'],$X
print(f'{T:.3f} {S:.3f} {S+X:.3f} {T-S:.3f} {T-S-3:.3f} {int(S*1000)}')" "$OUT/timeline.json")
(cd "$OUT/frames" && ffmpeg -v error -y -f concat -safe 0 -i list.ffconcat -vf "fps=30,format=yuv420p" \
  -c:v libx264 -preset slow -crf 18 -r 30 "$OUT/silent.mp4")
ffmpeg -v error -y -i "$OUT/silent.mp4" -stream_loop 2 -i "$AUDIO/corpo_theme.ogg" -stream_loop 2 -i "$AUDIO/springtime.ogg" \
  -filter_complex "\
[1:a]atrim=0:$A1END,afade=t=in:d=1.5,afade=t=out:st=$SPRING:d=$X,asetpts=N/SR/TB[a1];\
[2:a]atrim=0:$A2LEN,afade=t=in:d=$X,afade=t=out:st=$A2OUT:d=3,adelay=$DELAY:all=1[a2];\
[a1][a2]amix=inputs=2:normalize=0,volume=0.8,atrim=0:$TOTAL[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$MP4"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact=p=0 "$MP4"
