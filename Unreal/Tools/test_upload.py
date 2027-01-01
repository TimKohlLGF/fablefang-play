"""Ephemeral test credentials only. Never used by a release build."""
from pathlib import Path
import tempfile,subprocess,zipfile
tools=Path(__file__).resolve().parent
(tools.parent/'Saved').mkdir(exist_ok=True)
def run(*a,success=True):
    r=subprocess.run(a,cwd=td,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
    if success and r.returncode:raise RuntimeError(r.stderr)
    if not success and (not r.returncode or 'Unexpected signer:' not in r.stderr):raise RuntimeError('Expected rejection '+r.stderr)
with tempfile.TemporaryDirectory(dir=tools.parent/'Saved') as td:
    for name in ['test','other']:
        run('keytool','-genkeypair','-alias','test','-dname','CN=QA only '+name,'-validity','1','-storetype','PKCS12','-storepass','fixture','-keystore',name+'.p12','-keyalg','RSA')
        run('keytool','-exportcert','-alias','test','-storepass','fixture','-keystore',name+'.p12','-file',name+'.der')
    run('java',tools/'TestUpload.java')
    cmd=['java',tools/'VerifyUpload.java']
    run(*cmd,'signed.aab','test.der')
    run(*cmd,'signed.aab','other.der',success=False)
    run(*cmd,'unsigned.aab','test.der',success=False)
    with zipfile.ZipFile(Path(td)/'signed.aab','a') as z:z.writestr('extra.txt','unsigned')
    run(*cmd,'signed.aab','test.der',success=False)
    print('PASS synthetic JAR: signed, wrong certificate, unsigned, extra unsigned file')
