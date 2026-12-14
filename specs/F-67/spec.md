# F-67: Eigenen Anteil bezahlen und Stand „x von y bezahlt“

Epic: E-7 Hallen finden und anfragen (Vorschlag: Teilziel 7.5 „Hallenkosten bezahlen – abgetrennte Demo“) · Priorität: niedrig (Could) · Größe: M
Art: neu · Issue: offen
Status: freigegeben am 2026-12-09 von Paulo
Hängt ab von: F-71, F-64, F-65, F-66.

> Widerspruch zur Vision (Nicht-Ziel „Bezahlung, Kostenaufteilung in der Gruppe“, FB-08 verworfen) und Status „abgetrennte Demo“: siehe F-64.
> **Besondere Vorsicht:** Zahlungen – im Protokoll markieren.

## Story
Als teilnehmende Person eines Treffens mit aufgeteilten Hallenkosten möchte ich meinen Anteil sehen und per Stripe (Testmodus)
bezahlen, und als organisierende Person möchte ich sehen, wie viele schon bezahlt haben, damit niemand Geld einsammeln muss.

## Herkunft
Quelle: Annahme des Teams, nicht validiert. Wunsch von Paulo (Team, SH4) am 2026-12-09 für den Demo-Branch `stripe`.
Stakeholder: SH4 Entwicklungsteam (Paulo).
Begründung: Erst wenn Teilnehmende ihren Anteil selbst zahlen, hat die Aufteilung aus F-66 einen Nutzen.

## Szenario
Lea hat 50 € gleichmäßig auf Lea und Tom aufgeteilt (F-66). Tom öffnet „Meine Treffen“, sieht beim Treffen
„Dein Hallenanteil: 25 € offen“, öffnet das Treffen und wählt „Anteil bezahlen: 25 € (Testmodus)“. Nach der Rückkehr steht
„Dein Hallenanteil: bezahlt“. Lea sieht unter „Meine Anfragen“ bei der Buchung „1 von 2 bezahlt“.

## Akzeptanzkriterien (funktional)
Begriffe, „jetzt“ und Demo-Buchung wie in F-64. Aufteilung wie im Szenario (Demo-Treffen nur Lea und Tom, F-66 AK22): `lea 2500, tom 2500`, Plan „voll“, wenn nicht anders genannt.
- AK1 (Unit): Gegeben die Aufteilung und keine Zahlung. Wenn `summarizeShareProgress` aufgerufen wird, dann `{ paidCount: 0, totalCount: 2 }` und `describeShareProgress` liefert „0 von 2 bezahlt“.
- AK2 (Unit): Gegeben eine Zahlung von `tom` über 2500 Cent. Dann „1 von 2 bezahlt“. Gegeben Zahlungen beider (je 2500 Cent), dann „2 von 2 bezahlt“.
- AK3 (Unit, Randwert): Gegeben eigene Beträge `lea 5000, tom 0`. Dann zählt nur Lea: „0 von 1 bezahlt“; Tom hat `nothing_due`.
- AK4 (Unit, Anzahlung): Gegeben Plan „Anzahlung 20 %“ (App-Betrag je Person 500 Cent = 20 % von 2500, Rest je 2000 Cent) und eine Zahlung von `tom` über 500 Cent. Dann „1 von 2 bezahlt“, und Toms Anteil hat den Text „Anzahlung bezahlt: 5 € · Rest 20 € vor Ort“.
- AK5 (Unit): Gegeben die Aufteilung, Betrachter `tom`, keine Zahlung. Wenn `checkPaymentAllowed` aufgerufen wird, dann `{ allowed: true, amountCents: 2500 }`, und die Checkout-Anfrage trägt `payerId: "tom"`, `bookingId: "demo-anfrage-lea"`.
- AK6 (Unit, Fehlerfall: schon bezahlt): Gegeben eine Zahlung von `tom` über 2500 Cent. Dann für `tom` `allowed: false` mit „Dein Anteil ist bereits bezahlt.“; für `lea` weiter erlaubt mit 2500 Cent.
- AK7 (Unit, Fehlerfall): Gegeben Betrachterin `kim` ohne Anteil. Dann `allowed: false` mit „Für dich ist kein Anteil an dieser Halle eingetragen.“
- AK8 (Unit, Fehlerfall: nicht bestätigt): Gegeben die Buchung wurde storniert (`cancelled`). Dann für alle `allowed: false` mit „Diese Anfrage ist bereits abgeschlossen.“, und `describeShareStatus` liefert für offene Anteile „Buchung storniert – nichts zu zahlen“.
- AK9 (Unit, Fehlerfall: Session fremd): Gegeben Toms Checkout `cs_test_tom` und angemeldet ist Lea. Wenn die Rückkehr ausgewertet wird, dann „Diese Zahlung gehört zu einem anderen Konto.“ und Leas Anteil bleibt offen (wie F-64 AK18).
- AK10 (Unit, Fehlerfall: falscher Betrag): Gegeben die Prüfung liefert `paid: true` für `tom`, aber `amountCents: 1000` statt 2500. Dann „ablehnen“ mit „Der gezahlte Betrag passt nicht zu deinem Anteil.“ und nichts wird verbucht (wie F-64 AK20).
- AK11 (Integration, Komponente): Gegeben Zahlung eingeschaltet, Tom angemeldet, Toms Anteil offen. Dann zeigt die Karte des Treffens unter „Meine Treffen“ „Dein Hallenanteil: 25 € offen“, und die Detailansicht des Treffens zeigt den Knopf „Anteil bezahlen: 25 € (Testmodus)“ mit dem Hinweis „Testzahlung über Stripe – es wird kein echtes Geld abgebucht.“ Ohne Aufteilung oder bei ausgeschalteter Zahlung erscheint keins von beidem.
- AK12 (Integration, Komponente): Gegeben Lea und Toms Zahlung. Dann zeigt die Zeile der Buchung unter „Meine Anfragen“ „1 von 2 bezahlt“ und Leas eigenen Knopf „Anteil bezahlen: 25 € (Testmodus)“.
- AK13 (E2E): Gegeben Demo-Modus, Zahlung eingeschaltet, Aufteilung gespeichert (F-66 AK18), `/api/stripe/*` abgefangen (Prüfung liefert bezahlt 2500 Cent für `tom`). Wenn die Demoperson Tom angemeldet ist und ihren Anteil bezahlt, dann zeigt die Rückkehrseite „Bezahlt: 25 €“ mit Link „Zu meinen Treffen“, die Karte unter „Meine Treffen“ „Dein Hallenanteil: bezahlt“; nach Wechsel zu Lea zeigt „Meine Anfragen“ „1 von 2 bezahlt“.
- AK14 (E2E, Fehlerfall): Gegeben Tom hat bezahlt. Wenn Tom die Rückkehrseite mit derselben `session_id` erneut öffnet, dann bleibt es bei „1 von 2 bezahlt“ (keine doppelte Zählung, F-64 AK21).

