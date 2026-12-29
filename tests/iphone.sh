#!/bin/bash
set -euo pipefail
app="$RUNNER_TEMP/WebKitCheck.app"
mkdir -p "$app"
cp index.html "$app"
cat > "$app/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>WebKitCheck</string>
<key>CFBundleIdentifier</key><string>test.fablefang.WebKitCheck</string>
<key>CFBundleName</key><string>WebKitCheck</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>1</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>MinimumOSVersion</key><string>16.0</string>
<key>LSRequiresIPhoneOS</key><true/>
<key>UIDeviceFamily</key><array><integer>1</integer><integer>2</integer></array>
<key>UILaunchScreen</key><dict/>
<key>UISupportedInterfaceOrientations</key><array><string>UIInterfaceOrientationPortrait</string></array>
</dict></plist>
PLIST
xcodebuild -version
xcrun --sdk iphonesimulator swiftc -parse-as-library -swift-version 5 -target "$(uname -m)-apple-ios16.0-simulator" -sdk "$(xcrun --sdk iphonesimulator --show-sdk-path)" tests/WebKitSmoke.swift -o "$app/WebKitCheck"
codesign --force --sign - "$app"
for family in iPhone iPad; do
  device=$(xcrun simctl list devices available --json | python3 -c 'import json,sys
all=[d for k,v in json.load(sys.stdin)["devices"].items() if "iOS" in k for d in v if d["name"].startswith(sys.argv[1])]
best=next((d for d in all if "Pro Max" in d["name"] or "13-inch" in d["name"]),all[0])
print(best["name"],file=sys.stderr)
print(best["udid"])' "$family")
  xcrun simctl bootstatus "$device" -b
  xcrun simctl install "$device" "$app"
  log="$RUNNER_TEMP/$family.log"
  xcrun simctl launch --console "$device" test.fablefang.WebKitCheck > "$log" 2>&1 &
  for tick in {1..80}; do
    if grep -Eq 'SIM_OK|SIM_FAILED|JS_FAILURE' "$log"; then break; fi
    sleep 1
  done
  cat "$log"
  grep -q SIM_OK "$log" && ! grep -q JS_FAILURE "$log" || exit 1
  xcrun simctl shutdown "$device"
done
