# River Rush · controle van de mobiele uitgave

**Peildatum 1 januari 2027 · kandidaat 0.2.0 · nog niet indienen**

Deze controle geldt voor de offline Unreal-client. De webversie is een afzonderlijk voorbeeld. De webpagina, webserver en online spelmodi zitten niet in de native speldata. Deze controle is geen goedkeuring door Apple, Google of Epic.

## Beslissing

|Onderdeel|Bevinding|Wat nog nodig is|
|---|---|---|
|Broncode|De spelregels, gesimuleerde partijen, kaartselectie en modelbestanden zijn getest op Linux.|Compileer Unreal C++, QuickJS, shaders en het materiaal met dezelfde toolchain als de distributie.|
|Versie|Project naar UE 5.8 gericht vanwege Xcode 26 en de nieuwere mobiele toolchain. De overstap is niet in de editor gevalideerd.|Gebruik een aparte projectkopie. Controleer Build.version, Unreal Turnkey, SDK-installaties en alle compilerwaarschuwingen.|
|Android|ARM64, minSDK 26, doel- en compileerinstelling 36, AAB, distributieroute. Epic noemt voor 5.8 nog aanbevolen SDK 35. De Play-eis gaat voor.|Controleer het uiteindelijke manifest. Als de toolchain API 36 niet accepteert, is een geschikte enginepatch of nieuwere toolchain nodig. Controleer Gradle, NDK, alle native bibliotheken en op een fysiek apparaat.|
|iOS|iOS 17 als gekozen ondergrens, Metal, staand, Xcode 26+ en iOS SDK 26+ als bouwcontrole.|Mac, geschikte Xcode en Metal-tools, team, geregistreerde identifier, distributiecertificaat en profiel. Controleer in Xcode ook bundel-ID, versienummer, iconen en iPad-ondersteuning.|
|Privacy|Offline regels, lokale SaveGame, knop om lokaal te wissen met bevestiging, plaats voor privacy- en hulplink, conceptmanifest voor de app.|Openbare pagina’s, privacy-audit van engine en plug-ins, netwerkmeting, Apple App Privacy en Google Data safety invullen.|
|Winkelbeeld|Eigen spelillustraties, vierkant icoon en Play-afbeelding zijn voorbereid. Het icoon is een vergroting van Aldrics kaart.|Controleer scherpte, uitsnede, Android adaptive icon en de actieve assetcatalogus in Xcode. Voeg echte screenshots van deze versie toe.|
|Publicatie|Geen accounts, sleutels of winkelvermeldingen zijn aangemaakt. Geen ondertekend pakket aanwezig.|Doorloop de onderstaande stappen. Houd wachtwoorden, uploadsleutel en certificaten buiten Git en de ZIP.|

## 1. Eerst een ontwikkelversie

Gebruik de instructies in ../README.md. Controleer bij het eerste opstarten dat de kaartillustraties, alle modellen, het gegenereerde materiaal en de kaartenbalk verschijnen. Een werkende HTML-versie bewijst dat niet. Controleer op een fysiek toestel de volgende punten.

- Start na een schone installatie zonder verbinding. Test in vliegtuigmodus, pauze na appwissel, schermvergrendeling, onderbreking en koude herstart.
- Test op een kleine telefoon, een toestel met uitsparing en gebarennavigatie en een tablet. Controleer alle aanraakdoelen, leesbaarheid, systeemterugknop en dynamische schermformaten. Draai en wijzig venstergrootte waar het besturingssysteem dat toestaat.
- Speel levels 1, 8, 9 en 48, maak een eigen deck en test de heldenkracht, spreuken, sterrenscore, verlenging en verlies. Controleer of een herstart het gekozen deck bewaart. Test eerst annuleren en daarna wissen van voortgang op een testprofiel.
- Speel minstens 20 minuten op een ouder en recenter toestel. Meet crashes, vastlopers, geheugengebruik, batterij, warmte en beeldtijd. 60 fps is een instelling. Bij 60 fps is circa 16,7 ms per frame beschikbaar. Test schaduwen en MSAA ook op een zwakkere GPU.
- Controleer de buildlogs en dat geen privésleutels, wachtwoorden, testserver, ontwikkelmenu of ongewenste telemetrie worden meegeleverd.

