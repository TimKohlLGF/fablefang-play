#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/output"
python3 -u <<'PY'
import subprocess as sp, json, time, pathlib

def sim(*args, timeout=60):
    print("simctl",*args,flush=True)
    return sp.check_output(["xcrun","simctl",*args],text=True,timeout=timeout).strip()

devices=json.loads(sim("list","devices","available","-j"))["devices"]
phones=[(runtime,d) for runtime,items in devices.items() if "iOS" in runtime for d in items if "iPhone" in d["name"]]
large=[p for p in phones if "Pro Max" in p[1]["name"]]
phones=large or phones
runtime,phone=min(phones,key=lambda pair:("iOS-18" not in pair[0],"Pro" in pair[1]["name"],"Max" in pair[1]["name"]))
print(runtime,phone["name"])
uid=phone["udid"]
bundle="nl.timsapp.riverrush"
if phone["state"]!="Booted":
    sim("boot",uid)
try:
    print(sim("bootstatus",uid,timeout=420)[-400:])
except sp.TimeoutExpired:
    print("Boot status timed out, checking installation directly")
try:
    sim("install",uid,"RiverRush.app",timeout=180)
    data=pathlib.Path(sim("get_app_container",uid,bundle,"data"))/"Documents"
    data.mkdir(exist_ok=True)
    for name in ("lobby","begin","battle"):
        (data/name).unlink(missing_ok=True)
    print(sim("launch",uid,bundle,"-RRSmoke",timeout=180))
    for screen in ("lobby","battle"):
        for i in range(90):
            if (data/screen).exists(): break
            time.sleep(1)
        time.sleep(4)
        sim("io",uid,"screenshot",screen+".png")
        if not (data/screen).exists(): raise RuntimeError("Missing "+screen)
        (data/"begin").touch()
except Exception:
    sim("io",uid,"screenshot","failure.png",timeout=20)
    raise
PY
