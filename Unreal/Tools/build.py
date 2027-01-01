"""Prepare, compile, generate material, optionally package a development build."""
import subprocess,os,sys,platform,argparse
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('--engine',type=Path,required=True,help='Path containing Engine/')
p.add_argument('--package',choices=['Android','IOS'])
a=p.parse_args()
root=Path(__file__).resolve().parents[1]
engine=a.engine.resolve()/'Engine'
os.chdir(root)
host={'Windows':'Win64','Darwin':'Mac','Linux':'Linux'}[platform.system()]
if a.package=='IOS' and host!='Mac':p.error('This local iOS pipeline requires macOS and Xcode')
batch=engine/'Build/BatchFiles'
win=host=='Win64'
ubt=batch/'Build.bat' if win else batch/host/'Build.sh'
editor=engine/'Binaries'/host/('UnrealEditor-Cmd.exe' if win else 'UnrealEditor')
uat=batch/('RunUAT.bat' if win else 'RunUAT.sh')
project=root/'RiverRush.uproject'
for f in [ubt,editor,uat]:
    if not f.is_file():p.error('Unreal installation missing '+str(f))
def run(*args):subprocess.run(list(map(str,args)),check=True)
run(sys.executable,'Tools/prepare.py')
run('node','Tools/parity.mjs')
run('node','Tools/models.mjs')
run(ubt,'RiverRushEditor',host,'Development','-Project='+str(project),'-WaitMutex')
run(editor,project,'-run=pythonscript','-script='+str(root/'Tools/material.py'),'-unattended','-nop4','-nullrhi')
if not (root/'Content/Materials/M_Rush.uasset').is_file():sys.exit('Material generation failed')
if a.package:
    run(uat,'BuildCookRun','-project='+str(project),'-noP4','-platform='+a.package,'-clientconfig=Development',
        '-build','-cook','-stage','-pak','-package','-archive','-archivedirectory='+str(root/'Saved/Packages'),
        *(['-cookflavor=ASTC'] if a.package=='Android' else []))
