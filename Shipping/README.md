# River Rush mobiel

Vanuit de hoofdmap bouwt `gradle -p android :app:assembleDebug :app:bundleRelease` de Android-app met Gradle 8.13, Android SDK 36, JDK 17 en Node.js 24. Voor iOS met Xcode 26 en XcodeGen gebruik je `bash ios/build.sh`. Houd de mappen tactics, ios en android bij elkaar. De GitHub-workflows zijn gekoppeld aan de tak river-rush-ios.

Gebruik de vier uitgepakte buildbestanden uit GitHub Actions in de map Builds. De bestandsnamen zijn RiverRush-test.apk, RiverRush-unsigned.aab, RiverRush-unsigned.ipa en RiverRush-Simulator.zip. Voer `node ios/game.mjs` en daarna `python3 verify-mobile.py` uit vanuit de hoofdmap. De controle verwacht de metadata van iOS-build 4 en Android-build 3 en vergelijkt de spelbestanden. Herzie de verwachte waarden bij een versieverhoging.

De installatie van de test-APK gebruikt een tijdelijke debughandtekening. Het script sign-play.sh vereist drie argumenten, de keystore, de alias en het verwachte publieke uploadcertificaat. Zie Distributie.md voor beide platforms. Voer dit alleen op je eigen computer uit. Controleer het certificaat tegen Play Console. Zet nooit een keystore of wachtwoord in de repository. Er vindt geen upload plaats.

Lees Winkelcontrole.md en houd de testresultaten bij in Toesteltest.csv. De bestanden in ios/Web bevatten de te publiceren help- en privacyteksten. De voorbeeldvermelding in Winkeltekst.txt is nog niet gepubliceerd.
