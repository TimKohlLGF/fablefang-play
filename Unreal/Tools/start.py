"""Interactive local launcher, no keys or account credentials."""
import os,sys,subprocess,shutil,platform,json
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
print('River Rush  |  Unreal Engine 5.8')
print('1  Project controleren zonder Unreal\n2  Editorproject bouwen\n3  Android-testbouw\n4  iOS-testbouw\n5  Android-distributie\n6  iOS-distributie\n7  Android-testpakket installeren\n8  Android-opnamen maken\n9  Winkelbeelden controleren\n10 Uitgever en privacypagina’s instellen\n11 Bouwomgeving controleren')
choice=input('Kies 1 t/m 11 [1] ').strip() or '1'
if choice not in [str(i) for i in range(1,12)]:sys.exit('Onbekende keuze')
def launch(*args):
    result=subprocess.run([sys.executable,*args])
    if result.returncode:sys.exit(result.returncode)
if choice in ['10','11']:
    launch('Tools/setup_store.py',*(['--report'] if choice=='11' else []))
    sys.exit(0)
if choice in ['7','8','9']:
    if choice=='7':launch('Tools/device.py','--install',input('Volledig pad naar eigen .aab: ').strip().strip('"'))
    if choice=='8':launch('Tools/device.py','--capture')
    if choice=='9':
        platform_name=input('android, iphone of ipad: ').strip().lower()
        folder=input('Map met afbeeldingen (Enter voor standaardmap): ').strip().strip('"')
        launch('Tools/device.py','--screens',platform_name,*(['--folder',folder] if folder else []))
    sys.exit(0)
if choice=='1':
    launch('Tools/check_store.py')
    launch('Tools/test_store.py')
    launch('Tools/test_device.py')
    launch('Tools/test_signing.py')
    if shutil.which('keytool') and shutil.which('java'):launch('Tools/test_upload.py')
    sys.exit(0)
if choice in ['4','6'] and platform.system()!='Darwin':sys.exit('Gebruik een Mac met Xcode 26 of hoger voor deze iOS-route.')
if not shutil.which('node'):sys.exit('Installeer Node.js 20 of hoger.')
if choice in ['5','6'] and not Path('Store/publisher.json').exists():
    sys.exit('Vul eerst Store/publisher.json in volgens Store/CONTROLE-NL.md.')
defaults=[os.getenv('UE_ROOT'),'/Users/Shared/Epic Games/UE_5.8','C:/Program Files/Epic Games/UE_5.8','/opt/UE_5.8']
default=next((x for x in defaults if x and (Path(x)/'Engine/Build/Build.version').exists()),'')
engine=input('Map met de submap Engine ['+default+'] ').strip().strip('"') or default
if not engine:sys.exit('Geen Unreal-installatie gekozen.')
args=['Tools/build.py','--engine',str(Path(engine).expanduser())]
if choice!='2':args.extend(['--package','Android' if choice in ['3','5'] else 'IOS'])
if choice in ['5','6']:args.append('--store')
launch(*args)
