# F-34: Preis und Stornobedingungen vor dem Absenden

Epic: E-8 Sportstätten-Buchungspilot · Priorität: mittel (Should) · Größe: S
Status: freigegeben am 07.12.2026 durch Orchestrator im Auftrag (menschliche Bestätigung offen)

## Story
Als Gruppenverantwortlicher möchte ich Preis und Stornobedingungen vor dem Absenden sehen, damit es später keine Überraschung gibt.

## Herkunft
Quelle: DR-5.4.1, DR-5.4.2, SM-R15; FB-27 („Gesamtpreis und Stornobedingungen müssen vor dem Absenden der Anfrage sichtbar sein.“), FB-39; Teamentscheidung 07.12.2026.
Stakeholder: Gruppenverantwortliche, Hallenbetreiberin (INT-03).
Begründung: Ohne Preis und Bedingungen vorab entstehen nach der Bestätigung Streit und Absagen.

## Szenario
Lea wählt in „Halle Demo (Testdaten)“ (25 € pro Stunde) 18:00–20:00. Vor dem Knopf steht „Richtpreis 50 € – endgültiger Preis
laut Angebot des Betreibers“. Sie liest Hallenregeln und Stornobedingungen, setzt das Häkchen und sendet.

## Akzeptanzkriterien (funktional)
- AK1 (Unit + E2E): Gegeben Richtpreis 2500 Cent pro Stunde. Wenn die Anfrage 18:00–20:00 vorbereitet wird, dann steht vor dem Absenden „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“. Randwerte (Unit): 18:00–19:30 ergibt „Richtpreis 37,50 €…“; 2999 Cent pro Stunde für 20 Minuten ergibt 1000 Cent (999,67 kaufmännisch gerundet) „Richtpreis 10 €…“; Richtpreis 0 ergibt „Richtpreis 0 € – …“; Ende vor Beginn ergibt 0 Cent. `describeHourlyPrice(2500)` ergibt „Richtpreis 25 € pro Stunde“.
- AK2 (Unit + E2E): Gegeben hinterlegte Stornobedingungen. Wenn „Anfrage senden“ ohne bestätigtes Häkchen „Hallenregeln und Stornobedingungen gelesen“ gewählt wird, dann erscheint „Bitte bestätige, dass du Hallenregeln und Stornobedingungen gelesen hast.“, das Häkchen ist mit `aria-invalid="true"` markiert und es wird nichts gesendet (`listMyRequests` unverändert).
- AK3 (E2E): Gegeben die Hallen-Seite der Testhalle. Wenn sie angezeigt wird, dann stehen Stornobedingungen und Hallenregeln der Halle wörtlich oberhalb des Knopfs „Anfrage senden“.
- AK4 (Integration): Gegeben eine gesendete Anfrage 18:00–20:00. Dann ist ihr `guidePriceCents` 5000 (der beim Absenden gezeigte Wert wird gespeichert).

## Qualitätsanforderungen
- Q1: Der Preistext und die Bedingungen sind ohne Scrollen über dem Knopf „Anfrage senden“ angeordnet (Reihenfolge im DOM: Bedingungen, Häkchen, Richtpreis, Knopf).

## Randbedingungen
- Der Richtpreis ist unverbindlich (DR-5.4.1); endgültiger Preis kommt vom Betreiber. Keine Zahlung in der App.

## Nicht enthalten
- Online-Zahlung, Rechnungen, Rabatte, Preise je Wochentag.

## Entwurf
Neue Datei: `src/lib/venues/booking-price.ts`.
Öffentliche Funktionen:
- `calculateGuidePriceCents(pricePerHourCents: number, startsAt: string, endsAt: string): number` – Richtpreis × Dauer, kaufmännisch auf Cent gerundet; 0 bei ungültiger Dauer.
- `formatEuro(cents: number): string` – „50 €“, „37,50 €“.
- `describeGuidePrice(cents: number): string`, `describeHourlyPrice(pricePerHourCents: number): string`.
- Prüfung des Häkchens in `findBookingInputError` (Feld `rulesAccepted`, Meldung siehe AK2).
Änderungen am Datenmodell: `booking_requests.guide_price_cents`, `rules_accepted_at` (Teil der Migration 0003). **Besondere Vorsicht: Schema – menschliches Review nötig.**

## Oberfläche
Im Anfrageformular: Kasten „Hallenregeln“ und „Stornobedingungen“, darunter Häkchen, darunter Richtpreis (aktualisiert sich bei Zeitänderung), darunter der Knopf.

## Offene Fragen
- keine

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK2 | Supabase-Modus, Migration 0003 | `rpc('request_booking', { …, p_rules_accepted: false })` | Fehler `RULES_NOT_ACCEPTED`, keine Zeile | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit, E2E | `F-34 AK1: …` (50 €, 37,50 €, Rundung, 0 €, je Stunde) | `src/lib/venues/booking-price.test.ts`, `e2e/f-33-hallenanfrage.spec.ts` |
| AK2 | Unit, E2E | `F-34 AK2: ohne Häkchen …` | `src/lib/venues/booking-validation.test.ts`, `src/lib/data/local-booking-requests.test.ts`, `booking-row-mapping.test.ts`, `supabase-venue-repository.test.ts`, `e2e/f-33-hallenanfrage.spec.ts` |
| AK3 | E2E | `F-34 AK3: Stornobedingungen und Hallenregeln stehen über dem Knopf …` | `e2e/f-33-hallenanfrage.spec.ts` |
| AK4 | Unit | `F-34 AK4: …gespeichert` | `src/lib/venues/booking-request.test.ts`, `src/lib/data/local-booking-requests.test.ts` |

Hinweis tester: AK4 auf Unit-Ebene über das lokale Repository (statt Integration), Supabase serverseitig manuell (M1 F-33).

## Änderungen
- 07.12.2026 (planner): AK3 und AK4 ergänzt (Bedingungen sichtbar, gespeicherter Richtpreis).
