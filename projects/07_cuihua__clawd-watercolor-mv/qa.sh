#!/bin/bash
set -e
cd "$(dirname "$0")"
run(){ node render.mjs --project . --duration 59.916667 "$@"; }
BLOOM=1 run --auto-shots --out contact_sheet.jpg
run --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --out qa/feed.jpg
run --auto-shots --silhouette --nosub --frames-per-shot=1 --out qa/silhouette.jpg
run --auto-shots --nosub --nochar --frames-per-shot=1 --out qa/world.jpg
run --times=0.35,1.9,4.7,7.5,10.55,13.7,15.7,18.7,21.2,22.9,27,29.8,31.3,32.6,34.1,36.7,38.9,43,44.2,45.6,47.2,48.6,51,54.1,57.3 --mobile-360 --sub-boxes --out qa/lyrics.jpg
run --strip=27.9:29.35 --fps 10 --no-decor --nosub --out qa/brake.jpg
run --metrics --audio-map --fps 4 --out qa/metrics.json
