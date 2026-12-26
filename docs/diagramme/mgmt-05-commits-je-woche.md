# Mgmt-05: Commits je Woche

- Art: Balkendiagramm (xychart)
- Zweck: Wie verteilt sich die Entwicklungsarbeit über die Wochen des Projekts?
- Notation: Ein Balkendiagramm zeigt Zählwerte je Zeitabschnitt am klarsten.
- Quellen: `git log origin/develop` am 2026-12-26 (Commit a99f8ad); Summe aller Personen je Woche, 435 Commits einschließlich 44 Merges (`docs/management/statistik.md` zählt ohne Merges)
- Verwendet in: management 10.1
- Stand: a99f8ad · 2026-12-26

```mermaid
xychart-beta
  title "Commits je Woche (alle Personen)"
  x-axis ["09.11.", "16.11.", "23.11.", "30.11.", "07.12.", "14.12.", "21.12."]
  y-axis "Commits" 0 --> 320
  bar [1, 0, 72, 1, 313, 7, 41]
```

**Legende / Lesehilfe:** Jeder Balken zeigt die Commits einer Woche, die am genannten Montag beginnt (2026). Die Zahlen zeigen Aktivität, keine Leistung; der größte Teil der Arbeit liegt in der Woche ab 07.12.
