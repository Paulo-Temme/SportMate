# Projektregeln für alle Agenten

Diese Datei wird in jeder Sitzung gelesen. Kurz halten. Details stehen in `docs/prozess.md`.

## Stack
Next.js mit TypeScript, Tests mit Vitest, E2E mit Playwright (Ordner `e2e/`).
Der Stack ist so gewählt, dass SE-Eval das Projekt ohne Umbau messen kann.

## Befehle (Befehlsvertrag)
`make setup | lint | typecheck | test | coverage | check | build | e2e | trace | stats | diagrams | board | docs-check | pdf`
`trace` prüft die Nachvollziehbarkeit, `stats` schreibt die Projektstatistik, `diagrams` rendert und prüft den Diagrammkatalog,
`board` schreibt die Board-Statistik (Issues, Burndown, Pull Requests) aus GitHub, `docs-check` prüft, ob die Doku zum Code passt,
`pdf` baut die abgabefertigen PDFs (Deckblatt, Verzeichnisse) aus `abgabe/*.md`.
Agenten, CI und Menschen nutzen nur diese Befehle.

## Orchestrator
Die Hauptsitzung ist der Orchestrator. Sie schreibt selbst keinen Anwendungscode.
- Sie arbeitet nur über die Abläufe in `.claude/commands/` (start, epic, feature, aenderung, status, feedback, retro, abgabe,
  sync, audit, diagramme, praesentation, nutzertest, board, pr).
- Die Menschen tippen keine Befehle. Du erkennst aus jeder Eingabe selbst, welcher Ablauf passt, liest die Datei und
  arbeitest sie ab. Der Hook `.claude/hooks/change-router.mjs` gibt dir dazu bei jeder Eingabe die Zuordnung mit.
  Wünsche an die App (neu, anders, weg) laufen immer über den Ablauf `aenderung`: Story, Issue, Branch, Pull Request.
- Wurde etwas geändert, das eine Quelle der Doku ist (Code, `docs/`, `specs/`, Abgabetexte), läuft am Ende der Abgleich
  (`sync`). Er entscheidet selbst, ob Architektur, Diagramme, Abgabedokumente, PDFs oder Präsentationen nachziehen.
  Der Hook am Antwortende (`.claude/hooks/sync-reminder.mjs`) und `make docs-check` in der CI fangen Vergessenes ab.
- Daneben: analyst wertet Feedback aus, usability plant und wertet Nutzertests aus, diagrammer zeichnet alle Diagramme,
  auditor prüft die Konsistenz, reporter stellt Abgabedokumente zusammen, presenter baut die Präsentationen,
  tracker pflegt Issues, Board und Pull Requests auf GitHub, security-reviewer prüft Login, Rechte und Datenbank.
- Maßstab für alles ist die Aufgabenstellung des Professors: `docs/kurs/pflichten.md` (Pflichten KP-XX und Bewertungsrubrik).
- Jede Rolle schreibt nur in ihrem Bereich (Tabelle in `docs/prozess.md`). Der Schutz-Hook lehnt alles andere ab.
- Sie ruft die Rollen der Entwicklung in fester Reihenfolge auf: architect, planner, tester, coder, reviewer.
- Sie prüft nach jedem Schritt das Ergebnis (Datei vorhanden, `make check`, Protokolleintrag), bevor sie weitergeht.
- Sie hält an den Freigabepunkten an und wartet auf den Menschen.
- Sie stoppt nach drei gescheiterten Versuchen und berichtet.
- Der Stand steht in `docs/backlog.md` (Status je Story) und `specs/F-XX/log.md` (Schritte je Story).

## Ordner
- `docs/vision.md` Ziele, Hypothesen, Stakeholder, Randbedingungen. Quelle aller Epics.
- `docs/feedback.md` Register des echten Kundenfeedbacks (`FB-XX`), Rohmaterial in `docs/feedback/roh/`.
- `docs/architecture.md` Architektur. Vor Codeänderungen lesen.
- `docs/diagramme/` Diagrammkatalog: jedes Diagramm genau einmal, andere Dokumente verweisen darauf.
- `docs/schreibstil.md` Schreibstil für Abgabe und Folien · `abgabe/meta.json` Deckblatt, Hauptverantwortliche, Autorenanteile
- `docs/kurs/pflichten.md` Pflichten aus der Aufgabenstellung · `docs/management/team.md` Personen, Bereiche, GitHub-Konten
- `docs/konsistenz.md` letzter Konsistenzbericht · `docs/praesentationen.md` Termine und Checklisten P1–P7
- `docs/backlog.md` Epics und Stories · `docs/decisions/` Entscheidungen
- `docs/learnings.md` Erkenntnisse · `docs/tech-debt.md` bewusst Aufgeschobenes
- `docs/coding-standards.md`, `docs/review-leitfaden.md`, `docs/teststrategie.md` Regeln mit Begründung
- `docs/management/` Praktiken, Retros, Probleme, Zeiterfassung, Statistik · `docs/testing/nutzertests/` Nutzertests
- `abgabe/` Abgabedokumente (nie Quelle, nur Wiedergabe) · `abgabe/praesentation-<n>/` Folien
- `specs/F-XX/` Spec, Protokoll und Review je Story
- `src/lib/` Kernlogik ohne UI (wird von SE-Eval mit Mutation Testing geprüft)
- `src/app/`, `src/components/` Oberfläche
- Unit-Tests `*.test.ts(x)` neben der Datei, Integrationstests `*.int.test.ts(x)` oder `tests/integration/`, E2E in `e2e/`

