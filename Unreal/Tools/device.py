"""Local Android test install and screenshot intake, no automatic publication."""
import argparse,io,os,re,shutil,subprocess,sys,tempfile,zipfile,datetime
from pathlib import Path
from check_store import settings,need,root
from PIL import Image

sizes={'iphone':[{(1260,2736),(1290,2796),(1320,2868)},{(1284,2778),(1242,2688)}],
       'ipad':[{(2064,2752),(2048,2732)}]}
def inspect(files,platform):
    need(platform in ['android','iphone','ipad'],'Platform')
    low,high=(2,8) if platform=='android' else (1,10)
    need(low<=len(files)<=high,f'Kies {low} tot {high} beelden voor {platform}')
    group=None;promoted=0;dimensions=[]
    for f in files:
        with Image.open(f) as im:
            need(im.format in ['PNG','JPEG'] and im.mode in ['RGB','RGBA'],'Verwacht RGB PNG/JPEG: '+f.name)
            w,h=im.size
            need(0<w<h<=3840,'Gebruik staande, niet gedraaide opnamen: '+f.name)
            need(im.getexif().get(274,1)==1,'Draaiing via metadata: '+f.name)
            if im.mode=='RGBA':need(im.getextrema()[3]==(255,255),'Transparantie: '+f.name)
            im.load()
            if platform=='android':
                need(w>=320 and h<=2*w and f.stat().st_size<=8000000,'Google-formaat of bestandsgrootte: '+f.name)
                promoted+=int(w>=1080 and 16*w==9*h)
            else:
                g=next((i for i,s in enumerate(sizes[platform]) if (w,h) in s),None)
                need(g is not None and group in (None,g),'Kies één ondersteunde Apple-schermgroep: '+f.name)
                group=g
            dimensions.append((w,h))
    return dimensions,promoted
def adb(*args,raw=False):
    data=subprocess.check_output(['adb',*args])
    return data if raw else data.decode(errors='replace').strip()
def tool(name):
    exe=shutil.which(name)
    if exe:return exe
    sdk=os.getenv('ANDROID_HOME') or os.getenv('ANDROID_SDK_ROOT')
    if sdk:
        for folder in sorted((Path(sdk)/'build-tools').glob('*'),reverse=True):
            path=folder/(name+('.exe' if os.name=='nt' else ''))
            if path.is_file():return str(path)
    raise ValueError('Ontbreekt: '+name)
def connected():
    need(adb('get-state')=='device','Sluit één ontgrendeld, geautoriseerd Android-testtoestel aan')
    print('Android API',adb('shell','getprop','ro.build.version.sdk'),'paginagrootte',adb('shell','getconf','PAGE_SIZE'))
def install(aab):
    jar=os.environ.get('BUNDLETOOL_JAR','')
    need(Path(jar).is_file() and aab.is_file() and aab.suffix=='.aab','Controleer BUNDLETOOL_JAR en de AAB')
    connected()
    cmd=['java','-jar',jar]
    subprocess.run(cmd+['validate','--bundle='+str(aab)],check=True)
    from xml.etree import ElementTree as ET
    manifest=ET.fromstring(subprocess.check_output(cmd+['dump','manifest','--bundle='+str(aab),'--module=base']))
    need(manifest.get('package')==settings()['PackageName'],'Verkeerde app-ID')
    align=tool('zipalign')
    with tempfile.TemporaryDirectory(dir=root/'Saved') as td:
        apks=Path(td)/'test.apks'
        subprocess.run(cmd+['build-apks','--bundle='+str(aab),'--output='+str(apks),'--connected-device'],check=True)
        with zipfile.ZipFile(apks) as z:
            parts=[n for n in z.namelist() if n.endswith('.apk')]
            need(parts,'Geen APK gevonden')
            for n in parts:
                tmp=Path(td)/'part.apk'
                with z.open(n) as src,tmp.open('wb') as dst:shutil.copyfileobj(src,dst)
                subprocess.run([align,'-c','-P','16','4',str(tmp)],check=True)
        if input('Testpakket op dit toestel installeren? Typ INSTALLEREN: ')!='INSTALLEREN':return
        subprocess.run(cmd+['install-apks','--apks='+str(apks)],check=True)
        print('Start River Rush op het toestel. Bij sleutelconflicten wordt niets automatisch gewist.')
def capture():
    connected()
    app=settings()['PackageName']
    def active():
        status=adb('shell','dumpsys','window','windows')
        need(any('mCurrentFocus=' in s and (' '+app+'/') in s for s in status.splitlines()),'River Rush is niet aantoonbaar het actieve venster')
    folder=root/'Saved'/'Screenshots'/'android';folder.mkdir(parents=True,exist_ok=True)
    print('Sluit meldingen. Alleen lokale testopnamen. Gebruik een toestel zonder privégegevens.')
    while input('Enter voor één schermopname, q om te stoppen: ')=='':
        active();data=adb('exec-out','screencap','-p',raw=True);active()
        with Image.open(io.BytesIO(data)) as im:
            need(im.format=='PNG','Geen PNG ontvangen');im.verify()
        path=folder/(datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')+'.png')
        with path.open('xb') as f:f.write(data)
        print('Opgeslagen:',path)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    g=p.add_mutually_exclusive_group(required=True)
    g.add_argument('--install',type=Path);g.add_argument('--capture',action='store_true');g.add_argument('--screens',choices=['android','iphone','ipad'])
    p.add_argument('--folder',type=Path);a=p.parse_args()
    if a.install:a.install=a.install.resolve()
    if a.folder:a.folder=a.folder.resolve()
    os.chdir(root);(root/'Saved').mkdir(exist_ok=True)
    try:
        if a.install:install(a.install)
        elif a.capture:capture()
        else:
            folder=a.folder or root/'Saved'/'Screenshots'/a.screens
            files=sorted(f for f in folder.iterdir() if f.suffix.lower() in ['.png','.jpg','.jpeg'])
            dims,eligible=inspect(files,a.screens)
            print('Formaatcontrole geslaagd',dims)
            if a.screens=='android' and eligible<3:print('Voor promotie: kies ook drie spelbeelden van 1080x1920 of groter in 9:16.')
            print('Controleer inhoud, privacy en kleurprofiel zelf in de winkelconsole. Er is niets verstuurd.')
    except (ValueError,OSError,subprocess.CalledProcessError,zipfile.BadZipFile) as ex:sys.exit('Gestopt: '+str(ex))
