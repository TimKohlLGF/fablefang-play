# River Rush · Timsapp · 2 januari 2027

**Interne testversie 0.2.0, iOS-build 4 en Android-build 3. Nog niet indienen.** Deze controle gaat over de offline Swift- en Android-apps. De aparte Unreal-proef gebruikt andere code en heeft eigen testvereisten.

## Technische toets

| Onderdeel | Bevinding en vervolgactie |
|---|---|
| Apple SDK | Controleer DTSDKName en DTXcode in Checks/packages.txt. De grens is Xcode 26 en de iOS 26 SDK. De app vereist een iPhone met minimaal iOS 17. |
| Google Play | Doel-API 36, minimum 29. De APK is voor intern testen. Gebruik een met de uploadsleutel ondertekende AAB voor Play. De release bevat geen meegeleverde native .so-bibliotheken. Test ook op een toestel met 16 KB-pagina's. |
| Identiteit | nl.timsapp.riverrush is een voorstel. Controleer beschikbaarheid en leg dit vast bij Apple en Google. Gebruik dit ID alleen voor één productlijn. De Unreal-proef gebruikt hetzelfde ID. Controleer vóór een eventuele overstap de migratie van lokale spelvoortgang. |
| Privacy | De spelcode bewaart decks, voortgang, sterren en instellingen lokaal. Geen accounts, advertentie-ID, betaalmodule of tracking-SDK. Het privacyvenster biedt wissen na bevestiging. De iOS-build bevat PrivacyInfo.xcprivacy. Toets de definitieve ondertekende app opnieuw, inclusief alle SDK's en eventuele serverwijzigingen. |
| Webweergave | De volledige spelcode en illustraties worden meegeleverd. Apple beoordeelt of de app voldoende zelfstandige functionaliteit biedt volgens 4.2. Demonstreer offline gevechten, deckbouw, uitdagingen en opslag. Gebruik echte beelden van de ingediende versie. |
| Veiligheid | Android vraagt geen internet-, camera-, locatie- of opslagtoegang. Beide versies beperken navigatie tot de lokale game. De Android-testhandtekening is tijdelijk en kan bij een volgende CI-build veranderen. Bewaar geen echte privésleutels in broncode of ZIP. |

## Voor indiening

1. Controleer Apple Developer Program, Play Console, verificatie van de uitgever en eventuele EU-handelaarsgegevens. De naam Timsapp is de opgegeven uitgever. De feitelijke winkelnaam hangt af van de registraties.
2. Controleer de tekst van ios/Web/privacy.html en support.html, de bewaartermijn, contactgegevens en werking van de mailboxen. Publiceer op https://timsapp.nl/river-rush/privacy.html en https://timsapp.nl/river-rush/support.html en test beide zonder inloggen, ook mobiel. Deze adressen zijn voorstellen. De lokale documenten zijn direct vanuit de app te openen.
3. Vul Apple App Privacy en Google Data safety in. Voorlopig past geen gegevensverzameling door de app bij dit ontwerp. Bevestig dit met een netwerkcontrole van de definitieve builds. Beoordeel afzonderlijk supportmail, hosting en systeemdiagnostiek. Een privacyverklaring en formulieren blijven nodig. De app maakt geen account aan.
4. Vul de Apple-leeftijdsvragen, Google IARC, doelgroep, advertentieverklaring, toegangsverklaring en exportvragen naar waarheid in. Neem de fantasiegevechten en wapens mee. Er is geen chat, gokken of betaalde buit. Controleer rechten op naam, illustraties, code, iconen en audio en leg ze vast. Controleer vóór publicatie de daadwerkelijke talen, ook van de privacytekst.
5. Test beide apps op echte telefoons met en zonder verbinding. Controleer de kleinste en grootste schermen, uitsparingen, aanraking langs de randen, een vol bord, temperatuur, stem en geluid, inkomende oproep, hervatten, stoppen en opnieuw openen. Wissel kaarten, win een level, sluit de app en controleer opslag. Test de annuleerknop bij wissen en wis daarna een testprofiel. Leg crashes, beeldtijden en geheugengebruik vast. Voer op Android een Play-prelaunchtest uit en op iPhone TestFlight. Controleer ook TalkBack, VoiceOver en contrast voordat toegankelijkheidsclaims worden gedaan.
6. Apple vereist een ondertekend distributiearchief, provisioning en App Store Connect. Maak een nieuw archief via het gegenereerde Xcode-project met de juiste Team ID. Het meegeleverde IPA is ongetekend. Google vereist een uploadsleutel en Play App Signing. Gebruik zo nodig het lokale script in Shipping. Voor nieuwe persoonlijke Play-accounts van na 13 november 2023 kan de verplichte gesloten test gelden met minimaal 12 ingeschreven testers gedurende 14 aaneengesloten dagen, gevolgd door een aanvraag voor productietoegang.
7. Maak winkelteksten, afbeeldingen en supportgegevens definitief. De bedrijfsgegevens, accountstatus, fysieke tests en acceptatie door Apple en Google zijn nog onbevestigd.

## Bronnen

- [Apple SDK en minimumversies](https://developer.apple.com/support/upcoming-requirements/)
- [Apple Review Guidelines, vooral 2.1, 4.2 en 5.1.1](https://developer.apple.com/app-store/review/guidelines/)
- [Google doel-API](https://support.google.com/googleplay/android-developer/answer/11926878)
- [Google Data safety](https://support.google.com/googleplay/android-developer/answer/10787469)
- [Google testvereisten](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Android 16 KB](https://developer.android.com/guide/practices/page-sizes)
- [Ondertekening voor Play](https://developer.android.com/studio/publish/app-signing)
