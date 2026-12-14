# F-71: Betreiberin legt beim Bestätigen den Endpreis fest

Epic: E-8 Bereich für Hallenbetreiber (Teilziel 8.3 Anfragen entscheiden) · Priorität: niedrig (Could) · Größe: S
Art: neu · Issue: offen
Status: freigegeben am 2026-12-09 von Paulo
Reihenfolge: vor F-64 (F-64 bis F-67 und F-70 rechnen mit dem Endpreis).

> Teil der abgetrennten Stripe-Demo (Branch `stripe`); Widerspruch zur Vision (Nicht-Ziel „Bezahlung“, FB-08 verworfen) siehe F-64.
> **Besondere Vorsicht:** Zahlungen (der Endpreis ist der Betrag, der später gezahlt wird) – im Protokoll markieren.

## Story
Als Hallenbetreiberin möchte ich beim Bestätigen einer Anfrage den Endpreis festlegen, damit die Gruppe den verbindlichen Betrag
bezahlt und nicht den unverbindlichen Richtpreis.

## Herkunft
Quelle: Annahme des Teams, nicht validiert. Entscheidung von Paulo (Team, SH4) am 2026-12-09: „Es wird nicht der Richtpreis bezahlt.“
Hintergrund: Der Richtpreis steht unter Vorbehalt („endgültiger Preis laut Angebot des Betreibers“, F-34, DR-5.4.1).
Stakeholder: SH4 Entwicklungsteam (Paulo); SH3 Betreiber nur als Annahme (FB-28, H-3b offen).
Begründung: Bezahlt werden darf nur ein Betrag, den die Betreiberin selbst festgelegt hat.

## Szenario
Tom fragt „Halle Demo (Testdaten)“ für 20:00–22:00 an, Richtpreis 50 €. Nora wählt „Bestätigen“; im Dialog steht „Endpreis (€)“
mit „50“ vorbelegt. Sie ändert auf „45“ und bestätigt. Tom sieht unter „Meine Anfragen“ „Endpreis 45 €“ und kann diesen Betrag
später bezahlen (F-64).

