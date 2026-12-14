# F-72: Demo-Konto „Hallenbetreiber“ mit eigener Halle

Epic: E-8 Bereich für Hallenbetreiber · Priorität: niedrig · Größe: S
Art: neu · Issue: offen
Status: freigegeben am 2026-12-12 von Paulo

## Story
Als Tester möchte ich mich im Demo-Modus als eigener Hallenbetreiber anmelden, damit ich Hallen verwalten und Anfragen bestätigen kann, ohne Nora zu benutzen.

## Herkunft
Quelle: Annahme (Paulo, 12.12.2026), Test der Stripe-Demo (Branch stripe).

## Akzeptanzkriterien
- AK1 (Unit): Gegeben die Demo-Personen. Wenn die Liste gelesen wird. Dann enthält sie `hallenbetreiber` mit Anzeigename „Hallenbetreiber“, die bisherigen sieben Personen bleiben unverändert.
- AK2 (Unit): Gegeben die Demo-Betreiberkennungen. Wenn sie gelesen werden. Dann enthalten sie `nora` und `hallenbetreiber`.
- AK3 (Unit): Gegeben die Demo-Hallen. Wenn sie erzeugt werden. Dann gehört genau eine neue Halle „Sporthalle Hallenbetreiber (Testdaten)“ dem Konto `hallenbetreiber`, und die Hallen von Nora bleiben unverändert.
- AK4 (Integration): Gegeben `buildLocalServices`. Wenn man sich als `hallenbetreiber` anmeldet. Dann ist `isOperator()` wahr, `listMyVenues` liefert genau diese Halle, und eine Anfrage von Tom für diese Halle erscheint in `listOperatorRequests`.
- AK5 (Integration): Gegeben Anmeldung als `hallenbetreiber`. Wenn Toms Anfrage mit Endpreis bestätigt wird. Dann ist der Status `confirmed` mit dem Endpreis.

## Nicht enthalten
Kein Passwort, kein Supabase-Konto, keine Migration. Nur Demo-Modus.
