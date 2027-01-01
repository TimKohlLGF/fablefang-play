# Fablefang: Realm Tactics — spelregelboek en balanceerplan v4

**Uitgever:** Timsapp • **Status:** ontwikkelversie; waarden te testen • **Doelgroep:** 2 spelers, 10+, 12–15 rondes.

## 1. Overzicht in vijf zinnen

Fablefang: Realm Tactics laat de middeleeuwse fantasyrijken Sunward en Duskward strijden om een riviergrens met twee bruggen. Iedere speler bouwt in het geheim een deck van acht unieke kaarten en probeert met een hand van vier kaarten zijn beperkte aether slim te besteden. Per ronde plannen beide spelers tegelijk maximaal twee kaarten, waarna spreuken, plaatsing, beweging en aanvallen volgens vaste regels worden afgehandeld. De tegenstander verslaan vereist anticiperen, positie kiezen, bruggen controleren en het juiste antwoord op troepen, gebouwen en vliegers bewaren. Vernietig de vijandelijke hoofdvesting of win op kronen en de beslissende rondes; alle rijken hebben identieke competitieve regels en eigen landschappen.

## River Rush — realtime

- Kaarten worden rechtstreeks op de gekozen positie geplaatst binnen het eigen vrije grondgebied. Er zijn geen vaste banen of plaatsingsvakken. Na vernietiging van een vijandelijke wachttoren komt de voorste strook van de andere oever over de volle breedte vrij. Spreuken mogen op het gehele veld worden ingezet.
- De simulatie werkt met doorlopende coördinaten, fysieke botsingsgrenzen en Euclidische afstand (rechte afstand). Grondeenheden steken de rivier alleen via de twee bruggen over, terwijl vliegende en daarvoor geschikte eenheden rechtstreeks over water bewegen.
- Elke 100 ms berekent het spel nieuwe posities. De weergave interpoleert tussen die posities. De bestaande heldenkrachten en kaartkosten blijven behouden. Elk strijdend personage en gebouw heeft een eigen aanvalstempo en voorbereiding. Projectielen hebben reistijd. Onderbreek de voorbereiding met bevriezing. Aanvallen raken pas bij inslag; reeds gelanceerde projectielen blijven bestaan. Ladende strijders kunnen +1 schade krijgen na voldoende aanloop. IJsaanvallen vertragen troepen kort; de Doornmuur geeft 1 schade terug bij melee en een Riethut geneest nabijgelegen bondgenoten beperkt. De tactische campagne- en onlinemodus behouden hun rondeplanning.

- Mosslings (3), Night moths (2), Silver hares (2) en Gale sprites (2) worden als groep geplaatst: één kaart, één betaling, verdeelde levenspunten en aanvalskracht. Bij weinig vrije ruimte kan de formatie kleiner uitvallen. Bracken guard, Dawn knight en Hollow armor hebben respectievelijk 2, 3 en 2 schildpunten die eerst schade absorberen. Zware treffers duwen lichtere grondeenheden terug. Crystal slinger, Star engine en Siege crane richten bij het lanceren op een vaste inslaglocatie: doelwitten kunnen bewegen en zo ontsnappen. De inslagcirkel is zichtbaar.
 
- Cinder, Rift wyvern en Ember kiln brengen troepen één extra vertraagd brandpunt toe. Dit effect stapelt niet en wordt door bevriezing gedoofd. Volt laat een bliksemschok overspringen naar één andere nabije vijandelijke troep (1 schade). Harbor pike onderbreekt de opgebouwde aanloop van geraakte troepen. Mobiele afstandsstrijders maken zijwaartse ontwijkende stappen tijdens het herladen; jagers versnellen op verzwakte doelen. De kaartinspecteur laat de echte bewegings- en aanvalspose zien zonder een wedstrijd te starten.

- Bij een bezette maar toegestane plaats zoekt de lokale bediening maximaal 0,40 wereldeenheden rondom het gekozen punt naar een vrije locatie. Alleen binnen de botsingsvoetafdruk van een toren geldt de bestaande mobiele uitzondering van maximaal 1,00 wereldeenheid. De zoeklocatie blijft altijd aan dezelfde oever. Een al vrije positie wordt nooit aangepast; rivier of verboden gebied wordt niet overgeslagen. De echte locatie is zichtbaar in de sleepvoorvertoning. De engine en voorvertoning delen dezelfde geometrie: cirkel (straal 0,55), vierkant 2×2 (halve zijde 0,95), vierkant 3×3 (halve zijde 1,50), ruit/plus (Manhattan-straal 1,60), of lijn (halve breedte 0,50; 0,50 achter en 3,50 voor het doelpunt). De simulatie blijft 10 updates per seconde uitvoeren, onafhankelijk van de adaptieve visuele kwaliteit.

