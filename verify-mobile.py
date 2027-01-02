from pathlib import Path
import zipfile,plistlib,hashlib,struct
def read_apk_manifest(data):
    u16=lambda i:struct.unpack_from('<H',data,i)[0]
    u32=lambda i:struct.unpack_from('<I',data,i)[0]
    i=u16(2)
    result={}
    while i<len(data):
        code,size=u16(i),u32(i+4)
        assert size>0
        if code==1:
            strings=[]
            for n in range(u32(i+8)):
                pos=i+u32(i+20)+u32(i+u16(i+2)+n*4)
                assert not u32(i+16)&256
                strings.append(data[pos+2:pos+2+2*u16(pos)].decode('utf-16le'))
        elif code==0x102:
            pos=i+u16(i+2)
            tag=strings[u32(pos+4)]
            for n in range(u16(pos+12)):
                off=pos+u16(pos+8)+n*u16(pos+10)
                key=strings[u32(off+4)]
                val=u32(off+16)
                if data[off+15]==3: val=strings[val]
                result[tag+'.'+key]=val
        i+=size
    return result
base=Path(__file__).parent
game=(base/'ios/Sources/RiverRush/Resources/game.html').read_bytes()
print("Bundled game SHA256",hashlib.sha256(game).hexdigest())
for name,path in [('RiverRush-unsigned.ipa','Payload/RiverRush.app/'),('RiverRush-Simulator.zip','RiverRush.app/'),('RiverRush-test.apk','assets/'),('RiverRush-unsigned.aab','base/assets/')]:
    f=base/'Builds'/name
    with zipfile.ZipFile(f) as z:
        assert z.testzip() is None
        assert z.read(path+'game.html')==game
        print(name,hashlib.sha256(f.read_bytes()).hexdigest())
        if path.endswith('.app/'):
            info=plistlib.loads(z.read(path+'Info.plist'))
            print({k:info.get(k) for k in ('MinimumOSVersion','DTSDKName','DTXcode','CFBundleIdentifier','CFBundleVersion','CFBundleShortVersionString')})
            assert info['CFBundleIdentifier']=='nl.timsapp.riverrush' and str(info['CFBundleVersion'])=='5' and info['CFBundleShortVersionString']=='0.3.0'
            assert int(info['DTXcode'])>=2600
            assert plistlib.loads(z.read(path+'PrivacyInfo.xcprivacy'))['NSPrivacyTracking']==False
            assert path+'Assets.car' in z.namelist()
        else:
            assert not any(n.endswith('.so') for n in z.namelist())
            print('No packaged native .so libraries')
            manifest=z.read('AndroidManifest.xml' if name.endswith('.apk') else 'base/manifest/AndroidManifest.xml')
            assert all('uses-permission'.encode(enc) not in manifest for enc in ['utf8','utf-16le'])
            print('No manifest permission requests')
            if name.endswith('.apk'):
                attrs=read_apk_manifest(manifest)
                for key,expected in {'manifest.package':'nl.timsapp.riverrush','manifest.versionCode':5,'manifest.versionName':'0.3.0','uses-sdk.minSdkVersion':29,'uses-sdk.targetSdkVersion':36,'application.allowBackup':0,'application.usesCleartextTraffic':0}.items():
                    assert attrs[key]==expected,(key,attrs.get(key))
                    print(key,attrs[key])
            assert any(n.endswith('classes.dex') for n in z.namelist())
print("PASS identical game data across all four packages")
