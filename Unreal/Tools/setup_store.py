"""Interactive entry of public metadata only. Never asks for credentials."""
import json,os,shutil,tempfile,platform,sys
from pathlib import Path
from publisher import root,metadata,pages,apply
from check_store import settings
def setup():
    path=Path('Store/publisher.json')
    old=json.loads(path.read_text(encoding='utf-8')) if path.exists() else json.loads(Path('Store/timsapp.json').read_text(encoding='utf-8'))
    print('Alleen openbare uitgeversgegevens. Voer geen wachtwoorden of sleutels in.')
    fields={'publisher':'Naam van de uitgever','contact_email':'Openbaar supportadres','privacy_email':'Privacyadres','help_email':'Spelhulp','app_id':'Geregistreerde app-ID voor beide winkels','privacy_url':'Openbare HTTPS-link voor privacy','support_url':'Openbare HTTPS-link voor hulp','build':'Nieuw Android-versienummer (geheel getal)'}
    d={}
    for key,label in fields.items():
        default=str(old.get(key,'2' if key=='build' else ''))
        v=input(label+(' ['+default+']' if default else '')+': ').strip() or default
        d[key]=int(v) if key=='build' else v
    metadata(d)
    for key,label in [('android','Google Play'),('ios','Apple')]:
        d[key+'_registered']=input('Is de app-ID bevestigd voor '+label+'? Typ JA indien bevestigd: ')=='JA'
    d['pages_live']=input('Zijn beide openbare pagina’s gecontroleerd en bereikbaar? Typ JA indien bevestigd: ')=='JA' 
    if input('Lokale instellingen en beide HTML-concepten schrijven? Typ JA: ')!='JA':return
    paths=[path,Path('Config/DefaultGame.ini'),Path('Config/DefaultEngine.ini'),Path('Store/public/privacy.html'),Path('Store/public/support.html')]
    before={p:p.read_bytes() if p.exists() else None for p in paths}
    try:
        apply(d);pages(d)
        path.write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
    except BaseException:
        for p,data in before.items():
            if data is None:p.unlink(missing_ok=True)
            else:p.write_bytes(data)
        raise
    print('Lokaal opgeslagen. Controleer Store/public en publiceer de definitieve teksten op de opgegeven adressen.')
def report():
    rows=[]
    def add(label,ok,action):
        rows.append(('GEVONDEN' if ok else 'OPEN')+' | '+label+('' if ok else ' | '+action))
    ue=next((Path(x) for x in [os.getenv('UE_ROOT'),'/Users/Shared/Epic Games/UE_5.8','C:/Program Files/Epic Games/UE_5.8','/opt/UE_5.8'] if x and (Path(x)/'Engine/Build/Build.version').is_file()),None)
    add('Unreal Engine 5.8',ue and json.loads((ue/'Engine/Build/Build.version').read_text()).get('MinorVersion')==8 and json.loads((ue/'Engine/Build/Build.version').read_text()).get('MajorVersion')==5,'Installeer of stel UE_ROOT in')
    for exe in ['node','java','jarsigner','keytool','adb']:
        add(exe,shutil.which(exe),'Controleer PATH')
    sdk=os.getenv('ANDROID_HOME') or os.getenv('ANDROID_SDK_ROOT')
    add('Android SDK 36',sdk and (Path(sdk)/'platforms/android-36/android.jar').is_file(),'Stel ANDROID_HOME in')
    for key in ['BUNDLETOOL_JAR','RUSH_UPLOAD_CERT']:add(key,Path(os.getenv(key,'')).is_file(),'Stel een lokaal bestandspad in')
    add('macOS met Xcode-tools',sys.platform=='darwin' and shutil.which('xcodebuild') and shutil.which('xcrun'),'Gebruik Mac met Xcode 26+')
    try:
        from publisher import config
        d=metadata(json.loads(Path('Store/publisher.json').read_text(encoding='utf-8')))
        c=settings();valid=all(c.get(k)==v for k,v in config(d).items())
    except (ValueError,OSError,KeyError,TypeError):valid=False
    add('Uitgeversconfiguratie',valid,'Gebruik optie 10')
    for key in ['android','ios']:add(key+' registratie bevestigd',valid and d.get(key+'_registered') is True,'Bevestig via optie 10')
    add('Publicatie bevestigd',valid and d.get('pages_live') is True,'Controleer beide links en bevestig via optie 10')
    for key in ['privacy','support']:add(key+'.html concept',Path('Store/public/'+key+'.html').is_file(),'Gebruik optie 10')
    for ext in ['aab','ipa']:add(ext.upper()+' lokaal archief',any(Path('Saved/Packages').rglob('*.'+ext)),'Bouw en controleer de werkelijke uitgave')
    lines=['River Rush | lokale inventaris, geen winkelgoedkeuring','GEVONDEN betekent alleen aanwezig op deze computer.','']+rows+['','Altijd apart controleren: accounts, sleutelbeheer, publieke pagina’s, privacyverklaringen, toesteltests, screenshots en winkelvalidatie.']
    print('\n'.join(lines))
    Path('Saved').mkdir(exist_ok=True)
    Path('Saved/Voorbereiding.txt').write_text('\n'.join(lines)+'\n',encoding='utf8')
if __name__=='__main__':
    os.chdir(root)
    try:
        if '--report' in sys.argv:report()
        else:setup()
    except (ValueError,KeyError,OSError,EOFError) as e:sys.exit('Gestopt: '+str(e))
