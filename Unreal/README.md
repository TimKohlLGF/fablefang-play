# River Rush voor Unreal Engine 5.8

Deze aparte ontwikkeltak bevat een eerste native Unreal-client voor de offline River Rush-tour. De bestaande webgame in ../tactics blijft de bron voor regels, illustraties en modellen. Open het project vanuit een volledige checkout van deze tak. Alleen de map Unreal downloaden is onvoldoende.

## Status

De export en C-runtime zijn op Linux getest, inclusief 48 volledige gevechten. De vergelijking met de webengine controleert de opstelling, een kaartactie waar betaalbaar en de eerste 40 simulatiestappen per level. De Unreal-module, shader, mobiele verpakking en aanraakbediening zijn nog niet gebouwd of getest op een toestel.

De Unreal-client tekent zelf de wereld, troepen, projectielen en HUD. De spelregels lopen lokaal in QuickJS-NG v0.10.1 zonder browser of netwerk. De 43 modellen bevatten de oorspronkelijke basisvorm en vier bewegingsstanden. De zes standaarddecks en alle 48 tegenstanders gebruiken de webdata. De voortgang in slot RiverRush_v1 bevat level, deck, een eigen kaartenset en de beste sterrenscore per level. Bestaande overwinningen zonder bekende score tellen als één ster. Open Bewerken, tik bovenaan het te vervangen vak aan en kies een kaart op een van de vijf pagina’s. Bewaar activeert je eigen deck. Met de deckknop wissel je tussen de zes standaarddecks en het opgeslagen eigen deck. De webopslag wordt niet gewijzigd of geïmporteerd.

Dit is een prototype. De borden gebruiken eenvoudige geometrie en zes kleurpaletten. De export haalt de oorspronkelijke geometrie uit forts.js en structures.js voordat de webclient die op het scherm projecteert. Per regio zijn er twaalf gebouwen, twee wachttorens en een kasteel, met twee teamkleuren per model. De afzonderlijke draaiende torenwapens, online duels, de andere spelmodi, volledige lokalisatie, stemgeluid en een deel van de specifieke kaartanimaties moeten nog worden overgezet. De client leest invoer in het HUD en voert de simulatie uit op de game thread. Profielmetingen op echte apparaten zijn nog nodig.

## Lokaal bouwen

Installeer Unreal Engine 5.8 met C++-toolchain en de modules voor het gewenste platform, Node.js 20+, Python 3, Git en Pillow. Voer vanuit de map Unreal uit:

    python3 -m pip install Pillow
    python3 Tools/build.py --engine "/pad/naar/UE_5.8"

Het pad bevat de submap Engine. Het script haalt de vastgelegde QuickJS-bronnen op, maakt de modellen en PNG-atlassen, voert de controles uit, bouwt het editordoel en genereert M_Rush in de editor. Met RUSH_QJS kun je een eigen lokale kopie van dezelfde QuickJS-commit gebruiken. De gegenereerde mappen zijn uitgesloten van Git. Open na een geslaagde build RiverRush.uproject, gebruik Play in een staand venster, kies een level en een deck, tik op Speel en tik een kaart en daarna het bord aan.

### Ontwikkelbuilds

Stel in de editor de eigen app-identificatie en platforminstellingen in. Configureer voor Android de bij de engine passende SDK/NDK en voor iOS op macOS Xcode, ondertekening en provisioning. Gebruik vervolgens één van deze opdrachten:

    python3 Tools/build.py --engine "/pad/naar/UE_5.8" --package Android
    python3 Tools/build.py --engine "/pad/naar/UE_5.8" --package IOS

Het script schrijft bij succes naar Saved/Packages. Deze procedure publiceert niets. Controleer in de verpakte versie of Content/Rush en de licentietekst aanwezig zijn. Test op ten minste een Android-telefoon en een iPhone het opstarten zonder internet, alle vier kaartvakken, heldenkrachten, projectielen, pauzeren na appwissel, verlenging, overwinning en herstart met opgeslagen voortgang. Meet frame- en geheugenkosten in een druk gevecht.

### Controles zonder Unreal

    python3 Tools/prepare.py
    node Tools/parity.mjs
    node Tools/models.mjs
    sh Tools/test-native.sh

De laatste opdracht gebruikt een POSIX-shell, C-compiler en C++17-compiler. De C++-test leest de 90 gebouwbestanden met dezelfde decoder als het spel. De vergelijking in Node controleert ook 3.216 kaartwissels en zes partijen met afgevuurde en geannuleerde aanvallen. Het testschema speelt automatisch kaarten en verwacht dat alle 48 partijen eindigen. De uitkomst is geen kwaliteitsoordeel over de tegenstander. De tests controleren geen Unreal-API's, beelden of prestaties.

## Opslagpunt 8 – mobiele patch

