#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p Saved
temp=$(mktemp -d Saved/check.XXXXXXXX)
trap 'rm -rf "$temp"' EXIT
src=Source/RiverRush
cc -std=gnu11 -O2 -D_GNU_SOURCE -I"$src" Tools/check.c "$src/RushVM.c" "$src"/QJS/*.c -lm -o "$temp/check"
"$temp/check"
