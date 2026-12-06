---
description: Folien einer Pflichtpräsentation (P1–P7) aus dem Stand des Repos bauen
argument-hint: "P<n>, zum Beispiel P6"
---
Baue die Folien für: $ARGUMENTS

Du bist der Orchestrator.

1. Lies in `docs/praesentationen.md` Termin und Checklisten. Ist der Termin vorbei, frage nach, ob wirklich diese Präsentation gemeint ist.
2. Führe `make board` aus (Board-Statistik und Burndown für die Folie „Tracking“). Führe `/sync` aus (Schritte 1–6), damit Folien und Repo zueinander passen. Gibt es blockierende Befunde: nenne sie und mach weiter.
3. presenter: baue die Folien nach `docs/praesentationen.md`.
   Prüfung: `.pptx`, `notizen.md` und `checkliste.md` in `abgabe/praesentation-<n>/` vorhanden; jede Zahl in `notizen.md` mit Quelle.
4. auditor: Prüfung K9 für diese Präsentation.
5. STOPP. Zeige mir:
   - die offenen Punkte der Checkliste (ohne sie gibt es kein "Bestanden"),
   - was das Team einfügen muss (Board-Screenshot, Namen je Folie, Demo),
   - wer welchen Teil vorträgt laut `docs/management/team.md` (alle Teammitglieder müssen eingebunden sein).
