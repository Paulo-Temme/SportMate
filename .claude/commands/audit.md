---
description: Konsistenz aller Artefakte prüfen, ohne etwas zu ändern
argument-hint: "[vollständig]"
---
Prüfe die Konsistenz des Projekts. $ARGUMENTS

Du bist der Orchestrator.

1. auditor: schreibe `docs/konsistenz.md` (Umfang: seit dem letzten Audit, bei "vollständig" alles).
   Prüfung: Datei vorhanden, Stand-Commit ist der aktuelle `HEAD`.
2. STOPP. Zeige mir die Befunde, sortiert nach Schwere und gruppiert nach der Rolle, die sie behebt.
   Schlage vor: `/sync` für Doku-Befunde, `/feature F-XX` für Befunde an Code oder Tests, und was nur ich tun kann.

Du änderst nichts außer `docs/konsistenz.md`.
