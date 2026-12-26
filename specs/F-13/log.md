# Protokoll F-13

## Frühere Schritte (aus `git log`)
- Keine eigenen Commits. Kosten, Mitbringen und „Was erwartet dich?“ sind Teil von `d6034eb` (Akzeptanztests) und `5ae44f4` (Detailansicht).

## 2026-11-23 · coder (Nacharbeit)
- Keine Änderung an F-13. Die F-13-Akzeptanztests liefen in `e2e/f-12-details.spec.ts` mit (22 bestanden).
- Gesamtlauf am Ende: `npx tsc --noEmit` 0 Fehler · `npx eslint src e2e tests` 0 Befunde · `npx vitest run` 28 Dateien bestanden, 1 übersprungen; 283 Tests bestanden, 2 übersprungen (Supabase-Integration ohne Zugangsdaten) · `npx playwright test` 117 bestanden, 1 übersprungen (nur-mobil-Test im Desktop-Projekt). E2E lief in einer Kopie des Arbeitsstands auf Port 3040, weil im Repo bereits ein Dev-Server des Orchestrators lief.

## 2026-12-26 · tester + coder (sparsamer Ablauf)
- Tests in `src/components/event/event-detail.test.tsx` ergänzt (`ecf9fd0`, sofort grün, kein Code geändert): F-13 AK4 (`<b>` wörtlich), F-13 AK2 (auch bei gespeicherten 3,50 € erscheint kein Betrag, Stand seit Issue #41), F-12 AK1 (Termin, Sportart, Treffpunkt, Niveau, freie Plätze).
- Ergebnis: `make check` grün (1663 Tests bestanden, 2 übersprungen). E2E-Gesamtlauf: 363 bestanden, 2 übersprungen (nur-mobil-Tests im jeweils anderen Projekt), 1 fehlgeschlagen (F-40 AK2 Desktop, Zeitüberschreitung beim Öffnen der Hallenseite in der Vorbereitung); `f-35` danach viermal wiederholt: 24 von 24 bestanden. Sichtprüfung 375 und 1280 px.
