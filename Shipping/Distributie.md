# River Rush naar de winkels

Versie 0.2.0, iOS-build 4 en Android-build 3 voor Timsapp. De appnaam is River Rush. Controleer eerst of de identifier nl.timsapp.riverrush definitief beschikbaar is. Als de naam of identifier moet veranderen, bouw en test dan beide apps opnieuw en werk ook de verificatiescripts bij. De winkelaccounts en certificaten zijn eigendom van de uitgever. Stuur geen wachtwoorden, certificaten met privésleutels of verificatiecodes via de chat.

## Google Play

1. Bewaar de uploadsleutel en back-up buiten het project. Heb je al een uploadsleutel, gebruik die dan. Alleen voor een nieuw spel zonder bestaande sleutel kun je in een privémap met een JDK 17 een eigen sleutel aanmaken.

```bash
keytool -genkeypair -storetype PKCS12 -keystore river-upload.p12 -alias river-upload -keyalg RSA -keysize 3072 -validity 10000
keytool -exportcert -rfc -keystore river-upload.p12 -alias river-upload -file upload-cert.pem
```

2. Gebruik voor een bestaande registratie het verwachte publieke uploadcertificaat uit Play Console. Bij eerste registratie controleer en bewaar je het nieuw geëxporteerde publieke certificaat. Start vanuit de uitgepakte hoofdmap op Linux, macOS of WSL met JDK 17.

```bash
bash Shipping/sign-play.sh "$HOME/privé/river-upload.p12" river-upload "$HOME/privé/upload-cert.pem"
```

3. Het script vraagt wachtwoorden lokaal. Het controleert alle ondertekende onderdelen tegen het opgegeven certificaat en weigert een bestaand uitvoerbestand te vervangen. Het resultaat is Builds/RiverRush-upload.aab. Controleer het certificaat in Play Console bij App-integriteit. Gebruik de AAB voor de interne test en daarna de toepasselijke testtrajecten. Upload de test-APK en tijdelijke CI-sleutels nooit als distributieversie.

## Apple via GitHub zonder eigen Mac

Maak in het Apple Developer-account de juiste App ID, een Apple Distribution-identiteit en een App Store-distributieprofiel voor deze app gereed. Een .p12 moet ook de bijbehorende privésleutel bevatten. De workflow maakt uitsluitend een export en dient niets in.

1. Beveilig de tak river-rush-ios. Configureer in GitHub onder Settings → Environments de omgeving apple-distribution. Beperk uitvoering tot de vertrouwde tak en gebruik een verplichte beoordelaar waar beschikbaar. Controleer de code voordat je toestemming geeft. Houd de repository en de buildresultaten afgeschermd voor onbevoegden.
2. Sla APPLE_TEAM_ID op als omgevingsvariabele. Sla APPLE_CERT_P12_B64, APPLE_CERT_PASSWORD en APPLE_PROFILE_B64 uitsluitend als omgevingsgeheimen op. De eerste en de laatste bevatten de Base64-weergave van de .p12 en het .mobileprovision-bestand. Base64 is geen versleuteling. Deel deze waarden nooit in een bestand in de repository.
3. Start River Rush Apple distribution export in Actions op river-rush-ios als de workflow beschikbaar is via de standaardtak. Anders kan een bevoegde beheerder in die tak het tekstbestand Shipping/REQUEST-APPLE-EXPORT aanmaken of bijwerken. Gebruik alleen een versienummer in dit bestand. Ook verwijderen van dit bestand kan een nieuwe run starten.
4. De runner controleert het profiel, gebruikt een tijdelijke sleutelhanger, archiveert en controleert de export. Het resultaat RiverRush-AppStore.ipa staat bij succes drie dagen als afgeschermd artifact in de betreffende run, afhankelijk van toegang tot de repository. De export met echte Apple-gegevens is nog niet beproefd. Gebruik een vertrouwde Apple-uploadroute voor App Store Connect en test via TestFlight.
5. Op een eigen Mac met een geïnstalleerd profiel en certificaat kun je ook APPLE_TEAM_ID en APPLE_PROFILE_UUID instellen en bash Shipping/archive-ios.sh draaien. De optie --unsigned controleert alleen de archiefbouw.

## Gemeenschappelijke afronding

De bestanden in ios/Web zijn bedoeld voor de map river-rush op timsapp.nl. Controleer de teksten, publiceer via de eigen hosting en open de twee openbare HTTPS-adressen zonder login. Test de mailboxen. Controleer per telefoon de regels in Shipping/Toesteltest.csv en vul daarna de officiële verklaringen in. Zie Shipping/Winkelcontrole.md. De winkelafbeeldingen tonen de Engelse spelinterface. Plaats ze bij de passende taal van de winkelvermelding.

Voer na publicatie vanuit de uitgepakte hoofdmap `python3 Shipping/Controle-web.py --live` uit om de inhoud en de koppelingen te vergelijken. Zonder --live controleert dit programma alleen de lokale bestanden. Test daarnaast de werking van de drie e-mailadressen.
