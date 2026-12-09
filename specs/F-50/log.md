# Protokoll F-50

Freigaben in diesem Epic: Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen
(der Mensch hat autonomes Arbeiten erlaubt; Teamentscheidung „ganzer Pilot + Extras“ vom 07.12.2026).

## 2026-12-07 14:05 · orchestrator
- Geänderte Dateien: `docs/backlog.md` (E-8 hochgestuft, F-43–F-50 neu, Quelle „Teamentscheidung 07.12.2026 / Annahme (SIM-05 ist KI-Simulation, INT-03)“).
- Ausgeführte Befehle und Ergebnis: Ausgangslage `npm run check` auf develop @92d070d grün (Vitest 308 bestanden, 2 übersprungen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Hochstufung ohne neue Nutzerevidenz (FB-28), siehe ADR-0011.

## 2026-12-07 14:07 · architect
- Geänderte Dateien: `docs/architecture.md` (Abschnitt „Erweiterung E-8“: Bausteine, Schnittstelle VenueRepository, RPCs, Sequenz Anfrage→Bestätigung, Zustandsdiagramm, Klassen- und ER-Erweiterung, Sicherheit), `docs/decisions/0011-hochstufung-buchungspilot.md`, `docs/decisions/0012-doppelbestaetigung-und-betreiberrolle.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün; Commit 4a84b89.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (Datenmodell, Sicherheitskonzept E-8).

## 2026-12-07 14:20 · planner
- Geänderte Dateien: `specs/F-50/spec.md`, `specs/F-50/log.md`.
- Ausgeführte Befehle und Ergebnis: keine (nur Spec). Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Herkunft ist Annahme bzw. Teamentscheidung, nicht validiert (Prüfung P6/P7).

## 2026-12-07 18:25 · tester
- Geänderte Dateien: `src/lib/venues/booking-link.test.ts`, `src/lib/data/event-booking-mapping.test.ts`, `tests/integration/event-booking-link.int.test.ts`, `e2e/f-50-treffen-mit-halle.spec.ts`, Zuordnung in `spec.md`.
- Ausgeführte Befehle und Ergebnis: `npx eslint .` grün. `npx vitest run`: 3 Dateien / 8 Tests rot aus dem richtigen Grund (`booking-link` fehlt; `booking_id`/`p_booking_id` werden nicht abgebildet; Fehlercodes `BOOKING_*` unbekannt; Kopplung wird nicht geprüft; stornierte Buchung bleibt gekoppelt). Zwei AK4-Integrationstests sind bereits grün, weil `createEvent` die Eingabe unverändert übernimmt – sie sichern das Verhalten ab. `tsc` erwartungsgemäß rot (`bookingId` fehlt in `EventInput`).
- Versuche: 1

## 2026-12-07 18:55 · tester (Korrektur)
- `e2e/f-50-treffen-mit-halle.spec.ts`: `getByLabel('Treffpunkt')` traf während des Schrittwechsels die Karte aus Schritt 2 („Treffpunkt auf der Karte“). Jetzt wird die Überschrift „Details“ abgewartet und `exact: true` genutzt. Orakel unverändert.

## 2026-12-07 19:00 · coder
- Geänderte Dateien: `src/lib/venues/booking-link.ts`, `src/lib/events/event-model.ts` (`EventInput.bookingId?`), `src/lib/data/event-row-mapping.ts` (`booking_id` lesen, `p_booking_id` nur mit Buchung senden), `supabase-error-translation.ts` (`BOOKING_*`, `EVENT_OUTSIDE_BOOKING` am Feld Beginn), `local-event-repository.ts` (Option `findBooking`, Prüfung beim Erstellen, stornierte Buchung gilt nicht mehr als gekoppelt), `data-services.ts` (verdrahtet `findBooking`), `src/components/create-event/` (`booking-choice.tsx`, `event-draft.ts`: `bookingId`, `toBookingDraftPatch`; Schritt 2), `src/components/event/event-detail.tsx` („Halle gebucht“); `supabase/migrations/0003_venue_booking_pilot.sql` (Teil F-50: `events.booking_id`, `create_event` mit `p_booking_id` (alte Signatur ersetzt), `cancel_booking_request` setzt die Kopplung zurück).
- Ausgeführte Befehle und Ergebnis: `make check` grün (ESLint 0, tsc 0, Vitest 504 bestanden/2 übersprungen). E2E `f-38-treffen-mit-halle.spec.ts` 6 bestanden, `f-17-erstellen.spec.ts` grün.
- Versuche: 2 (ESLint-Warnung „unbenutzte Variable“ behoben; E2E-Testkorrektur)
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig**. `create_event` wird per `drop function` ersetzt – Grants werden neu gesetzt. `eventRowColumns` liest jetzt `booking_id`: **Migration 0003 muss vor dem Deployment angewendet werden.**

## 2026-12-07 19:45 · reviewer
- Geänderte Dateien: `specs/F-50/review.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (504/2 übersprungen), `npm run build` erfolgreich, `npx playwright test` 186 bestanden/2 übersprungen, `npx vitest run --coverage` (src/lib/venues 100 % Zeilen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (Migration 0003, Seed). Ergebnis: Freigabe durch Agent; Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen.

## 07.12.2026 · ID-Abgleich nach Merge von PR #1
- Story-ID F-38 → F-50 (ADR-0013). Ordner `specs/F-38` → `specs/F-50`, Testnamen und Kommentare umbenannt, Verhalten unverändert. Frühere Einträge und Commit-Nachrichten nennen die alte ID.

## Nachtrag 08.12.2026 (planner, Abgleich A-01, KON-26)
Der Verweis auf `specs/F-38` (umbenannt in `specs/F-50`, ADR-0013) bleibt als Stand des damaligen Eintrags stehen. Das Protokoll wurde nicht geändert.
