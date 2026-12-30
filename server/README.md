# Fablefang · testserver

De [speelbare webtest](https://fablefang-test.tim-kohl.workers.dev/spel/) gebruikt dezelfde ingesloten spelcode als de iOS-testtak. De website is een aparte installatie. Bij een overstap moet je de gewenste spelstand zelf selecteren.

De Worker op [de testomgeving](https://fablefang-test.tim-kohl.workers.dev/health) meldt versie 2 en controleert de databaseverbinding. Dit is een aparte omgeving op de tak `spelcontrole-dec-2026`. Gebruik uitsluitend tijdelijke gegevens. De websites voor [privacy](https://fablefang-test.tim-kohl.workers.dev/privacy), [spelregels](https://fablefang-test.tim-kohl.workers.dev/terms) en [hulp](https://fablefang-test.tim-kohl.workers.dev/support) zijn concepten.

Timsapp is de uitgever. Voor spelvragen is er [support@timsapp.nl](mailto:support@timsapp.nl). Voor privacyvragen is er [privacy@timsapp.nl](mailto:privacy@timsapp.nl). Deel nooit een herstelcode. Je spelersnummer staat onder **Mijn account**.

## Spelen vanaf het iPhone-beginscherm

Open [de testversie](https://fablefang-test.tim-kohl.workers.dev/spel/) in Safari en kies **Deel → Zet op beginscherm → Open als webapp → Voeg toe**. Open het nieuwe symbool met internet. Ga na de eerste training naar **Meer → Hulp en privacy → Op je iPhone en offline spelen**. Wacht op de melding dat de offline versie beschikbaar is. De website en de geïnstalleerde webapp kunnen eigen lokale opslag hebben.

Alleen openbare bestanden worden door de serviceworker opgeslagen. De drie muzieknummers zitten in het spelbestand. Gesproken tekst kan een internetverbinding vereisen. De serviceworker slaat antwoorden over accounts, duels en cloudopslag nooit op. Browseropslag kan bij ruimtegebrek of het wissen van gegevens verdwijnen. Test de eerste start en het heropenen in vliegtuigstand op het toestel. Zie [Apple over webapps op iPhone](https://support.apple.com/nl-nl/guide/iphone/iphea86e5236/ios).

## In het spel

**Meer → Speler en cloud** biedt een optioneel profiel. Bewaar de herstelcode direct op een veilige plaats. Een speler kan lokaal verder zonder aanmelding. De code bestaat uit een toegangssleutel en een aparte sleutel voor de versleuteling van spelstanden. De server bewaart alleen de hash van de toegangssleutel, de versleutelde kopie en beperkte spelgegevens. De app verstuurt de tweede sleutel niet. Wie de code bezit kan het account beheren. Er is geen herstel via e-mail.

**Spelstand beheren** vergelijkt XP, goud, hoofdstukken en de tijd van de serverkopie. Opslaan kan eenmalig of automatisch voor de huidige sessie. Een tweede schrijver krijgt een conflict. Kies zelf welke versie behouden blijft. Bij terugzetten wordt eerst de lokale stand apart bewaard. **Vorige lokale stand** herstelt die versie ook zonder aanmelding. **Mijn account → Account verwijderen** verwijdert de actieve online gegevens. Lokaal opgeslagen spelstanden blijven behouden.

**Strijd → Online duel** biedt een openbare wachtrij, een privéduel en een privékamer voor vier spelers. Deel uitsluitend de kamercode. Spelers 1 en 3 vormen één team. Het andere team bestaat uit spelers 2 en 4. Nieuwe clients gebruiken dezelfde verticale arena, heldenkaarten, animaties en audio als de offline game. Kies acht uit 47 helden en een van zes arena's. De server bepaalt mana, kaartrotatie, beweging, speciale vaardigheden, torens, kristallen, runen, toverkaarten, reacties en uitslagen op een vaste tijdstap. Bij een gelijke stand is er 30 seconden verlenging na 90 seconden. De client haalt ongeveer elke 1,3 seconden een serverstand op en interpoleert bewegingen. Openbare duels spelen op level 1. In een privékamer kiest de maker tussen gelijke niveaus en een oefenduel met eigen helden- en wapenniveaus. De server begrenst deze waarden op 15 en 10. Omdat de niveaus van het apparaat komen, tellen deze oefenduels niet mee in de statistieken. De campagne en lokale beloningen blijven gescheiden. Nieuwe clients beginnen tegelijk na een VS-intro van drie seconden. Eerdere clients houden een afzonderlijke wachtrij. Bij opgeven verliest het team. Openbare wachttijd maximaal één minuut; privékamers maximaal drie minuten.

**Slag om de Sterfang** is een afzonderlijke tactische spelstand in Fablefang. Kies deze onder Strijd. Het spel gebruikt 25 kaarten (troepen, spreuken en gebouwen), acht kaarten in je team en vier zichtbare kaarten. Kies uit zes voorbeeldteams of stel een eigen team samen. Normale duels duren drie minuten, met bij gelijke stand maximaal één minuut dubbele mana. Twee bakens beschermen het Hart. De middelste brug heeft een wisselende bladstroom; de drie paden en kaartplaatsing zijn belangrijk voor de tactiek. Offline speelt een bot; online bepaalt de server de gezaghebbende spelstand. Beide gebruiken dezelfde kaartregels, geïllustreerde arena, bediening en effecten. Offline kun je een zet terugdraaien; online niet.

De Sterfang-wereldkaart bevat 36 hoofdstukken en 12 verborgen duels. Je klassieke voortgang blijft intact. Iedere kaart heeft eigen spelregels, vijandelijke teams en sterdoelen. De zes regionale oversteekeffecten gelden ook in online duels op die kaart. Kies in een hoofdstuk **Online op deze kaart** om dezelfde kaart tegen een speler te spelen. De voortgang van competitieve duels blijft gescheiden van oefenduels met eigen niveaus. Een online duel vereist een account; offline oefenen en de campagne vereisen geen netwerk.

**Clan** biedt uitnodigingen via een code, maximaal 20 leden per clan en een gezamenlijke dagbaas. Je hebt drie aanvallen per UTC-dag. De eerste aanval bepaalt voor welke groep je die dag speelt. De server berekent de schade. De wisselende dagopdracht op het hoofdmenu en de campagne blijven lokaal speelbaar. Hun beloningen en heldenniveaus bepalen geen multiplayeruitslagen.

## Testen met Node 24

Voer de opdrachten uit vanuit de map `server`.

| Opdracht | Wat de controle doet |
| --- | --- |
| `node test.mjs` | Test de Worker, toegangscontrole, synchronisatie, versleuteling, gelijktijdige zetten, spelen met vier accounts, dagwisseling, clanwissel en verwijdering in SQLite |
| `node live-test.mjs` | Test de nieuwe serverarena van matchmaking tot gevalideerde plaatsing, klok, synchronisatie, 2v2 en uitslag |
| `node live2-test.mjs` | Test alle 47 helden, vaardigheden, torens, toverkaarten, reacties, verlenging en matchmaking |
| `node roster-source.mjs --check` | Controleert de serverstatistieken tegen de originele offline helden |
| `node live-mobile.mjs chromium` | Test twee echte mobiele browserclients met de originele arena, kaartbediening, synchronisatie en terugkeer naar offline spelen |
| `node load.mjs` | Simuleert 2.000 verzoeken, 200 spelers, 100 duels en 20 gelijktijdige verzoeken tegen een lokale adapter. Dit meet geen Cloudflare-capaciteit |
| `node embed.mjs` | Werkt de client, het accountmenu en de gedeelde teksten in het spel bij |
| `node embed.mjs --check` | Controleert of het ingesloten spel dezelfde client heeft |
| `node mobile.mjs webkit` | Test de spelinterface met een lokale serveradapter en Playwright. Gebruik ook chromium. De workflow installeert de browsers |
| `node stage.mjs && node offline-test.mjs` | Test opnieuw openen zonder verbinding in Chromium en controleert de inhoud van de offline opslag |
| `node ster-test.mjs` | Controleert 25 kaarten, beide spelersperspectieven, de cyclus, mana, targeting, verlenging en regionale regels |
| `node ster-campaign-test.mjs` | Uitgebreide botproef: toont dat minstens één team elk van de 48 levels kan winnen. Dit is geen menselijke moeilijkheidstest |
| `node ster-mobile.mjs chromium` | Test Sterfang op twee onafhankelijke mobiele browserclients, offline spelen en de wereldkaart; ook met webkit |
| `node ../tests/ster-parity.mjs chromium` | Vergelijkt de pixels van de arena en bediening bij identieke offline- en online-spelstanden; ook met webkit |
| `node smoke.mjs` | Controleert de exacte gepubliceerde spelversie, het stemmenoverzicht en de contactkoppelingen. Maakt op de vaste testserver vier tijdelijke profielen, speelt een privéduel en een teamwedstrijd en verwijdert de vier profielen. Bevestigt dat de toegangen daarna geweigerd worden |

De test voor de openbare spelcode op iOS gebruikt een klein afzonderlijk WebKit-testprogramma. De volledige app en de test voor apparaatopslag hebben een eigen build nodig. Controleer bij elke wijziging of de ingebedde iOS-kopie dezelfde git-bestandshash heeft als de webgame.

De test `node tests/preview-webkit.mjs` draait vanuit de hoofdmap met Playwright. Die gebruikt dezelfde scripts als de simulator in een lokaal spelbestand. Hij controleert de privacyknoppen, drie stereonummers en bereikbaarheid van de testserver. De test op Apple-simulators gebruikt standaard een publieke macOS 26-machine. Kies voor extra compatibiliteitscontrole de standaardmachine macOS 15 met `[ios-compat]` in het commitbericht bij een wijziging aan het spel of de simulatortest. Het gaat hierbij uitsluitend om het openbare WebKit-testprogramma.

## Beheer en grenzen

Cloudflare Workers Builds draait vanuit `server`. Houd de bestaande D1-binding, Durable Object-migratie en limietbinding intact. Wijzig de naam of identiteit van een bestaande database alleen na een bewuste migratie. De tabellen en indexen worden bij het eerste verzoek aangemaakt. Zorg dat het gratis abonnement gehandhaafd blijft en volg gebruik en fouten.

Eén Durable Object beheert de arena. Deze opzet is bestemd voor kleine proeven. Een IP-limiet is geen volledige bescherming tegen meerdere accounts en kan gedeelde wifi hinderen. Controleer netwerkonderbrekingen, misbruik, vervanging van verloren codes, piekbelasting en verbruik voor een grote uitrol. De lokaal gespeelde campagne is geen bron voor competitieve ranglijsten. De eerdere publieke clan- en berichtenkanalen zijn uit de testversie verwijderd. Oude lokale codes worden niet naar de nieuwe server gestuurd.
