#!/usr/bin/env bash
# Clean copy without the private library and without this repository's history.
set -euo pipefail
out="${1:?usage: ./make_public.sh <new-folder>}"
[ -e "$out" ] && { echo "$out already exists"; exit 1; }
mkdir -p "$out"
git archive HEAD -- . ':!skill/library' ':!make_public.sh' | tar -x -C "$out"
sed -i.bak '/## Before going public/,$d; /library\//d' "$out/README.md" && rm "$out/README.md.bak"
git -C "$out" init -q -b main
echo "Ready in $out. Add a LICENSE, review, then push to a NEW repository."
