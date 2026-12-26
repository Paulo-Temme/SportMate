# F-79: Zahlungen robust verbuchen und nie doppelt auslösen

Epic: E-7 Hallen finden und anfragen · Priorität: mittel · Größe: M
Art: ändern (F-64–F-67, F-73) · Issue: offen
Status: freigegeben am 2026-12-12 von Paulo („überlege dir, wie es am meisten Sinn macht und setze es um“)

## Änderung
- Anlass: Wunsch Paulo 12.12.2026: Man kann zahlen, obwohl man schon gezahlt hat; alles muss sauber zusammenpassen.
- Ursache: Im Demo-Modus liegen Anfragen nur im Arbeitsspeicher (ADR-0010). Der Wechsel zu Stripe lädt die Seite neu; bei der Rückkehr fehlt die Buchung, die Zahlung wird nicht verbucht, und ein zweiter Klick ist erlaubt.
- Bisher → neu: Die Rückkehr verbucht nur mit vorhandener Buchung → sie verbucht mit einem vorher gespeicherten „Merkzettel“ (Checkout-Absicht). Mehrfache Zahlung wurde nur über den Buchungsstand verhindert → zusätzlich über Merkzettel und verbuchte Zahlungen, einheitlich für alle Zahlwege.

## Festlegungen
- Merkzettel `CheckoutIntent` { sessionId, bookingId, payerId, amountCents, venueName, startsAt, endsAt, createdAt } im localStorage (`sportmate.checkout-intents`), geschrieben nach erfolgreichem Anlegen der Session, vor dem Wechsel zu Stripe. Beschädigter Speicher ergibt „keine Merkzettel“, ohne Ausnahme.
- Erwarteter Betrag bei der Rückkehr = `amountCents` des Merkzettels; die Session muss bei Stripe bezahlt sein und denselben Betrag, dieselbe `bookingId` und `payerId` in den Metadaten tragen (bestehende Prüfung `evaluateCheckoutReturn`).
- Sperre: Für dieselbe Person und Buchung gilt „Zahlung läuft“, solange ein Merkzettel jünger als 30 Minuten existiert und nicht verbucht oder gelöscht ist. Dann ist jeder Zahlknopf (Halle, Anteil, Einladung) gesperrt und zeigt „Zahlung läuft noch.“ mit Knopf „Zahlung prüfen“. „Zahlung prüfen“ fragt die Session ab: bezahlt → verbuchen und Merkzettel löschen; nicht bezahlt/abgelaufen → Merkzettel löschen, Zahlknopf wieder frei.
- Abbruch (`?zahlung=abgebrochen`) löscht den Merkzettel der Session.
- Verbuchte Zahlungen sperren wie bisher („Dein Anteil ist bereits bezahlt.“ / „Diese Buchung ist bereits bezahlt.“); nach verbuchter Zahlung wird der Merkzettel gelöscht.
- Die Sperre steckt an EINER Stelle (Regel + Hook `use-start-payment`), nicht je Knopf.

## Akzeptanzkriterien
- AK1 (Unit): `isCheckoutPending(intents, bookingId, payerId, now)` ist wahr, wenn ein Merkzettel derselben Person und Buchung jünger als 30 Minuten ist; falsch bei 30 Minuten und älter, anderer Buchung, anderer Person, leerer Liste. Beispiel: createdAt 12:00, now 12:29:59 → wahr; 12:30:00 → falsch.
- AK2 (Integration, lokal): `LocalPaymentRepository` mit `saveIntent`, `listIntents`, `removeIntent(sessionId)`; Speicher beschädigt → leere Liste; `saveIntent` mit derselben Session ersetzt statt zu verdoppeln.
- AK3 (Unit): `checkPaymentAllowed` lehnt mit „Zahlung läuft noch.“ ab, wenn `pendingIntent` übergeben ist; ohne ändert sich nichts.
- AK4 (Integration): Rückkehr mit Merkzettel, aber ohne Buchung im Speicher (Neuladen): `settleReturn` verbucht die Zahlung (Betrag und Person aus Merkzettel), löscht den Merkzettel und zeigt „Bezahlt: 25 €“; zweite Rückkehr derselben Session verbucht nicht doppelt.
- AK5 (Integration, Fehler): Rückkehr, bei der Betrag, `bookingId` oder `payerId` der Session vom Merkzettel abweichen, oder fremde Session ohne Merkzettel: abgelehnt, nichts verbucht (vorhandene Meldungen).
- AK6 (Komponente): Gegeben ein frischer Merkzettel für Lea und Buchung. Dann zeigt „Meine Anfragen“ statt des Zahlknopfs „Zahlung läuft noch.“ und „Zahlung prüfen“; dasselbe in der Einladungskarte und beim Anteil in „Meine Treffen“ für die jeweilige Person.
- AK7 (Komponente): „Zahlung prüfen“ mit bezahlter Session verbucht und zeigt „Bezahlt“; mit unbezahlter oder unbekannter Session löscht es den Merkzettel und der Zahlknopf ist wieder da.
- AK8 (Komponente): Startet man die Zahlung, wird der Merkzettel vor der Weiterleitung gespeichert (Reihenfolge: Session anlegen, Merkzettel speichern, dann zu Stripe); schlägt das Anlegen der Session fehl, wird nichts gespeichert.
- AK9 (Komponente): `?zahlung=abgebrochen` löscht den Merkzettel; Zahlknopf wieder frei.
- AK10 (E2E, nur schreiben): Zahlung über abgefangene Stripe-Routen mit Neuladen zwischen Weiterleitung und Rückkehr: danach „Bezahlt“, kein zweiter Zahlknopf.

## Nicht enthalten
Supabase, Webhook (F-69 zurückgestellt), serverseitige Sperre, automatische Erstattung doppelter Zahlungen.
