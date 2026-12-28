#!/bin/bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$1"
F="${FFMPEG:-ffmpeg}"
test -s source/lesson.wav && test -s captions.srt && test -s "$root/brand/outro-4k.mp4" || { echo 'Missing lesson.wav, captions.srt or outro'; exit 1; }
(cd source && node render.mjs)
bash "$root/tools/encode.sh" "$PWD"
