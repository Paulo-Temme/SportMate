# F-80: Feste Demo-Buchungen entfernen (Anfragen entstehen nur durch echte Aktionen)

Epic: E-8 Bereich für Hallenbetreiber · Priorität: niedrig · Größe: M
Art: entfernen · Issue: offen
Status: freigegeben am 2026-12-12 von Paulo („mache es weg“)

## Änderung oder Entfernung
- Anlass: Wunsch Paulo 12.12.2026. Die feste, bereits bestätigte Demo-Buchung (Badminton, 8 Personen, Richtpreis 50 €, Endpreis 50 €) verwirrt beim Testen; niemand hat sie angelegt.
- Wegfallender Code: Eintrag `demo-anfrage-lea` in `src/lib/venues/demo-bookings.ts` (Lea hat danach keine feste Anfrage); das feste Demo-Treffen „Badminton in der Halle (Testdaten)“ (`demo-badminton-halle-testdaten`) in `src/lib/events/demo-events.ts`. Ebenso entfällt `demo-anfrage-tom` (Entscheidung Paulo 12.12.2026: Anfragen und Buchungen entstehen nur, wenn jemand sie wirklich stellt). `createDemoBookings` liefert danach eine leere Liste.
- Wegfallende Tests (nur diese darf der tester löschen, jeweils mit Dateiname und Testname im Protokoll): `demo-events.test.ts` F-66 AK22 (festes Demo-Treffen) und der F-50-Teil, der nur die Existenz von `demo-anfrage-lea` prüft; `demo-bookings`-Tests, die `demo-anfrage-lea` als vorhanden voraussetzen (F-71 AK10, F-64/F-70-Demo-Fälle). Alle übrigen Tests, die `demo-anfrage-lea` nur als Ausgangslage nutzen, bleiben mit gleicher Aussage und bauen sich die bestätigte Buchung selbst (Tom oder Lea fragt an, Betreiberin bestätigt, ggf. mit Endpreis) über einen gemeinsamen Test-Hilfsbau.
- Betroffene Doku und Diagramme: `specs/F-64`, `F-65`, `F-66`, `F-67`, `F-70`, `F-71` (Verweise auf die feste Buchung als Schnelltest), `stripe/ZUGAENGE.md` (Schnellweg über Lea entfällt), E2E-Dateien `e2e/f-64…f-77`, die die feste Buchung voraussetzen.

## Akzeptanzkriterien
- AK1 (Unit): `createDemoBookings` enthält keine Anfrage mit der Kennung `demo-anfrage-lea`; `createDemoBookings()` liefert eine leere Liste (auch `demo-anfrage-tom` entfällt).
- AK2 (Unit): `createDemoEvents` enthält kein Treffen mit `bookingId` `demo-anfrage-lea` und keines mit dem Titel „Badminton in der Halle (Testdaten)“.
- AK3 (Integration): Gegeben `buildLocalServices` und Anmeldung als Lea. Dann ist `listMyRequests()` leer; ebenso für Tom und `listOperatorRequests()` für Nora und den Hallenbetreiber.
- AK4 (Integration): Gegeben Lea fragt bei einer Halle an und die Betreiberin bestätigt mit Endpreis 5000. Dann funktionieren Zahlungsregel, Aufteilen auf Freunde und Zahlungsliste wie zuvor (die bisherigen Zahlungs-Tests laufen mit selbst angelegter Buchung grün).

## Nicht enthalten
Keine Änderung an Noras Hallen, dem Hallenbetreiber-Konto, den Demo-Personen und den Beispieltreffen (Entdecken).

## Zuordnung Kriterium, Ebene, Test, Datei
| Kriterium | Ebene | Test | Datei |
|---|---|---|---|
| AK1 | Unit | `F-80 AK1: createDemoBookings liefert eine leere Liste, auch ohne demo-anfrage-lea und demo-anfrage-tom` | `src/lib/venues/demo-bookings.test.ts` |
| AK2 | Unit | `F-80 AK2: kein Treffen mit bookingId demo-anfrage-lea und keines „Badminton in der Halle (Testdaten)“` | `src/lib/events/demo-events.test.ts` |
| AK3 | Integration | `F-80 AK3: lea/tom sieht in listMyRequests() keine Anfrage`, `nora/hallenbetreiber sieht in listOperatorRequests() keine Anfrage`, `eine echte Anfrage von Tom erscheint danach bei Nora und bei Tom, nicht bei Lea` | `src/lib/data/local-demo-requests.int.test.ts` |
| AK4 | Integration | die bisherigen Zahlungs-Tests (F-64 bis F-66, F-70, F-73, F-77 AK2c) mit selbst angelegter Buchung über `tests/fixtures/confirmed-booking.ts` | `src/lib/data/local-payment-repository.test.ts`, `local-payment-invitations.int.test.ts`, `local-venue-delete.int.test.ts` |
| AK4 | E2E | F-64, F-65, F-66, F-67, F-71, F-73, F-79 legen die Buchung über die Oberfläche selbst an (nicht gelaufen) | `e2e/f-64` bis `e2e/f-79`, Helfer in `e2e/support.ts` |

Test-Hilfsbau: `tests/fixtures/confirmed-booking.ts` (Anfrage stellen, mit Endpreis bestätigen, optional Treffen koppeln).
