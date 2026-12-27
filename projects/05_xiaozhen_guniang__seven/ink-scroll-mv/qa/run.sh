#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
audit(){ node ../../../skills/ink-scroll-mv/scripts/render.mjs --project . --duration 31.084 "$@"; }
audit --auto-shots --mobile-360 --out qa/keys.jpg
audit --strip=6.65:7.45 --fps 10 --no-decor --mobile-360 --out qa/oar.jpg
audit --times=0,2.49,5.78,8.81,11.83,14.95,17.45,20.69,23.65,27.37,28.92,29.07,30.19,30.4,31.04 --sub-boxes --mobile-360 --out qa/cuts.jpg
