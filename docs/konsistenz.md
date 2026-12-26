# Konsistenzbericht

Stand: `a99f8ad` · 26.12.2026 · Umfang: Abschlussprüfung vor der Abgabe (Aufgabe A-09) gegen die Kursbeschreibung: Anforderungen, Entwurf,
Implementierung, Testen, Management und Feedback mit Code, Tests, Git und GitHub verglichen. Frühere Berichte stehen im Git-Verlauf dieser Datei.

Prüfbefehle: `make coverage` 1666 bestanden, 2 übersprungen · E2E 366 bestanden, 2 übersprungen (zweiter Lauf, `docs/testing/testbericht.md`) ·
Lint 0 Fehler, Typprüfung grün · `make trace`, `make stats`, `make board`, `make docs-check`.
Entwurf und Code wurden stichprobenartig über alle Epics verglichen, nicht Zeile für Zeile.

## Offene Befunde
| ID | Schwere | Befund | Behebt |
| --- | --- | --- | --- |
| KON-28 | sollte | Autorenanteile, Zeiterfassung und Reflexion sind nicht eingetragen | Mensch |
| KON-32 | sollte | Gehostete Version zeigt nicht den Stand von `main` | Mensch |
| KON-19 | sollte | BUG-01 bis BUG-04 ohne Ticket; Issues #70 und #71 noch offen | Mensch |
| KON-33 | sollte | Link und Einladung zum Projekt-Board fehlen | Mensch |
| KON-24 | Hinweis | `make trace` meldet Tests zu Kriterien ohne eigene Spec, vor allem bei frühen Stories; die Kriterien stehen im Backlog | Mensch |
| KON-25 | Hinweis | Abweichungen von Kriterien bei F-37, F-39, F-42 und F-43 sind im Backlog beschrieben, nicht umgebaut | Mensch |

Weitere Lücken stehen in `abgabe/LUECKEN.md`.

## Ergebnis
0 blockierende, 6 weitere Befunde (4 sollte, 2 Hinweise).
