# Prozess

Wie in diesem Projekt entwickelt wird, wer was tut und wo der Mensch entscheidet.

## Ablauf

```mermaid
flowchart TD
  FB[Echtes Feedback<br/>/feedback, analyst] -->|Entscheidung Mensch| BL[Backlog und Vision]
  V[Vision<br/>docs/vision.md] -->|Freigabe Mensch| A[Architektur<br/>architect]
  BL --> E
  A -->|Freigabe Mensch| E[Epic zerlegen<br/>/epic]
  E -->|Freigabe Mensch| S[Spec<br/>planner]
  S -->|Freigabe Mensch| T[Tests schreiben<br/>tester]
  T --> C[Umsetzen<br/>coder]
  C --> R[Review in zwei Stufen<br/>reviewer]
  R -->|blockierend, einmal| C
  R -->|Freigabe| M[Mensch prüft, pusht,<br/>zweite Person reviewt, Merge]
  M --> CI[CI prüft Pull Request]
  CI --> N{Epic fertig?}
  N -->|nein| S
  N -->|ja| SE[SE-Eval misst, /retro,<br/>Feedback-Runde mit der neuen Version]
  SE --> FB
  SE -.->|vor der Abgabe| AB[/abgabe<br/>reporter/]
  R -->|nach jeder Story| SY[/sync: architect, diagrammer,<br/>auditor, reporter/]
  FB -->|nach jedem Feedback| SY
  SY -->|vor jeder Präsentation| P[/praesentation<br/>presenter/]
  NT[/nutzertest<br/>usability/] --> FB
```

## Rollen

| Rolle | Aufgabe | Schreibt nur in | Modell |
| --- | --- | --- | --- |
| Orchestrator (Hauptsitzung) | steuert Reihenfolge, prüft Ergebnisse, hält an Freigabepunkten | `docs/backlog.md`, `docs/learnings.md`, `docs/tech-debt.md`, `docs/management/` | Standard der Sitzung |
| analyst | echtes Feedback auswerten, Konsequenzen vorschlagen | `docs/feedback.md`, `docs/feedback/` | stark |
| architect | Architekturtreiber, Stil, Bausteine, Detailentwurf, Datenmodell | `docs/architecture.md`, `docs/decisions/` | stark |
| planner | Story in prüfbare Spec übersetzen | `specs/` | stark |
| tester | fehlschlagende Tests aus der Spec | Testdateien, `specs/` | mittel |
| coder | Tests grün machen | alles außer Testdateien, Spec und Review | mittel |
| reviewer | gegen Spec, Architektur und Regeln prüfen | `specs/F-XX/review.md`, `log.md` | stark |
| reporter | Abgabedokumente zusammenstellen | `abgabe/` | mittel |
| diagrammer | alle Diagramme zeichnen und mit dem Code abgleichen | `docs/diagramme/` | stark |
| auditor | Konsistenz aller Artefakte prüfen | `docs/konsistenz.md` | stark |
| presenter | Folien der Pflichtpräsentationen bauen | `abgabe/praesentation-<n>/` | mittel |
| usability | Nutzertests vorbereiten und auswerten | `docs/testing/nutzertests/` | stark |
| tracker | Issues, Labels, Milestones, Board und Pull Requests auf GitHub pflegen | `docs/backlog.md` (Ticket), `docs/testing/fehlerprotokoll.md` (Ticket), `docs/management/board*.md` | mittel |
| security-reviewer | Login, Rechte, RLS, Gleichzeitigkeit, personenbezogene Daten prüfen | `specs/F-XX/sicherheit.md` | stark |
| Codex (ChatGPT) | gleichwertig zu Claude: dieselben Abläufe und Rollen (liest `AGENTS.md`), auf Wunsch unabhängige Zweitprüfung | wie die jeweilige Rolle, Zweitprüfung in `docs/reviews/` | anderes Modell |

Die Spalte "Schreibt nur in" wird vom Schutz-Hook `.claude/hooks/guard.mjs` durchgesetzt.
Er lehnt außerdem für alle ab: `git push`, `git pull`, `git merge`, Commits auf `main`, `--no-verify`, `.env`-Dateien.
Grenze: Der Hook prüft die Werkzeuge zum Schreiben von Dateien und git-Befehle. Er ersetzt nicht das Lesen des Diffs durch den Menschen.

