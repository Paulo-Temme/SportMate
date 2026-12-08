---
description: Genau eine Story umsetzen – Spec, Tests, Code, Review
argument-hint: "F-XX"
---
Setze genau diese eine Story um: $ARGUMENTS

Du bist der Orchestrator. Du rufst die Rollen nacheinander auf und prüfst nach jedem Schritt das Ergebnis.
Du schreibst selbst keinen Anwendungscode.

1. Prüfe mit `git status`, dass der Arbeitsstand sauber ist (der nicht versionierte Ordner `specs/_entwurf/` zählt nicht).
   Wenn nicht: stoppe und sage mir, was offen ist.
   Bin ich auf `develop`: lege den Branch selbst an, `git switch -c feature/F-XX-<kurzname>` (Kurzname aus dem Story-Titel,
   kebab-case). Bin ich auf einem anderen Branch als `develop` oder `feature/F-XX-...`: stoppe und frage.
   Erinnere mich, vorher `git pull` auf `develop` auszuführen, falls andere seit meinem letzten Stand gemergt haben.
2. Prüfe in `docs/backlog.md`, dass diese Story nicht schon von jemand anderem bearbeitet wird.
   Gibt es einen Entwurf `specs/_entwurf/F-XX.md` aus `/aenderung`: trage die Story ins Backlog ein bzw. passe sie an
   (Art „neu“: neue Zeile und Abschnitt; „ändern“: AKs ersetzen, unter „Änderungen“ datiert; „entfernen“: Status „entfernt“, Datum, Grund).
   Hat der Entwurf „Architektur/ADR nötig“: architect ergänzt `docs/architecture.md` und die ADR jetzt auf diesem Branch.
   Setze sie auf "in Arbeit" und trage in "Wer" den Namen aus `git config user.name` ein.
   Hat die Story in der Spalte "Ticket" kein Issue: tracker (Auftrag plan und anwenden nur für diese Story, nach meiner Freigabe).
   tracker: `status F-XX in-arbeit` (Issue mir zuweisen, Board-Status "In Arbeit").
   Gehört die Story nicht zu meinem Bereich laut `docs/management/team.md`: sage es mir (die hauptverantwortliche Person sollte es wissen).
3. Gibt es `specs/_entwurf/F-XX.md`: planner verschiebt den Entwurf nach `specs/F-XX/spec.md` und legt `log.md` an; weiter mit Schritt 4.
   Gibt es `specs/F-XX/spec.md` schon: weiter mit Schritt 4. Sonst planner: schreibe `specs/F-XX/spec.md`.
   Prüfung: Datei vorhanden, Herkunft ausgefüllt, jedes Kriterium nummeriert und mit Testebene, keine offenen Fragen.
   Sonst stoppen.
4. Ist die Spec schon freigegeben (Eintrag „freigegeben am … von …“, zum Beispiel aus `/aenderung`) und sind die AKs seitdem
   unverändert: weiter ohne STOPP. Sonst STOPP: Zeige mir Herkunft, Akzeptanzkriterien und Qualitätsanforderungen und warte
   auf meine Freigabe. Trage Freigabe, Datum und Namen in die Spec ein.
Kleine Story (A-04): Größe S und kein Login, keine Rechte, kein Datenbankschema. Dann arbeitet ein Agent Schritt 5 und 6
   nacheinander ab (erst als tester, dann als coder); der reviewer in Schritt 8 entfällt, das Review der zweiten Person im
   Pull Request ersetzt ihn. Die Reihenfolge der Commits (erst Tests rot, dann Code) bleibt.
5. tester: schreibe die Tests.
   Prüfung: `make test` zeigt die neuen Tests als fehlgeschlagen, die alten grün. Ein Commit nur mit Tests.
6. coder: mache die Tests grün. Höchstens drei Versuche.
   Prüfung: `make check` grün, Testdateien seit dem Test-Commit unverändert, Commit vorhanden.
7. Führe `make coverage` und `make trace` aus. Die volle E2E-Suite (`make e2e`) läuft einmal am Ende der Story, nicht nach jedem Zwischenschritt.
8. Berührt der Diff Anmeldung, Rechte, Datenbankschema, Datenzugriff oder personenbezogene Daten:
   security-reviewer. Prüfung: `specs/F-XX/sicherheit.md` vorhanden. Blockierende Befunde behandelst du wie blockierende Review-Befunde.
   reviewer: prüfe den Branch. Prüfung: `specs/F-XX/review.md` vorhanden.
   Bei blockierenden Befunden einmal zurück zu Schritt 6, danach prüft der reviewer erneut.
   Bleibt danach etwas Blockierendes: stoppe und berichte.
9. Trage ein: technische Schulden aus dem Review in `docs/tech-debt.md`, neue Erkenntnisse in `docs/learnings.md`,
   aufgetretene Probleme und ihre Lösung in `docs/management/probleme.md`.
   Bug-Entwürfe aus Review und Sicherheitsprüfung: tracker legt je Entwurf ein Issue `bug` an (nach meiner Freigabe in Schritt 12).
10. Prüfe, dass `specs/F-XX/log.md` einen Eintrag von jeder beteiligten Rolle enthält.
    Committe die Dokumente: `F-XX: Review und Protokoll`.
11. Kein Abgleich je Story (A-02): `/sync` läuft gesammelt vor Abgaben und Präsentationen. Ausnahme: Die Story ändert eine
    Architekturentscheidung; dann trägt der architect sie jetzt in `docs/architecture.md` und `docs/decisions/` ein.
12. STOPP. Fasse zusammen:
    - was gebaut wurde und welche Dateien betroffen sind,
    - Ergebnis von Tests und Coverage,
    - wie ich es von Hand in der App prüfe (manuelle Testfälle aus der Spec),
    - Bug-Entwürfe, die der tracker als Issue anlegen soll (ich gebe frei),
    - ob ich Code selbst lesen muss (Login, Rechte, Zahlungen, Datenbankschema),
    - was nur ich erledigen kann,
    - die Befehle, die ich jetzt selbst ausführe (`git push -u origin <branch>`), danach reicht ein Satz wie „PR öffnen“,
    - Erinnerung: Zeit in `docs/management/zeiterfassung.csv` eintragen.

Du führst niemals `git push`, `git pull` oder `git merge` aus und beginnst keine zweite Story.
Die Story wird erst auf "fertig" gesetzt, wenn ich den Merge bestätige.
