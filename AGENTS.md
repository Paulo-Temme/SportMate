# Regeln für Codex (ChatGPT) und andere Agenten

In diesem Projekt arbeiten wir mit Claude Code **und** Codex. Beide Werkzeuge folgen denselben Abläufen, Rollen und Regeln.
Die Regeln stehen einmal in `CLAUDE.md` und `docs/prozess.md`. **Lies beide vollständig, bevor du etwas tust. Sie gelten
für dich genauso** (Stack, Befehle, Namen, Entwurfsregeln, Ehrlichkeit, Verbote, Schreibstil `docs/schreibstil.md`).
Wo dort „Claude“ oder „Orchestrator“ steht, bist du gemeint.

## Jede Eingabe: Ablauf wählen

Die Menschen tippen keine Befehle, sondern schreiben, was sie wollen. Claude bekommt dazu automatisch eine Zuordnung,
du holst sie dir selbst – zu Beginn jeder Aufgabe:

```bash
node .claude/hooks/change-router.mjs --liste
```

Passt ein Ablauf, lies `.claude/commands/<ablauf>.md` und arbeite ihn Schritt für Schritt ab; `$ARGUMENTS` ist die Eingabe
des Menschen. Sage ihm in einem Satz, was du machst. Wünsche an die App (neu, anders, weg) laufen immer über `aenderung`:
Story, Issue, Branch `feature/F-XX-kurzname`, Pull Request. Anwendungscode änderst du nie ohne Story.

## Rollen

Steht in einem Ablauf „<rolle>: …“ (architect, planner, tester, coder, reviewer, diagrammer, auditor, reporter, tracker …),
lies `.claude/agents/<rolle>.md` und halte dich genau an Vorgehen, Format und **Schreibbereich** dieser Rolle (Tabelle in
`docs/prozess.md`). Du führst die Rollen nacheinander aus und wechselst bewusst: Schreibe in einer Rolle nur, was diese Rolle
schreiben darf. Prüfe vor jedem Commit mit `git diff --name-only`, dass nur Dateien dieser Rolle geändert sind.
Besonders wichtig, weil bei dir keine getrennten Agenten laufen:
- tester: committet nur die Tests (`F-XX: Tests für …`), die neuen Tests schlagen fehl.
- coder: ändert danach keine Testdatei und keine Spec. Prüfe es mit `git diff --name-only <Test-Commit>..HEAD`.
- reviewer: prüft so, als hätte jemand anderes den Code geschrieben, und nennt Befunde ehrlich.

## Freigabepunkte

Steht in einem Ablauf „STOPP“, hältst du an, zeigst dem Menschen, was er entscheiden muss, und wartest auf seine Antwort.

## Am Ende jeder Aufgabe: Doku abgleichen

Hast du Code, `docs/`, `specs/` oder Abgabetexte geändert, arbeite `.claude/commands/sync.md` ab. Bevor du fertig meldest:

```bash
make docs-check
```

Meldet es geänderte Quellen seit dem letzten Abgleich, ist der Abgleich noch nicht erledigt. (Claude erledigt das über einen
Hook am Antwortende; bei dir ersetzt dieser Schritt den Hook.)

## Git

- Kein `git push`, `git pull`, `git merge`. Das macht nur der Mensch. Kein Commit auf `main`, nie `--no-verify`.
- Issues für Stories legt die GitHub Action `issues.yml` nach jedem Merge ins Backlog an; du legst keine von Hand an.
- Commit-Betreff beginnt mit der ID aus dem Issue: `F-12: …`, `BUG-05: …`, `A-07: …` (`F-00` für Allgemeines).
- Keine Co-Author- oder „Generated with“-Zeilen. Der Mensch committet unter seinem Namen; der KI-Einsatz steht offen im
  Management-Dokument. Die Git-Hooks in `.githooks/` setzen das für Claude, Codex und Menschen gleich durch: Sie lehnen
  Commits auf `main`, `.env`-Dateien, Betreffs ohne ID und Pushes mit roter Prüfung oder veralteter Doku ab.
  Fehlen sie (`git config core.hooksPath` leer), sage dem Menschen: `make setup`.
- Claude und Codex arbeiten nie gleichzeitig im selben Ordner auf demselben Branch.

## Sandbox und Netzwerk

`gh` (Issues, Board, Pull Requests), `npm ci`, `make board` und `make pdf` (lädt Mermaid und Paged.js) brauchen Netzwerk.
Blockiert deine Sandbox das, nenne dem Menschen den Befehl, statt den Schritt zu überspringen oder Ergebnisse zu erfinden.

## Zweitprüfung (wenn der Mensch darum bittet)

Bittet der Mensch um eine unabhängige Prüfung („prüf den PR von F-12“, „prüf den Abgabestand“), änderst du nichts außer
`docs/reviews/codex-<JJJJ-MM-TT>-<anlass>.md` (Anlass `pr-<nummer>`, `F-XX` oder `abgabe`).
- Pull Request: Spec, Review, `docs/architecture.md`, `docs/review-leitfaden.md` lesen; `git diff develop...HEAD`;
  `make check` und `make coverage`; suchen, was der reviewer übersehen haben könnte (Verhalten, Fehlerfälle, Tests ohne
  echtes Orakel, Rechte/RLS, Architektur, `CLAUDE.md`); prüfen, ob Doku und Abgabe die Änderung schon enthalten.
- Abgabe: `docs/abgabe.md`, `docs/konsistenz.md` und `abgabe/` lesen wie der Professor mit der Rubrik
  (`docs/kurs/pflichten.md`, Abschnitt D); Stichproben gegen den Code (Klassen, Sequenzdiagramme, ER-Diagramm gegen
  `supabase/migrations/`, Zahlen gegen `make stats`/`make trace`).
- Format: | ID | Schwere (blockierend / sollte / Hinweis) | Datei:Zeile oder Abschnitt | Problem | Beleg | Vorschlag |
  Am Ende „Keine blockierenden Befunde“ oder die Anzahl. Keine Befunde ohne Beleg; was du nicht prüfen konntest, nennst du.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
