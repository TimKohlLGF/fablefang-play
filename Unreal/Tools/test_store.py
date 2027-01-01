"""Contract tests, deliberately use synthetic input, never real store credentials."""
from pathlib import Path
import os,json,shutil,tempfile,unittest,struct,zipfile,plistlib
import publisher as pub
from check_store import root,source,elf,ios
class Tests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory(dir=root/'Saved')
        self.p=Path(self.temp.name)
        os.chdir(self.p)
        pub.root=self.p
        for d in ['Config','Store','Build']: shutil.copytree(root/d,self.p/d,ignore=shutil.ignore_patterns('*.jks','*.keystore','*.p12','*.mobileprovision','*.p8','publisher.json','public','UBTGenerated'))
        shutil.copy(root/'RiverRush.uproject',self.p)
        (self.p/'Content/Rush').mkdir(parents=True)
        for f in (root/'Content/Rush').glob('*'):
            if f.suffix=='.txt':shutil.copy(f,self.p/'Content/Rush')
            else:(self.p/'Content/Rush'/f.name).touch()
        self.d=dict(app_id='org.testrunner.rush',publisher='Test & QA',contact_email='qa@example.org',
          privacy_url='https://sub.example.org/privacy',support_url='https://sub.example.org/support',build=4,android_registered=True,ios_registered=True,pages_live=True,help_email="help@example.org",privacy_email="privacy@example.org")
    def tearDown(self):
        pub.root=root;os.chdir(root);self.temp.cleanup()
    def test_release(self):
        Path('Store/publisher.json').unlink(missing_ok=True)
        with self.assertRaises(ValueError):source(True)
        pub.metadata(self.d);Path('Store/publisher.json').write_text(json.dumps(self.d))
        pub.apply(self.d);pub.pages(self.d);source(True)
        self.assertIn('Test &amp; QA',Path('Store/public/privacy.html').read_text(encoding='utf8'))
        for key,bad in [('app_id','com.example.demo'),('support_url','http://test.org'),('build',0),('publisher','')]:
            with self.assertRaises(ValueError):pub.metadata({**self.d,key:bad})
    def test_independent(self):
        for target,other in [('Android','IOS'),('IOS','Android')]:
            d={**self.d,other.lower()+'_registered':False}
            Path('Store/publisher.json').write_text(json.dumps(d))
            pub.apply(d);pub.pages(d);source(True,target)
            with self.assertRaises(ValueError):source(True,other)
            d['pages_live']=False
            Path('Store/publisher.json').write_text(json.dumps(d))
            pub.apply(d)
            with self.assertRaises(ValueError):source(True,target)
    def test_interactive(self):
        from unittest.mock import patch
        from setup_store import setup
        path=Path('Store/publisher.json');path.unlink(missing_ok=True)
        args=[str(self.d[k]) for k in ['publisher','contact_email','privacy_email','help_email','app_id','privacy_url','support_url','build']]+['JA','JA','JA']
        with patch('builtins.input',side_effect=args+['NEE']):setup()
        self.assertFalse(path.exists())
        with patch('builtins.input',side_effect=args+['JA']):setup()
        self.assertEqual(json.loads(path.read_text()),self.d)
        source(True)
        before=Path('Config/DefaultGame.ini').read_bytes()
        with patch('builtins.input',side_effect=args+['JA']),patch('setup_store.pages',side_effect=OSError('test')):
            with self.assertRaises(OSError):setup()
        self.assertEqual(Path('Config/DefaultGame.ini').read_bytes(),before)
    def test_alignment(self):
        buf=bytearray(120);buf[:6]=b'\x7fELF\x02\x01'
        struct.pack_into('<Q',buf,32,64);struct.pack_into('<HH',buf,54,56,1)
        struct.pack_into('<IIQQQQQQ',buf,64,1,1,0,0,0,1,1,16384)
        elf(buf);struct.pack_into('<Q',buf,112,4096)
        with self.assertRaises(ValueError):elf(buf)
    def test_apple(self):
        cfg=source()
        for v in [26,16]:
            with zipfile.ZipFile('mock.ipa','w') as z:
                base='Payload/Mock.app/'
                z.writestr(base+'Info.plist',plistlib.dumps(dict(CFBundleIdentifier=cfg['BundleIdentifier'],
                   CFBundleShortVersionString=cfg['VersionInfo'],DTXcode=v*100,DTSDKName='iphoneos'+str(v)+'.0',
                   CFBundleSupportedPlatforms=['iPhoneOS'],CFBundleIconName='AppIcon',MinimumOSVersion='17.0',CFBundleExecutable='Mock',CFBundleVersion='2')))
                for f in ['_CodeSignature/CodeResources','Assets.car','Mock']:z.writestr(base+f,b'test')
                z.write('Build/IOS/Resources/PrivacyInfo.xcprivacy',base+'PrivacyInfo.xcprivacy')
            if v==26:ios('mock.ipa',cfg)
            else:
                with self.assertRaises(ValueError):ios('mock.ipa',cfg)
if __name__=='__main__':
    (root/'Saved').mkdir(exist_ok=True)
    unittest.main()
