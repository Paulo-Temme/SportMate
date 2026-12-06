# Einstieg für neue Teammitglieder

Zehn Minuten lesen, dann kannst du mitarbeiten.

## Die drei Ordner

| Ordner | Was es ist | Wer braucht ihn |
| --- | --- | --- |
| Projekt (zum Beispiel SportMate) | die App mit allen Regeln und Agenten | jeder im Team |
| SE-Eval (`Programm-zum-Testen-von-Code`) | Messwerkzeug für die Qualität | nur wer misst |
| AgenticEntwicklung | die Vorlage, aus der neue Projekte entstehen | nur wer ein neues Projekt startet oder die Vorlage verbessert |

Zum Mitarbeiten reicht das Projekt-Repo. Alles, was die Agenten brauchen, liegt darin.

## Einrichten (einmalig)

1. Installiere Git, Node.js ab Version 22, VS Code und `make`
   (Windows: `winget install ezwinports.make`, danach das Terminal neu öffnen).
2. Installiere in VS Code die Erweiterung Claude Code und/oder Codex und melde dich an. Beide arbeiten nach denselben
   Regeln: Claude liest `CLAUDE.md`, Codex liest `AGENTS.md`.
3. Klone das Projekt und öffne es:
   ```bash
   git clone <URL des Projekts>
   cd <Projekt>
   make setup
   make check
   ```
   `make setup` aktiviert auch die Git-Hooks. Prüfe es mit `git config core.hooksPath` (Ausgabe `.githooks`).
   Wer schon eingerichtet war, führt `make setup` nach dem nächsten Pull einmal neu aus.
   `make check` muss grün sein. Wenn nicht, zuerst im Team klären.

## So arbeiten wir

- Der Mensch entscheidet, die Agenten setzen um. Du gibst frei: Spec, Push und Merge.
- Immer nur eine Story pro Person, eine Story = ein Branch = ein Pull Request.
- Ihr tippt keine Befehle. Schreibt Claude einfach, was ihr wollt; es wählt den passenden Ablauf und zieht Doku, Diagramme
  und Abgabedokumente selbst nach, wenn es nötig ist.
- Feedback zählt nur von echten Personen außerhalb des Teams. Nach jedem Gespräch die Notizen einfach an Claude geben.
- Zeit täglich in `docs/management/zeiterfassung.csv` eintragen.
- Nur Menschen führen `git pull`, `git push` und den Merge aus.
- Niemand committet direkt auf `main`.

## Eine Story umsetzen

1. Aktuellen Stand holen:
   ```bash
   git switch develop
   git pull
   ```
2. Claude schreiben, was die App können soll, zum Beispiel „Der Sportfilter soll mehrere Sportarten gleichzeitig erlauben“
   oder „Setz F-12 um“. Claude legt Story, Issue und Branch selbst an.
3. Die Spec in `specs/F-XX/spec.md` lesen. Stimmen Herkunft und Akzeptanzkriterien? Dann freigeben.
4. Warten, bis der Orchestrator die Zusammenfassung zeigt.
5. Selbst prüfen:
   ```bash
   make check
   git log --oneline develop..HEAD
   git diff develop --stat
   ```
   Dann die App starten, die manuellen Testfälle der Spec ausführen und das Ergebnis dort eintragen.
   Die Bug-Tickets, die das Review vorschlägt, legt Claude nach eurer Freigabe an.
6. Hochladen, dann Claude „PR öffnen“ schreiben:
   ```bash
   git push -u origin feature/F-XX-kurzname
   ```
7. CI abwarten, Pull Request von einer zweiten Person nach `docs/review-leitfaden.md` prüfen lassen, mergen.
   Danach Claude „ist gemergt“ schreiben: Issue, Backlog und Doku ziehen nach.
8. Aufräumen:
   ```bash
   git switch develop
   git pull
   git branch -d feature/F-XX-kurzname
   ```

## Was ihr Claude sagen könnt

Ihr schreibt einfach in normalen Sätzen. Claude ordnet die Eingabe selbst zu (`.claude/hooks/change-router.mjs`).

| Ihr schreibt zum Beispiel | Claude macht |
| --- | --- |
| „Wo stehen wir?“ | Stand, offene Punkte, nächste Präsentation |
| „Der Filter soll auch nach Uhrzeit filtern“, „Entfern die Chat-Funktion“ | Stories, Freigabe, Issue, Tests, Code, Doku und Abgabe |
| „Setz F-12 um“ | eine freigegebene Story umsetzen |
| „Hier sind die Notizen vom Gespräch mit …“ | Feedback auswerten und Konsequenzen vorschlagen |
| „Bereite den Nutzertest vor“, „Hier sind die Ergebnisse“ | Leitfaden und SUS, danach Auswertung und Bug-Tickets |
| „Wir machen die Retro für Sprint 3“ | Retrospektive mit Zahlen vom Board festhalten |
| „Bereite Präsentation 6 vor“ | Folien, Sprechernotizen, Checkliste |
| „Mach die Abgabe fertig“ | Abgabedokumente und PDFs bauen, Lücken nennen |
| „PR öffnen“, „ist gemergt“ | Pull Request anlegen, nach dem Merge Issue schließen und Doku nachziehen |

Die Befehle in `.claude/commands/` gibt es weiter, ihr müsst sie aber nicht tippen.

## Wo steht was

| Frage | Datei |
| --- | --- |
| Was wollen wir erreichen? | `docs/vision.md` |
| Was haben echte Personen gesagt, und was folgte daraus? | `docs/feedback.md` |
| Wie ist die App aufgebaut? | `docs/architecture.md` |
| Was ist zu tun, was ist fertig? | `docs/backlog.md` |
| Was genau soll Story F-XX können? | `specs/F-XX/spec.md` |
| Was haben die Agenten bei F-XX getan? | `specs/F-XX/log.md` |
| Was hat das Review gefunden? | `specs/F-XX/review.md` |
| Ist jede Anforderung getestet? | `docs/traceability.md` (`make trace`) |
| Wie testen und reviewen wir? | `docs/teststrategie.md`, `docs/review-leitfaden.md` |
| Was muss in die Abgabe? | `docs/abgabe.md` |
| Warum wurde etwas so entschieden? | `docs/decisions/` |
| Welche Regeln gelten für Agenten? | `CLAUDE.md` |
| Wie läuft der ganze Prozess? | `docs/prozess.md` |
| Wie messen wir mit SE-Eval? | `docs/se-eval.md` |

## Wenn etwas schiefgeht

- Agent stoppt nach drei Versuchen: Ausgabe lesen, Ursache klären, Story notfalls teilen.
- "Schutz-Hook: ..." in der Ausgabe: Ein Agent wollte etwas tun, das seiner Rolle nicht erlaubt ist.
  Das ist gewollt. Lies den Grund; meist ist die Spec oder ein Test falsch und muss vom Menschen geklärt werden.
- `make check` ist rot: nicht pushen. Erst beheben.
- Fehler in der fertigen App: einen Test schreiben, der ihn zeigt, dann als eigene Story beheben
  und die Ursache in `docs/learnings.md` eintragen.
- Du verstehst geänderten Code nicht: den Agenten erklären lassen, bevor du pushst.
