# F-78: Zahlungsliste „wer hat was wann bezahlt“

Epic: E-7 Hallen finden und anfragen · Priorität: niedrig · Größe: M
Art: neu (erweitert F-64–F-67, F-70, F-73) · Issue: offen
Status: freigegeben am 2026-12-12 von Paulo

## Story
Als organisierende Person und als Betreiber möchte ich je Buchung sehen, wer wie viel und wann bezahlt hat, damit ich den Stand nachvollziehen kann.

## Herkunft
Quelle: Annahme (Paulo, 12.12.2026). Entscheidung Paulo: Der Betreiber sieht auch die Namen der Zahlenden (Anzeigenamen, nie Konto-Kennungen oder E-Mails). Nur Demo-Modus, Stripe-Testmodus, keine Migration.

## Festlegungen
- `PaymentRecord` bekommt optional `paidAt` (ISO-Zeitpunkt, beim Verbuchen gesetzt, Uhr injizierbar) und `payerName` (Anzeigename als Momentaufnahme beim Verbuchen). Alte Datensätze ohne die Felder bleiben lesbar: Zeit „Zeitpunkt unbekannt“, Name „Unbekannt“.
- Zeiten werden in Europe/Berlin angezeigt, Format „12.12.2026, 18:32“ (vorhandenen Formatierer wiederverwenden).
- Idempotenz aus F-64 bleibt: dieselbe Session wird nicht doppelt verbucht und behält den ersten Zeitpunkt.

## Akzeptanzkriterien
- AK1 (Integration, lokal): Gegeben Tom zahlt Session `cs_test_a` über 2500 Cent um 2026-12-12T17:32:00Z. Wenn `recordPayment` läuft. Dann hat der Datensatz `paidAt` `2026-12-12T17:32:00.000Z` und `payerName` „Tom“; erneutes Verbuchen derselben Session ändert `paidAt` nicht.
- AK2 (Unit): `describePaymentTime(iso)` liefert „12.12.2026, 18:32“ (Winterzeit, UTC+1) und „13.07.2026, 14:05“ für 2026-07-13T12:05:00Z (Sommerzeit); ohne Wert „Zeitpunkt unbekannt“; ungültig → „Zeitpunkt unbekannt“, ohne Ausnahme.
- AK3 (Unit): `buildPaymentRows(shares, payments, plan)` liefert je Anteil > 0 eine Zeile `{ name, shareCents, paidCents, state, paidAtText }` mit state `open` / `deposit_paid` / `paid` (Regeln wie `describeShareStatus`), mehrere Zahlungen derselben Person werden summiert, `paidAtText` ist der späteste Zeitpunkt, bei offen leer. Beispiel: Lea 2500 bezahlt, Tom 2500 offen → zwei Zeilen.
- AK4 (Komponente): Gegeben Lea (organisierende Person) hat auf Lea und Tom aufgeteilt, Lea zahlte 25 €. Dann zeigt „Meine Anfragen“ eine Liste „Zahlungen“ mit „Lea · 25 € · Bezahlt · 12.12.2026, 18:32“ und „Tom · 25 € · Offen“.
- AK5 (Komponente): Gegeben Tom als eingeladene Person. Dann sieht Tom in seiner Einladungskarte nur seine eigene Zeile (Betrag, Status, Zeitpunkt), keine Namen anderer.
- AK6 (Komponente): Gegeben Betreiberansicht, bestätigte Buchung, Tom zahlte 25 € um 18:32. Dann zeigt die Karte eine Liste „Zahlungen“ mit „Tom · 25 € · 12.12.2026, 18:32“; keine Konto-Kennung und keine E-Mail irgendwo im gerenderten Text (Test prüft das gegen `tom` als Kennung nicht als Name: die Kennung `tom` und der Name „Tom“ sind im Demo gleich, deshalb prüft der Test mit einer Person, deren Kennung vom Namen abweicht, z. B. Kennung `u-17`, Name „Mia“).
- AK7 (Unit, Fehlerfall): Zahlungen ohne `payerName`/`paidAt` (Altdaten) erzeugen „Unbekannt“ bzw. „Zeitpunkt unbekannt“ ohne Ausnahme.

## Nicht enthalten
Supabase, Export, Filter, Quittungen, Erstattungen.