## 2. Volledig spelregelboek (tactische modi)

### Materiaal en voorbereiding
- Bord A–G × 1–11, fysieke vakken of in de app een verborgen raster. Rivier op rij 6, bruggen B6 en F6. Speler 1 bestuurt rijen 1–5, speler 2 rijen 7–11.
- Plaats speler 1: vesting D1, wachttorens B3/F3. Speler 2: vesting D11, wachttorens B9/F9. Elke wachttoren: **16 LP**, schade 2, bereik 3. Vesting: **28 LP**, schade 3, bereik 4; slapend tot eigen schade of val van een eigen wachttoren.
- 67 kaarten, eenheids-/schadefiches, twee tellers voor aether, rondeteller, zes torenfiches. LP wordt per eenheid/toren bijgehouden. De kaartcatalogus staat in §4; elk kaart-ID is uniek.
- Kies 8 verschillende kaarten, maximaal 1 held. Schud; neem 4 kaarten. De vijfde kaart is zichtbaar voor de **eigenaar**, niet de tegenstander. De volgende drie blijven geheim. Start met 5 aether, maximum 10.
- In de app is spelen met een bot offline of een andere speler online; dezelfde regels gelden. De online planningstijd is 60 seconden per ronde; daarna is niet-inzenden een pas (geen automatische betaalde inzet).

### Een ronde
1. Ontvang 2 aether (3 vanaf ronde 10). Sla dit over in ronde 1. Boven 10 vervalt.
2. Plan geheim nul, één of twee verschillende kaarten uit de vier die vóór de ronde in je hand lagen. Noteer doelvak en indien gewenst een aangrenzend reservevak, en eventuele doelprioriteiten voor je bestaande eenheden. Je mag een aanwezige heldenkracht plannen; één keer per partij.
3. Onthul tegelijk; betaal alleen uitgevoerde kaarten. De som van de gekozen kaarten mag de aethergrens niet overschrijden. Het is niet toegestaan een kaart die pas door de cyclus verschijnt in dezelfde ronde te spelen.
4. Voer heldenkrachten uit; buffs/silence worden op de beginsituatie bepaald. Daarna alle spreuken op dezelfde momentopname; schade en genezing worden netto tegelijk verrekend. Verwijder vernietigde doelen. Is één hoofdvesting vernietigd, eindigt de partij onmiddellijk; zijn beide tegelijk vernietigd, is het gelijkspel.
5. Plaats nieuwe eenheden en gebouwen. Goedkoopste kaart eerst bij conflict; gelijke kosten: initiatiefspeler eerst. De andere eigenaar gebruikt zijn gekozen reservevak, anders het eerste legale aangrenzende vak. Als geen vak beschikbaar is, geen betaling/cyclus.
6. Beweeg om beurten één bestaande eenheid over haar maximale stappen. Initiatief: speler 1 oneven rondes, speler 2 even. Nieuw geplaatste eenheden bewegen niet.
7. Alle geldige aanvallen, inclusief nieuwe eenheden en actieve torens, worden tegelijk verzameld en verrekend. Een eenheid die in deze fase sterft, voert haar geplande aanval nog uit. Verwijder 0 LP.
8. Verminder duur van bevriezing, wortels, buffs en gebouwen. Tijdelijke gebouwen verlopen na hun aangegeven aantal aanvalsfasen (inclusief plaatsingsronde). Iedere uitgevoerde kaart is onderaan het deck geplaatst; de hand is weer de eerste vier.

### Plaatsingsregels
- Troepen en gebouwen alleen op geheel lege niet-riviervakken van eigen territorium. Na de val van een wachttoren van de vijand mag de winnaar van dat flankgebied ook plaatsen op rijen 7–8 (speler 1), of 4–5 (speler 2), uitsluitend A–C links of E–G rechts. D blijft neutraal buiten de eigen helft.
- Spreuken mogen op elk vak, ook op vijandelijke helft of rivier. 2×2 wordt verankerd aan het gekozen vak en groeit naar de lokale rechts/voor-richting. 3×3 is gecentreerd; plus is het gekozen vak en vier orthogonale buren; 1×4 gaat voorwaarts. Buiten het bord telt niet.
- 1 grondeenheid of structuur en 1 luchteenheid maximaal per vak bij beweging. Vliegtuig kan over grond/structuur bewegen en daar boven eindigen; plaatsing blijft op leeg vak. Vaste en tijdelijke gebouwen blokkeren grond. Alleen bruggen voor grond; Sander is expliciete uitzondering. Geen diagonalen.
- Held opnieuw spelen is verboden zolang dezelfde held in leven is. De kracht is in de hele partij maar één keer bruikbaar, ook na opnieuw inzetten.