De instellingen vragen 4× MSAA en maximaal 60 beelden per seconde. Dit is een doelstelling. Test op een echte telefoon met een druk bord, herhaalde levelwissels en een onderbreking door een andere app. Controleer in het bijzonder de randen van de figuren, hun kleuren tijdens het lopen, de schaduw van de troepen en het effect van het volledig matte materiaal op goud en staal. De webversie blijft ongewijzigd.

De geometrie van troepen wordt tussen gevechten hergebruikt. Na het opruimen blijft maximaal 24 MiB aan modelarrays van recent gebruikte troepen in de cache. De limiet geldt niet voor de hele app of een actief gevecht. Gebouwen worden opnieuw geladen met de kleuren van de gekozen regio. De test Tools/cache.cpp controleert de budgetberekening met synthetische gegevens.

## Opslagpunt 9 en 10 – voorbereiden van de winkels

Begin met [de controlelijst](Store/CONTROLE-NL.md). Nieuw in deze tak zijn UE 5.8 als bouwdoel, een mobiel privacymenu, wissen van lokale gegevens, een distributiestand en controles voor de uiteindelijke pakketten. De editor en mobiele builds zijn nog niet uitgevoerd. Dit is geen directe installatie op je telefoon.

**Snelstart** vanuit de map Unreal met Python 3.10+ en de hierboven genoemde gereedschappen:

    python3 Tools/start.py

De assistent vraagt om de Unreal-map en het gewenste doel, bouwt lokaal en verstuurt niets. Gebruik op Windows eventueel py in plaats van python3. In de ZIP staan de spelbestanden, QuickJS-bronnen en winkelbeelden al klaar. Voor een kale Git-checkout zonder afbeeldingen is sh Tools/artwork.sh nodig met ImageMagick 6 (convert), WebP en DejaVu Serif Bold, bijvoorbeeld in een Linux-shell. Gebruik op Windows bij voorkeur de ZIP. Controleer of Xcode de assetcatalogus onder Build/IOS/Resources daadwerkelijk gebruikt. De grafische voorbeelden mogen vervangen worden door beter bronmateriaal met dezelfde afmetingen.

**Projectcontrole** met voorbereide bestanden:

    python3 Tools/check_store.py
    python3 Tools/test_store.py

**Vrijgave** na het invullen van Store/publisher.json, publicatie van de gecontroleerde pagina’s en lokale inrichting van de ondertekening:

    python3 Tools/publisher.py
    python3 Tools/check_store.py --release
    python3 Tools/build.py --engine "/pad/naar/UE_5.8" --package Android --store
    python3 Tools/build.py --engine "/pad/naar/UE_5.8" --package IOS --store

De build leest de platformgegevens van de lokale installatie. Stel voor Android ANDROID_HOME en BUNDLETOOL_JAR in op absolute paden. Op macOS verifieert het script xcrun en xcodebuild. De store-stand bouwt Shipping met distributie en verwacht een AAB of IPA. Als Xcode alleen een archief aanmaakt, exporteer via Organizer. Bestaande pakketten controleer je als volgt:

    python3 Tools/check_store.py --package "/pad/game.aab" --bundletool "/pad/bundletool.jar"
    python3 Tools/check_store.py --package "/pad/game.ipa"

De controles zijn conservatief. Ze kunnen een pakket tegenhouden dat aanvullende handmatige beoordeling nodig heeft. Een geslaagde structurele controle is geen geldigverklaring van de handtekening, API-redenen, alle apparaatsplits of de winkelvoorwaarden. Test de werkelijke uitgave en vul de winkelverklaringen in voordat je een pakket aanmeldt.

## Opslagpunt 11 · distributiehandtekeningen

Werk vanuit Unreal. Maak geen nieuwe sleutel voor een bestaande vermelding. Gebruik je bestaande uploadcertificaat uit Play Console en zet RUSH_UPLOAD_CERT op het absolute pad van het openbare DER- of PEM-bestand. De Android-distributie controleert na de bouw iedere gesigneerde inhoudsentry met Java 17+ en controleert het ingestelde uploadcertificaat. Controleer dat het opgegeven certificaat het geregistreerde uploadcertificaat is, niet de app signing key. Een AAB kan ook los gecontroleerd worden:

    python3 Tools/signing.py --package /pad/game.aab --certificate /pad/upload.der

Alleen voor een nieuwe app zonder sleutel kun je via een lokale terminal een eigen uploadkeystore aanmaken met keytool. Gebruik een beveiligde privémap buiten dit project, kies zelf sterke wachtwoorden, maak een veilige reservekopie en deel niets in de chat.

    python3 Tools/signing.py --new-android-key ~/privemap/river-rush

