#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 1 ]; then
  echo "Usage: bash scripts/new_project.sh <target-project-dir>" >&2
  exit 2
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
TEMPLATE_DIR="${SKILL_ROOT}/assets/template"
TARGET_DIR="$1"

if [ -e "${TARGET_DIR}" ] && [ -n "$(ls -A "${TARGET_DIR}" 2>/dev/null || true)" ]; then
  echo "ERROR: Target directory already exists and is not empty: ${TARGET_DIR}" >&2
  exit 1
fi

mkdir -p "${TARGET_DIR}"
cp -R "${TEMPLATE_DIR}/." "${TARGET_DIR}/"

echo "Checking local tools..."
command -v node >/dev/null 2>&1 || { echo "ERROR: node (>=22) is required." >&2; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "ERROR: npm is required to install p5 and p5.brush." >&2; exit 1; }
command -v python3 >/dev/null 2>&1 || { echo "ERROR: python3 is required." >&2; exit 1; }

echo "Installing external runtime dependencies (p5 + p5.brush) in ${TARGET_DIR}..."
(cd "${TARGET_DIR}" && npm install --no-fund --no-audit)

echo "OK: Project initialized at ${TARGET_DIR}"
