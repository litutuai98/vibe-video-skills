#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
P=$PWD
S=../../../skills/storybook-chibi-mv
A=../../../assets/audio/05_xiaozhen_guniang.mp3
draw () { node "$S/scripts/render.mjs" --project "$P" --duration 31.084 "$@"; }
case "${1:-preview}" in
preview) draw --auto-shots --mobile-360 --out "$P/contact_sheet.png";;
qa) draw --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --out "$P/qa/open.png"
draw --auto-shots --silhouette --nosub --mobile-360 --out "$P/qa/silhouette.png"
draw --auto-shots --nosub --nochar --mobile-360 --out "$P/qa/world.png"
draw --times=3,6.5,10.9,14,17.5,19.5,22,26.5,28.4,30 --mobile-360 --sub-boxes --out "$P/qa/boxes.png"
draw --strip=0.6:1.8 --fps 10 --no-decor --nosub --out "$P/qa/gift.png"
draw --metrics --audio-map --fps 4 --out "$P/qa/metrics.json";;
video) draw --video --workers 2 --fps 24 --out "$P/out/picture.mp4"
ffmpeg -hide_banner -loglevel error -y -i out/picture.mp4 -i "$A" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart out/final.mp4;;
esac