Volg de Unreal Distribution Signing-instellingen lokaal. Exporteer het publieke certificaat lokaal met keytool -exportcert -alias river-upload -keystore /pad/river-upload.jks -file /pad/upload.der. Let op dat Unreal wachtwoorden in ini-bestanden kan opslaan. Deel na configuratie nooit je hele werkmap. Gebruik Play App Signing voor distributie. De assistent verstuurt geen sleutels of bestanden.

Gebruik op macOS voor je eigen App Store-export:

    python3 Tools/signing.py --package /pad/game.ipa

De controle gebruikt codesign en security, kijkt naar team, app-ID, vervaldatum en debugrechten van de hoofdapp. Bij afwijkende profielvormen en symlinks volgt handmatige controle in Xcode. TestFlight en validatie van het daadwerkelijke archief blijven noodzakelijk. Lokale proeven met tijdelijke testbestanden kunnen via Tools/test_upload.py en Tools/test_signing.py.

## Opslagpunt 12 · apparaten en winkelschermen

Via Tools/start.py kies je 7 om een eigen test-AAB te verwerken. Vereist een aangesloten, geautoriseerd Android-testtoestel met USB-foutopsporing, JDK, Android SDK Platform Tools op PATH, recente Build Tools, Pillow en BUNDLETOOL_JAR. De assistent controleert de pakketnaam en 16 KB ZIP-uitlijning van de gegenereerde APK's en vraagt lokaal om bevestiging voor installatie. Bundletool gebruikt hiervoor de lokale testsleutel. Een apparaat met een anders ondertekende versie kan de installatie weigeren. Verwijder dan niet zomaar je eigen versie met voortgang. De definitieve distributie test je via het interne Play-kanaal.

Optie 8 bewaart per druk op Enter één Android-opname onder Saved/Screenshots/android. Gebruik een schoon testtoestel, zonder meldingen of persoonsgegevens. Bij onduidelijke vensterfocus stopt de opname. Gebruik dan de ingebouwde schermopname van het toestel. Voor iOS gebruik je eigen opnamen van een geïnstalleerde ontwikkel- of TestFlight-versie. Kopieer deze naar Saved/Screenshots/iphone en zo nodig Saved/Screenshots/ipad.

Controleer via optie 9 één schermgroep per map. Alleen staande, volledige screenshots van de echte Unreal-client. De controle ondersteunt de grote iPhone-groepen en 13-inch iPad, plus Play-telefoons. Controleer in de winkelconsole opnieuw op schermgroep, relevantie, zichtbare privégegevens en aantallen. De tool wijzigt of verstuurt de afbeeldingen niet. Maak bij voorkeur beelden van een gevecht bij de brug, een heldenkracht, een gevecht in een andere regio, deckkeuze en het resultaat met sterren. Gebruik nooit de webdemo als bewijs voor de native app.

Bronnen: https://developer.android.com/tools/adb · https://developer.android.com/tools/zipalign · https://developer.android.com/tools/bundletool · https://developer.android.com/studio/publish/app-signing · https://developer.apple.com/documentation/technotes/tn3125-inside-code-signing-provisioning-profiles

## Opslagpunt 13 · lokaal instellen

Start via Start-Windows.cmd of Start-Mac.command of gebruik python3 Tools/start.py. Optie 11 toont de lokale bouwomgeving en schrijft Saved/Voorbereiding.txt. Het is een inventaris, geen compilatie. Optie 10 vraagt alleen openbare uitgeversgegevens, lokaliseert beide links in het menu en schrijft twee conceptpagina’s in Store/public. Controleer en publiceer die op de gekozen HTTPS-adressen. Een nieuwe invoer via optie 10 vervangt de lokale concepten na bevestiging. De distributiebouw zelf laat de nagekeken pagina’s intact. Een echt ondertekend archief, publieke links, toesteltests en goedkeuring moeten apart worden bevestigd.

Gebruik tijdens tests een schone ontwikkelkopie zonder productiegeheimen. Voor optie 1 zijn Python 3.10+ en Pillow nodig. Indien Java en keytool aanwezig zijn, gebruikt de proef ook de Java-broncodefunctie van een volledig JDK 17+ en tijdelijke proefcertificaten. Deze worden na afloop verwijderd en worden nooit voor River Rush gebruikt.

## Opslagpunt 14 · Timsapp

De ZIP bevat de voorlopige configuratie, met twee niet-gepubliceerde HTML-concepten. In Git staan de standaardwaarden in Store/timsapp.json. Gebruik optie 10 om ze lokaal toe te passen. Optie 11 toont de controles per platform. De ID nl.timsapp.riverrush is een voorstel. Kies en bevestig de echte ID voor jouw winkel voordat je publiceert. De URL’s zijn uitgeschakeld tot je publicatie bevestigt. Lees Store/CONTROLE-NL.md, onderdeel 7. Controleer Android afzonderlijk met python3 Tools/check_store.py --release --platform Android, of vervang Android door IOS. De releasecontrole zonder platform beoordeelt beide samen.
