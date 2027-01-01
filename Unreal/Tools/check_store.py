"""Offline checks for source, Android bundles and exported iOS packages. No keys required."""
from pathlib import Path
import argparse,configparser,json,plistlib,re,struct,subprocess,sys,zipfile,os
from xml.etree import ElementTree as ET
from publisher import metadata,config,root

def need(ok,msg):
    if not ok: raise ValueError(msg)
def settings():
    c=configparser.ConfigParser(strict=False,interpolation=None);c.optionxform=str
    c.read(['Config/DefaultEngine.ini','Config/DefaultGame.ini'],encoding='utf-8')
    return {k:v for s in c.sections() for k,v in c[s].items()}
def source(release=False,platform=None):
    c=settings()
    need(json.loads(Path('RiverRush.uproject').read_text())['EngineAssociation']=='5.8','UE 5.8')
    need(Path('Build/IOS/Resources/Assets.xcassets/AppIcon.appiconset/Contents.json').is_file(),'iOS icon set')
    for density in ['ldpi','mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi']:
        need(Path('Build/Android/res/drawable-'+density+'/icon.png').is_file(),'Android icon '+density)
    need(c['BundleIdentifier']==c['PackageName'],'IDs differ')
    need(int(c['TargetSDKVersion'])>=36 and c['SDKAPILevel']=='android-36','Android SDK 36')
    need(c['VersionDisplayName']==c['ProjectVersion']==c['VersionInfo'],'Versions differ')
    for key in ['bEnableBundle','bBuildForArm64','bSupportsMetal','bPackageDataInsideApk']:
        need(c[key]=='True',key)
    for key in ['bEnableGooglePlaySupport','bEnableGameCenterSupport','bSupportAdMob','bIncludeInShipping']:
        need(c[key]=='False',key)
    for file,w,h in [('Store/Play-512.png',512,512),('Store/Play-feature.png',1024,500),('Build/IOS/Resources/Assets.xcassets/AppIcon.appiconset/RiverRush.png',1024,1024)]:
        data=Path(file).read_bytes()
        need(data.startswith(b'\x89PNG') and struct.unpack_from('>II',data,16)==(w,h),file)
        if w==h==1024:need(data[25]==2,'iOS RGB icon')
    privacy=plistlib.loads(Path('Build/IOS/Resources/PrivacyInfo.xcprivacy').read_bytes())
    need(privacy['NSPrivacyTracking'] is False,'tracking')
    for ext,n in [('rrm',43),('rrb',90)]:need(len(list(Path('Content/Rush').glob('*.'+ext)))==n,'missing '+ext)
    need(Path('Content/Rush/QuickJS-License.txt').is_file(),'License')
    rules=Path('Content/Rush/rules.txt').read_text(encoding='utf8')
    need(not re.search(r'\b(fetch|WebSocket|XMLHttpRequest)\b|https?://',rules),'review network access in rules')
    if release:
        need(Path('Store/publisher.json').is_file(),'Create Store/publisher.json from Store/publisher.example.json and run Tools/publisher.py')
        d=metadata(json.loads(Path('Store/publisher.json').read_text(encoding='utf8')))
        for target in ([platform] if platform else ['Android','IOS']):
            need(d.get(target.lower()+'_registered') is True,'Bevestig de app-ID voor '+target+' via optie 10.')
        need(d.get("pages_live") is True,"Controleer en publiceer de pagina’s en bevestig de HTTPS-links via optie 10.")
        for k,v in config(d).items():need(c[k]==v,'run Tools/publisher.py for '+k)
        for f in ['privacy','support']:need(Path('Store/public/'+f+'.html').is_file(),'Missing page '+f)
    print('PASS project settings and packaged source checks. Store acceptance is not tested.')
    return c

def elf(blob):
    need(blob[:6]==b'\x7fELF\x02\x01','Expected little-endian ELF64')
    offset=struct.unpack_from('<Q',blob,32)[0]
    size,num=struct.unpack_from('<HH',blob,54)
    need(size>=56 and offset+size*num<=len(blob),'Invalid ELF headers')
    loads=0
    for i in range(num):
        kind,_,pos,va,_,_,_,align=struct.unpack_from('<IIQQQQQQ',blob,offset+size*i)
        if kind==1:
            loads+=1
            need(align>=16384 and (va-pos)%16384==0,'16 KB ELF alignment failed')
    need(loads,'No LOAD segments')
