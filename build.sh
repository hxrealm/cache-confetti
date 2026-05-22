#!/bin/bash
set -e

# Packaging script for Chrome extension
# Usage: ./build.sh
# Output: Cache-Confetti-V1.0.0.zip

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# Read version from manifest.json
VERSION=$(python3 -c "import json; print(json.load(open('manifest.json'))['version'])" 2>/dev/null \
  || grep -o '"version": *"[^"]*"' manifest.json | head -1 | sed 's/.*"\([^"]*\)"$/\1/')

if [ -z "$VERSION" ]; then
  echo "Error: unable to read version from manifest.json"
  exit 1
fi

# Build package name from extension name
NAME="cache-confetti"
ZIP_NAME="${NAME}-V${VERSION}.zip"

# Files to include (Chrome extension essentials)
INCLUDE_FILES=(
  "manifest.json"
  "background.js"
  "animation_frames.js"
  "icon16.png"
  "icon48.png"
  "icon128.png"
  "_locales"
)

# Remove old zip if exists
rm -f "$ZIP_NAME"

# Create zip
echo "Building ${ZIP_NAME} ..."
zip -r "$ZIP_NAME" "${INCLUDE_FILES[@]}" -x "*.DS_Store" -x "__MACOSX/*"

echo "Done: ${ZIP_NAME} ($(du -h "$ZIP_NAME" | cut -f1))"
