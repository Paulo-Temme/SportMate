# Mgmt-06: Codezuwachs über die Zeit

- Art: Liniendiagramm (xychart)
- Zweck: Wie wächst der Umfang des Repositorys (Zeilen) über die Wochen?
- Notation: Ein Liniendiagramm zeigt den kumulierten Stand über die Zeit.
- Quellen: `docs/management/statistik.md`, Abschnitt „Codezuwachs über die Zeit“, Spalte „Stand“ (erzeugt von `make stats` am 2026-12-26, Commit a99f8ad); Lockfiles und erzeugte Dateien sind ausgenommen
- Verwendet in: management 10.3
- Stand: a99f8ad · 2026-12-26

```mermaid
xychart-beta
  title "Zeilen im Repository (kumuliert, Ende der Woche)"
  x-axis ["09.11.", "23.11.", "30.11.", "07.12.", "14.12.", "21.12."]
  y-axis "Zeilen" 0 --> 80000
  line [1, 25104, 30684, 70975, 71407, 73941]
```

**Legende / Lesehilfe:** Die Linie zeigt den Stand der Zeilen am Ende der Woche, die am genannten Montag beginnt (2026). Wochen ohne Commits fehlen in der Statistik und damit im Diagramm. Zeilen sind ein grobes Maß für Umfang, nicht für Leistung; auch Doku und Tests zählen mit.