def android(path,jar,c):
    need(jar and Path(jar).is_file(),'Supply --bundletool path/to/bundletool.jar')
    def dump(*args):
        return subprocess.check_output(['java','-jar',jar,'dump',*args,'--bundle='+str(path)],text=True)
    subprocess.run(['java','-jar',jar,'validate','--bundle='+str(path)],check=True)
    manifest=ET.fromstring(dump('manifest','--module=base'));a='{http://schemas.android.com/apk/res/android}'
    need(manifest.get('package')==c['PackageName'],'Android app ID')
    need(manifest.get(a+'versionCode')==c['StoreVersion'],'versionCode')
    need(int(manifest.find('uses-sdk').get(a+'targetSdkVersion','0'))>=36,'target SDK')
    app=manifest.find('application')
    need(app is not None and app.get(a+'debuggable','false')=='false' and app.get(a+'testOnly','false')=='false','Debug or test app')
    perms={e.get(a+'name','') for e in manifest if e.tag.startswith('uses-permission')}
    print('Review final permissions:',sorted(perms))
    need(not any(p.split('.')[-1] in {'AD_ID','READ_PHONE_STATE','CAMERA','RECORD_AUDIO','READ_EXTERNAL_STORAGE','WRITE_EXTERNAL_STORAGE','ACCESS_FINE_LOCATION','ACCESS_COARSE_LOCATION','MANAGE_EXTERNAL_STORAGE','QUERY_ALL_PACKAGES'} for p in perms),'Unexpected permission')
    with zipfile.ZipFile(path) as z:
        libs=[n for n in z.namelist() if '/lib/' in n and n.endswith('.so')]
        need(any('/arm64-v8a/' in n for n in libs),'No arm64 library')
        for n in libs:
            try:elf(z.read(n))
            except ValueError as ex:raise ValueError(n+': '+str(ex))
        need(any(re.fullmatch(r'META-INF/[^/]+\.(RSA|EC|DSA)',n) for n in z.namelist()),'No JAR signature block')
    subprocess.run(['jarsigner','-verify',str(path)],check=True)
    need('PAGE_ALIGNMENT_16K' in dump('config'),'Verify 16 KB ZIP alignment in bundletool and generated APKs')
    print('PASS AAB structural checks. Verify upload certificate, splits and Play tests separately.')
def ios(path,c):
    with zipfile.ZipFile(path) as z:
        files=z.namelist();infos=[n for n in files if re.fullmatch('Payload/[^/]+[.]app/Info.plist',n)]
        need(len(infos)==1,'Main app Info.plist')
        prefix=infos[0][:-len('Info.plist')]
        p=plistlib.loads(z.read(infos[0]))
        need(p.get('CFBundleSupportedPlatforms')==['iPhoneOS'],'Expected device build')
        need('CFBundleIcons' in p or 'CFBundleIconName' in p,'iOS app icon')
        need(p['CFBundleIdentifier']==c['BundleIdentifier'],'iOS ID')
        need(p['CFBundleShortVersionString']==c['VersionInfo'],'iOS version')
        need(int(p.get('DTXcode','0'))>=2600 and re.match(r'iphoneos(2[6-9]|[3-9]\d)',p.get('DTSDKName','')),'Xcode and SDK 26 or higher')
        need(not any(k in p for k in ('NSMicrophoneUsageDescription','NSCameraUsageDescription','NSUserTrackingUsageDescription','NSLocationWhenInUseUsageDescription')),'Review unexpected sensitive usage descriptions')
        need(int(p['MinimumOSVersion'].split('.')[0])>=17,'Deployment target')
        for f in ['_CodeSignature/CodeResources','PrivacyInfo.xcprivacy','Assets.car',p['CFBundleExecutable']]:need(prefix+f in files,'Missing '+f)
        for f in files:
            if f.endswith('PrivacyInfo.xcprivacy'):
                d=plistlib.loads(z.read(f));need(not d.get('NSPrivacyTracking'),'Tracking declared')
                print(f,'collected data:',d.get('NSPrivacyCollectedDataTypes'),'API reasons:',d.get('NSPrivacyAccessedAPITypes'))
        print('Build',p['CFBundleVersion'],'Usage descriptions:',[k for k in p if k.endswith('UsageDescription')])
    print('PASS IPA structure. Verify signing, provisioning, privacy report and archive in Xcode.')
if __name__=='__main__':
    os.chdir(root)
    parser=argparse.ArgumentParser()
    parser.add_argument('--platform',choices=['Android','IOS']);parser.add_argument('--release',action='store_true');parser.add_argument('--package',type=Path);parser.add_argument('--bundletool')
    args=parser.parse_args()
    try:
        c=source(args.release or args.package,("Android" if args.package.suffix==".aab" else "IOS") if args.package else args.platform)
        if args.package:
            if args.package.suffix=='.aab':android(args.package,args.bundletool,c)
            elif args.package.suffix=='.ipa':ios(args.package,c)
            else:raise ValueError('Expected .aab or .ipa')
    except (ValueError,KeyError,OSError,subprocess.CalledProcessError,zipfile.BadZipFile,ET.ParseError,struct.error) as error:
        sys.exit('BLOCKED: '+str(error))
