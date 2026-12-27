#!/bin/bash
set -eu
cd "$(dirname "$0")"
mkdir -p qa
shot(){ bash preview.sh "$@"; }
shot --times=0.2,0.8,1.5,2.5,3,5.5,8.2,11.7,14.3,18,20.7,24.35,26.7,28.3,29.84,30.25,31.04 --mobile-360 --feed-card --nosub --out qa/feed.jpg
shot --times=2.83,5.5,6.16,8.3,9.14,11.71,12.59,14.39,15.33,18.13,18.68,20.85,21.57,24.4,25.22,26.91,27.72,28.48,29.34,30.21 --mobile-360 --sub-boxes --out qa/subboxes.jpg
shot --auto-shots --silhouette --nosub --mobile-360 --out qa/silhouette.jpg
shot --auto-shots --no-lyrics --nochar --mobile-360 --out qa/plates.jpg
shot --strip=0.7:1.9 --fps 10 --no-decor --nosub --out qa/contact.jpg
shot --metrics --fps 4 --audio-map --out qa/metrics.json
shot --metrics --fps 4 --no-lyrics --nochar --out qa/background.json
shot --auto-shots --mobile-360 --out contact_sheet.jpg
