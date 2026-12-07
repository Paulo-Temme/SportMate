# F-37: Protokoll

| Datum | Rolle | Schritt | Ergebnis |
| --- | --- | --- | --- |
| 2026-12-07 | planner (Orchestrator-Sitzung Renat) | Änderung AK2 → AK2a–AK2h in Spec und Backlog übernommen (`/aenderung`, Sammelfreigabe Renat Schentler) | `specs/F-37/spec.md`, `docs/backlog.md`, Issue #2 |
| 2026-12-07 | architect (Orchestrator-Sitzung Renat, lesend) | Prüfung der Architektur | keine Änderung: nur Oberfläche und eine reine Hilfsfunktion in `lib/venues` |
| 2026-12-07 | tester | Tests an Änderung AK2 → AK2a–AK2h angepasst: neu `e2e/f-37-hallen-aufklappen.spec.ts` (10 Tests je Projekt), `src/lib/venues/venue-list-expansion.test.ts` (5 Tests); `e2e/f-43-halle-pflegen.spec.ts`: AK1-Test umbenannt (`F-37 AK1: …`), Klick-Teil entfernt, Zeile über Text statt Link gesucht; Zuordnung in der Spec eingetragen | `npx vitest run`: 506 bestanden, 2 übersprungen, 1 Datei rot (`venue-list-expansion.test.ts`: Modul fehlt, richtiger Grund). `npx playwright test e2e/f-37-hallen-aufklappen.spec.ts e2e/f-43-halle-pflegen.spec.ts` (Kopie auf Port 3057, da Port 3010 von einem fremden Dev-Server belegt): 12 bestanden (alle f-42/f-43 inkl. AK1), 20 rot (10 neue Tests × Mobile/Desktop), Grund: Zeilen-Schaltfläche `Sporthalle Nord`/`Halle Demo` mit `aria-expanded` existiert nicht (Eintrag ist noch ein Link). `tsc` rot nur wegen fehlendem Modul `venue-list-expansion` (erwartet), ESLint grün |
