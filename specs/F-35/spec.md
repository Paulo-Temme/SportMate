# F-35: Betreiber bestätigt oder lehnt ab, keine Doppelbestätigung

Epic: E-8 Sportstätten-Buchungspilot · Priorität: mittel (Should, vorher Won't) · Größe: L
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
„Jetzt“ in Unit- und Integrationstests: 2026-12-07 10:00 (Berlin); Halle „Halle Demo (Testdaten)“ von `nora`.
- AK1 (Unit + Integration + E2E): Gegeben eine Anfrage `requested` von Tom für 2026-12-08 20:00–22:00. Wenn Nora „Bestätigen“ wählt, dann ist der Status `confirmed`, Nora sieht „Bestätigt – verbindlich gebucht“, und Tom sieht unter „Meine Anfragen“ dieselbe Anfrage als „Bestätigt – verbindlich gebucht“.
- AK2 (Unit + E2E): Gegeben eine Anfrage `requested`. Wenn Nora „Ablehnen“ wählt, dann ist der Status `declined` und angezeigt wird „Abgelehnt“.
- AK3 (Unit + Integration + E2E): Gegeben eine bestätigte Buchung 2026-12-08 18:00–20:00. Wenn eine Anfrage 19:00–21:00 bestätigt werden soll, dann erscheint „In dieser Zeit ist die Halle bereits bestätigt vergeben.“ und sie bleibt `requested`. Randwerte: 20:00–22:00 (beginnt genau zum Ende) und 16:00–18:00 lassen sich bestätigen; 17:59–18:01 nicht; eine bestätigte Buchung einer anderen Halle zur selben Zeit stört nicht; eine stornierte Buchung zur selben Zeit stört nicht (NFR-6, SM-R18).
- AK4 (Unit): Gegeben eine Anfrage `requested`. Wenn Sam (nicht Betreiber der Halle) entscheiden will, dann erscheint „Nur der Betreiber dieser Halle darf Anfragen bestätigen oder ablehnen.“. Gegeben eine Anfrage `confirmed` oder `declined`: erneutes Bestätigen/Ablehnen ergibt „Diese Anfrage wurde bereits entschieden.“. Gegeben eine Anfrage, deren Beginn vorbei ist: Bestätigen ergibt „Der Termin hat bereits begonnen.“
- AK5 (Unit + Integration + E2E): Gegeben Leas Anfrage `requested` oder `confirmed` mit Beginn in der Zukunft. Wenn Lea „Stornieren“ bestätigt, dann ist der Status `cancelled` („Storniert“) und eine überlappende Anfrage lässt sich danach bestätigen. Fehler: Tom storniert Leas Anfrage → „Nur die anfragende Person darf die Anfrage stornieren.“; bereits `declined`/`cancelled` → „Diese Anfrage ist bereits abgeschlossen.“; Beginn vorbei → „Der Termin hat bereits begonnen.“ (SM-R19, SM-R29)
- AK6 (manuell, Datenbank): Gegeben zwei überlappende Anfragen derselben Halle mit Status `requested`. Wenn beide per direktem SQL (`update … set status = 'confirmed'`) als Datenbank-Owner bestätigt werden, dann lehnt die zweite Anweisung mit `exclusion_violation` (Constraint `booking_requests_no_double_confirmation`) ab.

## Qualitätsanforderungen
- Q1 (NFR-6): Eine Hallenzeit hat nie zwei überlappende Buchungen mit Status `confirmed` – geprüft in Kernlogik (AK3), RPC (Sperre auf `venues`) und Constraint (AK6).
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
| M1 | AK6 | Testdatenbank mit Migration 0003, Halle mit zwei überlappenden Anfragen `requested` | SQL-Editor: `update public.booking_requests set status='confirmed' where id = '<A>';` dann dasselbe für `<B>` | erste Anweisung erfolgreich, zweite: `conflicting key value violates exclusion constraint "booking_requests_no_double_confirmation"` | offen |
| M2 | AK3 | Supabase-Modus, Betreiberkonto mit Halle, zwei überlappende Anfragen | im Betreiberbereich beide nacheinander bestätigen | zweite: „In dieser Zeit ist die Halle bereits bestätigt vergeben.“ | offen |
| M3 | AK4 | Supabase-Modus, fremdes Konto | `rpc('decide_booking_request', { p_request_id, p_decision: 'confirm' })` | Fehler `NOT_VENUE_OPERATOR` | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit, Integration, E2E | `F-35 AK1: …` (Übergang, Demodaten, Supabase `decide_booking_request`, Ablauf über die Dienste, E2E Bestätigen) | `src/lib/venues/booking-decision.test.ts`, `src/lib/data/local-booking-decisions.test.ts`, `supabase-venue-repository.test.ts`, `tests/integration/local-venue-flow.int.test.ts`, `e2e/f-35-betreiber-entscheidet.spec.ts` |
| AK2 | Unit, E2E | `F-35 AK2: …ablehnen` | `booking-decision.test.ts`, `local-booking-decisions.test.ts`, `e2e/f-35-betreiber-entscheidet.spec.ts` |
| AK3 | Unit, E2E | `F-35 AK3: …` (Überlappung halboffen, Randwerte, andere Halle/storniert, Konflikt) | `src/lib/venues/booking-conflict.test.ts`, `booking-decision.test.ts`, `local-booking-decisions.test.ts`, `supabase-venue-repository.test.ts`, `e2e/f-35-betreiber-entscheidet.spec.ts` |
| AK4 | Unit | `F-35 AK4: …` (fremde Person, bereits entschieden, begonnen, unbekannt, Gast) | `booking-decision.test.ts`, `local-booking-decisions.test.ts`, `supabase-venue-repository.test.ts` |
| AK5 | Unit, Integration, E2E | `F-35 AK5: …` (Stornieren, danach bestätigbar, Fehlerfälle) | `booking-decision.test.ts`, `local-booking-decisions.test.ts`, `supabase-venue-repository.test.ts`, `tests/integration/local-venue-flow.int.test.ts`, `e2e/f-35-betreiber-entscheidet.spec.ts` |
| AK6 | manuell | M1 (SQL-Editor, Exclusion-Constraint) | – |

Hinweis tester: AK3 „Integration“ wird gegen den Demo-Modus geprüft (lokales Repository); gegen die echte Datenbank nur manuell (M1, M2), weil Migration 0003 noch nicht angewendet ist.

## Änderungen
- 07.12.2026 (planner): Akzeptanzkriterien neu formuliert (vorher „erst bei Aufnahme“), Orientierung NFR-6, SM-R17–20, SM-R29.
