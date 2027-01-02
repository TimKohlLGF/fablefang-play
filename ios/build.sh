#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
xcodebuild -version
node game.mjs
command -v xcodegen || HOMEBREW_NO_AUTO_UPDATE=1 brew install xcodegen
icons=Assets.xcassets/AppIcon.appiconset
mkdir -p "$icons" output
echo '{"info":{"author":"xcode","version":1}}' > Assets.xcassets/Contents.json
echo '{"images":[{"filename":"Icon.png","idiom":"universal","platform":"ios","size":"1024x1024"}],"info":{"author":"xcode","version":1}}' > "$icons/Contents.json"
sips -s format png -z 1024 1024 Icon.jpg --out "$icons/Icon.png"
xcodegen generate
if [[ ${1:-} == --prepare ]]; then exit; fi
build() {
  xcodebuild -quiet -project RiverRush.xcodeproj -scheme RiverRush -configuration "$1" -destination "generic/platform=$2" -derivedDataPath "$PWD/.build-ios" CODE_SIGNING_ALLOWED=NO build
}
build Release iOS
mkdir -p output/Payload
ditto .build-ios/Build/Products/Release-iphoneos/RiverRush.app output/Payload/RiverRush.app
test -s output/Payload/RiverRush.app/game.html
test -s output/Payload/RiverRush.app/PrivacyInfo.xcprivacy
(cd output && ditto -c -k --keepParent Payload RiverRush-unsigned.ipa && unzip -tq RiverRush-unsigned.ipa)
build Debug "iOS Simulator"
ditto .build-ios/Build/Products/Debug-iphonesimulator/RiverRush.app output/RiverRush.app
codesign --force --sign - --timestamp=none output/RiverRush.app
ditto -c -k --keepParent output/RiverRush.app output/RiverRush-Simulator.zip