### Aanvallen en beweging
- Bereik = Manhattan-afstand. G: grond en structuren, A: grond/lucht/structuren, T: uitsluitend structuren, L: uitsluitend lucht (specialist). Splash: doel en orthogonaal aangrenzende geldige vijanden. Geen friendly fire.
- Kortste begaanbare weg naar een vak waar een geldig doel binnen bereik is, berekend met breadth-first search. Zodra een doel binnen bereik is, stopt eenheid. Bij gelijke routeafstand: opgegeven doelvoorkeur, daarna afstand en vaste gespiegeld-gesorteerde volgorde. Als geen pad bestaat, blijft eenheid staan. Binnen bereik krijgt het dichtstbijzijnde geldige doel voorrang; bij afstandsgelijkheid mag de vooraf opgegeven keuze beslissen.
- Bevroren troepen bewegen of vallen niet aan; wortels blokkeren alleen beweging. Wind duwt tot twee legale vakken van het effectcentrum af; blok bij rand, water of bezetting. Verdedigingsstructuren worden niet verplaatst. Directe spreukschade op vaste torens wordt gehalveerd en naar boven afgerond om pure spreukspam af te remmen. Spreukschade op Antoine wordt eveneens naar boven afgerond gehalveerd.
- Alleen Heilige regen geneest, uitsluitend eigen troepen, nooit boven maximum. Gelijktijdige schade en herstel kunnen een eenheid redden; geen wederopstanding van eerder gestorven eenheden.
- Heldentalent: zie §4. Kael kiest een geldig vak tot vier stappen; Sander kiest via de verborgen seed een willekeurig veilig leeg vak, niet naast een toren, en valt noch beweegt die ronde. Tim bouwt gratis aangrenzende Palissade (bij ongeldige/bezette bestemming vervalt de kracht); eigen aangrenzende gebouwen verlopen niet zolang hij leeft. Antoine schakelt aanval van vijandelijke troepen rondom hem één ronde uit, inclusief vliegers. Aldric versterkt aangrenzende bondgenoten +2 schade, geen extra snelheid. Thorgar duwt aangrenzende vijandelijke troepen twee vakken van hem weg.

### Einde
- Vernietigde wachttoren = 1 kroon. Vernietig de hoofdvesting: directe overwinning, beide tegelijk = gelijk.
- Na ronde 12: meeste kronen winnen. Gelijk: ronde 13–15 sudden death. Als één speler meer torens in een beslissende fase verliest, verliest hij; bij gelijke torenval wordt doorgespeeld. Hoofdvesting heeft altijd voorrang.
- Na ronde 15: meer kronen, anders laagste resterende toren-LP per speler vergelijken; de speler met het hoogste minimum wint. Exact gelijk = gelijkspel.
- Tel geen vernietigde torens opnieuw mee in de HP-vergelijking. Online opgeven is verlies.

## 3. Gaten, keuzes en oplossingen

