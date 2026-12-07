---
description: Projekt-Board auf GitHub mit Backlog, Fehlern und offenen Pflichtpunkten abgleichen (Issues, Labels, Milestones)
argument-hint: "[plan | anwenden]"
---
Gleiche das Projekt-Tracking ab: $ARGUMENTS (ohne Angabe: plan, danach Freigabe, danach anwenden)

Du bist der Orchestrator. Grundlage: Aufgabenstellung §4 (Board, Fortschritt jederzeit sichtbar) und §3.1 (Defekte als Tickets),
in `docs/kurs/pflichten.md` KP-06, KP-07, KP-09.

1. Prüfe `gh auth status`. Fehlt die Anmeldung oder die Berechtigung `project`: stoppe und nenne mir `gh auth refresh -s project`.
   Prüfe, ob `docs/management/team.md` GitHub-Konten enthält. Wenn nicht: sage es mir; Issues werden dann ohne Zuweisung angelegt.
2. tracker (Auftrag merges), danach tracker (Auftrag plan): schreibe `docs/management/board-plan.md`.
   Prüfung: jede Story aus dem Backlog, jeder Fehler aus dem Fehlerprotokoll und jeder offene Pflichtpunkt kommt im Plan vor
   oder hat ein vorhandenes Issue.
3. STOPP. Zeige mir den Plan zusammengefasst: Anzahl neuer Issues je Art und Bereich, Änderungen, zu schließende Issues,
   nachgetragene Issues. Issues auf GitHub sind für alle mit Zugriff sichtbar und tragen das heutige Datum. Warte auf meine Freigabe.
4. tracker (Auftrag anwenden). Prüfung: Spalte "Ticket" im Backlog gefüllt, `make board` gelaufen.
5. Committe `docs/backlog.md`, `docs/testing/fehlerprotokoll.md`, `docs/management/board*.md`, wenn ich nicht auf `main` bin:
   `F-00: Board mit Backlog abgeglichen`.
6. STOPP. Nenne mir die Board-Adresse, die Zahl offener Issues je Person und was ich noch tun muss
   (Board anlegen, falls es fehlt; Professor einladen, Aufgabenstellung §10; GitHub-Konten in `team.md`).
