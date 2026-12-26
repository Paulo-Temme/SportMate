# F-70: Betreiberin sieht den Zahlungsstand je Buchung

Epic: E-8 Bereich für Hallenbetreiber (Vorschlag: Teilziel 8.5 „Zahlungsstand – abgetrennte Demo“) · Priorität: niedrig (Could) · Größe: S
Art: neu · Issue: offen
Status: freigegeben am 2026-12-09 von Paulo
Hängt ab von: F-71, F-64 bis F-67. Nur Demo-Modus; im Supabase-Modus wird Bezahlen nicht angeboten (Entscheidung 2026-12-09).

> Widerspruch zur Vision und Status „abgetrennte Demo“: siehe F-64.
> **Besondere Vorsicht: Datenschutz (NFR-7) und Zahlungen.** Im Protokoll markieren.

## Story
Als Hallenbetreiberin möchte ich bei jeder bestätigten Buchung sehen, ob sie bezahlt, teilweise bezahlt oder offen ist, damit ich
weiß, was vor Ort noch zu klären ist.

## Herkunft
Quelle: Annahme des Teams, nicht validiert. Wunsch von Paulo (Team, SH4) am 2026-12-09 für den Demo-Branch `stripe`.
Stakeholder: SH4 Entwicklungsteam (Paulo); SH3 Betreiber nur als Annahme (FB-28: keine Kooperationszusage, H-3b offen).
Begründung: Der Zahlungsstand ist für die Betreiberin der einzige Teil der Zahlung, der sie betrifft.

## Szenario
Nora betreibt „Halle Demo (Testdaten)“. Im Betreiberbereich steht bei Leas bestätigter Buchung „Zahlung: teilweise“, weil Tom
seinen Anteil bezahlt hat, Lea noch nicht. Namen der Zahlenden oder Konto-Kennungen sieht Nora nicht.

## Akzeptanzkriterien (funktional)
Werte wie F-64 bis F-67 (Zielbetrag = Endpreis 5000 Cent, Aufteilung `lea 2500, tom 2500`; Demo-Treffen nur Lea und Tom, F-66 AK22).
- AK1 (Unit): Gegeben Zielbetrag 5000 und gezahlte Summe 0. Wenn `describeBookingPaymentState(5000, 0)` aufgerufen wird, dann Zustand `open` mit Text „Zahlung: offen“.
- AK2 (Unit): Gegeben gezahlt 2500 (Toms Anteil). Dann `partial` mit „Zahlung: teilweise“. Gegeben gezahlt 5000, dann `paid` mit „Zahlung: bezahlt“.
- AK3 (Unit, Anzahlung): Gegeben Plan „Anzahlung 20 %“ und alle App-Beträge gezahlt (Lea 500 + Tom 500 = 1000 von 5000; Rest vor Ort je 2000). Dann `partial` mit „Zahlung: teilweise“ (der Rest vor Ort ist offen).
- AK4 (Unit, Randwert): Gegeben Zielbetrag 0 oder kein Endpreis (`describeBookingPaymentState(0, 0)` bzw. `describeBookingPaymentState(null, 0)`). Dann kein Zustand (`null`), es wird nichts angezeigt. Gegeben gezahlt 5001 (mehr als Zielbetrag), dann `paid`.
- AK5 (Unit): Gegeben Zahlungen zu einer anderen Buchung im Speicher. Dann zählen sie nicht zur gezahlten Summe dieser Buchung.
- AK6 (Unit, Datenschutz NFR-7): Gegeben die Anfrage mit Zahlungen von `lea` und `tom`. Wenn `toOperatorRequestView` mit Zahlungsstand aufgerufen wird, dann enthält das Ergebnis nur `paymentState` und keine Felder `payerId`, `requesterId`, `checkoutSessionId`, `stripeEventId` oder Namen der Zahlenden.
- AK7 (Integration, Komponente): Gegeben Zahlung eingeschaltet, Nora im Demo-Modus, bestätigte Buchung von Lea mit Toms Zahlung. Dann zeigt die Anfragekarte „Zahlung: teilweise“; angefragte, abgelehnte und stornierte Anfragen zeigen keinen Zahlungsstand.
- AK8 (Integration, Komponente): Gegeben Bezahlen nicht angeboten (Stripe aus oder Supabase-Modus). Dann zeigt keine Anfragekarte einen Zahlungsstand (Betreiberbereich wie vor F-70).
- AK9 (Integration, Fehlerfall): Gegeben `LocalPaymentRepository` mit derselben `LocalSession` wie `LocalVenueRepository`, in der Sitzung angemeldet ist Tom (nicht Betreiber von „Halle Demo (Testdaten)“). Wenn `listPaymentStatesForVenue(<Kennung der Halle Demo>)` aufgerufen wird, dann `PaymentError` „Nur der Betreiber dieser Halle sieht den Zahlungsstand.“ und keine Daten. Gegeben niemand angemeldet (Gast), dann `PaymentError` „Bitte zuerst anmelden.“ (vorhandener Text `venueAccessMessages.authRequired`). Gegeben Nora angemeldet, dann eine Liste mit Leas bestätigter Buchung `{ bookingId: "demo-anfrage-lea", targetCents: 5000, paidCents: <Summe der Zahlungen> }`.
- AK10 (E2E): Gegeben Demo-Modus, Zahlung eingeschaltet, Toms Zahlung verbucht (F-67 AK13). Wenn zur Demo-Betreiberin Nora gewechselt und der Betreiberbereich geöffnet wird, dann steht bei Leas Buchung „Zahlung: teilweise“, in der Zahlungsliste „Tom · 25 € · <Zeitpunkt>“ (Anzeigename, F-78), aber keine E-Mail und keine Konto-Kennung der zahlenden Person.

