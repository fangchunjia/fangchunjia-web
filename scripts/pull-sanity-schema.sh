#!/usr/bin/env sh
# Pull the extracted Sanity schema from the Studio repo (private, so this uses your
# GitHub SSH key). In the Studio, run `sanity schema extract` and push first.
# Usage: scripts/pull-sanity-schema.sh [ref]   (default ref: main)
set -eu

REPO="git@github.com:fangchunjia/fangchunjia-studio.git"
REF="${1:-main}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/schema.json"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Blobless, no-checkout clone: only schema.json's blob is actually downloaded.
git clone --quiet --depth 1 --branch "$REF" --filter=blob:none --no-checkout "$REPO" "$TMP"
git -C "$TMP" show HEAD:schema.json > "$OUT"
echo "schema.json <- fangchunjia-studio@$REF ($(git -C "$TMP" rev-parse --short HEAD))"
