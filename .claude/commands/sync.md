---
description: Doku, Diagramme und Abgabedokumente an den aktuellen Stand anpassen (gesammelt vor Abgaben und Präsentationen)
argument-hint: "[vollständig]"
---
Gleiche alle Dokumente mit dem aktuellen Stand ab. $ARGUMENTS

Du bist der Orchestrator. Du schreibst selbst keine Dokumente, du rufst die Rollen auf und prüfst ihr Ergebnis.
Ziel: Nichts in Architektur, Diagrammen oder Abgabe widerspricht dem Code, dem Backlog oder dem Feedback.
Der Abgleich läuft gesammelt vor Abgaben und Präsentationen oder wenn ein Mensch ihn verlangt, nicht nach jeder Story (A-02).

0. Ist `gh` angemeldet (`gh auth status`): tracker (Auftrag merges). Gemergte Stories setzt du im Backlog auf „umgesetzt“,
   wenn die Bedingungen aus der Rückgabe erfüllt sind. Ohne `gh`: überspringen und am Ende erwähnen.
1. Bestimme den Umfang. Lies in `docs/konsistenz.md` den Commit des letzten Abgleichs.
   Liste die geänderten Dateien: `git diff --name-only <commit>..HEAD` und `git status --porcelain`.
   Bei "vollständig", beim ersten Lauf oder wenn der Commit fehlt: alles.
2. Führe `make check`, `make stats` und `make trace` aus, mit `gh` auch `make board`. Ist `make check` rot: nenne es mir und mach mit der Doku weiter.
3. Ordne die Änderungen zu und rufe nur die nötigen Rollen auf, in dieser Reihenfolge:
   | Geändert | Rolle | Auftrag |
   | --- | --- | --- |
   | `src/`, `supabase/migrations/`, `package.json`, `docs/decisions/` | architect | Text in `docs/architecture.md` an den Code angleichen, betroffene Diagramme nennen |
   | wie oben, dazu `docs/architecture.md`, `docs/backlog.md` | diagrammer | betroffene Diagramme in `docs/diagramme/` nachziehen, `make diagrams` grün |
   | `docs/management/statistik.md`, `docs/management/zeiterfassung.csv` | diagrammer | Management-Diagramme nachziehen |
   | alles | auditor | Konsistenzbericht `docs/konsistenz.md` |
   | Befunde "Behebt: architect/diagrammer" | architect/diagrammer | Befunde beheben (höchstens eine Runde) |
   | alles, was eine Quelle aus `docs/abgabe.md` ist | reporter | betroffene Abschnitte in `abgabe/*.md` nachziehen |
   | danach | auditor | zweiter Lauf, nur K7–K10 und K14 |
   Prüfung nach jeder Rolle: Datei geändert oder Begründung, warum nicht; `make diagrams` grün nach dem diagrammer.
4. Ändert der architect dabei eine Entscheidung (neue ADR, neuer Baustein, anderer Stil): STOPP, das ist ein Freigabepunkt.
   Reine Nachdokumentation von bereits gebautem Code braucht keine Freigabe.
5. Befunde für planner, tester oder coder (zum Beispiel AK-Wortlaut passt nicht zur Oberfläche) setzt du nicht selbst um.
   Trage sie als Punkt in `docs/backlog.md` bei der Story ein (Vermerk "Nacharbeit KON-XX").
6. Befunde für "Mensch" sammelst du für die Zusammenfassung.
6a. Haben sich Abgabedokumente geändert: `make pdf` (abgabefertige PDFs mit Deckblatt und Verzeichnissen). Danach immer
    `make docs-check STRICT=1` (nach dem Commit aus Schritt 7 grün).
    Warnungen außer fehlenden Autorenanteilen gibst du an den reporter zurück (eine Runde).
7. Committe die Dokumente und PDFs, wenn ich auf einem Branch außer `main` bin und `make check` grün ist:
   `F-00: Doku an Stand <kurzer Hash> angeglichen` (bei Anlass Story: deren Feature-ID). Die Worte „Doku an Stand“ bleiben
   immer im Betreff: daran erkennen `make docs-check` und der Hook am Antwortende den Abgleich selbst.
8. STOPP. Fasse kurz zusammen:
   - welche Dokumente und Diagramme geändert wurden,
   - Ergebnis des Auditors (blockierend / weitere Befunde / "Konsistent"),
   - was nur der Mensch erledigen kann (Freigaben, echtes Feedback, Stunden, Autorenanteile, Board),
   - ob vor der nächsten Präsentation `/praesentation` neu laufen sollte.

Du führst niemals `git push`, `git pull` oder `git merge` aus.
