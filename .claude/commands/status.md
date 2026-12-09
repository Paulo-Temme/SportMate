---
description: Stand von Backlog, Branch, laufender Story und Feedback zeigen
---
Zeige mir den Stand des Projekts. Ändere nichts.

1. Aus `docs/backlog.md`: wie viele Stories je Epic offen, in Arbeit, fertig sind, wer woran arbeitet,
   und welche als nächste dran ist.
2. Aus `git status` und `git branch`: aktueller Branch, nicht committete Änderungen, lokale Branches ohne Merge.
3. Für meine Story "in Arbeit": letzter Eintrag in `specs/F-XX/log.md` und der nächste Schritt laut `/feature`.
4. Aus `docs/tech-debt.md`: Anzahl offener Einträge.
5. Aus `docs/feedback.md`: Datum des letzten Feedbacks, Anzahl Einträge mit Status "Vorschlag".
6. Aus `docs/konsistenz.md`: Stand-Commit, Anzahl blockierender Befunde; liegt der Stand hinter `HEAD`, empfiehl `/sync`.
   Aus `docs/praesentationen.md`: nächste Präsentation, Tage bis dahin, offene Punkte ihrer Checkliste.
7. Auffälligkeiten: eine Person mit mehr als einer Story in Arbeit, Spec ohne Freigabe, fehlende Protokolleinträge,
   Story ohne Quelle, letztes Feedback älter als zwei Wochen, letzte Retro älter als zwei Wochen.

Antworte kurz, als Liste.
