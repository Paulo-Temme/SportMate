# Protokoll F-35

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
- Geänderte Dateien: `specs/F-35/spec.md`, `specs/F-35/log.md`.
- Ausgeführte Befehle und Ergebnis: keine (nur Spec). Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Herkunft ist Annahme bzw. Teamentscheidung, nicht validiert (Prüfung P6/P7).

## 2026-12-07 17:00 · tester
- Geänderte Dateien: `src/lib/venues/booking-conflict.test.ts`, `booking-decision.test.ts`, `src/lib/data/local-booking-decisions.test.ts`, `supabase-venue-repository.test.ts` (Abschnitt F-35), `tests/integration/local-venue-flow.int.test.ts` (Ablauf Anfrage → Bestätigung → Stornierung), `e2e/f-35-betreiber-entscheidet.spec.ts`, Zuordnung in `spec.md`.
- Ausgeführte Befehle und Ergebnis: `npx eslint .` grün. `npx vitest run`: 5 Dateien / 31 Tests rot, alle aus dem richtigen Grund (`booking-conflict` fehlt; `confirmBooking`, `declineBooking`, `cancelBooking`, `listOperatorRequests`, `decideRequest`, `cancelRequest` fehlen; Demoanfragen von Tom/Kim fehlen). 427 alte Tests grün.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: AK6 nur manuell (Datenbank).

## 2026-12-07 17:30 · tester (Korrektur)
- `e2e/f-35-betreiber-entscheidet.spec.ts`: Der vorhandene `ConfirmDialog` hat `role="alertdialog"`, der Test suchte `dialog`. Orakel (Titel „Anfrage stornieren?“, Ergebnis „Storniert“) unverändert.

## 2026-12-07 17:35 · coder
- Geänderte Dateien: `src/lib/venues/booking-conflict.ts`, `booking-status.ts` (Übergänge `confirmBooking`, `declineBooking`, `cancelBooking`, Meldungen `bookingMessages`), `demo-bookings.ts` (Lea bestätigt 18–20, Tom angefragt 20–22, Kim angefragt 19–21, jeweils morgen), `src/lib/data/` (venue-repository, local-venue-repository: `listOperatorRequests`, `decideRequest`, `cancelRequest`, `findBooking`; supabase-venue-repository; supabase-error-translation: neue Codes, Kontextmeldung für `NOT_VENUE_OPERATOR` beim Entscheiden), `src/components/venues/operator-requests.tsx`, `my-requests-view.tsx` (Stornieren mit Dialog), Route `/betreiber`; `supabase/migrations/0003_venue_booking_pilot.sql` (Teil F-35: `btree_gist`, Exclusion-Constraint `booking_requests_no_double_confirmation`, `decide_booking_request` mit Sperre auf `venues`, `cancel_booking_request`).
- Ausgeführte Befehle und Ergebnis: `make check` grün (ESLint 0, tsc 0, Vitest 468 bestanden/2 übersprungen). E2E `f-35-betreiber-entscheidet.spec.ts` 6 bestanden, `f-33-hallenanfrage.spec.ts` 14 bestanden.
- Versuche: 2 (Übersetzung von `NOT_VENUE_OPERATOR` brauchte die Kontextmeldung; E2E-Testkorrektur)
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (Exclusion-Constraint, Sperrreihenfolge in `decide_booking_request`: erst `venues`, dann `booking_requests`). AK6 nur manuell prüfbar, Migration nicht angewendet.

## 2026-12-07 19:45 · reviewer
- Geänderte Dateien: `specs/F-35/review.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (504/2 übersprungen), `npm run build` erfolgreich, `npx playwright test` 186 bestanden/2 übersprungen, `npx vitest run --coverage` (src/lib/venues 100 % Zeilen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (Migration 0003, Seed). Ergebnis: Freigabe durch Agent; Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen.

## 2026-12-26 · Kriterien angepasst
- Quelle: Teamentscheidung Renat Schentler, 26.12.2026. AK2 ohne Grund, AK3 entfallen, AK4 und AK6 an die App angeglichen. Status bleibt „teilweise“: AK5 ohne automatischen Test, AK6 ohne eigenen Test. Nur Dokumente geändert.
