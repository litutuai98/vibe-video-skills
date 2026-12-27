#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
node render.mjs --project . --video --duration 31.084 --workers 1 --fps 24 --audio ../../../assets/audio/05_xiaozhen_guniang.mp3