## Akzeptanzkriterien (funktional)
„Jetzt“ = 2026-12-10 12:00 (Berlin). Demo-Anfrage `demo-anfrage-tom`: 2026-12-11 20:00–22:00, `requested`, Richtpreis 5000 Cent.
**Bezahlen angeboten** heißt: Demo-Modus und `GET /api/stripe/status` liefert `enabled: true` (F-64). Nur dann gibt es das Feld Endpreis.
**Endpreis (Gesamtbetrag der Buchung):** ganze Zahl in Cent, **ohne eigenen Mindestbetrag und ohne eigene Obergrenze in SportMate**
(Entscheidung Paulo 2026-12-09). Zahlbar ist nur ein Endpreis > 0; 0 wird angenommen und heißt „nichts zu zahlen“ (F-64 AK11). Das
Eingabefeld kennt keine 50-Cent-Grenze; die Stripe-Grenzen gelten erst beim Bezahlen (F-64). Einzige
Grenze ist die technische Sicherheitsgrenze gegen Überlauf: `Number.MAX_SAFE_INTEGER` (9 007 199 254 740 991 Cent). Ob ein Betrag online
zahlbar ist (50 Cent bis Stripe-Höchstbetrag), prüft F-64 beim Bezahlen, nicht beim Festlegen.
- AK1 (Unit): Gegeben die Eingaben `"45"`, `"45,50"`, `"45.50"`, `"0"`, `"2500000"`. Wenn `parseEuroInput` aufgerufen wird, dann 4500, 4550, 4550, 0, 250 000 000. Gegeben `"45,555"`, `"-1"`, `""`, `"abc"`, `"1e3"`, dann `null`.
- AK2 (Unit, Randwerte): Gegeben Endpreis 0, 1 (1 Cent, keine eigene Mindestgrenze), 4500, 250 000 000 (2,5 Mio. €) und 9 007 199 254 740 991 (`Number.MAX_SAFE_INTEGER`). Wenn `findFinalPriceError` aufgerufen wird, dann jeweils `null`. Gegeben -1, 4500.5 oder `null` (Eingabe nicht lesbar), dann „Bitte einen Endpreis von 0 € oder mehr mit höchstens zwei Nachkommastellen angeben.“
- AK2a (Unit, Fehlerfall Überlauf): Gegeben 9 007 199 254 740 992 (`Number.MAX_SAFE_INTEGER + 1`) oder die Eingabe `"90071992547409.92"` in `parseEuroInput`. Dann liefert `parseEuroInput` `null` bzw. `findFinalPriceError` „Dieser Betrag ist zu groß.“; es wird nichts gespeichert und nichts wirft eine Ausnahme.
- AK3 (Unit): Gegeben `demo-anfrage-tom` und die Betreiberin der Halle. Wenn `confirmBooking(…, finalPriceCents: 4500)` aufgerufen wird, dann hat die Anfrage `status: "confirmed"` und `finalPriceCents: 4500`; `guidePriceCents` bleibt 5000.
- AK4 (Unit): Gegeben `confirmBooking` ohne Endpreis (Bezahlen nicht angeboten). Dann `finalPriceCents: null`, alles andere wie bisher (F-35 bleibt unverändert).
- AK5 (Unit, Fehlerfall): Gegeben `confirmBooking` mit Endpreis -1 bzw. 9 007 199 254 740 992. Dann `VenueError` mit der Meldung aus AK2 bzw. AK2a und die Anfrage bleibt `requested`.
- AK6 (Unit): Gegeben eine abgelehnte oder neue Anfrage. Dann ist `finalPriceCents` `null`.
- AK7 (Unit): Gegeben eine bestätigte Anfrage mit `finalPriceCents: 4500`. Wenn `describeFinalPrice` aufgerufen wird, dann „Endpreis 45 €“; mit `null` liefert es „Der Betreiber hat noch keinen Endpreis festgelegt.“
- AK8 (Integration): Gegeben `LocalVenueRepository`. Wenn Nora `decideRequest("demo-anfrage-tom", "confirm", 4500)` aufruft, dann liefern `listOperatorRequests` und Toms `listMyRequests` die Anfrage mit `finalPriceCents: 4500`. `decideRequest(…, "decline", 4500)` speichert keinen Endpreis.
- AK9 (Integration): Gegeben `SupabaseVenueRepository`. Wenn `decideRequest(id, "confirm", 4500)` aufgerufen wird, dann sendet es keinen Endpreis an `decide_booking_request` (RPC-Parameter unverändert), und gelesene Anfragen haben `finalPriceCents: null`. Keine Migration in dieser Story.
- AK10 (Unit): Gegeben die Demo-Buchung `demo-anfrage-lea` (bestätigt). Dann hat sie `finalPriceCents: 5000` (Demo-Daten, damit F-64 bis F-67 vorführbar sind).
- AK11 (Integration, Komponente): Gegeben Bezahlen angeboten, Nora, `demo-anfrage-tom`. Wenn sie „Bestätigen“ wählt, dann öffnet ein Dialog mit Feld „Endpreis (€)“, vorbelegt mit „50“; Eingabe „45“ und „Bestätigen“ ruft `decideRequest(…, "confirm", 4500)` auf. Eingabe „-5“ zeigt die Meldung aus AK2 am Feld und bestätigt nicht; Eingabe „2500000“ wird angenommen (Endpreis 2 500 000 €).
- AK12 (Integration, Komponente): Gegeben Bezahlen nicht angeboten (Stripe aus oder Supabase-Modus). Dann bestätigt „Bestätigen“ wie bisher ohne Feld Endpreis.
- AK13 (Integration, Komponente): Gegeben Bezahlen angeboten und Toms bestätigte Anfrage mit 4500. Dann zeigt „Meine Anfragen“ „Richtpreis 50 € · Endpreis 45 €“ und die Anfragekarte der Betreiberin „Endpreis 45 €“.
- AK14 (E2E): Gegeben Demo-Modus, Stripe-Status abgefangen (`enabled: true`). Wenn Nora Toms Anfrage mit Endpreis 45 bestätigt und danach zu Tom gewechselt wird, dann zeigt „Meine Anfragen“ bei Tom „Bestätigt – verbindlich gebucht“ und „Endpreis 45 €“.

## Qualitätsanforderungen
- Q1 (Bedienbarkeit): Feld mit sichtbarem Label, per Tastatur erreichbar, Meldung über `aria-describedby` (SM-R25).

## Randbedingungen
- Der Richtpreis (`guidePriceCents`) bleibt unverändert gespeichert (F-34 AK4, F-43 AK5).
- Supabase-Modus: Feld `finalPriceCents` bleibt `null`, **keine Migration in dieser Runde** (Entscheidung 2026-12-09); dort wird Bezahlen nicht angeboten.
- Ohne Stripe-Schlüssel verhält sich die App wie bisher (AK12).

