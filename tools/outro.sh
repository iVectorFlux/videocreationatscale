#!/bin/bash
set -eu
cd "$(dirname "$0")/../brand"
node render.mjs
"${FFMPEG:-ffmpeg}" -v error -y -framerate 30 -i frames/%04d.jpg -i outro.mp4 -map 0:v -map 1:a -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset fast -crf 14 -c:a copy -movflags +faststart outro-4k.mp4