## Qualitätsanforderungen
- Q1 (Datenschutz): Teilnehmende sehen nur ihren eigenen Anteil und den Gesamtstand nicht; die Zahl „x von y“ sieht nur die organisierende Person (Prüfung in AK11/AK12 über fehlenden Text „von 2 bezahlt“ in Toms Ansicht).
- Q2 (Bedienbarkeit): Knopf per Tastatur erreichbar mit sichtbarem Fokus (SM-R25); 360 px ohne horizontales Scrollen (NFR-3).

## Randbedingungen
- Bezahlen nutzt dieselben Routen und dieselbe Rückkehrseite wie F-64; keine neue Route.
- Der Betrag für Stripe kommt aus dem Browser (F-64 Randbedingung); bei der Rückkehr wird er gegen den Anteil geprüft (AK10).
- Nur Demo-Modus mit dauerhaftem Speicher (localStorage); im Supabase-Modus wird Bezahlen nicht angeboten (Entscheidung 2026-12-09).

## Nicht enthalten
- Liste „wer hat bezahlt“ für die organisierende Person (Offene Frage O1), Erinnerungen an Zahlende, Mahnungen.
- Zahlung für eine andere Person, Zahlung mehrerer Anteile auf einmal.
- Betreiberansicht (F-70); Supabase-Modus und Webhook (F-68, F-69 zurückgestellt).

## Entwurf
Betroffene Bausteine: Kernlogik `src/lib/payments`; „Meine Treffen“ (`components/my-events`), Treffen-Detail (`components/event/event-detail.tsx`),
„Meine Anfragen“; `PaymentRepository`, `CheckoutClient` (aus F-64).
Neue oder geänderte Dateien (Vorschlag):
- neu `src/lib/payments/share-progress.ts`; geändert `payment-rules.ts`, `checkout-return.ts`, `share-status.ts`, `payment-messages.ts`
- neu `src/components/payments/share-payment-panel.tsx`; geändert `components/my-events/…` (Karte), `components/event/event-detail.tsx`, `my-requests-view.tsx`, `checkout-return-view.tsx` (Rücklink je nach Rolle)

Öffentliche Funktionen:
- `summarizeShareProgress(shares: readonly PaymentShare[], payments: readonly PaymentRecord[], plan: PaymentPlan): { paidCount: number; totalCount: number }` – zählt nur Anteile > 0; „bezahlt“ heißt: Summe der Zahlungen der Person ≥ App-Betrag. Wirft nicht.
- `describeShareProgress(progress): string` – „x von y bezahlt“.
- `findViewerShare(shares: readonly PaymentShare[], viewerId: string): PaymentShare | null`.
- `checkPaymentAllowed` und `evaluateCheckoutReturn` berücksichtigen Anteile und erwarteten Betrag (AK5–AK10); `evaluateCheckoutReturn(result, viewerId, expectedCents)`.
- `PaymentRepository` ergänzt um `listPaymentsForBookings(bookingIds: readonly string[]): Promise<PaymentRecord[]>` (für „Meine Treffen“ ohne Einzelabfragen; Vorschlag).

