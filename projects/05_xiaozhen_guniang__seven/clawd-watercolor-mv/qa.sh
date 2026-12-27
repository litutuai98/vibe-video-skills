#!/bin/bash
set -eu
cd "$(dirname "$0")"
audit(){ node render.mjs --project . --duration 31.084 "$@"; }
audit --auto-shots --out contact_sheet.jpg
audit --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --out qa/feed.jpg
audit --auto-shots --frames-per-shot=1 --nosub --silhouette --mobile-360 --out qa/silhouette.jpg
audit --auto-shots --frames-per-shot=1 --nosub --nochar --mobile-360 --out qa/world.jpg
audit --times=3.8,6.9,11.42,13.6,16.9,20.36,23.9,26,28,29.8 --mobile-360 --sub-boxes --out qa/lyrics.jpg
audit --strip=0.4:1.6 --fps 10 --no-decor --nosub --mobile-360 --out qa/reverse.jpg
audit --metrics --audio-map --fps 4 --out qa/metrics.json