## 2. Uitgever en privacy

1. Kies de werkelijke uitgever, controleer naam en merkrechten en registreer een unieke app-ID bij beide platformen. Het project gebruikt voorlopig nl.timsapp.riverrush als voorstel. Controleer beschikbaarheid en registreer de definitieve ID voor distributie. Behoud bestaande identifiers en signing als dit een update van een bestaande winkelapp is.
2. Gebruik optie 10 van Tools/start.py met de vooringevulde Timsapp-gegevens. Vul de uitgever, het e-mailadres en de publieke HTTPS-adressen in. Deze lokale route gebruikt één gemeenschappelijke app-ID. Verhoog build bij iedere upload, controleer bij iOS ook CFBundleVersion in Xcode. Versie 0.2.0 is een werkversie.
3. Draai vanuit Unreal de opdracht python3 Tools/publisher.py. Deze schrijft de lokale instellingen en twee Nederlandse HTML-concepten. Controleer inhoud, identiteit, hosting, supportverwerking, bewaartermijnen, verwijderverzoeken, eventuele dienstverleners en toepasselijke privacyrechten. De generator overschrijft concepten. Bewaar de definitieve webteksten elders. Publiceer op stabiele, publiek toegankelijke URLs zonder inlog, regioblokkade of bewerkrechten. Test beide links in het spel en in de winkel. De lokale controle controleert syntaxis, geen bereikbaarheid of eigendom.
4. De spelcode bewaart level, sterren, overwinningen en deck op het toestel. Wissen verwijdert het lokale slot, geen systeemreservekopieën. De client bevat geen eigen account, reclame, chat, tracking of betalingen. De regels draaien lokaal via meegeleverd QuickJS zonder download van uitvoerbare spelcode. De bijgevoegde QuickJS-licentie moet meegaan. Controleer dat de verpakte game geen externe scripts ophaalt.
5. Inspecteer de werkelijke datastromen, inclusief crashrapporten, logbestanden, diagnosetools, externe pagina's en alle ingebouwde SDK’s. Selecteer ‘geen gegevens verzameld’ uitsluitend als de uiteindelijke build dat bevestigt. Het projectmanifest bevat geen extra API-redenen. Gebruik het samengestelde privacyrapport van Xcode, controleer SDK-handtekeningen en declareer de werkelijke redenen voor relevante API’s. Verwijder geen vereiste engineverklaringen. Bij tracking zijn andere toestemmingen en verklaringen nodig.
6. Controleer rechten op alle beelden, namen, lettertypen, audio en bibliotheken. Controleer Epic-licentie, eventuele credits, meldingsplicht vóór inkomsten en royaltyverplichtingen. Voor distributie in de EU moet de uitgever onder meer de toepasselijke handelaarsstatus en vereiste contactgegevens beoordelen. Controleer exportvragen en eventuele regionale eisen per land.

## 3. Google Play

