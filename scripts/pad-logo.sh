#!/usr/bin/env bash
# Pads a logo with transparent space so it renders at the same pixel density as a
# reference logo. Logos are displayed at a fixed height, so matching the canvas
# height means both are scaled by the same factor on screen.
#
# Usage: scripts/pad-logo.sh <input> <output> [reference]
#   reference defaults to the A Realm Reborn logo.
set -euo pipefail

if [[ $# -lt 2 ]]; then
    echo "usage: $0 <input> <output> [reference]" >&2
    exit 1
fi

input=$1
output=$2
reference=${3:-"$(dirname "$0")/../public/xiv/logos/2.00_a-realm-reborn.webp"}

w=$(magick identify -format "%w" "$input")
h=$(magick identify -format "%h" "$input")
ref_h=$(magick identify -format "%h" "$reference")

if (( h >= ref_h )); then
    echo "$input is already ${h}px tall (reference ${ref_h}px); nothing to pad." >&2
    exit 1
fi

magick "$input" -background none -gravity center -extent "${w}x${ref_h}" \
    -define webp:lossless=true "$output"

echo "$input ${w}x${h} -> $output ${w}x${ref_h}"
