# F-65: Voll bezahlen oder Anzahlung n % wählen

Epic: E-7 Hallen finden und anfragen (Vorschlag: Teilziel 7.5 „Hallenkosten bezahlen – abgetrennte Demo“) · Priorität: niedrig (Could) · Größe: S
Art: neu · Issue: offen
Status: freigegeben am 2026-12-09 von Paulo
Hängt ab von: F-71, F-64.

> Widerspruch zur Vision (Nicht-Ziel „Bezahlung“, FB-08 verworfen) und Status „abgetrennte Demo“: siehe F-64.
> **Besondere Vorsicht:** Zahlungen – im Protokoll markieren.

## Story
Als organisierende Person einer bestätigten Hallenbuchung möchte ich einmal festlegen, ob in der App der volle Betrag oder nur
eine Anzahlung von n % gezahlt wird, damit der Rest wie gewohnt vor Ort bezahlt werden kann.

## Herkunft
Quelle: Annahme des Teams, nicht validiert. Wunsch von Paulo (Team, SH4) am 2026-12-09 für den Demo-Branch `stripe`.
Stakeholder: SH4 Entwicklungsteam (Paulo).
Begründung: Das Team will zeigen, dass eine Buchung mit Anzahlung gesichert werden kann, ohne den ganzen Betrag vorab zu verlangen.

## Szenario
Lea hat die bestätigte Buchung „Halle Demo (Testdaten)“ mit Endpreis 50 € (F-71). Unter „Meine Anfragen“ wählt sie „Anzahlung“ mit 20 % und
speichert. Der Knopf heißt jetzt „Anzahlung bezahlen: 10 € (Testmodus)“, darunter „Rest 40 € vor Ort“. Nach der Zahlung steht
„Anzahlung bezahlt: 10 € · Rest 40 € vor Ort“; die Zahlungsart lässt sich nicht mehr ändern.