Änderungen am Datenmodell: keine Datenbank.

## Oberfläche
- „Meine Treffen“-Karte: eine Textzeile zum Anteil (kein Knopf in der Karte, weil die Karte ein Link ist).
- Treffen-Detail: Bereich „Hallenkosten“ mit Anteil, Status und Knopf.
  - leer: kein Anteil → Bereich fehlt.
  - lädt: Platzhalter mit `aria-busy`.
  - Fehler: „Dein Anteil konnte nicht geladen werden.“ bzw. Zahlfehler aus F-64 mit `role="alert"`.
  - Erfolg: „Dein Hallenanteil: bezahlt“ bzw. Text mit Anzahlung (AK4).
- „Meine Anfragen“: Zeile der Buchung zeigt „x von y bezahlt“ (nur organisierende Person).

## Offene Fragen
Keine Blocker. Als Standard angenommen (Entscheidung 2026-12-09): organisierende Person sieht nur die Zahl, keine Namen; Knopf in der
Detailansicht des Treffens, Text auf der Karte; abweichender Betrag wird abgelehnt (AK10).
Nicht blockierend:
- O1: Hinweistext für Teilnehmende, die nach der Zahlung austreten oder deren Treffen abgesagt wird (Erstattung über das Stripe-Dashboard).

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK13 | Vorschau mit `sk_test_…`, Aufteilung Lea 25 € / Tom 25 € | Als Tom Anteil zahlen mit 4242 4242 4242 4242 | Stripe-Dashboard 25,00 € mit `payerId=tom`; Lea sieht „1 von 2 bezahlt“ | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1–AK4 (AK3/AK4: Zustand und Text zusätzlich über `describeShareStatus`) | Unit | `F-67 AKn: …` | `src/lib/payments/share-progress.test.ts` |
| AK5–AK7 | Unit | `F-67 AKn: …` | `src/lib/payments/payment-rules.test.ts` |
| AK8 (Text „Buchung storniert – nichts zu zahlen“) | Unit | `F-67 AK8: …` | `src/lib/payments/share-status.test.ts`; Sperre für alle in `payment-rules.test.ts` |
| AK9, AK10 (zusätzlich AK5 `payerId`) | Unit | `F-67 AKn: …` | `src/lib/payments/checkout-return.test.ts` |
| AK11, AK12, Q1 | Integration | `F-67 AKn: …` | `src/components/payments/share-payment-panel.test.tsx` (Karte über `MyEventsView`, Detail über `EventDetail`, Anfragen über `MyRequestsView`) |
| AK13, AK14 | E2E | `F-67 AKn: …` | `e2e/f-67-anteil-bezahlen.spec.ts` |

## Änderungen
- 2026-12-09: Nach Entscheidungen von Paulo: nur Demo-Modus, Bezug auf F-68/F-69 entfernt, Abhängigkeit F-71, Standards angenommen.
- 2026-12-09 (nach Freigabe, Auftrag Orchestrator): Querverweise korrigiert: AK9 → F-64 AK18 (statt AK16), AK14 → F-64 AK21 (statt AK18), AK10 verweist auf F-64 AK20 statt auf die nicht vorhandene Offene Frage O3. Inhalt der AK unverändert.
- 09.12.2026: Demo-Treffen nur Lea und Tom wegen Überschneidung mit F-53 AK5, Alex/Kim/Sam/Nora/Emi sind morgen 17–19 im Fußball.
  Geändert (alt → neu): Szenario und Grundannahme (`lea 1667, tom 1667, alex 1666` → `lea 2500, tom 2500`; 16,67 € → 25 €; „1 von 3“ → „1 von 2“);
  AK1 (totalCount 3 → 2); AK2 (1667 → 2500; „3 von 3“ → „2 von 2“); AK3 (`tom 0, alex 0` → `tom 0`); AK4 (333 Cent, „3,33 € · Rest 13,34 €“ →
  500 Cent, „5 € · Rest 20 €“; 20 % von 2500 = 500, Rest 2000); AK5 (1667 → 2500); AK6 (`alex` 1666 → `lea` 2500); AK9 (angemeldet Alex → Lea);
  AK10 (statt 1667 → statt 2500); AK11–AK14 (Beträge 25 €, „von 2“); Q1 („von 3“ → „von 2“); M1. Die Tests der geänderten AK werden angepasst, nicht gelöscht.
