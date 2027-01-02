# River Rush voor iPhone · Timsapp

Offline testversie 0.2.0 (4) voor iOS 17 en hoger. De Swift-app opent de lokale webgame met WKWebView. Spelregels, decks, levels en illustraties komen uit de map tactics. Geen server, Unreal of cloudopslag nodig. Online functies vallen buiten deze versie. Het app-ID nl.timsapp.riverrush is voorlopig.

## Op een iPhone testen zonder eigen Mac

1. Open de map Builds met RiverRush-unsigned.ipa. De IPA bevat de app en moet nog met je eigen Apple-account voor je toestel worden ondertekend.
2. Volg de [xtool-installatie voor Linux of Windows met WSL](https://xtool.sh/documentation/xtooldocs/installation-linux). Configureer xtool lokaal via `xtool setup`. Houd de Apple-inloggegevens, verificatiecodes en sleutels op je eigen computer. Voor de Swift SDK vraagt xtool om een download van Xcode.
3. Verbind de iPhone, vertrouw de computer en schakel indien gevraagd de ontwikkelaarsmodus in. Controleer of xtool het toestel herkent. Voer vanuit de uitgepakte map `xtool install RiverRush-unsigned.ipa` uit. xtool kan het app-ID bij ondertekening aanpassen. Persoonlijke ondertekening is tijdelijk.
4. Als je vanuit broncode wilt bouwen, gebruik dan Node 24, ga naar de map ios, voer `node game.mjs` en daarna `xtool dev` uit. De meegeleverde SwiftPM-configuratie is een alternatieve bouwroute die nog op een gekoppeld toestel moet worden getest.

## GitHub en Xcode

De workflow .github/workflows/river-ios.yml bouwt de app op macOS met Xcode en XcodeGen. Een wijziging aan spel of app op river-rush-ios start de build. De workflow maakt twee afzonderlijke builds en controleert het openen van de lobby en het speelbord in een simulator. De simulator-zip bevat een .app voor een Mac met iOS Simulator.

De aanpak volgt het GitHub Actions-model van [ios-builder](https://github.com/MobAI-App/ios-builder). De workflow gebruikt direct Xcode. MobAI en de Builder-CLI zijn niet vereist. Op macOS genereert `bash ios/build.sh --prepare` het project voor Xcode. Met `bash ios/build.sh` bouw je beide versies. Controleer de inhoud van je werkmap voor je optioneel een snapshot met Builder verstuurt.

## Voor vrijgave

Test op fysieke apparaten de kaartselectie, plaatsing bij beide bruggen, bediening langs schermranden, hervatten na vergrendeling, voortgang na herstart, wissen met bevestiging en beeldsnelheid tijdens drukke gevechten. Controleer het privacybestand tegen de definitieve app, publiceer hulp en privacyinformatie en registreer de definitieve identifier. Voor TestFlight en App Store zijn een Apple Developer Program-lidmaatschap, distributieondertekening en een nieuwe releasebuild nodig.

Support via support@timsapp.nl of help@timsapp.nl. Privacyvragen via privacy@timsapp.nl.