## Akzeptanzkriterien (funktional)
Begriffe, „jetzt“ und Demo-Buchung wie in F-64. Rundung: kaufmännisch auf ganze Cent (wie `calculateGuidePriceCents`).
- AK1 (Unit): Gegeben ein Anteil von 5000 Cent und der Plan „voll“. Wenn `calculateAppAmount` aufgerufen wird, dann ist das Ergebnis `{ appCents: 5000, onSiteCents: 0 }`.
- AK2 (Unit): Gegeben 5000 Cent und „Anzahlung 20 %“. Dann `{ appCents: 1000, onSiteCents: 4000 }`. Gegeben 3334 Cent und 20 %, dann `{ appCents: 667, onSiteCents: 2667 }` (666,8 gerundet). Gegeben 3333 Cent und 50 %, dann `{ appCents: 1667, onSiteCents: 1666 }` (1666,5 aufgerundet).
- AK3 (Unit, Randwerte): Gegeben die Eingabe Prozent 1 und 99, dann gültig. Gegeben 0, 100, 20.5, -5 oder leer, dann `findPaymentPlanError` liefert „Bitte eine Anzahlung zwischen 1 und 99 % angeben.“ (Spanne siehe Offene Frage O1).
- AK4 (Unit, Fehlerfall, Stripe-Grenze): Gegeben ein Anteil von 4000 Cent und 1 % (App-Betrag 40 Cent). Dann liefert `findPaymentPlanError` „Die Anzahlung liegt unter 0,50 € und lässt sich nicht online bezahlen.“ (technische Grenze von Stripe, F-64; keine eigene Grenze von SportMate); bei 2 % (80 Cent) kein Fehler.
- AK4a (Unit, große Beträge ohne Überlauf): Gegeben ein Anteil von 9 007 199 254 740 991 Cent (`Number.MAX_SAFE_INTEGER`) und 20 %. Dann `{ appCents: 1 801 439 850 948 198, onSiteCents: 7 205 759 403 792 793 }`; beide Werte sind ganze Zahlen und ergeben zusammen genau den Anteil. Gegeben 250 000 000 Cent und 20 %, dann `{ appCents: 50 000 000, onSiteCents: 200 000 000 }`. Rechenweg ohne Produkt `Anteil × Prozent` (Überlauf): `Anteil = 100·q + r`, `App-Betrag = q·Prozent + kaufmännisch gerundet(r·Prozent / 100)`.
- AK5 (Unit, Fehlerfall): Gegeben zur Buchung gibt es schon eine Zahlung. Wenn der Plan geändert werden soll, dann liefert `checkPaymentPlanChange` „Die Zahlungsart lässt sich nach der ersten Zahlung nicht mehr ändern.“
- AK6 (Unit, Fehlerfall): Gegeben Betrachter `tom` ist nicht die anfragende Person von `demo-anfrage-lea`. Dann liefert `checkPaymentPlanChange` „Nur die organisierende Person legt die Zahlungsart fest.“
- AK7 (Unit): Gegeben Plan „Anzahlung 20 %“, Anteil 5000 Cent und eine verbuchte Zahlung über 1000 Cent. Dann liefert `describeShareStatus` den Zustand `deposit_paid` mit Text „Anzahlung bezahlt: 10 € · Rest 40 € vor Ort“, und `checkPaymentAllowed` liefert „Diese Buchung ist bereits bezahlt.“ (der App-Betrag ist erledigt). Ohne Zahlung: Zustand `open`, Text „Offen: Anzahlung 10 € · Rest 40 € vor Ort“. Plan „voll“ mit 5000 Cent bezahlt: Zustand `paid`, Text „Bezahlt: 50 €“.
- AK8 (Unit): Gegeben Plan „Anzahlung 20 %“ und Anteil 5000 Cent. Dann ist der Betrag für `POST /api/stripe/checkout` 1000 Cent (`checkPaymentAllowed` liefert `amountCents: 1000`).
- AK9 (Integration): Gegeben `LocalPaymentRepository`. Wenn `savePaymentPlan("demo-anfrage-lea", { mode: "deposit", depositPercent: 20 })` gespeichert und die Dienste neu gebaut werden, dann liefert `getPaymentPlan("demo-anfrage-lea")` denselben Plan. Ohne gespeicherten Plan liefert es `{ mode: "full" }`.
- AK10 (Integration, Komponente): Gegeben Zahlung eingeschaltet, Lea, `demo-anfrage-lea` ohne Zahlung. Dann zeigt die Zeile die Auswahl „Voller Betrag“ (vorgewählt) und „Anzahlung“ mit Zahlenfeld „Prozent“; nach Wahl „Anzahlung“, Eingabe 20 und „Speichern“ heißt der Knopf „Anzahlung bezahlen: 10 € (Testmodus)“ mit „Rest 40 € vor Ort“. Eingabe 100 zeigt am Feld die Meldung aus AK3 und speichert nicht.
- AK11 (Integration, Komponente): Gegeben eine Zahlung zur Buchung. Dann ist die Auswahl nicht mehr bedienbar und zeigt „Zahlungsart: Anzahlung 20 %“ als Text.
- AK12 (E2E): Gegeben Demo-Modus, Zahlung eingeschaltet, `/api/stripe/*` abgefangen (Prüfung liefert bezahlt 1000 Cent für `lea`). Wenn Lea Anzahlung 20 % speichert und bezahlt, dann zeigt „Meine Anfragen“ „Anzahlung bezahlt: 10 € · Rest 40 € vor Ort“; der abgefangene Checkout-Aufruf enthielt `amountCents: 1000`.

## Qualitätsanforderungen
- Q1 (Bedienbarkeit): Auswahl und Prozentfeld per Tastatur bedienbar, Feldmeldung über `aria-describedby` mit dem Feld verbunden (SM-R25).

## Randbedingungen
- Der Plan gilt für jeden Anteil der Buchung (F-66, F-67) und wird genau einmal je Buchung gespeichert.
- Der Rest vor Ort wird in der App weder gezahlt noch als bezahlt markiert.
- Nur Demo-Modus; der Plan liegt im dauerhaften Speicher (localStorage). Im Supabase-Modus wird Bezahlen nicht angeboten (Entscheidung 2026-12-09, F-64).
- Grundlage ist der Endpreis der Buchung (F-71), nicht der Richtpreis.

## Nicht enthalten
- Zahlung des Rests in der App, Erinnerung an den Rest, Bestätigung „Rest vor Ort erhalten“ durch den Betreiber.
- Feste Euro-Anzahlung statt Prozent.

## Entwurf
Betroffene Bausteine: Kernlogik `src/lib/payments`, `PaymentRepository` (lokal), „Meine Anfragen“. Keine neue Schnittstelle nach außen;
ADR-0015 aus F-64 deckt die Story.
Neue oder geänderte Dateien (Vorschlag):
- neu `src/lib/payments/payment-plan.ts`, `src/lib/payments/share-status.ts`; geändert `payment-model.ts`, `payment-messages.ts`, `payment-rules.ts`
- geändert `src/lib/data/payment-repository.ts`, `local-payment-repository.ts`
- neu `src/components/payments/payment-plan-choice.tsx`; geändert `pay-booking-button.tsx`

