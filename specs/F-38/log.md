# Protokoll F-38

Freigaben in diesem Epic: Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen
(der Mensch hat autonomes Arbeiten erlaubt; Teamentscheidung „ganzer Pilot + Extras“ vom 07.12.2026).

## 2026-12-07 14:05 · orchestrator
- Geänderte Dateien: `docs/backlog.md` (E-8 hochgestuft, F-36–F-38 neu, Quelle „Teamentscheidung 07.12.2026 / Annahme (SIM-05 ist KI-Simulation, INT-03)“).
- Ausgeführte Befehle und Ergebnis: Ausgangslage `npm run check` auf develop @92d070d grün (Vitest 308 bestanden, 2 übersprungen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Hochstufung ohne neue Nutzerevidenz (FB-28), siehe ADR-0011.

## 2026-12-07 14:07 · architect
- Geänderte Dateien: `docs/architecture.md` (Abschnitt „Erweiterung E-8“: Bausteine, Schnittstelle VenueRepository, RPCs, Sequenz Anfrage→Bestätigung, Zustandsdiagramm, Klassen- und ER-Erweiterung, Sicherheit), `docs/decisions/0011-hochstufung-buchungspilot.md`, `docs/decisions/0012-doppelbestaetigung-und-betreiberrolle.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün; Commit 4a84b89.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (Datenmodell, Sicherheitskonzept E-8).

## 2026-12-07 14:20 · planner
- Geänderte Dateien: `specs/F-38/spec.md`, `specs/F-38/log.md`.
- Ausgeführte Befehle und Ergebnis: keine (nur Spec). Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Herkunft ist Annahme bzw. Teamentscheidung, nicht validiert (Prüfung P6/P7).

## 2026-12-07 18:25 · tester
- Geänderte Dateien: `src/lib/venues/booking-link.test.ts`, `src/lib/data/event-booking-mapping.test.ts`, `tests/integration/event-booking-link.int.test.ts`, `e2e/f-38-treffen-mit-halle.spec.ts`, Zuordnung in `spec.md`.
- Ausgeführte Befehle und Ergebnis: `npx eslint .` grün. `npx vitest run`: 3 Dateien / 8 Tests rot aus dem richtigen Grund (`booking-link` fehlt; `booking_id`/`p_booking_id` werden nicht abgebildet; Fehlercodes `BOOKING_*` unbekannt; Kopplung wird nicht geprüft; stornierte Buchung bleibt gekoppelt). Zwei AK4-Integrationstests sind bereits grün, weil `createEvent` die Eingabe unverändert übernimmt – sie sichern das Verhalten ab. `tsc` erwartungsgemäß rot (`bookingId` fehlt in `EventInput`).
- Versuche: 1
