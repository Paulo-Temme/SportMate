---
description: Retrospektive für den Sprint vorbereiten und festhalten
argument-hint: "<Sprint, zum Beispiel S3>"
---
Bereite die Retrospektive vor für: $ARGUMENTS

Du bist der Orchestrator. Die Bewertung kommt vom Team, nicht von dir.

1. Führe `make stats` aus und lies `docs/management/statistik.md`.
2. Sammle Fakten seit der letzten Retro in `docs/management/retros/`:
   fertige und offene Stories, Agenten-Stopps und Anzahl Versuche aus den `log.md`, blockierende Review-Befunde,
   neue Einträge in `docs/learnings.md`, `docs/tech-debt.md`, `docs/management/probleme.md`, neues Feedback,
   dazu aus `make board` und `docs/konsistenz.md` (K12, K13): geschlossene und offene Issues je Person, Burndown,
   Pull Requests und Reviews je Person, Abweichungen vom Prozess (Arbeit ohne Issue oder Pull Request, Commits außerhalb des Bereichs).
3. Lege `docs/management/retros/JJJJ-MM-TT-<sprint>.md` aus der Vorlage an und fülle nur den Abschnitt "Fakten".
4. STOPP. Stelle mir nacheinander die Fragen: Was lief gut? Was lief schlecht? Was ändern wir? Wer macht was bis wann?
   Trage meine Antworten wörtlich ein. Ergänze nichts Eigenes.
5. Jedes genannte Problem kommt mit Lösung, Verantwortlichem und Datum nach `docs/management/probleme.md`
   (Rubrik „Problemdokumentation“: alle Probleme mit nachvollziehbaren Lösungen).
6. Folgt aus der Retro eine neue Regel für Agenten: schlage die Änderung an `CLAUDE.md` oder einem Agenten vor
   und warte auf Freigabe.
7. Erinnere mich an fehlende Einträge in `docs/management/zeiterfassung.csv`.
