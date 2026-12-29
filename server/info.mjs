// Shared by the offline game and the public test pages.
export const info={
 privacy:['Privacy in Fablefang',
 'Testversie · speel alleen met testgegevens. Offline kun je zonder online profiel spelen. Je voortgang, spelinstellingen en een eventuele vorige spelstand blijven op je apparaat.',
 'Als je een online profiel maakt, verwerkt de testserver een willekeurig spelersnummer, een controlewaarde voor je toegangscode, je uitslagen, clanlidmaatschap en je laatste dagbijdrage. Voor een duel onthoudt de server tijdelijk de spelers, teams en zetten. Andere spelers zien de stand en het aantal deelnemers. Er is geen vrije chat.',
 'Cloudopslag is optioneel. Het spel versleutelt de kopie op je apparaat. De server bewaart de laatste kopie met versienummer en tijdstip. Alleen met je volledige herstelcode kun je die openen. Je kunt automatisch opslaan op elk moment stoppen.',
 'Cloudflare levert de server, database en netwerkbeveiliging. Voor de verbinding en het begrenzen van verkeer verwerkt Cloudflare ook netwerkgegevens zoals je IP-adres. Fablefang gebruikt geen advertentietrackers. Het spel gebruikt deze gegevens voor de gevraagde spelfuncties en bescherming tegen misbruik.',
 'Je kunt je gegevens bekijken en je online profiel verwijderen via Meer → Speler en cloud → Mijn account. Je actieve gegevens, uitslagen, clanlidmaatschap en cloudkopie verdwijnen daarmee. Tot die tijd blijven ze opgeslagen. Een lokaal spel blijft op je apparaat. Verwijder lokale gegevens zo nodig apart. Deel je herstelcode nooit met de helpdesk.',
 'Dit is een concept voor de besloten test. Voor uitgave moeten de verantwoordelijke, contactroute, rechtsgronden, verwerking buiten de EER en bewaartermijnen van infrastructuur en back-ups worden bevestigd.'],
 terms:['Spelregels en gebruik',
 'Fablefang is een gratis strategiespel. Goud, kristallen, kisten en helden zijn spelonderdelen zonder geldwaarde. Je kunt ze niet inwisselen voor geld.',
 'Gebruik alleen je eigen herstelcode. Deel kamercodes en clancodes uitsluitend met de spelers die je wilt uitnodigen. Automatiseer geen zetten en omzeil geen limieten. Gebruik de dienst zonder andere spelers te hinderen.',
 'In deze test kunnen spelregels wijzigen en online gegevens worden gewist. Bewaar een eigen herstelcode en houd een lokale spelstand. Je kunt op elk moment stoppen en je online profiel in de app verwijderen.',
 'Deze testregels laten je wettelijke rechten onverlet. Bij publicatie gelden ook de toepasselijke licentievoorwaarden van de App Store.'],
 support:['Hulp bij Fablefang',
 'Start je eerste oefenwedstrijd via Meer → Spelschool. Voor de verhaallijn heb je geen account nodig.',
 'Ga voor herstel naar Meer → Speler en cloud. Meld je met je herstelcode aan en vergelijk beide spelstanden bij Spelstand beheren. Je kunt de laatste terugzetactie op dit apparaat ongedaan maken. Zonder herstelcode kunnen we een versleutelde kopie niet openen.',
 'Bij een verbindingsfout kun je lokaal verder spelen. Controleer je kopie zodra je weer online bent. Bij een conflict kies je zelf welke stand je bewaart.',
 'Vermeld bij een probleem het toestel, de systeemversie en de stappen. Stuur nooit je herstelcode mee. Er is nog geen openbaar supportadres voor deze test bevestigd.']
}
export function infoPage(section){
 const parts=info[section]
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const html='<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+escape(parts[0])+'</title><style>body{margin:2em auto;max-width:38em;padding:0 1.2em;background:#071528;color:#edf6ff;font:18px/1.6 system-ui}a,h1{color:#ffdc89}nav{display:flex;gap:1em;flex-wrap:wrap}</style><main><h1>'+escape(parts[0])+'</h1>'+parts.slice(1).map(s=>'<p>'+escape(s)+'</p>').join('')+'</main><nav><a href="/privacy">Privacy</a><a href="/support">Hulp</a><a href="/terms">Spelregels</a></nav></html>'
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",'X-Robots-Tag':'noindex'}})
}