| Vraag | Beslissing |
|---|---|
| 64 of 67? | 64 basis + 3 extra = 67. De zes opgegeven helden en twaalf spreuken hebben hun oorspronkelijke ID's. De 49 niet gespecificeerde kaarten zijn nieuwe Fablefang-ontwerpen. |
| Geen dobbelstenen, toch schudden/teleport? | Schudden en Sander zijn de enige willekeur; digitale seed op server blijft geheim. Alle overige regels deterministisch. |
| Toren-LP ontbreekt | Testwaarden 16/28 in plaats van eerdere 24/36; schade en bereik exact volgens opdracht. |
| Welke flank precies? | A–C of E–G; middencolom D niet uitgebreid. |
| Twee spelers hetzelfde vak | Laagste kosten; bij gelijk initiatief. Reservevak of vaste aangrenzende fallback. Geen geldige plek: kost en kaart worden niet verbruikt. |
| Spellingsvorm 2×2 | Lokale rechts/voor-richting, gecentreerde 3×3 en plus. |
| Dubbele spreuken | Schade en herstel optellen; statuseffecten combineren via maximale duur, niet optellen; na schade duwen in initiatiefvolgorde. Bliksem treft in het vak de vijand met de meeste huidige LP. Spiegel kopieert bondgenoot naar een leeg aangrenzend vak; indien geen plaats, mislukt effect maar kost betaald. |
| Beide hoofdvestingen vallen | Gelijkspel onmiddellijk, inclusief gelijktijdige spreukfase of aanvalsronde. |
| Botsende beweging | Geen verplaatsen door bezet vak van dezelfde laag; eerst bewegende eenheid heeft voorrang. Herbereken route per stap. |
| Wat is een geldig doel? | G omvat gebouwen en vaste torens; A grond/lucht/gebouwen; T alleen structuren; L alleen lucht. |
| Hoofdtoren slapend | Wordt direct wakker na ontvangen schade of wachttorenval; kan in eerstvolgende aanvalsfase aanvallen. Als hij tijdens de aanvalsfase wakker wordt, pas volgende aanvalsfase. |
| Doelkeuze bij gelijke afstand | Vooraf een doelprioriteit noteren in de kiesfase; indien niet geldig standaard gespiegelde volgorde. |
| Volgorde heldenkrachten | Buffs en stilte worden op hetzelfde beeld gekozen, verplaatsingskrachten in initiatiefvolgorde; geen verhoging van resource. |
| Tim naast tijdelijk gebouw | Alleen orthogonaal aangrenzend op het moment van verlopen. |
| Gebouwen zonder aanvalswaarde | Blokkeren en lokken grondtargets; verlopen. |
| Taal | Engels standaard, DE/FR/zh-CN selecteerbaar en lokaal bewaard. Kaart-ID's en speldata taalneutraal. Gesproken meldingen via apparaat-TTS, passende taalcode; geen verkeerde taal afdwingen wanneer taalstem ontbreekt. |
| Nieuwe maps | Zelfde 7×11 & twee bruggen in elke competitieve arena. Zes verschillende kleuren/rijken; 36 hoofdstukken en 12 kluizen hebben lokale voortgang los van klassieke campagne. |
| Oude gegevens | Geen reset; v4 nieuwe spelstand. Oude matchmakingversies apart. Native app en bestaande menu's moeten nog volledig gemigreerd worden. |

## 4. Kaarten en voorlopige balans

Waarden = kosten / LP / schade / bereik / snelheid. Alle **67** ID's staan hieronder. Waar geen oorspronkelijke waarden gegeven zijn, zijn dit voorstellen; de zes helden sluiten aan op de aangeleverde waarden. De spell damage van de twaalf spreuken is aangehouden, maar torenschade beperkt. Het Engelse id-naammapping en de vertaalde naamvelden zijn beschikbaar in `tactics/cards.mjs`.