- Gebruik een geverifieerd Play Console-account, Play App Signing en een afgeschermde uploadsleutel. Vul Distribution Signing lokaal in Unreal in. Sla signinggegevens nooit op in een gedeelde kopie van DefaultEngine.ini. Stel ANDROID_HOME en BUNDLETOOL_JAR in en zorg dat java en jarsigner beschikbaar zijn.
- Bouw een ondertekende Shipping-AAB. Controleer versiecode, doel-API 36 of hoger, ARM64, manifest, rechten en libraries. De pakketcontrole leest de ELF LOAD-segmenten en de gevraagde ZIP-alignment. Verifieer de gegenereerde APK-splits ook met zipalign -c -P 16 -v 4 bestand.apk. Test met adb shell getconf PAGE_SIZE op een systeem dat 16384 rapporteert. Controleer de werkelijke gecomprimeerde downloadgrootte per toestel en gebruik zo nodig Play Asset Delivery.
- Controleer alle samengevoegde permissies, ook vanuit Unreal. De bron bevat verwijderinstructies voor onder andere camera, microfoon, advertentie-ID en oude opslagrechten. Ga niet uit van het resultaat zonder manifestinspectie. Verklaar of verwijder ongebruikte rechten, inclusief netwerktoegang.
- Vul App content in, inclusief toegang zonder login, advertenties, doelgroep, IARC, privacybeleid, Data safety en toepasselijke verklaringen. Bepaal de doelgroep naar de echte vormgeving en marketing. Toets Families apart bij kinderen. Gebruik echte beelden, het icoon van 512 × 512 en de banner van 1024 × 500.
- Draai interne tests en het pre-launch report. Persoonlijke accounts gemaakt na 13 november 2023 moeten voor productietoegang doorgaans minimaal 12 testers 14 aaneengesloten dagen ingeschreven houden in een gesloten test. Dien daarna de aanvraag voor productietoegang in. Controleer de taakstatus in je eigen console.

## 4. Apple

- Controleer Apple Developer Program, overeenkomsten, App Store Connect-apprecord, App ID, team en ondertekening. Gebruik Xcode 26 of hoger en minimaal de iOS 26 SDK. De SDK is onafhankelijk van de gekozen minimale toestelversie. Controleer of Unreal de juiste naam en versie in de uiteindelijke Info.plist zet.
- Selecteer in Xcode de juiste AppIcon-set en controleer het 1024 × 1024 icoon zonder alpha. Verifieer launch screen, ondersteunde apparaten, oriëntaties en eventuele iPad-multitasking. Controleer entitlements, get-task-allow, certificaat en provisioning. Gebruik Organizer → Validate App en het privacyrapport. Test via TestFlight. Een IPA met een handtekeningbestand is geen bewijs van geldige ondertekening.
- Controleer de toegankelijkheid en metadata, stel de leeftijdsvragen eerlijk in voor fictieve gevechten, magie en geweld, vul export compliance, rechten, App Privacy, privacy- en ondersteunings-URL en reviewcontact in. Lever screenshots volgens de actieve apparaatfamilies aan. Laat Apple weten dat geen login nodig is en dat alle regels lokaal zijn gebundeld. Vermijd claims over online functies, prestaties of spelmodi die niet aanwezig zijn.

## 5. Bronnen voor de laatste controle

- https://developer.apple.com/support/upcoming-requirements/
- https://developer.apple.com/app-store/review/guidelines/
- https://developer.apple.com/documentation/bundleresources/privacy-manifest-files
- https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/
- https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/
- https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance/
- https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/
- https://support.google.com/googleplay/android-developer/answer/11926878
- https://developer.android.com/guide/practices/page-sizes
- https://developer.android.com/guide/app-bundle
- https://support.google.com/googleplay/android-developer/answer/10144311
- https://support.google.com/googleplay/android-developer/answer/9859455
- https://support.google.com/googleplay/android-developer/answer/14151465
- https://support.google.com/googleplay/android-developer/answer/9866151
- https://dev.epicgames.com/documentation/en-us/unreal-engine/using-modern-xcode-in-unreal-engine
- https://dev.epicgames.com/documentation/en-us/unreal-engine/android-development-requirements-for-unreal-engine
- https://dev.epicgames.com/documentation/en-us/unreal-engine/ios-ipados-and-tvos-development-requirements-for-unreal-engine
- https://www.unrealengine.com/eula/unrealengine

## 6. Aanvulling bij versie 13

Start vanuit Unreal via Start-Windows.cmd, Start-Mac.command of python3 Tools/start.py. Optie 11 inventariseert de lokale installatie. Optie 10 vult de openbare contact- en winkelgegevens in. Optie 1 test de broninstellingen en gebruikt uitsluitend proefbestanden voor pakketcontrole. Opties 7–9 ondersteunen lokale Android-installatie en de selectie van echte schermopnamen voor Android, iPhone of iPad. Gebruik voor definitieve Apple-validatie een Mac met het daadwerkelijke archief.

