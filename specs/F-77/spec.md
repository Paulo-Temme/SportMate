# F-77: Halle löschen (Demo-Modus)

Epic: E-8 Bereich für Hallenbetreiber · Priorität: niedrig · Größe: S
Art: neu (erweitert F-43) · Issue: offen
Status: freigegeben am 2026-12-12 von Paulo

## Story
Als Betreiber möchte ich eine eigene Halle löschen, damit ich Testhallen und Fehler wieder entfernen kann.

## Herkunft
Quelle: Annahme (Paulo, 12.12.2026). Entscheidung Paulo: Auch die Demo-Hallen sind löschbar (sie kommen nach Neuladen zurück, ADR-0010).

## Festlegungen
- Nur im Demo-Modus: `VenueRepository.deleteVenue?(venueId)` ist optional; nur `LocalVenueRepository` setzt es um. Die Oberfläche zeigt den Knopf nur, wenn die Funktion vorhanden ist (wie bei `setDemoOperatorRole`). Supabase: keine Änderung, keine Migration.
- Nur die Betreiberin bzw. der Betreiber der Halle darf löschen.
- Offene Anfragen (Status „angefragt“ oder „bestätigt“) werden beim Löschen auf „storniert“ gesetzt und tragen den Grund „Halle gelöscht“ (optionales Feld `cancelReason: 'venue_deleted'` an `BookingRequest`, nicht in `OperatorRequestView`-Pflichtfeldern, damit alte Tests nicht brechen). Die anfragende Person sieht bei „Meine Anfragen“ den Status „Storniert – Halle wurde gelöscht“ ohne Zahlknopf; war schon gezahlt, steht dabei „Bereits gezahlte Beträge bitte im Stripe-Dashboard erstatten (Testmodus).“. Der Hallenname bleibt als Text an der Anfrage erhalten (`venueName`).

## Akzeptanzkriterien
- AK1 (Integration, lokal): Gegeben `buildLocalServices`, Anmeldung als Betreiber, eine eigene Halle ohne Anfragen. Wenn `deleteVenue(id)` läuft. Dann ist die Halle weder in `listVenues` noch in `listOwnVenues`.
- AK2 (Integration): Gegeben eine Halle mit einer Anfrage „angefragt“ und einer „bestätigt“ (Tom) und einer „abgelehnt“. Wenn die Betreiberin die Halle löscht. Dann sind die ersten zwei Anfragen „storniert“ mit `cancelReason` `venue_deleted`, die abgelehnte bleibt „abgelehnt“; Tom sieht in `listMyRequests` den Hallennamen weiter und den Grund.
- AK2a (Komponente): Gegeben Toms stornierte Anfrage mit Grund `venue_deleted`. Dann steht bei „Meine Anfragen“ „Storniert – Halle wurde gelöscht“, kein Knopf „Jetzt bezahlen“, kein Stornieren-Knopf; mit vorhandener Zahlung zusätzlich der Erstattungshinweis.
- AK2c (Komponente/Unit): Gegeben eine Einladung (F-73) zu einer Buchung, deren Halle gelöscht wurde. Dann zeigt die Einladungskarte „Storniert – Halle wurde gelöscht“ und keinen Zahlknopf, und `checkPaymentAllowed` lehnt die stornierte Buchung mit „Diese Anfrage ist bereits abgeschlossen.“ ab. Die Einladung trägt dazu den Grund (`ShareInvitation.cancelReason`, optional).
- AK2b (Unit): `describeBookingStatus('cancelled', 'venue_deleted')` liefert „Storniert – Halle wurde gelöscht“; ohne Grund unverändert „Storniert“.
- AK3 (Integration): Gegeben eine Halle einer anderen Person oder ein Gast. Wenn `deleteVenue` läuft. Dann `VenueError` „Nur der Betreiber dieser Halle darf sie löschen.“ bzw. „Bitte zuerst anmelden.“ (vorhandener Text); unbekannte Halle: „Diese Halle gibt es nicht.“ (vorhandene Texte nutzen, wo es sie gibt).
- AK4 (Integration): Gegeben die Demo-Halle von Nora ohne offene Anfragen. Wenn Nora löscht. Dann ist sie weg (Demo-Hallen sind löschbar).
- AK5 (Komponente): Gegeben der Betreiberbereich mit `deleteVenue`. Wenn „Halle löschen“ geklickt und in der Rückfrage („Halle wirklich löschen?“, Knöpfe „Löschen“ und „Abbrechen“, Escape schließt, Fokus im Dialog) bestätigt wird. Dann ruft er `deleteVenue(id)` und zeigt „Halle gelöscht“; bei Abbrechen passiert nichts; bei Fehler steht die Meldung im Dialog.
- AK6 (Komponente): Gegeben ein Repository ohne `deleteVenue` (Supabase-Modus). Dann gibt es keinen Knopf „Halle löschen“.

## Nicht enthalten
Supabase (Datenbankregel), Papierkorb/Rückgängig, Benachrichtigung per E-Mail oder Hinweis außerhalb von „Meine Anfragen“, automatische Erstattung bei Stripe.
