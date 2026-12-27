#!/bin/bash
set -eu
cd "$(dirname "$0")"
node ../../../skills/desktop-os-mv/scripts/render.mjs --project "$PWD" --duration 31.084 "$@"
