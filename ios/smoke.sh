#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/output"
id=$(xcrun simctl list devices available -j | python3 -c 'import json,sys; print(next(d["udid"] for r,ds in json.load(sys.stdin)["devices"].items() if "iOS" in r for d in ds if "iPhone" in d["name"]))')
xcrun simctl bootstatus "$id" -b
xcrun simctl install "$id" RiverRush.app
bundle=nl.timsapp.riverrush
dir="$(xcrun simctl get_app_container "$id" "$bundle" data)/Documents"
mkdir -p "$dir"
rm -f "$dir"/{lobby,begin,battle}
xcrun simctl launch "$id" "$bundle" -RRSmoke
for screen in lobby battle; do
  for i in {1..60}; do [[ -f "$dir/$screen" ]] && break; sleep 1; done
  sleep 3
  xcrun simctl io "$id" screenshot "$screen.png"
  test -f "$dir/$screen"
  touch "$dir/begin"
done
