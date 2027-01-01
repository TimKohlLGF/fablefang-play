"""Generate offline store pages and consistent, non-secret release metadata."""
import json,re,html,argparse,os
from pathlib import Path
from urllib.parse import urlsplit
root=Path(__file__).resolve().parents[1]
def metadata(d):
    def require(ok,label):
        if not ok: raise ValueError('Controleer '+label)
    require(re.fullmatch(r'[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}',d['app_id']) and not d['app_id'].startswith(('com.example.','com.riverrushprototype.','com.epicgames.')), 'app_id')
    require(1<len(d['publisher'].strip())<=100,'publisher')
    require(re.fullmatch(r'[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}',d['contact_email']),'contact_email')
    require(type(d['build']) is int and 1<=d['build']<=2100000000,'build')
    for key in ['support_url','privacy_url']:
        v=d[key];u=urlsplit(v)
        require(re.fullmatch(r'https://[A-Za-z0-9./_~-]+',v) and u.hostname and '.' in u.hostname and u.hostname not in ['example.com','example.org'] and not u.hostname.endswith(('.invalid','.local','.test')),key)
    require(d['privacy_url']!=d['support_url'],'distinct public URLs')
    return d
def config(d):
    return {'PackageName':d['app_id'],'BundleIdentifier':d['app_id'],'StoreVersion':str(d['build']),'PrivacyURL':d['privacy_url'],'SupportURL':d['support_url']}
def apply(d):
    changes=config(d)
    for name in ['DefaultEngine.ini','DefaultGame.ini']:
        p=root/'Config'/name
        lines=p.read_text().splitlines()
        for i,line in enumerate(lines):
            key=line.partition('=')[0]
            if key in changes:lines[i]=key+'='+changes.pop(key)
        p.write_text('\n'.join(lines)+'\n')
    if changes:raise ValueError('Missing config settings '+str(changes))
def pages(d):
    out=root/'Store'/'public';out.mkdir(exist_ok=True)
    who=html.escape(d['publisher']);email=html.escape(d['contact_email'])
    for page,title,body in [
      ('privacy','Privacybeleid',f"""<p>{who} biedt River Rush aan als offline spel. Het spel vereist geen account en bevat geen advertenties of aankopen. De spelcode verstuurt geen spelvoortgang naar een server en gebruikt geen tracking.</p>
<h2>Op dit apparaat</h2><p>Je geselecteerde level, overwinningen, sterren en deck blijven lokaal bewaard tot je ze wist. Kies Privacy en hulp → Voortgang wissen en bevestig. Een reservekopie door het besturingssysteem kan apart blijven bestaan.</p>
<h2>Externe diensten</h2><p>De appwinkel en je besturingssysteem kunnen volgens hun eigen instellingen installatie- en diagnosegegevens verwerken. Als je een link opent, maakt je browser verbinding met de website. Stuur geen gevoelige gegevens bij een hulpvraag.</p>
<h2>Contact</h2><p>Vragen over privacy of een verzoek om inzage of verwijdering kun je sturen naar {who} via het onderstaande adres.</p>"""),
      ('support','Hulp',"""<p>Kies een level en een deck. Tik op Speel, kies een kaart en tik op je eigen helft van het bord. Een spreuk kan ook aan de overkant worden gebruikt.</p><p>Bij problemen, vermeld het toestel, de systeemversie, het level en welke actie misging. Deel geen wachtwoorden. Voortgang is lokaal en kan verloren gaan als je de app verwijdert.</p>""")]:
        (out/(page+'.html')).write_text(f'<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>River Rush | {title}</title><style>body{{margin:3em auto;max-width:42em;padding:0 1em;font:18px/1.6 system-ui;color:#162942}}a{{overflow-wrap:anywhere}}</style><main><h1>River Rush · {title}</h1>{body}<p>{who} · <a href="mailto:{email}">{email}</a></p></main></html>',encoding='utf-8')
if __name__=='__main__':
    os.chdir(root)
    d=metadata(json.loads(Path('Store/publisher.json').read_text(encoding='utf-8')))
    apply(d);pages(d)
    print('Lokale instellingen en conceptpagina’s klaar. Controleer en publiceer deze zelf.')
