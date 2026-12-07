# Probleme und Lösungen

Jedes Problem im Projekt, technisch oder im Team, mit seiner Lösung. Neueste oben.
Der Orchestrator trägt Agenten-Stopps und blockierende Review-Befunde ein, das Team alles andere.
Regeln für Agenten, die daraus folgen, stehen zusätzlich in `docs/learnings.md`.

| Datum | Problem | Auswirkung | Lösung | Status | Verweis (Story, Ticket, Retro) |
| --- | --- | --- | --- | --- | --- |
| 2026-12-07 | Test-Commit von F-37 durch den pre-commit-Hook abgelehnt (`tsc` findet das neue Modul nicht) | tester stoppte, Tests blieben ungespeichert | Schnittstelle ohne Logik als eigener Commit vor den Tests (`c7260a4`), dann Tests (`d251a76`) | gelöst | F-37, #2 |
| 2026-12-07 | Port 3010 für Playwright von einem alten Dev-Server aus einem anderen Ordner belegt | E2E-Tests im Repo liefen gegen die falsche App (404) | E2E in einer Kopie mit freiem Port ausgeführt; alten Server beendet nur der Mensch | offen (Mensch) | F-37 |
| 2026-12-07 | Nach der Änderung von F-37 schlug der ältere E2E-Test F-43 AK7 fehl (Hallen sind keine Links mehr) | 2 von 208 E2E-Läufen rot | tester passte nur den Locator an (`994a1f2`), in der Spec vermerkt | gelöst | F-37, #2 |
