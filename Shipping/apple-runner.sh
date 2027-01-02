#!/bin/bash
# Intended only for an ephemeral GitHub-hosted macOS runner.
set -euo pipefail
umask 077
[[ "${GITHUB_ACTIONS:-}" == true && "${RUNNER_OS:-}" == macOS && "${RUNNER_ENVIRONMENT:-}" == github-hosted ]] || exit 1
: "${APPLE_CERT_P12_B64:?}" "${APPLE_CERT_PASSWORD:?}" "${APPLE_PROFILE_B64:?}" "${APPLE_TEAM_ID:?}"
temp=$(mktemp -d "$RUNNER_TEMP/rr.XXXXXXXX")
keychain="$temp/signing.keychain-db"
profile=""
cleanup() {
  security delete-keychain "$keychain" >/dev/null 2>&1 || true
  if [[ -n "$profile" ]]; then rm -f "$profile"; fi
  rm -rf "$temp"
}
trap cleanup EXIT
printf '%s' "$APPLE_PROFILE_B64" | base64 -D > "$temp/profile.mobileprovision"
printf '%s' "$APPLE_CERT_P12_B64" | base64 -D > "$temp/cert.p12"
security cms -D -i "$temp/profile.mobileprovision" > "$temp/profile.plist"
APPLE_PROFILE_UUID=$(python3 Shipping/apple-profile.py "$temp/profile.plist")
export APPLE_PROFILE_UUID
profiles="$HOME/Library/Developer/Xcode/UserData/Provisioning Profiles"
mkdir -p "$profiles"
pending="$profiles/$APPLE_PROFILE_UUID.mobileprovision"
test ! -e "$pending"
cp "$temp/profile.mobileprovision" "$pending"
profile="$pending"
pass=$(openssl rand -hex 32)
security create-keychain -p "$pass" "$keychain"
security set-keychain-settings -lut 3600 "$keychain"
security unlock-keychain -p "$pass" "$keychain"
security import "$temp/cert.p12" -k "$keychain" -P "$APPLE_CERT_PASSWORD" -T /usr/bin/codesign -T /usr/bin/security
unset APPLE_CERT_P12_B64 APPLE_CERT_PASSWORD APPLE_PROFILE_B64
security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k "$pass" "$keychain" >/dev/null
security list-keychains -d user -s "$keychain"
security find-identity -p codesigning -v "$keychain" | grep -q 'Apple Distribution'
bash Shipping/archive-ios.sh
