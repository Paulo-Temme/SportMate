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
