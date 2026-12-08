# Probleme und Lösungen

Jedes Problem im Projekt, technisch oder im Team, mit seiner Lösung. Neueste oben.
Der Orchestrator trägt Agenten-Stopps und blockierende Review-Befunde ein, das Team alles andere.
Regeln für Agenten, die daraus folgen, stehen zusätzlich in `docs/learnings.md`.

| Datum | Problem | Auswirkung | Lösung | Status | Verweis (Story, Ticket, Retro) |
| --- | --- | --- | --- | --- | --- |
| 2026-12-08 | F-53: Spec-Beispiel in AK5 war fehlerhaft (das Demo-Treffen „Beachvolleyball am Ostseebad“ ist abgesagt und sperrt nichts); später widersprach der AK3-Test einem Kriterium (eine Person erstellte zwei überschneidende Treffen) | tester bzw. coder stoppten und meldeten den Widerspruch, statt Tests oder Code anzupassen | Spec-Nachtrag AK5 mit anderem Beispiel, Tests angepasst (`97232b2`); Arrange im AK3-Test mit dritter Person (`6b1adc8`) | gelöst | F-53, #17 |
| 2026-12-07 | Test-Commit von F-37 durch den pre-commit-Hook abgelehnt (`tsc` findet das neue Modul nicht) | tester stoppte, Tests blieben ungespeichert | Schnittstelle ohne Logik als eigener Commit vor den Tests (`c7260a4`), dann Tests (`d251a76`) | gelöst | F-37, #2 |
| 2026-12-07 | Port 3010 für Playwright von einem alten Dev-Server aus einem anderen Ordner belegt | E2E-Tests im Repo liefen gegen die falsche App (404) | E2E in einer Kopie mit freiem Port ausgeführt; alten Server beendet nur der Mensch | offen (Mensch) | F-37 |
| 2026-12-07 | Nach der Änderung von F-37 schlug der ältere E2E-Test F-43 AK7 fehl (Hallen sind keine Links mehr) | 2 von 208 E2E-Läufen rot | tester passte nur den Locator an (`994a1f2`), in der Spec vermerkt | gelöst | F-37, #2 |
| 2026-12-08 | Renat arbeitet tagsüber nur vom Handy (Remote Control) und kann weder pushen noch Pull Requests im Terminal öffnen | Ohne Push bleibt fertige Arbeit lokal, Reviews verzögern sich | Ausnahme von der Regel „nur der Mensch pusht“ (`CLAUDE.md`), von Renat am 07.12.2026 ausdrücklich erlaubt: der Orchestrator pusht nur `feature/...`- und `docs/...`-Branches und öffnet Pull Requests nach `develop`, unter Renats Konto `renatuni`. Nie `main`/`develop`, nie mergen, nie `--no-verify`; gemergt wird weiter von einem Menschen | gilt, solange Renat vom Handy arbeitet | alle Stories ab 08.12.2026 |
| 2026-12-08 | PR #11 und #12 wurden von Niklas gemergt, ohne Review-Freigabe auf GitHub (Review-Status leer) | Der Nachweis „zweite Person hat reviewt“ fehlt im PR | Künftig vor dem Merge im PR „Approve“ setzen (Checkliste „zweite Person“), dann mergen; im Team angesprochen: offen | offen (Team) | F-37, F-49 |
| 2026-12-08 | Neue Kontrollkästchen „Volleyballnetz“/„Badmintonfelder“ ließen ältere E2E-Locators `getByRole('checkbox', { name: 'Volleyball' })` mehrdeutig werden | 4 von 220 E2E-Läufen rot, coder stoppte (darf Tests nicht ändern) | tester machte die Locators mit `exact: true` eindeutig (`cc7360a`), danach coder-Commit | gelöst | F-43, #7 |
| 2026-12-08 | Nach dem Wegfall der Sportart passte der E2E-Locator „18:00–20:00“ auf zwei Einträge (Demo-Buchung von Lea zur gleichen Uhrzeit) | 4 E2E-Läufe rot, coder stoppte | tester filtert zusätzlich nach Datum (`711470c`) | gelöst | F-33, #8 |
| 2026-12-08 | `smoke F-05 AK5` lief einmal in eine Zeitüberschreitung beim ersten Kompilieren von `/erstellen` | ein roter Lauf ohne Codebezug | zweiter Lauf grün; beobachten, ob es wiederkommt | offen (beobachten) | F-33 |
