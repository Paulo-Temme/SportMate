# Protokoll F-55

Freigabe: Issue #26 von Julien am 08.12.2026 angelegt; Umsetzung durch Claude (Projekt-Thread) im Auftrag von Julien.
Branch baut auf `feature/F-54-meine-treffen-karten` auf (gemeinsamer Kartenrahmen `src/components/card/`).

## 2026-12-08 · planner/tester (Claude im Auftrag)
- Geänderte Dateien: `specs/F-55/spec.md`, `specs/F-55/log.md`, `docs/backlog.md` (F-55 in E-8); Tests `src/lib/venues/operator-overview.test.ts`, `src/components/venues/operator-cards.test.tsx`, `e2e/f-55-betreiber-karten.spec.ts`; Stubs der neuen Module.
- Ausgeführte Befehle und Ergebnis: Lint und Typprüfung grün, neue Tests rot gegen die Stubs (15 von 15).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Betreiberbereich zeigt Kontaktdaten; es werden nur Felder aus `OperatorRequestView` genutzt (NFR-7), Rollenprüfung (F-42) unverändert.