| ID | Engelse naam | Waarden | Rol/eigenschap | Balansreden |
|---:|---|---|---|---|
| 1 | Aldric the Lion | 5 / 16 / 4 / 1 / 2 | troop, G, held: rally | Aangeleverde held; aura beloont compacte aanval, kwetsbaar voor gebiedsschade. |
| 2 | Voss | 2 / 5 / 2 / 1 / 3 | troop, G | Goedkope snelle verkenner, lage LP. |
| 3 | Quill | 3 / 6 / 2 / 3 / 2 | troop, A | Flexibele antiair; kwetsbaar in melee. |
| 4 | Granite | 4 / 15 / 2 / 1 / 1 | troop, G | Tank met lage schade; vertraagt vijandelijke druk. |
| 5 | Kael Shadowblade | 3 / 7 / 4 / 1 / 3 | troop, G, held: blink | Aangeleverde held; mobiliteit plus relatief hoge schade, slechts 7 LP. |
| 6 | Luma | 4 / 7 / 3 / 3 / 1 | troop, A, area | Dure kwetsbare area-unit tegen groepen en lucht. |
| 7 | Thorgar the Giant | 7 / 28 / 5 / 1 / 1 | troop, T, held: repel | Aangeleverde held; hoge HP maar traag en alleen structuren. |
| 8 | Raja | 4 / 8 / 5 / 1 / 3 | troop, T | Hoge druk op torens, kan verdedigers niet raken. |
| 9 | Boreas | 4 / 12 / 3 / 1 / 1 | troop, G | Defensieve grondvechter; langzaam als tegenwicht. |
| 10 | Cinder | 5 / 10 / 3 / 2 / 2 | troop, A, lucht, area | Lucht plus gebiedsschade; kost 5 en slechts 10 LP. |
| 11 | Fern | 2 / 5 / 1 / 2 / 2 | troop, A | Goedkope ondersteuning, lage output. |
| 12 | Volt | 3 / 5 / 3 / 2 / 2 | troop, A | Ranged all-target, lage LP tegenover spreuken. |
| 13 | Nyx | 3 / 6 / 4 / 1 / 3 | troop, G | Snelle moordenaar zonder luchtverdediging. |
| 14 | Atlas | 6 / 23 / 4 / 1 / 1 | troop, T | Zware structurele dreiging met lage snelheid. |
| 15 | Kitsu | 2 / 4 / 2 / 1 / 3 | troop, G | Goedkope snelle vervanger; weinig LP. |
| 16 | Mossling | 1 / 3 / 1 / 1 / 2 | troop, G | Cycle en blokkade, valt bij veel kleine spreuken. |
| 17 | Night moth | 2 / 4 / 2 / 1 / 3 | troop, A, lucht | Goedkope luchtdruk, lage LP en bereik. |
| 18 | Fablefang | 5 / 17 / 4 / 1 / 2 | troop, G | Duur allround melee, geen antiair. |
| 19 | Bracken guard | 3 / 10 / 2 / 1 / 2 | troop, G | Stevige verdediging, beperkte schade. |
| 20 | Moon archer | 3 / 5 / 2 / 4 / 1 | troop, A | Groot bereik maar traag en fragiel. |
| 21 | Amber ram | 4 / 13 / 4 / 1 / 2 | troop, T | Mobiele belegeraar zonder verdediging tegen troepen. |
| 22 | Silver hare | 1 / 2 / 1 / 1 / 3 | troop, G | Goedkope snelle cyclus; zwak tegen torenschot. |
| 23 | Mist falcon | 3 / 5 / 3 / 1 / 3 | troop, A, lucht | Snelle luchtaanvaller met kort bereik. |
| 24 | Dawn knight | 5 / 17 / 4 / 1 / 2 | troop, G | Dure duurzame melee; geen antiair. |
| 25 | Rift wyvern | 6 / 14 / 4 / 2 / 2 | troop, A, lucht, area | Duur vliegend gebiedseffect, gevoelig voor antiair. |
| 26 | Ash monk | 3 / 8 / 3 / 1 / 2 | troop, G | Middenklasse aanvalsunit, zonder speciale kracht. |
| 27 | Crystal slinger | 4 / 7 / 4 / 3 / 1 | troop, G | Hoge afstandsschade enkel grond, traag. |
| 28 | Harbor pike | 2 / 6 / 2 / 2 / 1 | troop, G | Goedkope speer met lage mobiliteit. |
| 29 | Iron tusk | 5 / 19 / 3 / 1 / 1 | troop, T | Tank voor torenaanval, geen troependoelen. |
| 30 | Gale sprite | 2 / 3 / 1 / 3 / 3 | troop, A, lucht | Zeer kwetsbare vlieger met afstand; geringe schade. |
| 31 | Frost lynx | 4 / 11 / 3 / 2 / 2 | troop, G | Allround grondcontrole met bereik 2. |
| 32 | Ember scout | 2 / 4 / 2 / 2 / 2 | troop, G | Goedkope afstandsleun; grond-only. |
| 33 | Stonebreaker | 6 / 20 / 6 / 1 / 1 | troop, T | Hoge torenschade, traag en niet tegen troepen. |
| 34 | Star owl | 4 / 8 / 3 / 3 / 2 | troop, A, lucht | Flexibele vlieger met bereik, middelkost. |
| 35 | Reed dancer | 3 / 7 / 3 / 1 / 3 | troop, G | Snelle grondaanvaller zonder afstand. |
| 36 | Hollow armor | 4 / 14 / 3 / 1 / 1 | troop, G | Duurzame grondblokkade met lage mobiliteit. |
| 37 | Ruby hound | 3 / 7 / 3 / 1 / 2 | troop, G | Eenvoudige goedkope grondaanvaller. |
| 38 | Storm herald | 5 / 9 / 4 / 3 / 1 | troop, A, area | Area-ranged: hoge prijs, kwetsbaar. |
| 39 | Briar boar | 4 / 12 / 3 / 1 / 2 | troop, T | Snelle structurele druk, geen unit-targeting. |
| 40 | Cloud roc | 7 / 18 / 5 / 2 / 2 | troop, T, lucht | Duur vliegmonster, ontwijkt brug maar niet luchtverdediging. |
| 41 | Palisade | 2 / 9 / 0 / 0 / 0 | building, G, 4 rondes | Goedkope passieve vertraging; geen schade. |
| 42 | Thornwall | 3 / 13 / 0 / 0 / 0 | building, G, 4 rondes | Meer LP dan palissade, hogere kosten. |
| 43 | Hawkeye post | 3 / 8 / 2 / 3 / 0 | building, A, 4 rondes | Flexibele verdediging met beperkte levensduur. |
| 44 | Mist trap | 2 / 5 / 2 / 4 / 0 | building, L, 3 rondes | Luchtverdediging specialist; geen grondschade. |
| 45 | Star engine | 6 / 10 / 4 / 5 / 0 | building, G, 3 rondes | Lange afstand, beperkt aantal rondes, hoge kosten. |
| 46 | Root bastion | 4 / 17 / 1 / 1 / 0 | building, G, 4 rondes | Sterke blokkade, lage melee-schade. |
| 47 | Sun beacon | 4 / 9 / 3 / 3 / 0 | building, A, 4 rondes | Stevige dual-target verdediging. |
| 48 | Ember kiln | 4 / 8 / 3 / 2 / 0 | building, G, area, 4 rondes | Area-verdediging; kort bereik. |
| 49 | Glass tower | 3 / 5 / 3 / 4 / 0 | building, A, 3 rondes | Hoge DPS op afstand, lage LP en levensduur. |
| 50 | Siege crane | 5 / 8 / 4 / 4 / 0 | building, T, 3 rondes | Structurele belegering; troepen leiden hem niet af maar vernietigen hem. |
| 51 | Reed shelter | 1 / 4 / 0 / 0 / 0 | building, G, 3 rondes | Goedkope korte blokkade, geen aanval. |
| 52 | Frost lantern | 3 / 7 / 2 / 3 / 0 | building, A, 5 rondes | Langere levensduur, matige output. |
| 53 | Spark | 2 / — / 2 / square2 / — | damage 2 | Goedkoop 2×2; torens ontvangen 1. |
| 54 | Arrowcloud | 3 / — / 3 / square3 / — | damage 3 | Meer gebied en schade; torens 2. |
| 55 | Firereign | 4 / — / 5 / plus / — | damage 5 | Sterke plusvorm, torens 3. |
| 56 | Lightning beam | 6 / — / 10 / single / — | damage 10 | Hoge single-target schade, duur; torens 5. |
| 57 | Meteor | 7 / — / 7 / square3 / — | damage 7 | Duur breed effect; torens 4. |
| 58 | Rolling boulder | 2 / — / 3 / line4 / — | damage 3 (grond) | Goedkoop voor lineaire grondgroep, lucht veilig. |
| 59 | Frostbreath | 3 / — / — / square3 / — | freeze 1 | Controle één fase, geen schade of torenstop. |
| 60 | Windblast | 2 / — / — / square3 / — | push 2 | Ruimtecontrole; geen schade en blokkeert op obstakels. |
| 61 | Battlecry | 2 / — / — / square3 / — | buff 2 | Combinaties versterken; geen zelfstandig effect. |
| 62 | Sacred rain | 3 / — / — / square3 / — | heal 5 | Geneest troepen, geen herleving of torenherstel. |
| 63 | Rootgrasp | 2 / — / — / square2 / — | root 2 | Twee rondes vertraging, geen aanvalsstop. |
| 64 | Mirror image | 4 / — / — / single / — | copy 1 | Kopie kwetsbaar met 1 LP; geen helden. |
| 65 | Tim Timster | 5 / 15 / 3 / 1 / 2 | troop, G, held: palisade | Aangeleverde stats; gratis blokkade en onderhoudsynergie. |
| 66 | Antoine Dustmite | 3 / 7 / 2 / 1 / 3 | troop, A, held: silence | Aangeleverde stats; lage schade tegenover controle en spellweerstand. |
| 67 | Sander the Wanderer | 4 / 12 / 4 / 2 / 2 | troop, A, held: wander | Aangeleverde stats; oversteek en risicovolle teleport. |

