#!/usr/bin/env bash
# Build a Safari (and optionally iOS) app that contains this web extension.
# Run on macOS with Xcode installed. Requires xcrun safari-web-extension-packager.

set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXTENSION_DIR="$SCRIPT_DIR"
OUTPUT_DIR="$SCRIPT_DIR/dist"
PROJECT_NAME="SearX for Safari"

mkdir -p "$OUTPUT_DIR"
cd "$OUTPUT_DIR"

xcrun safari-web-extension-packager \
  "$EXTENSION_DIR" \
  --project-name "$PROJECT_NAME"

echo ""
echo "Done. Open dist/SearX for Safari/SearX for Safari.xcodeproj in Xcode."
echo "Then: Product → Archive (or Run) to build and install."
