# Erkenntnisse

Bestätigte Fehler und was daraus folgt. Neueste oben. Kurz halten.

| Datum | Story | Was ist passiert | Regel für die Zukunft |
| --- | --- | --- | --- |
| 2026-12-08 | F-43 | Playwright vergleicht Namen bei `getByRole` als Teilzeichenkette; ein neues Element mit längerem Namen („Volleyballnetz“) macht alte Locators („Volleyball“) mehrdeutig. | Locators für kurze Namen immer mit `exact: true` oder innerhalb ihrer Gruppe schreiben. |
| 2026-12-07 | F-49 | Ein E2E-Test für 360 px wackelte, weil das Raster beim ersten Laden hereingleitet und der Test mitten in der Bewegung misst; der reviewer fand es nur mit `--repeat-each`. | Neue Layout-Tests einmal mit `--repeat-each 3` laufen lassen; Einblend-Animationen nur nach einer Aktion der Person, nie beim ersten Laden. |
| 2026-12-07 | F-37 | Der Test-Commit scheiterte an der Typprüfung im pre-commit-Hook, weil der Test ein Modul importiert, das es noch nicht gibt. Frühere Stories hatten trotz roter Typprüfung committet. | Erst die Schnittstelle ohne Logik committen (coder, Rumpf wirft „noch nicht umgesetzt“), dann die Tests, dann die Umsetzung. Hook nie umgehen. |
