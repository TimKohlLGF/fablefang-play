import runpy, pathlib, datetime
check=runpy.run_path(str(pathlib.Path(__file__).with_name('apple-profile.py')))['profile']
now=datetime.datetime(2027,1,2)
team='AB12345678'
uid='14208000-aaaa-4444-9999-000111222333'
ent={'application-identifier':team+'.nl.timsapp.riverrush','get-task-allow':False,'beta-reports-active':True}
valid=dict(Entitlements=ent,TeamIdentifier=[team],ApplicationIdentifierPrefix=[team],UUID=uid,ExpirationDate=now+datetime.timedelta(days=1))
assert check(valid,team,now)==uid
for item in [dict(UUID='../profile'),dict(ExpirationDate=now),dict(ProvisionedDevices=['x']),dict(ProvisionsAllDevices=True),dict(TeamIdentifier=['XY']),
             *[dict(Entitlements={**ent,k:v}) for k,v in [('application-identifier',team+'.wrong'),('get-task-allow',True),('beta-reports-active',False)]]]:
    try: check({**valid,**item},team,now)
    except ValueError: continue
    raise AssertionError(item)
print('PASS: 1 valid synthetic profile and 8 invalid synthetic profiles')