## Abläufe

Die Menschen tippen diese Befehle nicht. Sie schreiben in normalen Sätzen, was sie wollen; Claude ordnet die Eingabe
einem Ablauf zu (Hook bei jeder Eingabe) und arbeitet die Datei in `.claude/commands/` ab. Beispiele stehen in `docs/einstieg.md`.

| Ablauf | Wann | Ergebnis | Wann | Ergebnis |
| --- | --- | --- |
| `/start` | einmal pro Projekt | Vision und Architektur |
| `/feedback <Rohmaterial>` | nach jedem Gespräch, Nutzertest, jeder Umfrage | Einträge im Feedback-Register, entschiedene Konsequenzen |
| `/epic <Beschreibung>` | pro Epic | Stories im Backlog mit Quelle, Architektur geprüft |
| `/feature F-XX` | pro Story | Spec, Tests, Code, Review auf einem Branch |
| `/status` | jederzeit | Stand von Backlog, Branch, laufender Story, Feedback |
| `/retro <Sprint>` | je Sprint | Retrospektive mit Fakten aus dem Repo und Antworten des Teams |
| `/abgabe [Bereich]` | vor Präsentationen und vor der Abgabe | Entwürfe der Abgabedokumente mit Liste der Lücken |
| `/aenderung "<Wunsch>"` | wenn ein Mensch frei beschreibt, was neu, anders oder weg soll | Stories (neu/ändern/entfernen) mit Sammelfreigabe, Issues, je Story `/feature` und PR, danach `/sync` und PDFs |
| `/sync [vollständig]` | nach jeder Änderung (läuft am Ende von `/feature` und `/feedback` automatisch) | Architektur, Diagramme und Abgabe passen zum Code |
| `/audit [vollständig]` | jederzeit | Konsistenzbericht `docs/konsistenz.md`, ändert sonst nichts |
| `/diagramme [ID]` | einmal zum Vervollständigen, danach über `/sync` | Diagrammkatalog `docs/diagramme/` |
| `/praesentation P<n>` | vor jeder Pflichtpräsentation | Folien, Sprechernotizen, abgehakte Checkliste |
| `/board [plan \| anwenden]` | einmal zum Einrichten, danach je Woche und vor jeder Präsentation | Issues je Story, Bug und Aufgabe, Board und Milestones passen zum Backlog |
| `/pr F-XX` | nach `/feature` und dem eigenen Push | Pull Request mit `Closes #Issue` und zweiter Person als Reviewer |
| `/nutzertest vorbereiten \| auswerten` | vor und nach End-User-Tests | Leitfaden, Protokollvorlage, Auswertung mit SUS, Feedback im Register |

## Freigabepunkte des Menschen

1. Vision
2. Konsequenz aus jedem Feedback
3. Architektur (beim Start und wenn ein Epic sie ändert)
4. Liste der Stories eines Epics
5. Spec jeder Story
6. Push und Merge jeder Story, nach eigenem Ausprobieren der App und Review durch eine zweite Person im Pull Request
7. Anlegen von Issues auf GitHub (Plan des trackers)

## Automatische Prüfungen

