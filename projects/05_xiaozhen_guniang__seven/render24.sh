#!/bin/bash
# Local, full-length renders for the four 720p Canvas skills. Keep the complete final AAC packet.
set -euo pipefail
cd "$(dirname "$0")"
case "${1-}" in
  single-line-mv|ink-scroll-mv|paper-type-mv|pixel-journey-mv) style="$1";;
  *) echo "Expected single-line-mv, ink-scroll-mv, paper-type-mv or pixel-journey-mv" >&2; exit 2;;
esac
mkdir -p "$style/out"
temp="$(mktemp -d "$style/out/render.XXXXXX")"
node "../../skills/$style/scripts/render.mjs" --project "$style" --duration 31.084 --video --workers 2 --fps 24 --out "$temp/picture.mp4"
ffmpeg -v error -nostdin -i "$temp/picture.mp4" -i ../../assets/audio/05_xiaozhen_guniang.mp3 -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart "$temp/mux.mp4"
mv "$temp/mux.mp4" "$style/out/final.mp4"
unlink "$temp/picture.mp4"
rmdir "$temp"
ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames -of compact "$style/out/final.mp4"
