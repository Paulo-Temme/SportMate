# F-35: Betreiber bestätigt oder lehnt ab, keine Doppelbestätigung

Epic: E-8 Bereich für Hallenbetreiber (bis 07.12.2026: E-8 Sportstätten-Buchungspilot) · Priorität: mittel (Should, vorher Won't) · Größe: L
Status: freigegeben am 07.12.2026 durch Orchestrator im Auftrag (menschliche Bestätigung offen)

## Story
Als Betreiber möchte ich Anfragen bestätigen oder ablehnen, damit nur von mir bestätigte Termine verbindlich sind.

## Herkunft
Quelle: DR-5.2.2, SM-R17 (Betreiberentscheidung), SM-R18 (Buchungskonflikte), SM-R19 (Anfrage zurückziehen), SM-R29 (bestätigte
Buchung stornieren), NFR-6, NFR-7; FB-24, FB-28; Teamentscheidung 07.12.2026 / Annahme (SIM-05 ist KI-Simulation, INT-03).
Annahme des Teams, nicht validiert: Kein realer Betreiber hat zugesagt (FB-28); die Betreiberin will keinen zweiten Kalender pflegen.
Bestätigung in der App mit Konto statt E-Mail-Link (ADR-0011); DR-5.3.1 bleibt Won't.
Stakeholder: Hallenbetreiber, Gruppenverantwortliche.
Begründung: Erst die Bestätigung macht eine Anfrage verbindlich (FB-24); eine Zeit darf nie doppelt vergeben werden (NFR-6).

## Szenario
Demo-Betreiberin Nora sieht im Betreiberbereich die Anfrage von Tom (morgen 20:00–22:00) und bestätigt sie. Kims Anfrage für
morgen 19:00–21:00 überschneidet sich mit Leas bestätigter Buchung 18:00–20:00; beim Bestätigen erscheint der Konflikthinweis,
Nora lehnt sie ab. Lea storniert später ihre Buchung; die Zeit ist im Kalender wieder frei.

## Akzeptanzkriterien (funktional)
Seit dem ID-Abgleich vom 07.12.2026 (ADR-0013) gelten die AKs aus `docs/backlog.md` (Gliederung vom 06.12.2026). Die
Umsetzung des Hallenpilots wurde vorher mit eigenen AKs gebaut; jede AK nennt unten, was davon umgesetzt ist und mit
welchen Werten getestet wird. Bisherige AKs → neue: AK1 → AK1, AK2 → AK2 (ohne Grund), AK3 → AK4, AK4 → AK7,
AK5 (Stornieren) → F-40 AK2, AK6 → AK5.
„Jetzt“ in Unit- und Integrationstests: 2026-12-07 10:00 (Berlin); Halle „Halle Demo (Testdaten)“ von `nora`.
- AK1 (Unit + Integration + E2E): Gegeben eine offene Anfrage für „Halle Demo Nord“, Fr 12.12.2026 18:00–20:00. Wenn die Betreiberin „Bestätigen“ wählt, dann hat die Anfrage den Status „Bestätigt“, und die Gruppenverantwortliche sieht „Bestätigt“ unter „Meine Anfragen“ (F-40). Umsetzung: erfüllt; getestet mit Toms Anfrage 2026-12-08 20:00–22:00 in „Halle Demo (Testdaten)“, Text „Bestätigt“ bei Nora und bei Tom (Wortlaut seit F-74).
- AK2 (Unit + E2E): Gegeben dieselbe offene Anfrage. Wenn die Betreiberin „Ablehnen“ wählt, dann hat die Anfrage den Status „Abgelehnt“. Umsetzung: erfüllt; einen Grund gibt es nicht (Teamentscheidung vom 26.12.2026 (Renat Schentler)).
- AK3: entfallen (Teamentscheidung vom 26.12.2026 (Renat Schentler)); betraf den Pflichtgrund beim Ablehnen.
- AK4 (Unit + Integration + E2E): Gegeben zwei offene Anfragen für „Halle Demo Nord“ am 12.12.2026, 18:00–20:00 und 19:00–21:00, und die erste ist bestätigt. Wenn die Betreiberin bei der zweiten „Bestätigen“ wählt, dann erscheint „In dieser Zeit ist die Halle bereits bestätigt vergeben.“ und die Anfrage bleibt „Angefragt“ (NFR-6). Umsetzung: erfüllt. Getestete Randwerte: 20:00–22:00 und 16:00–18:00 bestätigbar, 17:59–18:01 nicht; andere Halle und stornierte Buchung stören nicht (SM-R18).
- AK5 (manuell, Datenbank): Gegeben dieselben zwei Anfragen in zwei gleichzeitigen Sitzungen. Wenn beide gleichzeitig bestätigt werden, dann ist genau eine „Bestätigt“ und die andere bleibt „Angefragt“ mit Hinweis (NFR-6). Umsetzung: Zeilensperre in `decide_booking_request` und Exclusion-Constraint `booking_requests_no_double_confirmation` (ADR-0012); lokal belegt am 26.12.2026: 50 von 50 Runden mit zwei Verbindungen richtig, dazu M1 bestanden (`docs/testing/supabase-pruefung.md`). Einen automatischen Test im Repository gibt es nicht.
- AK6 (Komponente + E2E): Gegeben eine Anfrage, die die Gruppenverantwortliche inzwischen storniert hat (F-40 AK2). Wenn die Betreiberin ihren Bereich öffnet, dann steht die Anfrage als „Storniert“ dort und hat keine Schaltflächen zum Entscheiden. Umsetzung: erfüllt.
- AK7 (Unit, Ergänzung aus der Umsetzung): Gegeben eine Anfrage `requested`. Wenn Sam (nicht Betreiber der Halle) entscheiden will, dann erscheint „Nur der Betreiber dieser Halle darf Anfragen bestätigen oder ablehnen.“. Gegeben eine Anfrage `confirmed` oder `declined`: erneutes Bestätigen/Ablehnen ergibt „Diese Anfrage wurde bereits entschieden.“. Gegeben eine Anfrage, deren Beginn vorbei ist: Bestätigen ergibt „Der Termin hat bereits begonnen.“

## Qualitätsanforderungen
- Q1 (NFR-6): Eine Hallenzeit hat nie zwei überlappende Buchungen mit Status `confirmed` – geprüft in Kernlogik (AK4), RPC (Sperre auf `venues`) und Constraint (AK5).
- Q2 (NFR-7): Der Betreiberbereich zeigt je Anfrage nur Name und Kontakt der verantwortlichen Person, Gruppengröße, Sportart, Zeit, Richtpreis, Status.

## Randbedingungen
- Entscheidung nur durch das Konto mit `venues.operator_id`; Rolle „Betreiber“ allein genügt nicht (ADR-0012).

## Nicht enthalten
- Benachrichtigung per E-Mail/Push, Gegenangebot mit eigenem Preis, Stornierung durch den Betreiber nach Bestätigung, Gebühren.

## Entwurf
Neue Dateien: `src/lib/venues/booking-status.ts` (Übergänge), `booking-conflict.ts`.
Öffentliche Funktionen:
- `doTimesOverlap(first: TimeSpan, second: TimeSpan): boolean` – halboffene Intervalle.
- `findConfirmedConflict(candidate: BookingRequest, bookings: readonly BookingRequest[]): BookingRequest | undefined`.
- `confirmBooking(request, venue, bookings, actorId, now): BookingRequest`, `declineBooking(request, venue, actorId, now): BookingRequest`,
  `cancelBooking(request, actorId, now): BookingRequest` – werfen `VenueError` mit Meldungen aus `bookingMessages`.
- `VenueRepository.listOperatorRequests()`, `decideRequest(id, 'confirm' | 'decline')`, `cancelRequest(id)`.
Änderungen am Datenmodell: Exclusion-Constraint, RPCs `decide_booking_request`, `cancel_booking_request`. **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig.**

## Oberfläche
- Betreiberbereich, Abschnitt „Anfragen“: offene zuerst; je Anfrage Halle, Termin, Sportart, Personen, verantwortliche Person, Kontakt, Richtpreis, Status; Knöpfe „Bestätigen“ und „Ablehnen“ (nur bei „Angefragt“). Fehler als Meldung (Toast), Erfolg: Status ändert sich sofort. Leer: „Keine Anfragen“.
- „Meine Anfragen“: Knopf „Stornieren“ bei „Angefragt“/„Bestätigt“ vor Beginn, mit Bestätigungsdialog „Anfrage stornieren?“.

## Offene Fragen
- Soll der Betreiber eine bestätigte Buchung selbst stornieren können? (nicht enthalten)

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK5 | Testdatenbank mit Migration 0003, Halle mit zwei überlappenden Anfragen `requested` | SQL-Editor: `update public.booking_requests set status='confirmed' where id = '<A>';` dann dasselbe für `<B>` | erste Anweisung erfolgreich, zweite: `conflicting key value violates exclusion constraint "booking_requests_no_double_confirmation"` | 26.12.2026, lokale Testdatenbank: bestanden; Live-Datenbank offen |
| M2 | AK4 | Supabase-Modus, Betreiberkonto mit Halle, zwei überlappende Anfragen | im Betreiberbereich beide nacheinander bestätigen | zweite: „In dieser Zeit ist die Halle bereits bestätigt vergeben.“ | 26.12.2026: Datenbankteil lokal bestanden; Oberfläche im Supabase-Modus offen |
| M3 | AK7 | Supabase-Modus, fremdes Konto | `rpc('decide_booking_request', { p_request_id, p_decision: 'confirm' })` | Fehler `NOT_VENUE_OPERATOR` | 26.12.2026, lokale Testdatenbank: bestanden; Live-Datenbank offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit, Integration, E2E | `F-35 AK1: …` (Übergang, Demodaten, Supabase `decide_booking_request`, Ablauf über die Dienste, E2E Bestätigen) | `src/lib/venues/booking-decision.test.ts`, `src/lib/data/local-booking-decisions.test.ts`, `supabase-venue-repository.test.ts`, `tests/integration/local-venue-flow.int.test.ts`, `e2e/f-35-betreiber-entscheidet.spec.ts` |
| AK2 | Unit, E2E | `F-35 AK2: …ablehnen` (ohne Grund) | `booking-decision.test.ts`, `local-booking-decisions.test.ts`, `e2e/f-35-betreiber-entscheidet.spec.ts` |
| AK3 | – | entfallen | – |
| AK4 | Unit, E2E | `F-35 AK4: …` (Überlappung halboffen, Randwerte, andere Halle/storniert, Konflikt) | `src/lib/venues/booking-conflict.test.ts`, `booking-decision.test.ts`, `local-booking-decisions.test.ts`, `supabase-venue-repository.test.ts`, `e2e/f-35-betreiber-entscheidet.spec.ts` |
| AK5 | manuell | M1 und Lauf mit zwei Verbindungen (`docs/testing/supabase-pruefung.md`) | – |
| AK6 | Komponente, E2E | `F-35 AK6: …` (Status „Storniert“, keine Schaltflächen) | `src/components/venues/operator-cards.test.tsx`, `e2e/f-35-betreiber-entscheidet.spec.ts` |
| AK7 | Unit | `F-35 AK7: …` (fremde Person, bereits entschieden, begonnen, unbekannt, Gast) | `booking-decision.test.ts`, `local-booking-decisions.test.ts`, `supabase-venue-repository.test.ts` |

Stornieren durch die anfragende Person (bisher AK5) steht jetzt in `specs/F-40/spec.md` (F-40 AK2 und AK3).

Hinweis tester: AK4 „Integration“ wird gegen den Demo-Modus geprüft (lokales Repository); gegen eine Datenbank nur manuell (M1, M2).

## Änderungen
- 07.12.2026 (planner): Akzeptanzkriterien neu formuliert (vorher „erst bei Aufnahme“), Orientierung NFR-6, SM-R17–20, SM-R29.
- 07.12.2026 (ID-Abgleich, ADR-0013): AKs der Gliederung vom 06.12.2026 übernommen, Umsetzungsstand je AK vermerkt, Testnamen umbenannt (AK3 → AK4, AK4 → AK7, AK5 → F-40 AK2, AK6 → AK5).
- 26.12.2026 (Teamentscheidung vom 26.12.2026 (Renat Schentler)): kein Ablehnungsgrund (AK2, AK3 entfällt); AK4 und AK6 an das Verhalten der App angeglichen; Ergebnisse der lokalen Datenbankprüfung eingetragen. Kein neuer Code.