De standaarddeck-archetypes zijn: snelle cycle (1,2,3,16,41,53,54,8); zware opmars (7,11,20,21,43,59,62,16); flanken en lucht (5,13,17,23,44,53,55,61); belegering (65,4,27,45,41,60,54,16); gebiedscontrole (66,10,18,34,47,63,54,56); wisselende luchtdruk (67,8,25,30,48,58,62,53). Alle competitieve stats gelijk; geen betaalde levelbonus.

**Balansmeting (60 automatische botpartijen, deterministische seeds):** de eerste botversie had 48/60 partijen zonder torenval. Na verbeteringen (aether sparen, alle spreuken kiezen, heldenkrachten gebruiken) zijn het 33/60 partijen zonder torenval, 22 met één wachttorenval en 5 met twee. Speler 1 won 22, speler 2 won 32, 6 gelijk; gemiddeld 14,12 rondes, geen hoofdvestingvernietiging. Dit blijft een waarschuwingssignaal: brugblokkades en torenweerstand remmen offensief spel sterk. Botbalans is geen menselijke balans. Test wachttoren-LP 14–18 en zware structuurkaarten in menselijke partijen. Doel: 30–60% partijen eindigt voor ronde 13, 10–30% direkte vestingoverwinningen, geen kaart boven 55% gecorrigeerde winrate bij voldoende steekproef. Deze doelen zijn voorgesteld, niet gemeten.