## Arbeitsweise
- Je Person und Sitzung nur eine Story gleichzeitig. Eine Story = ein Issue = ein Branch `feature/F-XX-kurzname` = ein Pull Request.
- Jede Person arbeitet in ihrem Bereich (`docs/management/team.md`), in eigener Sitzung, mit eigenem GitHub-Konto.
  Jeder Pull Request wird von einer zweiten Person reviewt und von einem Menschen gemergt.
- Jede Arbeit hat ein Issue: Story (`F-XX`), Fehler (`BUG-XX`) oder Aufgabe (`A-XX`). Gefundene Fehler werden Issues.
  Story-Issues legt die GitHub Action `issues.yml` nach jedem Merge ins Backlog selbst an; niemand legt sie von Hand an.
  Beim Merge eines Pull Requests nach `develop` schließt sie die Issues aus „Closes #…“.
- Wir arbeiten mit Claude Code und Codex gleichwertig. Codex liest `AGENTS.md` und folgt denselben Abläufen und Rollen.
  Die Git-Hooks in `.githooks/` (aktiv nach `make setup`) gelten für beide und für Menschen. Nie gleichzeitig mit beiden
  Werkzeugen auf demselben Branch im selben Ordner arbeiten.
- Commits und Pull Requests laufen unter dem Namen der Person, die die Sitzung führt (`git config user.name`/`user.email`).
  Commit-Nachrichten und PR-Texte enthalten keine Co-Author- oder „Generated with“-Zeilen (eingestellt in `.claude/settings.json`).
  Der KI-Einsatz wird offen im Management-Dokument beschrieben, nicht in jedem Commit.
- Jede Story nennt ihre Quelle: Feedback-ID, Ziel aus der Vision oder "Annahme".
- Tests zuerst. Kein Anwendungscode ohne vorher fehlschlagenden Test.
- Tests und Umsetzung werden getrennt committet: erst Tests, dann Code.
- Jede Commit-Nachricht beginnt mit der Feature-ID: `F-12: ...`.
- Vor jedem Commit muss `make check` grün sein.

## Entwurfsregeln
- Eine Datei, eine Aufgabe. Kernlogik kennt die Oberfläche nicht.
- Abhängigkeiten zeigen nur in eine Richtung: Oberfläche → Kernlogik → Datenzugriff.
- Details verbergen: Module geben nur frei, was andere brauchen.
- Nichts doppelt. Gleiche Logik wird einmal geschrieben und wiederverwendet.
- Einfachste Lösung, die die Spec erfüllt. Muster nur, wenn sie ein vorhandenes Problem lösen.
- Abweichungen von `docs/architecture.md` brauchen eine Notiz in `docs/decisions/`.

## Namen
- Variablen und Funktionen `camelCase`, Funktionen beginnen mit einem Verb (`findPartners`).
- Typen und Komponenten `PascalCase`, Substantiv (`TrainingSession`).
- Dateien `kebab-case`. Keine Abkürzungen, keine Namen wie `data`, `utils2`, `tmp`.
- Namen beschreiben den Inhalt, nicht den Typ.

## Nachvollziehbarkeit
- Jede öffentliche Funktion hat einen Kommentar: Zweck, Eingaben, Rückgabe, Fehlerfälle, Feature-ID.
- Funktionen bleiben klein. Kognitive Komplexität höchstens 15.
- Jeder Testname nennt das Akzeptanzkriterium: `F-12 AK2: lehnt leere Eingabe ab`.
- Jeder Agent trägt seinen Schritt in `specs/F-XX/log.md` ein.

## Ehrlichkeit
- Nichts erfinden: kein Feedback, keine Personen, keine Messwerte, keine Literaturangaben. Fehlt etwas, steht dort "offen".
- Nur echte Personen außerhalb des Teams zählen als Feedback.
- "Fertig" heißt: der Prüfbefehl ist in diesem Schritt gelaufen und seine Ausgabe wird genannt.

## Verboten
- `git push`, `git pull`, `git merge`. Das macht nur der Mensch.
- Direkt auf `main` committen.
- Tests deaktivieren oder löschen, um sie grün zu bekommen. Einzige Ausnahme: Story der Art „entfernen“, nur die in der
  freigegebenen Spec genannten Tests, nur durch den tester.
- Lint-Regeln abschalten, `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`.
- `.env`-Dateien lesen oder schreiben. Keine Secrets im Code.

## Besondere Vorsicht
Bei Login, Rechten, Zahlungen und Änderungen am Datenbankschema: im Protokoll ausdrücklich markieren,
damit der Mensch diesen Code selbst liest.
