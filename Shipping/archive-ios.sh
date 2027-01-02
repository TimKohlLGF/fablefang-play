#!/bin/bash
# Apple distribution signing uses a previously installed identity and profile.
set -euo pipefail
cd "$(dirname "$0")/../ios"
bash build.sh --prepare
out=$(mktemp -d "$PWD/output/archive.XXXXXXXX")
archive="$out/RiverRush.xcarchive"
opts=( -project RiverRush.xcodeproj -scheme RiverRush -destination 'generic/platform=iOS' -configuration Release -archivePath "$archive" )
if [[ ${1:-} == --unsigned ]]; then
    xcodebuild -quiet "${opts[@]}" CODE_SIGNING_ALLOWED=NO archive
else
    : "${APPLE_TEAM_ID:?Apple Team ID ontbreekt}" "${APPLE_PROFILE_UUID:?Profiel ontbreekt}"
    [[ $APPLE_TEAM_ID =~ ^[A-Z0-9]{10}$ && $APPLE_PROFILE_UUID =~ ^[a-fA-F0-9-]{36}$ ]]
    xcodebuild -quiet "${opts[@]}" DEVELOPMENT_TEAM="$APPLE_TEAM_ID" CODE_SIGN_STYLE=Manual CODE_SIGN_IDENTITY="Apple Distribution" PROVISIONING_PROFILE_SPECIFIER="$APPLE_PROFILE_UUID" archive
fi
app="$archive/Products/Applications/RiverRush.app"
test -s "$app/RiverRush" && test -s "$app/Assets.car" || exit 1
cmp Sources/RiverRush/Resources/game.html "$app/game.html"
plutil -lint "$app/PrivacyInfo.xcprivacy"
python3 - "$app" <<'PY'
import sys,pathlib,plistlib
app=pathlib.Path(sys.argv[1])
pl=plistlib.loads((app/'Info.plist').read_bytes())
assert pl['CFBundleIdentifier']=='nl.timsapp.riverrush'
assert pl['CFBundleVersion']=='5' and pl['CFBundleShortVersionString']=='0.3.0'
assert int(pl['DTXcode'])>=2600
print('Archive verified',pl['CFBundleIdentifier'],pl['DTSDKName'],pl['CFBundleVersion'])
PY
if [[ ${1:-} == --unsigned ]]; then
    echo "Unsigned archive test complete"
    exit 0
fi
codesign --verify --deep --strict "$app"
python3 - "$out/options.plist" <<'PY'
import sys,os,plistlib
with open(sys.argv[1],'wb') as f:
    plistlib.dump(dict(method='app-store-connect',destination='export',signingStyle='manual',
      teamID=os.environ['APPLE_TEAM_ID'],signingCertificate='Apple Distribution',
      manageAppVersionAndBuildNumber=False,
      provisioningProfiles={'nl.timsapp.riverrush':os.environ['APPLE_PROFILE_UUID']}),f)
PY
xcodebuild -exportArchive -archivePath "$archive" -exportOptionsPlist "$out/options.plist" -exportPath "$out/distribution"
test -s "$out/distribution/RiverRush.ipa"
ditto -x -k "$out/distribution/RiverRush.ipa" "$out/check"
codesign --verify --deep --strict "$out/check/Payload/RiverRush.app"
cmp "$app/game.html" "$out/check/Payload/RiverRush.app/game.html"
mkdir -p ../Builds
ln "$out/distribution/RiverRush.ipa" ../Builds/RiverRush-AppStore.ipa
