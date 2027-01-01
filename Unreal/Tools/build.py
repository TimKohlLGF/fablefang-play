"""Prepare, compile, generate material, optionally package a development or distribution build."""
import subprocess,os,sys,platform,argparse,json,shutil
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('--engine',type=Path,required=True,help='Path containing Engine/')
p.add_argument('--package',choices=['Android','IOS'])
p.add_argument('--store',action='store_true',help='Shipping distribution, requires real publisher settings and local signing')
a=p.parse_args()
if a.store and not a.package:p.error('--store requires --package')
root=Path(__file__).resolve().parents[1]
engine=a.engine.resolve()/'Engine'
os.chdir(root)
host={'Windows':'Win64','Darwin':'Mac','Linux':'Linux'}[platform.system()]
if a.package=='IOS' and host!='Mac':p.error('This local iOS pipeline requires macOS and Xcode')
batch=engine/'Build/BatchFiles'
win=host=='Win64'
ubt=batch/'Build.bat' if win else batch/host/'Build.sh'
editor=engine/'Binaries'/host/('UnrealEditor-Cmd.exe' if win else 'UnrealEditor')
if host=='Mac':
    editor=next((x for x in [engine/'Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor',engine/'Binaries/Mac/UnrealEditor-Cmd',editor] if x.is_file()),editor)
uat=batch/('RunUAT.bat' if win else 'RunUAT.sh')
project=root/'RiverRush.uproject'
for f in [ubt,editor,uat]:
    if not f.is_file():p.error('Unreal installation missing '+str(f))
version=json.loads((engine/'Build/Build.version').read_text())
if (version['MajorVersion'],version['MinorVersion'])!=(5,8):p.error('Use Unreal Engine 5.8')
if a.store:
    if a.package=='IOS':
        sdk=subprocess.check_output(['xcrun','--sdk','iphoneos','--show-sdk-version'],text=True)
        xc=subprocess.check_output(['xcodebuild','-version'],text=True)
        if int(sdk.split('.')[0])<26 or int(xc.split()[1].split('.')[0])<26:p.error('Xcode 26+ and iOS SDK 26+ required')
    else:
        sdk=os.getenv('ANDROID_HOME') or os.getenv('ANDROID_SDK_ROOT')
        if not sdk or not (Path(sdk)/'platforms/android-36/android.jar').is_file():p.error('Set ANDROID_HOME to SDK with Android 36')
def run(*args):subprocess.run(list(map(str,args)),check=True)
if a.store:
    if a.package=='Android' and not Path(os.environ.get('BUNDLETOOL_JAR','')).is_file():p.error('Set BUNDLETOOL_JAR to an existing bundletool.jar')
    if not Path('Store/publisher.json').is_file():p.error('Complete Store/publisher.json first, see Store/CONTROLE-NL.md')
    # A release must never silently overwrite reviewed privacy or support pages.
    if not all(Path('Store/public/'+name+'.html').is_file() for name in ['privacy','support']):p.error('Prepare publisher pages with option 10 first')
if not Path('Store/Play-512.png').exists():run('sh','Tools/artwork.sh')
run(sys.executable,'Tools/prepare.py')
run(sys.executable,'Tools/check_store.py',*(['--release','--platform',a.package] if a.store else []))
run('node','Tools/parity.mjs')
run('node','Tools/models.mjs')
run(ubt,'RiverRushEditor',host,'Development','-Project='+str(project),'-WaitMutex')
run(editor,project,'-run=pythonscript','-script='+str(root/'Tools/material.py'),'-unattended','-nop4','-nullrhi')
if not (root/'Content/Materials/M_Rush.uasset').is_file():sys.exit('Material generation failed')
if a.package:
    mode='Shipping' if a.store else 'Development'
    out=root/'Saved/Packages'/a.package/mode
    import time
    out=out/time.strftime('%Y%m%d-%H%M%S')
    out.mkdir(parents=True,exist_ok=False)
    run(uat,'BuildCookRun','-project='+str(project),'-noP4','-platform='+a.package,'-clientconfig='+mode,
        '-build','-cook','-stage','-pak','-package','-archive','-archivedirectory='+str(out),
        *(['-distribution','-nodebuginfo'] if a.store else []),
        *(['-cookflavor=ASTC'] if a.package=='Android' else []))
    print('Archive:',out)
    if a.store:
        packages=list(out.rglob('*.aab' if a.package=='Android' else '*.ipa'))
        if not packages:sys.exit('No exported AAB/IPA. For iOS check the Xcode Organizer archive and export an IPA for verification.')
        for package in packages:
            run(sys.executable,'Tools/check_store.py','--package',package,*(['--bundletool',os.getenv('BUNDLETOOL_JAR','')] if a.package=='Android' else []))
            if a.package=='Android':
                cert=os.environ.get('RUSH_UPLOAD_CERT','')
                if not Path(cert).is_file():sys.exit('Ondertekening nog niet bevestigd. Controleer met Tools/signing.py --package <AAB> --certificate <publiek DER- of PEM-bestand>.')
                run(sys.executable,'Tools/signing.py','--package',package,'--certificate',cert)
            else:
                run(sys.executable,'Tools/signing.py','--package',package)
