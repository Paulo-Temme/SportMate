# Protokoll F-55

Freigabe: Issue #26 von Julien am 08.12.2026 angelegt; Umsetzung durch Claude (Projekt-Thread) im Auftrag von Julien.
Branch baut auf `feature/F-54-meine-treffen-karten` auf (gemeinsamer Kartenrahmen `src/components/card/`).

## 2026-12-08 · planner/tester (Claude im Auftrag)
- Geänderte Dateien: `specs/F-55/spec.md`, `specs/F-55/log.md`, `docs/backlog.md` (F-55 in E-8); Tests `src/lib/venues/operator-overview.test.ts`, `src/components/venues/operator-cards.test.tsx`, `e2e/f-55-betreiber-karten.spec.ts`; Stubs der neuen Module.
- Ausgeführte Befehle und Ergebnis: Lint und Typprüfung grün, neue Tests rot gegen die Stubs (15 von 15).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Betreiberbereich zeigt Kontaktdaten; es werden nur Felder aus `OperatorRequestView` genutzt (NFR-7), Rollenprüfung (F-42) unverändert.

## 2026-12-08 · coder (Claude im Auftrag)
- Geänderte Dateien: `src/lib/venues/operator-overview.ts`; `src/lib/events/event-presentation.ts` (`describeDuration` exportiert, neu `formatTimeRange` mit Test in `event-presentation.test.ts`, nachträglich ergänzt); neu `src/components/venues/operator-overview-tiles.tsx`, `operator-venue-card.tsx`, `operator-request-card.tsx`, `operator.module.css`; `operator-dashboard.tsx` (lädt Rolle, Hallen und Anfragen gemeinsam, Anfragen nur mit Rolle), `operator-requests.tsx` (Karten, Daten vom Dashboard), `src/app/betreiber/page.tsx` (breiter Rahmen); `src/components/card/card.module.css` (Preisbeschriftung).
- Ausgeführte Befehle und Ergebnis: `npm run lint`, `npm run typecheck` ohne Befund; `npx vitest run` 78 Dateien bestanden, 1 übersprungen, 872 Tests bestanden, 2 übersprungen; E2E `f-55`, `f-43`, `f-35`, `f-33`, `f-49`, `f-50` 68 bestanden (Mobile und Desktop). Im ersten Lauf scheiterte F-43 AK7 an einem versteckten Linktext mit dem Hallennamen (doppelter Treffer); behoben über `aria-label`.
- Versuche: 2
- Auffälligkeiten / Mensch muss selbst lesen: Kontaktdaten nur aus `OperatorRequestView` (NFR-7). Rollenprüfung unverändert; Anfragen werden ohne Rolle gar nicht mehr geladen.
