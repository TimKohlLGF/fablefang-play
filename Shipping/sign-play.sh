#!/bin/bash
# Perform local signing. Use a pre-registered upload certificate to pin the identity.
set -euo pipefail
umask 077
if [[ $# != 3 ]]; then
 echo "Gebruik bash Shipping/sign-play.sh /pad/upload.jks alias /pad/upload-cert.pem" >&2
 exit 2
fi
root=$(cd "$(dirname "$0")/.." && pwd)
src="$root/Builds/RiverRush-unsigned.aab"
dest="$root/Builds/RiverRush-upload.aab"
test -f "$1" && test -f "$3" && test -s "$src" || { echo "Sleutel, certificaat of AAB ontbreekt" >&2; exit 1; }
test ! -e "$dest" || { echo "Doelbestand bestaat al" >&2; exit 1; }
tmp=$(mktemp -d "$root/Builds/.verify.XXXXXXXX")
trap 'rm -rf "$tmp"' EXIT
options=()
if [[ -n ${PLAY_STORE_PASSWORD:-} ]]; then options+=(-storepass:env PLAY_STORE_PASSWORD); fi
if [[ -n ${PLAY_KEY_PASSWORD:-} ]]; then options+=(-keypass:env PLAY_KEY_PASSWORD); fi
jarsigner -keystore "$1" "${options[@]}" -signedjar "$tmp/upload.aab" "$src" "$2"
jarsigner -verify "$tmp/upload.aab"
java "$root/Shipping/VerifyUpload.java" "$tmp/upload.aab" "$3"
ln "$tmp/upload.aab" "$dest"
echo "Gecontroleerd en ondertekend: $dest"
