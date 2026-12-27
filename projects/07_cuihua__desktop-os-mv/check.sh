#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
function desktop_render_check() {
  node ../../skills/desktop-os-mv/scripts/render.mjs --project . --duration 59.9 "$@"
}
case "$1" in
  preview)
    desktop_render_check --times=0.25,1.76,3.91,5.23,7.25,9,11.13,13.31,14.12,16,18.64,19.98,21.28,23.48,25.33,26.34,27.45,28.4,29.9,31.34,32.62,34.2,36.37,37.22,38.8,41.2,42.94,44.07,45.65,47.15,48.55,49.41,51.5,52.78,53.6,54.6,55.6,56.88,57.91,59.04 --mobile-360 --out analysis/lyric-grid.png ;;
  qa)
    desktop_render_check --auto-shots --frames-per-shot=2 --mobile-360 --out contact_sheet.png
    desktop_render_check --auto-shots --frames-per-shot=1 --mobile-360 --silhouette --nosub --out analysis/silhouette.png
    desktop_render_check --auto-shots --frames-per-shot=1 --mobile-360 --no-lyrics --nochar --out analysis/plates.png
    desktop_render_check --times=0.2,0.8,1.5,2.5,3,3.87,4.45,6.86,11.32,13.28,16.3,18.23,20.77,22.95,26.15,29.7,31.02,32.54,34.2,36.4,38.7,42.8,44.22,45.57,47,48.43,49.36,53.76,56.33 --mobile-360 --feed-card --sub-boxes --out analysis/feed.png
    desktop_render_check --strip=26.6:27.8 --fps 10 --no-decor --nosub --out analysis/brake.png
    desktop_render_check --metrics --audio-map --fps 4 --out analysis/check.json
    desktop_render_check --metrics --no-lyrics --nochar --fps 4 --out analysis/plates.json ;;
  video)
    desktop_render_check --video --fps 30 --workers 2 --audio ../../assets/audio/07_cuihua.mp3 ;;
esac