## Qualitätsanforderungen
- Q1 (Datenschutz): An die Betreiberin gehen Zustand und Beträge der Buchung und seit F-78 Anzeigename, Betrag und Zeitpunkt je Zahlung, nie Konto-Kennungen oder E-Mails der Zahlenden (NFR-7; AK6, AK10, F-78 AK6).

## Randbedingungen
- Die Anzeige leitet sich aus Zielbetrag und gezahlter Summe ab; es wird kein Status gespeichert (wie die abgeleiteten Zustände eines Treffens).
- Der Rest vor Ort wird nicht erfasst; deshalb bleibt eine Buchung mit Anzahlung in der App immer „teilweise“.

## Nicht enthalten
- Beträge oder Namen je Person für die Betreiberin, Auszahlung an die Betreiberin (kein Stripe Connect), Markieren „Rest vor Ort erhalten“.
- Supabase-Modus, RPC und Rechte in der Datenbank (mit F-68/F-69 zurückgestellt).
- Erstattungen; Belege.

## Entwurf
Betroffene Bausteine: `src/lib/venues/operator-view.ts` (NFR-7), Betreiberbereich (`components/venues/operator-request-card.tsx`),
Kernlogik `src/lib/payments`, `PaymentRepository` (nur lokale Umsetzung). Keine Datenbankänderung.
Neue oder geänderte Dateien (Vorschlag):
- neu `src/lib/payments/booking-payment-state.ts`
- geändert `src/lib/venues/operator-view.ts` (optionaler Zahlungsstand), `src/components/venues/operator-request-card.tsx`
- geändert `src/lib/data/payment-repository.ts`, `local-payment-repository.ts`

Öffentliche Funktionen:
- `describeBookingPaymentState(targetCents: number | null, paidCents: number): { state: 'open' | 'partial' | 'paid'; text: string } | null` – `targetCents` ist der Endpreis aus F-71; `null` bei `targetCents` `null` oder 0 (AK4); wirft nicht (AK1–AK4).
- `PaymentRepository.listPaymentStatesForVenue(venueId: string): Promise<{ bookingId: string; targetCents: number | null; paidCents: number }[]>` – nur bestätigte Buchungen der Halle; Fehler: `PaymentError` (Gast, nicht Betreiberin; AK9).
- Wer angemeldet ist, liest das Repository selbst aus der Sitzung, nach dem Muster von `LocalVenueRepository` (`session?: LocalSession` in den Optionen, `requireViewer()`): `LocalPaymentRepository` erhält in seinen Optionen dieselbe geteilte `LocalSession` und ein `VenueRepository`. Besitz prüft es über `VenueRepository.getVenue(venueId)` → `isViewerOperator`; Buchungen und Endpreis liest es über `VenueRepository.listOperatorRequests()` (gefiltert auf `venueId` und `status: 'confirmed'`). Kein Parameter `viewerId` in der Schnittstelle.

