#!/bin/bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$1"
F="${FFMPEG:-ffmpeg}"
test -s source/lesson.wav && test -s captions.srt && test -s "$root/brand/outro-4k.mp4" || { echo 'Missing lesson.wav, captions.srt or outro'; exit 1; }
(cd source && node render.mjs)
"$F" -nostdin -y -v error -framerate 30 -i source/frames/%04d.jpg -i source/lesson.wav -i "$root/brand/outro-4k.mp4" -i captions.srt \
-filter_complex "[0:v]trim=end_frame=756,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1,setpts=PTS-STARTPTS[v];[2:v]setsar=1,setpts=PTS-STARTPTS[e];[v][e]concat=n=2:v=1:a=0[out];[1:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=end=25.2,afade=t=out:st=25:d=0.2,asetpts=PTS-STARTPTS[a];[2:a]atrim=end=4.8,asetpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=0:a=1,loudnorm=I=-16:TP=-2:LRA=9,aresample=48000[mix]" \
-map '[out]' -map '[mix]' -map 3:s -t 30 -r 30 -c:v libx264 -preset fast -crf 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -pix_fmt yuv420p -c:a aac -b:a 224k -c:s mov_text -metadata:s:s:0 language=eng -disposition:s:0 0 -movflags +faststart master-4k.mp4
"$F" -nostdin -y -v error -i master-4k.mp4 -map 0 -vf scale=1080:1920:flags=lanczos -c:v libx264 -crf 16 -preset fast -c:a copy -c:s copy -disposition:s:0 0 -movflags +faststart share.mp4
python3 "$root/tools/optional.py" master-4k.mp4 share.mp4
