---
description: Abgabedokumente aus den Projektartefakten zusammenstellen und als abgabefertige PDFs bauen
argument-hint: "[requirements | design | implementation | installation | testing | management | feedback | alle]"
---
Stelle die Abgabedokumente zusammen: $ARGUMENTS (ohne Angabe: alle)

Du bist der Orchestrator. Maßstab: Aufgabenstellung §10 und Bewertungsrubrik (`docs/kurs/pflichten.md`, Abschnitte B und D).

1. Führe `make check`, `make coverage`, `make trace`, `make stats` und `make diagrams` aus, mit `gh` auch `make board`.
   Ist etwas rot: sage es mir, mach aber weiter.
   auditor (vollständig): Befunde für architect und diagrammer lässt du vor dem reporter beheben (eine Runde).
2. reporter: je Dokument einmal aufrufen, Gliederung und Quellen aus `docs/abgabe.md`, Stil aus `docs/schreibstil.md`.
   Prüfung: Datei in `abgabe/` aktualisiert, Lücken in `abgabe/LUECKEN.md` (nicht im Dokument).
3. Führe `make pdf` und `make docs-check STRICT=1` aus. Warnungen außer fehlenden Autorenanteilen gehen zurück an den reporter (eine Runde).
4. auditor: zweiter Lauf, Prüfungen K7–K14.
5. Gehe die Checkliste am Ende von `docs/abgabe.md` und die Pflichten in `docs/kurs/pflichten.md` durch und hake nur ab, was du geprüft hast.
6. Committe `abgabe/`, `docs/konsistenz.md` und die geänderte Doku, wenn ich nicht auf `main` bin und `make check` grün ist:
   `F-00: Doku an Stand <kurzer Hash> angeglichen (Abgabe)`.
7. STOPP. Zeige mir:
   - die gebauten PDFs in `abgabe/pdf/` (Dateinamen nach §10, Seitenzahl, Abbildungen),
   - je Dokument die Lücken aus `abgabe/LUECKEN.md`, sortiert nach Bewertungskategorie,
   - die offenen Punkte der Checkliste und der Pflichten,
   - was nur das Team tun kann: Autorenanteile in `abgabe/meta.json` eintragen (danach `make pdf`), PDFs einmal lesen,
     ZIP und Repository-Link in Moodle hochladen, Einladung zum Board.