## Nicht enthalten
- Endpreis nachträglich ändern, Endpreis im Supabase-Modus speichern, Preisverhandlung, Angebot vor dem Bestätigen.

## Entwurf
Betroffene Bausteine und Schnittstellen: Kernlogik `src/lib/venues` (`venue-model`, `booking-status`), `VenueRepository.decideRequest`
(Schnittstellenänderung, `docs/architecture.md` nachziehen), Betreiberbereich, „Meine Anfragen“. `parseEuroInput` und Grenzwerte
liegen in `src/lib/payments` (F-66 nutzt sie wieder).
Neue oder geänderte Dateien (Vorschlag):
- neu `src/lib/payments/payment-model.ts` (`paymentLimits` mit `minPayableCents: 50` und `maxPayableCents: 99_999_999`, beide „prüfen“ gegen die Stripe-Dokumentation, und `maxSafeCents: Number.MAX_SAFE_INTEGER`; keine Obergrenze für den Endpreis), `src/lib/payments/euro-input.ts`, `src/lib/payments/final-price.ts`
- geändert `src/lib/venues/venue-model.ts` (`BookingRequest.finalPriceCents: number | null`), `booking-status.ts`, `demo-bookings.ts`, `booking-creation.ts`
- geändert `src/lib/data/venue-repository.ts`, `local-venue-repository.ts`, `supabase-venue-repository.ts`, `booking-row-mapping.ts`
- geändert `src/components/venues/operator-request-card.tsx` (Dialog), `my-requests-view.tsx`

Öffentliche Funktionen:
- `parseEuroInput(text: string): number | null` – wirft nicht (AK1).
- `findFinalPriceError(cents: number | null): string | null` (AK2).
- `describeFinalPrice(cents: number | null): string` (AK7).
- `confirmBooking(request, venue, bookings, actorId, now, finalPriceCents?: number): BookingRequest` – Fehler wie bisher plus AK5.
- `VenueRepository.decideRequest(requestId: string, decision: BookingDecision, finalPriceCents?: number): Promise<OperatorRequestView>`.

Änderungen am Datenmodell: nur TypeScript-Typ; Datenbank unverändert (AK9).

## Oberfläche
- Bestätigen-Dialog (nur wenn Bezahlen angeboten): Feld „Endpreis (€)“, vorbelegt mit dem Richtpreis; lädt: „Bestätigen“ deaktiviert, `aria-busy`; Fehler: Feldmeldung bzw. bisherige Meldungen aus F-35 mit `role="alert"`; Erfolg: Toast wie bisher, Karte zeigt „Endpreis 45 €“.
- „Meine Anfragen“: Zeile zeigt den Endpreis neben dem Richtpreis, wenn gesetzt.

## Offene Fragen
Keine. O1 (Obergrenze Endpreis) geschlossen am 2026-12-09 (Paulo): keine fachliche Obergrenze, nur Überlaufschutz (AK2a).
`parseEuroInput` rechnet ohne Gleitkomma (Euro- und Centteil als ganze Zahlen), damit große Eingaben exakt bleiben.

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK11, AK13 | Demo-Modus, Vorschau mit `sk_test_…` | Nora bestätigt Toms Anfrage mit „45“ | Tom sieht „Endpreis 45 €“ | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit | `F-71 AK1: …` | `src/lib/payments/euro-input.test.ts` |
| AK2, AK2a, AK7 | Unit | `F-71 AKn: …` | `src/lib/payments/final-price.test.ts` |
| AK3–AK6, AK10 | Unit | `F-71 AKn: …` | `src/lib/venues/booking-decision.test.ts` |
| AK8 (zusätzlich AK5, AK10 am Repository) | Integration | `F-71 AK8: …` | `src/lib/data/local-booking-decisions.test.ts` |
| AK9 | Integration | `F-71 AK9: …` | `src/lib/data/supabase-venue-repository.test.ts` |
| AK11–AK13 | Integration | `F-71 AKn: …` | `src/components/venues/operator-cards.test.tsx` (Dialog über `OperatorRequests`, Anzeige über `BookingRequestRow` und `OperatorRequestCard`) |
| AK14 | E2E | `F-71 AK14: …` | `e2e/f-71-endpreis.spec.ts` |

## Änderungen
- 2026-12-09: Entscheidung Paulo: keine Obergrenze für den Endpreis; `finalPriceCentsMax` (100 000 Cent) entfernt; AK1, AK2, AK5, AK11 angepasst, AK2a (Überlauf) neu; O1 geschlossen.