| Prüfung | Wann | Wirkung |
| --- | --- | --- |
| Schutz-Hook | vor jedem Schreiben und jedem Shell-Befehl eines Agenten | Aktion wird abgelehnt |
| `make check` | vor jedem Commit, durch Agenten | Agent darf nicht weiter |
| `make trace` | je Story und in der CI | zeigt Lücken zwischen Feedback, Story, Kriterium und Test |
| `make docs-check` | in der CI bei jedem Pull Request | blockiert den Merge, wenn Code oder Doku seit dem letzten Abgleich geändert wurden, der Auditor Blockierendes meldet oder die Abgabe interne Notizen enthält |
| Git-Hooks (`.githooks/`) | bei jedem Commit und Push, egal ob Claude, Codex oder ein Mensch | kein Commit auf `main`, keine `.env`, Betreff mit Issue-ID, KI-Co-Author-Zeilen werden entfernt; Push nur mit grünem `make check` und abgeglichener Doku |
| Action „Issues aus dem Backlog“ (`.github/workflows/issues.yml`) | nach jedem Merge nach `develop`, der `docs/backlog.md` oder `docs/management/team.md` ändert | legt je Story ein Issue an (umgesetzte geschlossen mit `nachgetragen`), zieht Titel, Text und Labels nach, schließt entfernte; schließt außerdem bei jedem Merge eines Pull Requests nach `develop` die Issues aus „Closes #…“; Zuweisung über die Spalte „Wer“ und die Konten in `team.md` (`scripts/issues-sync.mjs`) |
| Hook bei jeder Eingabe | bei jeder normalen Eingabe (die Menschen tippen keine Befehle) | ordnet die Eingabe einem Ablauf aus `.claude/commands/` zu; Wünsche an die App laufen über `aenderung` |
| Hook am Antwortende | wenn Claude eine Antwort beendet | startet einmal den Abgleich, wenn sich seit dem letzten Abgleich Code, Doku, Specs oder Abgabetexte geändert haben |
| `make pdf` | in `/sync` und `/abgabe` | baut die PDFs mit Deckblatt, Verzeichnissen und Seitenzahlen; meldet fehlende Autorenanteile und fehlerhafte Diagramme |
| `make diagrams` | nach jeder Diagrammänderung, durch den diagrammer | Syntaxfehler in Diagrammen blockieren den Schritt |
| auditor | in `/sync`, `/audit`, `/abgabe`, `/praesentation` | Widersprüche zwischen Code, Doku und Abgabe werden Befunde mit zuständiger Rolle |
| CI | bei jedem Pull Request | blockiert den Merge |
| SE-Eval | pro Epic | Bericht zum Vergleich über die Zeit |

## Bezug zu den Software-Engineering-Aktivitäten

| Aktivität | Umsetzung hier |
| --- | --- |
| Anforderungen: Ziele, Kontext, Hypothesen | `docs/vision.md` |
| Anforderungen: Erhebung mit echten Personen | `/feedback`, `docs/feedback.md`, `docs/feedback/roh/` |
| Anforderungen: funktional, Qualität, Randbedingungen, Szenarien | Spec je Story (Story, Szenario, Gegeben-Wenn-Dann, messbare Qualität) |
| Anforderungen: Priorisierung und Verhandlung | Backlog-Reihenfolge, Freigabe der Story-Liste |
| Anforderungen: Validierung | Regeln des planner gegen Mehrdeutigkeit, Freigabe der Spec, Feedback-Runde je Epic |
| Anforderungen: Traceability und Versionierung | Quelle je Story, Feature-ID in Spec, Branch, Commit, Test; `docs/traceability.md`; Git |
| Architektur: Treiber, Stil, Sichten, Entscheidungen | `docs/architecture.md`, `docs/decisions/` mit Quellen |
| Architektur: Bewertung | Prüfung durch architect bei jedem Epic, Freigabe durch den Menschen |
| Entwurf: Prinzipien | `docs/coding-standards.md`, Prüfpunkte E1 bis E7 im Review |
| Entwurf: Dokumentation | Abschnitt "Entwurf" in der Spec, Klassen- und ER-Diagramm in der Architektur |
| Implementierung: Kommentare, Konventionen | `docs/coding-standards.md`, Lint, Schutz-Hook |
| Implementierung: Code Smells, technische Schulden | reviewer, SE-Eval, `docs/tech-debt.md` |
| Test: Unit, Integration, System, Abnahme, Nutzertest | `docs/teststrategie.md` |
| Test: Reviews und Inspektionen | `docs/review-leitfaden.md`, `specs/F-XX/review.md`, Review im Pull Request |
| Test: Fehlerverfolgung | Tickets mit Vorlage "Fehler" im Projekt-Board |
| Konfigurationsmanagement | Issue, Branch und Pull Request je Story, Review durch zweite Person, geschützter `main` |
| Projekt-Tracking (Aufgabe §4) | GitHub Issues und Project-Board über `/board`, Burndown und Verteilung über `make board` |
| Pflichten der Aufgabenstellung | `docs/kurs/pflichten.md`, geprüft vom auditor (K10) |
| Management: Praktiken, Reflexion, Probleme | `docs/management/praktiken.md`, `retros/`, `probleme.md` |
| Management: Aufwand und Statistik | `docs/management/zeiterfassung.csv`, `make stats` |
| Messung | SE-Eval, siehe `docs/se-eval.md` |
| Abgabe | `docs/abgabe.md`, `/abgabe` |
