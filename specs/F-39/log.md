# Protokoll F-39

Freigaben: Fassung 2 freigegeben durch Orchestrator im Auftrag am 08.12.2026, menschliche Bestätigung offen
(Renat arbeitet vom Handy und hat Detailentscheidungen übertragen).

## 2026-12-08 · planner (Orchestrator im Auftrag)
- Geänderte Dateien: `specs/F-39/spec.md` (neu, Fassung 2, AK6–AK11), `specs/F-39/log.md`, `docs/backlog.md` (F-39 Status und Fassung 2).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Fassung 2 ist ein Teamwunsch (Annahme), nicht durch Feedback belegt. Keine Schemaänderung.

## 2026-12-08 · coder
- Geänderte Dateien: `src/lib/venues/venue-presentation.ts` (Stub `listHouseRules`), `src/components/venues/venue-location-map.tsx` (neu, Stub `VenueLocationMap`), `src/components/app/page-frame.tsx` (Option `wide`, setzt `data-wide`, ohne CSS), `specs/F-39/log.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (Lint, Typprüfung, 58 Testdateien bestanden, 1 übersprungen; 584 Tests bestanden, 2 übersprungen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Nur Schnittstellen-Stubs für den tester, kein Verhalten. Der Parameter von `listHouseRules` steht in der Fehlermeldung, die Karte nutzt `void venue`, damit Lint ohne Abschaltung grün bleibt.

## 2026-12-08 · tester
- Geänderte Dateien: `src/lib/venues/venue-presentation.test.ts`, `src/components/venues/venue-detail-view.test.tsx` (neu), `src/components/venues/venue-location-map.test.tsx` (neu), `src/components/venues/booking-request-form.test.tsx`, `e2e/f-39-anfrageseite.spec.ts` (neu), `e2e/f-33-hallenanfrage.spec.ts` (F-34 AK3 angepasst), `specs/F-39/spec.md` (Zuordnung), `specs/F-39/log.md`.
- Ausgeführte Befehle und Ergebnis: `npx eslint .` und `npx tsc --noEmit` grün; `npx vitest run`: 12 neue Tests rot, 584 alte grün (2 übersprungen wie zuvor); `npx playwright test e2e/f-39-anfrageseite.spec.ts --list`: 16 Tests erkannt (E2E nicht gelaufen, Server fehlt).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Die Tests verlangen benannte Listen (`role=list` mit Name „Ausstattung“/„Hallenregeln“). Mausrad scrollt Seite (AK9) ist nicht automatisch geprüft, nur kein Tastaturfokus. F-34 AK3 (E2E) ist bis zur Umsetzung rot.