Änderungen am Datenmodell: keine.

## Oberfläche
- Anfragekarte im Betreiberbereich, nur bei bestätigten Buchungen: Schild „Zahlung: bezahlt | teilweise | offen“, nicht nur farblich unterschieden (Text immer sichtbar).
- lädt: Schild fehlt, bis der Stand geladen ist (keine Verschiebung des Layouts: Platz reserviert).
- Fehler: Laden schlägt fehl → Schild „Zahlung: unbekannt“, Karte bleibt bedienbar.
- leer/aus: Zahlung ausgeschaltet oder Zielbetrag 0 → kein Schild.

## Offene Fragen
Keine Blocker. Standard (Entscheidung 2026-12-09): Betreiberin sieht nur den Zustand, keinen Betrag.
Nicht blockierend:
- O1: Ist „teilweise“ bei vollständig gezahlter Anzahlung verständlich, oder braucht es „Anzahlung bezahlt“ als eigenen Zustand? (Nutzertest P6/P7.)

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK7 | Demo-Modus, Vorschau mit `sk_test_…`, Toms Anteil bezahlt | Zu Nora wechseln, Betreiberbereich öffnen | „Zahlung: teilweise“ bei Leas Buchung, Zahlende nur mit Anzeigename (F-78) | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1–AK5 | Unit | `F-70 AKn: …` | `src/lib/payments/booking-payment-state.test.ts` |
| AK6 | Unit | `F-70 AK6: …` | `src/lib/venues/operator-view.test.ts` |
| AK7, AK8 | Integration | `F-70 AKn: …` | `src/components/venues/operator-cards.test.tsx` |
| AK9 | Integration | `F-70 AK9: …` | `src/lib/data/local-payment-repository.test.ts` |
| AK10 | E2E | `F-70 AK10: …` | `e2e/f-70-zahlungsstand-betreiber.spec.ts` |

## Änderungen
- 2026-12-09: Nach Entscheidungen von Paulo: nur Demo-Modus; Supabase-RPC (alt AK9, AK10) und `mismatch` (alt AK5) entfernt; neu AK9 (fremde Halle lokal); Zielbetrag = Endpreis (F-71). E2E jetzt AK10.
- 2026-12-09 (nach Freigabe, Auftrag Orchestrator): Signatur vereinheitlicht `describeBookingPaymentState(targetCents: number | null, paidCents: number)` (AK1, AK4, Entwurf); `listPaymentStatesForVenue` liest die angemeldete Person aus der geteilten `LocalSession` wie `LocalVenueRepository`, AK9 entsprechend als Integration präzisiert (Gast, fremde Halle, eigene Halle).
- 09.12.2026: Demo-Treffen nur Lea und Tom wegen Überschneidung mit F-53 AK5, Alex/Kim/Sam/Nora/Emi sind morgen 17–19 im Fußball.
  Geändert (alt → neu): Szenario („Lea und Alex noch nicht“ → „Lea noch nicht“); Werte-Kopf (Aufteilung 1667/1667/1666 → `lea 2500, tom 2500`);
  AK2 (gezahlt 1667 → 2500); AK3 (Rechnung ergänzt: 500 + 500 = 1000, Ergebnis unverändert `partial`). Übrige AK unverändert.
- 26.12.2026: AK10 und Q1 (dazu M1) an F-78 angepasst (Entscheidung Paulo, 12.12.2026: Der Betreiber sieht die Anzeigenamen der Zahlenden).
  Alt: „nirgends ‚Tom‘“; neu: Anzeigename erlaubt, keine E-Mail und keine Konto-Kennung. Szenario und „Nicht enthalten“ beschreiben den Stand vom 09.12.2026.
