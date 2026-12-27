#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p qa
draw(){ node ../../../skills/single-line-mv/scripts/render.mjs --project . --duration 31.084 --mobile-360 "$@"; }
draw --times=0,1.5,2.9,4.8,5.8,7.5,8.8,10.6,11.75,12.2,13.8,14.9,16,17.9,18.6,20.3,21.4,23.95,25.1,27.45,28.6,29.2,30.08,31.04 --out qa/shots.jpg
draw --strip=28.83:29.4 --fps 12 --no-decor --out qa/chord.jpg
draw --times=2.65,5.85,8.84,11.57,13.84,17.05,19.67,23.45,26.77,28.33,30.23,31.04 --sub-boxes --out qa/words.jpg
