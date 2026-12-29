// The same Dutch text is available in the offline game and on the staging site.
export const info={
 privacy:['Privacy in Fablefang',
 'Timsapp geeft Fablefang uit. Vragen over je gegevens kun je sturen naar privacy@timsapp.nl. Dit is een concept voor de testversie van 29 december 2026. Gebruik alleen testgegevens.',
 'Je kunt de verhalen zonder account spelen. Je spelstand, instellingen en de lokale kopie van vóór een herstel blijven op je apparaat. In de volledige iOS-app kun je je herstelcode apart in de sleutelhanger bewaren. Bij verlies van je apparaat of het wissen van de app kun je lokale gegevens kwijtraken.',
 'Maak je een online profiel, dan bewaart de server een willekeurig spelersnummer en een controlewaarde voor het inloggen. Voor de online spelonderdelen bewaart de server ook je uitslagen, clanlidmaatschap en je laatste bijdrage aan de dagbaas. Voor een duel verwerkt de server tijdelijk de deelnemers, teams en zetten. Andere spelers kunnen de stand en het aantal deelnemers zien. Er is geen vrije chat.',
 'Cloudopslag is optioneel. Het spel versleutelt de kopie op je apparaat. De server bewaart de laatste kopie met versienummer en tijdstip. Om de kopie te openen heb je de volledige herstelcode nodig. Automatisch opslaan geldt per sessie. Als je het uitzet, blijft de laatste kopie bewaard.',
 'Cloudflare verzorgt de testwebsite, server en database. Bij verbinding verwerkt Cloudflare netwerkgegevens zoals je IP-adres om verkeer af te handelen en misbruik te beperken. Dat gebeurt ook als je de website zonder profiel opent. Fablefang bevat geen advertentietrackers.',
 'Ga naar Meer → Speler en cloud → Mijn account voor je spelersnummer en uitslagen. Kies Account verwijderen en bevestig om je profiel, cloudkopie, clanlidmaatschap, dagbijdrage en eigen uitslagen uit de actieve database te wissen. Tot verwijdering blijven die gegevens bewaard, tenzij de test eerder wordt gewist. De uitslagen van andere spelers blijven bestaan. Je lokale spelstand blijft behouden.',
 'Na verwijdering kunnen gegevens tijdelijk in herstelkopieën van Cloudflare staan. Voor de D1-database op het gratis abonnement is de herstelperiode zeven dagen. Dat is geen bewaartermijn voor alle technische logboeken of andere systemen.',
 'Als je ons mailt, gebruiken we je e-mailadres en bericht om je vraag te beantwoorden. Stuur nooit je herstelcode. Je kunt ons om inzage, correctie of verwijdering vragen. Afhankelijk van je situatie kun je ook bezwaar maken of beperking of overdracht van gegevens vragen. Je kunt een klacht indienen bij je privacytoezichthouder, in Nederland de Autoriteit Persoonsgegevens.',
 'Voor de definitieve versie moet Timsapp de volledige identiteit van de verantwoordelijke, rechtsgronden, eventuele verwerking buiten de EER en bewaartermijnen van mail, logboeken en overige herstelkopieën nog bevestigen.'],
 terms:['Spelregels en gebruik',
 'Fablefang is een gratis strategiespel van Timsapp. Dit zijn de spelregels voor de testversie van 29 december 2026. Goud, kristallen, kisten en helden zijn spelonderdelen zonder geldwaarde. Je kunt ze niet inwisselen voor geld.',
 'Gebruik alleen je eigen herstelcode en bewaar die veilig. Deel kamer- en clancodes uitsluitend met de spelers die je wilt uitnodigen. Automatiseer geen zetten en omzeil geen limieten. Laat andere spelers ongestoord spelen.',
 'Tijdens de test kunnen spelregels wijzigen en online gegevens worden gewist. Houd een lokale spelstand. Je kunt op elk moment stoppen en je online profiel in de app verwijderen.',
 'Deze testregels laten je wettelijke rechten onverlet. Vragen of een probleem melden? Neem contact op met Timsapp via support@timsapp.nl.'],
 support:['Hulp bij Fablefang',
 'Voor hulp bij het spel bereik je Timsapp via support@timsapp.nl. Vermeld het toestel, de systeemversie en de stappen waardoor het probleem optrad. Stuur nooit je herstelcode of een afbeelding daarvan.',
 'Start een oefenwedstrijd via Meer → Spelschool. Voor de verhaallijn heb je geen account nodig.',
 'Ga voor herstel naar Meer → Speler en cloud. Meld je met je herstelcode aan en vergelijk beide spelstanden bij Spelstand beheren. Je kunt de laatste terugzetactie op dit apparaat ongedaan maken. Zonder herstelcode kunnen we een versleutelde kopie niet openen.',
 'Bij een verbindingsfout kun je lokaal verder spelen. Controleer je kopie zodra je weer online bent. Bij een conflict kies je zelf welke stand je bewaart.',
 'Je online profiel verwijderen kan via Meer → Speler en cloud → Mijn account → Account verwijderen. Bevestig dit alleen als je de online gegevens definitief wilt wissen. Je lokale spel blijft behouden. Voor privacyvragen kun je mailen naar privacy@timsapp.nl.']
}
export function infoPage(section){
 const [title,...lines]=info[section]
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const paragraph=s=>'<p>'+escape(s).replace(/(?:privacy|support)@timsapp\.nl/g,address=>'<a href="mailto:'+address+'">'+address+'</a>')+'</p>'
 const html=`<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} · Timsapp</title><style>
:root{color-scheme:dark}body{margin:2em auto;max-width:38em;padding:0 1.2em;background:#071528;color:#edf6ff;font:18px/1.6 system-ui;overflow-wrap:anywhere}
a,h1{color:#ffdc89}h1{font:700 clamp(1.75rem,6vw,2.4rem)/1.22 Georgia,serif;margin:.5em 0}
nav{display:flex;gap:.2em 1em;flex-wrap:wrap;border-top:1px solid #335378;padding-top:1em}
nav a{padding:.45em 0}header{color:#b4d2ec;font-size:.92em}a:focus-visible{outline:2px solid white;outline-offset:3px}
</style></head><body><header>Timsapp · Fablefang · Testversie</header><main><h1>${escape(title)}</h1>${lines.map(paragraph).join('')}</main>
<nav aria-label="Fablefang"><a href="/spel/">Speel Fablefang</a><a href="/privacy">Privacy</a><a href="/support">Hulp</a><a href="/terms">Spelregels</a></nav></body></html>`
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",'X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer'}})
}
