#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ $# != 2 ]]; then
 echo "Gebruik bash Shipping/sign-play.sh /absoluut/pad/upload.jks alias" >&2
 exit 2
fi
test -f "$1"
test ! -e Builds/RiverRush-upload.aab
jarsigner -keystore "$1" -signedjar Builds/RiverRush-upload.aab Builds/RiverRush-unsigned.aab "$2"
jarsigner -verify -verbose -certs Builds/RiverRush-upload.aab
