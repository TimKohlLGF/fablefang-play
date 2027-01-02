"""Validate the public fields of a decoded App Store provisioning profile."""
import datetime, plistlib, re, sys, os, pathlib

def profile(info, team, now):
    if not re.fullmatch('[A-Z0-9]{10}', team) or team not in info['TeamIdentifier']:
        raise ValueError('Apple-team komt niet overeen')
    if info['ExpirationDate'] <= now:
        raise ValueError('Profiel is verlopen')
    if info.get('ProvisionedDevices') or info.get('ProvisionsAllDevices'):
        raise ValueError('App Store-distributieprofiel nodig')
    ent=info['Entitlements']
    if ent.get('get-task-allow',True) or not ent.get('beta-reports-active'):
        raise ValueError('Ongeldig distributieprofiel')
    if ent.get('application-identifier') not in [p+'.nl.timsapp.riverrush' for p in info['ApplicationIdentifierPrefix']]:
        raise ValueError('Onjuiste app-ID')
    uuid=info['UUID']
    if not re.fullmatch('[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}',uuid):
        raise ValueError('Ongeldige UUID')
    return uuid

if __name__=='__main__':
    data=plistlib.loads(pathlib.Path(sys.argv[1]).read_bytes())
    print(profile(data,os.environ['APPLE_TEAM_ID'],datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)))
