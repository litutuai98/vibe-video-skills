#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
P=projects/05_xiaozhen_guniang__single-line-mv
V=assets/examples/05_xiaozhen_guniang__single-line-mv.mp4
A=assets/audio/05_xiaozhen_guniang.mp3
node skills/single-line-mv/scripts/render.mjs --project "$P" --duration 31.08 --video --fps 24 --workers 2 --audio "$A" --out "$P/out/master.mp4"
# Keep the entire last AAC packet irrespective of the video frame boundary.
ffmpeg -v error -y -i "$P/out/master.mp4" -i "$A" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart "$V"