**Aanvullende kaartproef:** `balance-experiment.csv` bevat 67 rijen, elk 20 gesimuleerde partijen met willekeurige legale decks en gewisselde zijden (1.340 totaal). `balance-experiment.mjs` reproduceert de test. Alle 67 kaarten werden ten minste eenmaal daadwerkelijk gespeeld; de bot gebruikte ook voorheen genegeerde Windblast, Mirror image en zware spreuken. Mogelijke vervolgtest: Rift wyvern (18/20 wins) schade 4→3; Nyx (16/20) schade 4→3; Cloud roc (16/20) LP 18→16; Thorgar (4/20) kosten 7→6; Palisade (4/20) LP 9→11; Dawn knight (5/20) kosten 5→4; Reed dancer (5/20) LP 7→9. Dit zijn afzonderlijke A/B-testvoorstellen, **geen** al ingevoerde wijzigingen. De steekproef per kaart is klein en meet deckresultaten, niet geïsoleerde causaliteit.

## 5. Voorbeeld van drie volledige rondes (uit de regelmotor)

Start vaste demovolgorde P1: 2,3,41,53,1,16,54,8; P2: 2,3,41,53,5,16,54,8. Wachttorens B3/F3 en B9/F9 16 LP; vestingen D1/D11 28 LP. P1 staat boven in notatie, in de app onderaan het eigen scherm. Alle torens starten intact.

| Ronde | Aether begin | Geheime orders | Resolutie en nieuwe posities | Aether begin volgende ronde |
|---|---|---|---|---|
| 1 | 5 / 5 | P1 Voss B5 (2); P2 Voss B7 (2) | Geen spreuken; plaats beide. Nieuwe troepen bewegen niet, buiten bereik. Voss P1 B5 5 LP, P2 B7 5 LP. Vier kaarten gevuld: beide 3,41,53,held. | 5 / 5 |
| 2 | 5 / 5 | P1 Quill C5 (3); P2 Quill C7 (3) | Beiden plaatsen. P2 Voss loopt B7→B6; P1 Voss stopt B5. P1 B3, Voss en Quill raken P2 Voss tegelijk voor 6; sterft. P2 Voss raakt Voss P1 voor 2; Quill P2 raakt Quill P1 voor 2. P1 Voss B5 3 LP; P1 Quill C5 4 LP; P2 Quill C7 6 LP. | 4 / 4 |
| 3 | 4 / 4 | P1 Spark B6 (2); P2 past | Spark raakt Quill P2 C7 voor 2. Voss P1 loopt B5→B6→B7. P2 wachttoren en Quill raken Voss (4); Voss en Quill P1 raken Quill P2 samen voor 4. Voss P1 en Quill P2 sterven; P1 Quill C5 4 LP. Alle torens intact, 0–0 kronen. | 4 / 6 |

## 6. Spiekbriefje (één pagina)

**Start:** 8 unieke kaarten (max. 1 held), 4 in hand, volgende eigen kaart zichtbaar, 5 aether. Bord 7×11, rivier 6, bruggen B6/F6. Vesting 28 LP, 3 schade, bereik 4 (slapend); wachttoren 16 LP, 2 schade, bereik 3.

**Elke ronde:** (1) +2 aether, vanaf ronde 10 +3, max 10; ronde 1 niets. (2) Plan 0–2 kaarten, doelvakken en optioneel heldenkracht/doelprioriteit. (3) Onthul, helden, spreuken tegelijk. (4) Plaats goedkoop eerst. (5) Bestaande troepen lopen om beurten, orthogonaal, stoppen bij bereik. (6) Alle aanvallen tegelijk, verwijder 0 LP. (7) Duur verminderen, kaarten naar onder, volgende hand.

