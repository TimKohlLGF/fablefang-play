# Fablefang testserver

Gebruik alleen testgegevens. De productieversie en de bestaande online modi zijn niet omgezet.

## Controle

Voer in deze map met Node 24 `node test.mjs` uit. De tests gebruiken SQLite in het geheugen en simuleren de Cloudflare-bindings. Test daarnaast op Cloudflare met twee onafhankelijke apparaten.

## Testomgeving

Gebruik deze map als root van de Worker op de testtak. Voer `npx wrangler@4 deploy` uit. Controleer of de binding DB naar fablefang-test-data verwijst en of ARENA en LIMIT aanwezig zijn. Gebruik uitsluitend het gratis abonnement. Bij een bestaande database eerst de database-ID vastleggen. De tabellen worden bij het eerste verzoek aangemaakt.

Controleer GET /health en daarna aanmaken, ophalen en verwijderen van twee wegwerpprofielen. Controleer met twee spelers de wachtrij, dubbele zetten, opgeven en de time-out. Test versleuteling en gelijktijdige uploads. Laat nooit herstelcodes in logs achter.

De client in client.js en panel.js is ook ingebed in index.html en in assets/game.html van iOS. Gebruik na verificatie de vaste HTTPS-origin in panel.js en beide ingebedde kopieën. Het testmenu onder Meer blijft verborgen zolang de origin leeg is. Bewaar geen toegangssleutels in de repository.

## Grenzen van de test

Handmatige versleutelde kopieën met versiecontrole. De herstelcode geeft toegang tot het hele testaccount. Terugzetten in het actieve spel is uitgeschakeld. Het korte beurtduel heeft eigen statistieken, geen prijzen en handmatig verversen. Eén wachtrij voor kleine tests. Voor publieke uitrol zijn onder meer schaaltests, migratie van de oude online functies en beheertoegang, privacycontrole, veilige accountopslag en apparaatcontroles nodig.
