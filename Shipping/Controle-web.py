"""Controleer lokale teksten en optioneel de openbare winkel-URL's."""
import argparse, html.parser, urllib.request, urllib.parse, pathlib, sys
from pathlib import Path
base=Path(__file__).resolve().parent
website=base/'Timsapp-Web'/'river-rush'
class Document(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.text=[]
        self.links=[]
        self.inside=False
    def handle_starttag(self,tag,attrs):
        if tag=='main': self.inside=True
        if tag=='a': self.links.append(dict(attrs).get('href',''))
    def handle_endtag(self,tag):
        if tag=='main': self.inside=False
    def handle_data(self,data):
        if self.inside:self.text.append(data)
def read(data):
    doc=Document()
    doc.feed(data)
    doc.close()
    value=' '.join(' '.join(doc.text).split())
    if not value:raise ValueError('Geen hoofdtekst')
    return value,doc.links
def check(filename,live):
    raw=(website/filename).read_bytes()
    text,links=read(raw.decode())
    for link in links:
        if link.startswith('mailto:'):
            if link[7:] not in ['privacy@timsapp.nl','help@timsapp.nl','support@timsapp.nl']:
                raise ValueError('Onbekend e-mailadres')
        elif link not in ('privacy.html','support.html','index.html') or not (website/link).is_file():
            raise ValueError('Ongeldige koppeling')
    if filename!='index.html' and raw!=(base.parent/'ios'/'Web'/filename).read_bytes():
        raise ValueError('App en website verschillen')
    if live:
        url='https://timsapp.nl/river-rush/'+filename
        with urllib.request.urlopen(url,timeout=12) as resp:
            resolved=urllib.parse.urlparse(resp.url)
            if resolved.scheme!='https' or resolved.hostname not in ['timsapp.nl','www.timsapp.nl']:
                raise ValueError('Onverwachte omleiding')
            if resp.status!=200 or resp.headers.get_content_type()!='text/html':
                raise ValueError('Geen toegankelijke HTML-pagina')
            posted,targets=read(resp.read(1024*1024).decode('utf-8'))
            if text!=posted or set(links)!=set(targets):
                raise ValueError('Gepubliceerde inhoud verschilt')
    print('OK',filename,'openbaar' if live else 'lokaal')
parser=argparse.ArgumentParser()
parser.add_argument('--live',action='store_true',help='Controleer ook de openbare pagina’s op timsapp.nl')
args=parser.parse_args()
bad=False
for filename in ['index.html','privacy.html','support.html']:
    try:check(filename,args.live)
    except Exception as e:
        bad=True
        print(filename,str(e),file=sys.stderr)
if bad:sys.exit(1)
