---
description: Diagrammkatalog vervollständigen – fehlende Diagramme zeichnen, vorhandene mit dem Code abgleichen
argument-hint: "[Katalog-ID, zum Beispiel design-05 | alle]"
---
Vervollständige die Diagramme: $ARGUMENTS (ohne Angabe: alle mit Status "fehlt" oder "veraltet")

Du bist der Orchestrator.

1. Lies `docs/diagramme/README.md`. Liste die Einträge mit Status "fehlt" oder "veraltet".
2. Erster Lauf (Katalog noch ohne Dateien): diagrammer übernimmt die vorhandenen Mermaid-Blöcke aus
   `docs/architecture.md`, `docs/prozess.md` und `abgabe/*.md` als Ausgangspunkt in je eine Katalogdatei,
   gleicht sie mit dem Code ab und verbessert sie nach seinen Qualitätsregeln.
   Danach architect: ersetzt die Mermaid-Blöcke in `docs/architecture.md` durch Verweise auf die Katalogdateien.
3. diagrammer: zeichne die fehlenden Diagramme, höchstens 8 je Aufruf; bei mehr rufst du ihn mehrmals auf.
   Prüfung: Datei je Diagramm vorhanden, `make diagrams` grün, Katalog aktualisiert.
4. Meldet der diagrammer Widersprüche zwischen Code und Architektur: architect gleicht den Text an
   (Nachdokumentation) oder, wenn es eine Entscheidung ist, STOPP und frage mich.
5. auditor: Prüfung K2 und K3.
6. STOPP. Zeige mir die neuen und geänderten Diagramme (Pfad der SVG in `docs/diagramme/svg/`), offene Einträge im Katalog
   und gemeldete Widersprüche. Danach arbeitest du `.claude/commands/sync.md` ab, damit die Abgabedokumente die Diagramme übernehmen.