**Plaatsing:** leeg eigen vak; na vijandelijke flanktorenval twee rijen op die flank erbij. Spreuken overal. Grond via brug, lucht vrij. Één grond en één lucht per vak. Nieuwe troepen vallen aan maar bewegen niet. Held één kracht per match.

**Einde:** vesting vernietigd = winst, beide tegelijk gelijk. Wachttoren = kroon. Ronde 12 meeste kronen; ronde 13–15 sudden death; daarna laagste resterende toren-LP vergelijken. Bij identieke score gelijkspel.

## 7. Testplan — tien menselijke proefpartijen

| # | Opstelling | Primair controleren |
|---:|---|---|
| 1 | Beginners, beide cycle-deck, spiegelde start | Begrip, beurtduur, initiatief |
| 2 | Experts, zelfde deck wissel van speler 1/2 | Zijdevoordeel, timing brug |
| 3 | Zware opmars vs cycle | Tankkracht, positieve aether-ruil |
| 4 | Lucht vs ground control | Luchtafweer, ontwijken brug |
| 5 | Belegering vs defense | Bereik, gebouwen en levensduur |
| 6 | Sterke spreuken vs zwermen | Dubbele spreuken, spellspam, healing |
| 7 | Tim vs Antoine | Onderhoud, plaatsingsconflict en silence |
| 8 | Sander vs Thorgar | Oversteek, terugduwen, doelkeuze |
| 9 | Afgesproken gelijke stand tot ronde 12 | Sudden death, gelijktijdige vernietiging en HP-tie |
| 10 | Dezelfde scenario offline en online, ieder andere taal | Verborgen keuzes, state parity, stem, reconnect, taal en iPhone-layout |

Per partij noteren: deck-ID's, seed/arena, zijde, echte duur, ronde-uitkomst, aantal geplande/gespeelde/geretourneerde kaarten, aether verloren aan cap, torens (LP per ronde), kroonstand, kaartgebruik, schade en uitschakelingen per kaart, heldenkracht, onduidelijke keuzes, disconnects, beurtwisseltijd, spelplezier 1–5, suggesties. Na tien partijen alleen signalen, minimaal 100–200 wedstrijden per archetype voor eerste zinvolle statistiek, daarna grotere sample per kaart.

## 8. Beginnersvariant

8 rondes, maximaal één kaart per ronde, zelfde handgrootte en aether. Geen heldenkrachten of vooruitgeschoven plaatsing; spelers kunnen dezelfde vaste voorbeelddecks kiezen. Alle beweeg- en aanvalregels blijven gelijk. Na acht rondes: kronen en laagste resterende toren-LP, bij gelijk gelijkspel. Gebruik in de eerste potjes 1,2,3,16,41,53,54,8 als lesdeck; laat spelers hardop uitleggen wat hun doel is.

---

## Implementatiestatus

De v4-motor, catalogus, nieuwe gedeelde interface, spelserveradapter, losse previewbuilder en checks staan in de ontwikkeltak. Er is geen wijziging aan live productie of Expo gedaan. De oude app-interface, bestaande gesproken assets en klassieke campagnes zijn nog niet volledig in de vier talen overgezet. De nieuwe grafische elementen zijn prototype-assets; bekende oorspronkelijke Fablefang-kaartportretten worden waar mogelijk hergebruikt. Realm Tactics is de standaardopening van de v4-tak; Classic blijft bereikbaar. De nieuwe campagne gebruikt dezelfde geometrie en zes arena-thema's, met originele deckrotatie en lokale sterren; individuele missies en nieuwe artwork per kaart vereisen verdere tuning. De opbouw van de native iOS-app en apparaatstemmen moeten nog apart getest worden. Geen claim van menselijke eindbalans of daadwerkelijk iPhone-resultaat zonder die tests.


### Afwerking: campagne en art

De 36 hoofdstukken en 12 gewelven hebben een eigen titel en verhaal (EN, DE, FR, zh-CN), met een verhaalscherm, individuele bonusdoelen, sterren en een afsluiting. De drie originele illustratie-atlassen bevatten alle 67 kaartillustraties, drie torenillustraties, een Starfang en een gewelf, plus zes rijkslandschappen. Ze zitten in dezelfde gegenereerde spelbundel voor offline web en iOS. De bestaande Fablefang-muziek en -effecten worden via de gedeelde audiobrug gebruikt. De nieuwe gesproken tekst gebruikt de taalstem op het apparaat. Classic is de oorspronkelijke Nederlandstalige versie; volledige vertaling van die afzonderlijke modus blijft buiten deze wijziging. Menselijke balans, fysieke toestellen en de live online service vereisen aparte acceptatietests.
