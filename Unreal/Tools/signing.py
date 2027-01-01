"""Local distribution checks. Never upload keys, certificates, devices or bundles."""
import argparse,os,plistlib,shutil,subprocess,sys,tempfile,zipfile,datetime,re
from pathlib import Path
from check_store import settings,need,root

def run(*a,read=False):
    return subprocess.run([str(s) for s in a],check=True,stdout=subprocess.PIPE if read else None).stdout

def profile(info,ent,app_id,now):
    need(info['ExpirationDate']>now,'Provisioningprofiel is verlopen')
    need(not info.get('ProvisionedDevices') and not info.get('ProvisionsAllDevices'),'Gebruik App Store-distributie, geen ad hoc- of bedrijfsprofiel')
    allowed=info['Entitlements']
    need(not allowed.get('get-task-allow') and not ent.get('get-task-allow'),'Debugging staat aan')
    team=ent.get('com.apple.developer.team-identifier')
    need(team and team in info['TeamIdentifier'],'Onjuist Apple-team')
    claimed=ent.get('application-identifier','')
    need(claimed in [x+'.'+app_id for x in info['ApplicationIdentifierPrefix']],'Onjuiste app-ID in ondertekening')
    rule=allowed['application-identifier']
    need(rule==claimed or (rule.endswith('*') and claimed.startswith(rule[:-1])),'App valt buiten profiel')
    need(ent.get('aps-environment')!='development','Ontwikkelnotificaties in distributie')

def apple(path,c):
    need(sys.platform=='darwin','Voor codesign en security is macOS nodig')
    with tempfile.TemporaryDirectory() as td:
        with zipfile.ZipFile(path) as f:
            names=[n for n in f.namelist() if re.fullmatch(r'Payload/[^/]+\.app/Info\.plist',n)]
            need(len(names)==1,'Onbekende appstructuur')
            prefix=names[0][:-len('Info.plist')]
            for item in f.infolist():
                if not item.filename.startswith(prefix):continue
                need('..' not in Path(item.filename).parts and not item.filename.startswith('/'),'Onveilig pad')
                need((item.external_attr>>16)&0o170000!=0o120000,'Controleer symlinks in Xcode')
                dest=Path(f.extract(item,td))
                if not item.is_dir() and (item.external_attr>>16)&0o111:dest.chmod(0o700)
        app=Path(td)/prefix
        run('codesign','--verify','--deep','--strict',app)
        ent=plistlib.loads(run('codesign','-d','--entitlements',':-',app,read=True))
        data=plistlib.loads(run('security','cms','-D','-i',app/'embedded.mobileprovision',read=True))
        profile(data,ent,c['BundleIdentifier'],datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None))
        print('Lokale codesign- en profielcontrole geslaagd. Valideer ook in Xcode Organizer.')

def newkey(folder):
    folder=folder.expanduser().resolve()
    need(not folder.is_relative_to(root.parent),'Bewaar de sleutel buiten de projectmap')
    folder.mkdir(mode=0o700,parents=True,exist_ok=True)
    have=folder/'river-upload.jks'
    need(not have.exists() and not have.is_symlink(),'Sleutel bestaat al. Gebruik de bestaande sleutel.')
    need(sys.stdin.isatty(),'Gebruik een lokale interactieve terminal')
    if input('Alleen voor een NIEUWE app zonder uploadsleutel. Typ NIEUW om door te gaan: ')!='NIEUW':
        sys.exit('Afgebroken')
    old=os.umask(0o077)
    try:
        run('keytool','-genkeypair','-storetype','JKS','-keystore',have,'-alias','river-upload','-keyalg','RSA','-keysize','3072','-validity','10000')
    finally:os.umask(old)
    print('Bewaar een veilige reservekopie. Alias river-upload. Deel deze sleutel en wachtwoorden nooit.')

def android(path,certificate):
    need(certificate and certificate.is_file(),'Kies het publieke uploadcertificaat (.der of .pem) van je eigen app')
    # Use Java to verify every entry against the expected public certificate.
    run('java',root/'Tools/VerifyUpload.java',path,certificate)
    print('Alle AAB-inhoud is ondertekend met het opgegeven uploadcertificaat.')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    g=p.add_mutually_exclusive_group(required=True)
    g.add_argument('--new-android-key',type=Path);g.add_argument('--package',type=Path)
    p.add_argument('--certificate',type=Path)
    a=p.parse_args()
    try:
        if a.new_android_key:newkey(a.new_android_key)
        else:
            package=a.package.resolve();cert=a.certificate.resolve() if a.certificate else None
            os.chdir(root)
            if package.suffix=='.ipa':apple(package,settings())
            elif package.suffix=='.aab':android(package,cert)
            else:sys.exit('Kies een eigen AAB of IPA')
    except (ValueError,KeyError,OSError,subprocess.CalledProcessError,zipfile.BadZipFile) as e:
        sys.exit('Ondertekening niet bevestigd: '+str(e))
