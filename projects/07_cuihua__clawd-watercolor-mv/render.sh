#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
node render.mjs --project . --video --duration 59.916667 --workers 1 --fps 24 --audio ../../assets/audio/07_cuihua.mp3
