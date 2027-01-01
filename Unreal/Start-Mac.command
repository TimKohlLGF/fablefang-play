#!/bin/sh
cd "$(dirname "$0")" || exit 1
python3 Tools/start.py
printf 'Druk op Enter om af te sluiten.'
read answer