Gecontroleerd in de ontwikkelomgeving: 48 gesimuleerde gevechten, 1.920 vergeleken stappen, 3.216 deckwissels, 43 troepen en 90 gebouwen. Met tijdelijke proefbestanden zijn onjuiste ondertekening, ongewenste debugrechten, verlopen profielen, foute schermmaten en een onjuiste geheugenuitlijning getest. Van een echte app is nog geen winkelhandtekening gecontroleerd. De fictieve bestanden dienen uitsluitend voor automatische tests.

Openstaand: verificatie van de juridische uitgever, registratie van de app-ID, echte privacy- en supportlinks, ontwikkelaarsaccounts en ondertekening. De Unreal-editor, Android SDK, adb en Xcode waren hier niet beschikbaar. Er zijn geen native screenshots, AAB of IPA gemaakt en geen apps of pagina’s gepubliceerd. Gebruik het stappenplan in README.md in deze mapstructuur. Deel nooit de gehele lokale projectmap na configuratie van productiegegevens.

## 7. Timsapp · versie 14

De publieke naam is Timsapp. Algemeen contact is support@timsapp.nl. Gebruik privacy@timsapp.nl voor privacyverzoeken en help@timsapp.nl voor spelhulp. Het bestaan en de bezorging van de mailboxen zijn niet getest.

1. Begin desgewenst met Android. Een Mac is voor die route niet nodig. Installeer op Windows Unreal 5.8 met Android-tools, Python met Pillow, Node en de bijbehorende Android SDK en Java-toolchain. Controleer met optie 11 en probeer eerst de testbouw met optie 3. Je kunt lokaal testen zonder Play-publicatie.
2. Kies bij de winkelregistratie het juiste accounttype. Een handelsnaam is op zichzelf geen bewijs dat je als rechtspersoon kunt inschrijven. Controleer bij Apple welke naam als verkoper verschijnt. Voor een organisatie kunnen D-U-N-S en een bevoegde vertegenwoordiger nodig zijn. Voorstel voor de unieke app-ID is nl.timsapp.riverrush. Er is geen ID gereserveerd.
3. Controleer de twee conceptpagina’s in Store/public tegen de werkelijke hosting, supportprocessen en de uiteindelijke app. Plaats de nagekeken bestanden via de eigen hosting onder /river-rush/ op timsapp.nl. Test https://timsapp.nl/river-rush/privacy.html en https://timsapp.nl/river-rush/support.html zonder inlog op een ander netwerk. Alleen de twee HTML-bestanden horen op de webserver. Activeer de links pas daarna met optie 10. Tot dan toont het spel de contactadressen. Bewaar handmatig aangepaste teksten apart voordat je de generator opnieuw draait.
4. Voor iOS is geen eigen aanschaf verplicht. Je hebt voor deze bouwroute wel toegang nodig tot een Mac met compatibel macOS, Unreal 5.8 en Xcode 26 of nieuwer. Dat kan een beheerde Mac op afstand zijn. Voer de iOS-stappen op die Mac uit. Geef geen toegang tot je Apple ID of privésleutels aan anderen.
5. Bevestig in optie 10 alleen wat werkelijk is afgerond. De bevestigingen zijn lokale verklaringen. De assistent registreert geen accounts, reserveert geen identifier en publiceert geen pagina’s. De distributiecontrole kijkt alleen naar de gekozen winkel. Android- en iOS-testbouw blijven afzonderlijk beschikbaar.

Accountinformatie:
- https://developer.apple.com/help/account/membership/program-enrollment/
- https://support.google.com/googleplay/android-developer/answer/13628312
- https://dev.epicgames.com/documentation/en-us/unreal-engine/creating-remote-builds-of-unreal-engine-projects-for-ios
