# Mgmt-05: Commits je Woche

- Art: Balkendiagramm (xychart)
- Zweck: Wie verteilt sich die Entwicklungsarbeit über die Wochen des Projekts?
- Notation: Ein Balkendiagramm zeigt Zählwerte je Zeitabschnitt am klarsten.
- Quellen: `docs/management/statistik.md`, Abschnitt „Commits je Woche“ (erzeugt von `make stats` am 2026-12-08, Commit a727900); Summe aller Personen je Woche, 227 Commits insgesamt
- Verwendet in: management 8
- Stand: a727900 · 2026-12-08

```mermaid
xychart-beta
  title "Commits je Woche (alle Personen)"
  x-axis ["09.11.", "23.11.", "30.11.", "07.12."]
  y-axis "Commits" 0 --> 160
  bar [1, 72, 1, 153]
```

**Legende / Lesehilfe:** Jeder Balken zeigt die Commits einer Woche, die am genannten Montag beginnt (2026). Wochen ohne Commits fehlen in der Statistik und damit im Diagramm. Die Zahlen zeigen Aktivität, keine Leistung; der größte Teil der Arbeit liegt in der Woche ab 07.12.
