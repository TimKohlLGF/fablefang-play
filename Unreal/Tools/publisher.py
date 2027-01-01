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
    for k in ('help_email','privacy_email'):
        require(re.fullmatch(r'[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}',d.get(k,d['contact_email'])),k)
    require(type(d['build']) is int and 1<=d['build']<=2100000000,'build')
    for key in ['support_url','privacy_url']:
        v=d[key];u=urlsplit(v)
        require(re.fullmatch(r'https://[A-Za-z0-9./_~-]+',v) and u.hostname and '.' in u.hostname and u.hostname not in ['example.com','example.org'] and not u.hostname.endswith(('.invalid','.local','.test')),key)
    require(d['privacy_url']!=d['support_url'],'distinct public URLs')
    return d
def config(d):
    if d.get('pages_live') is False:d={**d,'support_url':'','privacy_url':''}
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
    who=html.escape(d['publisher'])
    def mail(key):
        addr=html.escape(d.get(key,d['contact_email']))
        return f'<a href="mailto:{addr}">{addr}</a>'
    privacy=mail('privacy_email');helpdesk=mail('help_email')
    css="""*{box-sizing:border-box}body{margin:0;color:#e8f4fa;background:#091b2b;font:17px/1.65 system-ui,sans-serif}
    main,nav,footer{max-width:760px;margin:auto;padding:20px 24px}nav,footer{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}
    nav{border-bottom:1px solid #335368}nav strong{font:900 1.4rem Georgia;color:#ffda8a;letter-spacing:.04em}
    h1{font:700 clamp(2.2rem,7vw,3.8rem)/1.07 Georgia;margin:12px 0 24px;color:#ffedc5}
    h2{margin:1.55em 0 .4em;font-size:1.22em;color:#fff}p{margin:.5em 0 1em;color:#cbdee9}
    a{color:#7ee7dd;text-underline-offset:4px;overflow-wrap:anywhere}a:focus-visible{outline:3px solid #ffda8a}
    aside{border-left:4px solid #47cabc;padding:14px 20px;background:#102e43;border-radius:0 12px 12px 0}
    footer{border-top:1px solid #335368;margin-top:20px;font-size:.94rem}small{color:#82b5ce}
    @media print{body{background:white}body,p,h1,h2,a,nav strong,small{color:#123}aside{background:#eee}}"""
    texts={
    'privacy':('Privacybeleid',f"""<aside>River Rush speel je zonder account. Je deck, level en sterren worden op je apparaat bewaard. Het spel bevat geen advertenties of in-appaankopen.</aside>
<h2>Welke gegevens bewaart het spel?</h2><p>{who} gebruikt de lokale opslag voor je gekozen level, overwinningen, beste scores en kaartkeuze. Hiermee kun je verder spelen waar je gebleven was. De spelcode stuurt deze voortgang niet naar {who} of andere spelers. Er is geen online profiel of advertentietracking in de spelcode.</p>
<h2>Hoe wis je de voortgang?</h2><p>Ga in het hoofdmenu naar <strong>Privacy en hulp → Voortgang wissen → Definitief wissen</strong>. Tot die tijd blijven je gegevens lokaal staan. Als je een reservekopie gebruikt, kan je besturingssysteem daarin nog een eerdere versie bewaren. Bekijk hiervoor de instellingen van je apparaat.</p>
<h2>Contact via e-mail</h2><p>Als je ons schrijft, ontvangt {who} je e-mailadres en de informatie die je zelf meestuurt. Die gebruiken we om je vraag te beantwoorden. Stuur geen wachtwoorden of gevoelige gegevens. We bewaren correspondentie zolang dit nodig is voor de afhandeling en eventuele wettelijke verplichtingen. Voor de bezorging van e-mail en het tonen van deze pagina kunnen hosting- en mailproviders technische gegevens verwerken.</p>
<h2>Website en apparaat</h2><p>Deze pagina gebruikt geen trackingcookies of externe scripts. Je browser geeft bij het openen van een webpagina onder meer je IP-adres door aan de webserver. De appwinkel en je besturingssysteem kunnen volgens hun eigen instellingen installatie- of diagnosegegevens verwerken.</p>
<h2>Vragen en verzoeken</h2><p>Neem voor vragen, inzage, correctie of verwijdering van gegevens die {who} heeft ontvangen contact op via {privacy}. Wij kunnen lokale spelgegevens op je telefoon niet op afstand wissen.</p>"""),
    'support':('Hulp bij River Rush',f"""<aside>Hulp nodig bij het spelen? Mail {helpdesk}. Vermeld je toestel, systeemversie, level en wat er gebeurde. Deel geen wachtwoorden of persoonlijke gegevens van anderen.</aside>
<h2>Hoe begin ik?</h2><p>Kies een level en een deck en tik op <strong>Speel</strong>. Kies een kaart waarvoor je genoeg mana hebt. Tik daarna op je eigen helft van het bord. Sommige spreuken kun je ook aan de overkant gebruiken.</p>
<h2>Hoe verander ik mijn deck?</h2><p>Tik op <strong>Bewerken</strong>, selecteer bovenaan de kaart die je wilt vervangen en kies daarna een andere kaart. Je deck bestaat uit acht verschillende kaarten, met maximaal één held. Tik op <strong>Bewaar</strong>.</p>
<h2>Hoe krijg ik drie sterren?</h2><p>Win het gevecht en behoud je beide wachttorens. De hoogste score per level wordt bewaard.</p>
<h2>Mijn spel reageert niet</h2><p>Controleer eerst of het gevecht gepauzeerd is. Sluit zo nodig de app en open hem opnieuw. Verwijder het spel niet als je de lokale voortgang wilt behouden.</p>
<h2>Kan ik offline spelen?</h2><p>Ja. Voor het openen van deze hulppagina en voor e-mail heb je wel een verbinding nodig. Vragen over je gegevens kun je sturen naar {privacy}.</p>""")}
    for page,(title,body) in texts.items():
        other='support' if page=='privacy' else 'privacy'
        link=other+'.html' if d[other+'_url'].rsplit('/',1)[0]==d[page+'_url'].rsplit('/',1)[0] and d[other+'_url'].endswith('/'+other+'.html') else html.escape(d[other+'_url'])
        name='Hulp' if other=='support' else 'Privacybeleid'
        doc=f'''<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>{title} | River Rush | {who}</title><style>{css}</style></head>
<body><nav><strong>RIVER RUSH</strong><a href="{link}">{name}</a></nav><main><small>{who} · Android en iOS</small><h1>{title}</h1>{body}</main>
<footer><span>{who} · Algemeen contact</span>{mail('contact_email')}</footer></body></html>'''
        (out/(page+'.html')).write_text(doc,encoding='utf-8')
if __name__=='__main__':
    os.chdir(root)
    d=metadata(json.loads(Path('Store/publisher.json').read_text(encoding='utf-8')))
    apply(d);pages(d)
    print('Lokale instellingen en conceptpagina’s klaar. Controleer en publiceer deze zelf.')