Öffentliche Funktionen:
- `type PaymentPlan = { mode: 'full' } | { mode: 'deposit'; depositPercent: number }`
- `calculateAppAmount(shareCents: number, plan: PaymentPlan): { appCents: number; onSiteCents: number }` – wirft nicht; Eingaben sind geprüft.
- `findPaymentPlanError(plan: PaymentPlan, shareCents: readonly number[]): string | null` – erste Meldung oder `null` (AK3, AK4; alle Anteile > 0 müssen ≥ 50 Cent App-Betrag haben).
- `checkPaymentPlanChange(input: { booking: BookingRequest; payments: readonly PaymentRecord[]; viewerId: string }): string | null` (AK5, AK6).
- `describeShareStatus(input: { shareCents: number; plan: PaymentPlan; paidCents: number }): { state: 'open' | 'deposit_paid' | 'paid' | 'nothing_due'; text: string }` (AK7).
- `checkPaymentAllowed` erhält zusätzlich `plan: PaymentPlan` (Standard `{ mode: 'full' }`).
- `PaymentRepository` ergänzt um `getPaymentPlan(bookingId: string): Promise<PaymentPlan>` und `savePaymentPlan(bookingId: string, plan: PaymentPlan): Promise<PaymentPlan>` (Fehler: `PaymentError` mit den Meldungen aus AK3–AK6).

Änderungen am Datenmodell: keine Datenbank; Demo-Modus speichert den Plan im dauerhaften Speicher (Entscheidung 2026-12-09).

## Oberfläche
- leer: kein Plan gespeichert → „Voller Betrag“ vorgewählt.
- lädt: beim Speichern Knopf „Speichern“ deaktiviert, `aria-busy`.
- Fehler: Feldmeldung (AK3, AK4) bzw. `role="alert"` (AK5, AK6).
- Erfolg: Knopf zeigt den App-Betrag, Text „Rest … vor Ort“; nach Zahlung nur noch Text (AK11).

## Offene Fragen
Nicht blockierend; der Entwurf nimmt den Standard an (Entscheidung 2026-12-09: Empfehlungen gelten):
- O1: Prozentwerte: jede ganze Zahl 1–99 (Standard) statt fester Stufen.
- O2: Rundung der Anzahlung kaufmännisch (Standard).
- O3: Der Plan gilt auch ohne Aufteilung (F-66) für den ganzen Endpreis der anfragenden Person (Standard).

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK12 | Vorschau mit `sk_test_…` | Lea: Anzahlung 20 %, bezahlen mit 4242 4242 4242 4242 | Stripe-Dashboard: 10,00 €; App: „Anzahlung bezahlt: 10 € · Rest 40 € vor Ort“ | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1–AK4, AK4a | Unit | `F-65 AKn: …` | `src/lib/payments/payment-plan.test.ts` |
| AK5, AK6 | Unit | `F-65 AKn: …` | `src/lib/payments/payment-plan.test.ts` (ein Import von `payment-plan` in `payment-rules.test.ts` ließe die F-64-Tests am Importfehler scheitern) |
| AK7 (Anrechnung, `checkPaymentAllowed`), AK8 | Unit | `F-65 AKn: …` | `src/lib/payments/payment-rules.test.ts` |
| AK7 | Unit | `F-65 AK7: …` | `src/lib/payments/share-status.test.ts` |
| AK9 (und AK5 am Repository) | Integration | `F-65 AKn: …` | `src/lib/data/local-payment-repository.test.ts` |
| AK10, AK11 | Integration | `F-65 AKn: …` | `src/components/payments/payment-plan-choice.test.tsx` (über `MyRequestsView`) |
| AK12 | E2E | `F-65 AK12: …` | `e2e/f-65-anzahlung.spec.ts` |

## Änderungen
- 2026-12-09: Nach Entscheidungen von Paulo: Grundlage Endpreis (F-71), nur Demo-Modus, Bezug auf F-68 entfernt, offene Fragen als Standard angenommen.
- 2026-12-09: AK4 als Stripe-Grenze formuliert, AK4a (große Beträge, kein Überlauf) neu; freigegeben von Paulo.
