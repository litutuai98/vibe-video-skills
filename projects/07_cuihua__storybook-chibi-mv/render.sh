#!/bin/bash
set -eu
cd "$(dirname "$0")"
r=../../skills/storybook-chibi-mv/scripts/render.mjs
draw() { node "$r" --duration 59.9 --project . "$@"; }
case "${1:-video}" in
  review)
    draw --auto-shots --mobile-360 --frames-per-shot=2 --out contact_sheet.png
    draw --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --out analysis/opening.png
    draw --times=1.9,3.78,8.9,14.15,17.31,23.20,27.3,29.9,32.64,34.4,37.4,40.2,42.81,49.75,58.4 --mobile-360 --sub-boxes --out analysis/subtitles.png
    draw --auto-shots --frames-per-shot=2 --silhouette --nosub --mobile-360 --out analysis/silhouette.png
    draw --auto-shots --frames-per-shot=2 --nosub --nochar --mobile-360 --out analysis/backgrounds.png
    draw --strip=26.50:27.65 --fps 10 --no-decor --nosub --out analysis/tear.png
    draw --metrics --audio-map --fps 4 --out analysis/metrics.json
    ;;
  video)
    draw --video --workers 2 --fps 30 --audio ../../assets/audio/07_cuihua.mp3
    ;;
esac
