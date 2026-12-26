# Iterationen

Eine schriftliche Sprintplanung gab es nicht. Diese Übersicht ist am 26.12.2026 nachträglich aus dem Verlauf entstanden: aus Commits,
Pull Requests, Issues, Backlog und Entscheidungsnotizen. „Geplant“ nennt nur, was zur selben Zeit schriftlich festgehalten war.
Das Ziel je Abschnitt haben wir aus diesen Quellen abgeleitet. Die Abschnitte sind Arbeitsblöcke, keine Sprints fester Länge.

Tabelle: Arbeitsabschnitte mit geplantem und erreichtem Umfang

| Nr. | Zeitraum | Ziel | Geplanter Umfang | Erreicht | Nicht erreicht | Beleg |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | 23.11.2026 | Release 1 lauffähig machen | 14 Stories „Release 1“ im Backlog | App mit Karte, Suche, Konto, Erstellen und Teilnehmen; am Abend 11 Stories umgesetzt | 3 Stories teilweise (F-12, F-13, F-22); alle 14 seit 26.12.2026 umgesetzt | 72 Commits, Backlog und Testbericht vom selben Tag |
| 2 | 06.12.2026–07.12.2026 | Anforderungen ordnen, Hallenpilot zeigen | Gliederung in 9 Epics; sechs Stories des Hallenpilots (ADR-0011) | 26 Use Cases, Diagrammkatalog, Hallenpilot mit Betreiberseite im Demo-Modus | alle sechs Stories „teilweise“, damals ohne Datenbanklauf; F-38 und F-41 offen | Pull Request #1, ADR-0011 bis ADR-0013 |
| 3 | 07.12.2026–09.12.2026 | Hallenpilot verbessern, Nutzertest auswerten, Präsentation 6 | 9 Issues im Meilenstein „P7 – Abschluss & Abgabe“, dazu 23 weitere Issues vom 08. und 09.12. | die 9 Issues des Meilensteins und 18 der weiteren bis 09.12. geschlossen; Nutzertest mit 1 Person | 4 von 5 Testpersonen; F-59 (Überblick vor dem Veröffentlichen); BUG-06 und BUG-07 erst am 26.12. behoben | Issues #2–#62, Pull Requests #6–#65 |
| 4 | 09.12.2026–14.12.2026 | Bezahlen einer Halle als Demo zeigen | Stories F-64 bis F-67, F-70 und F-71 (ADR-0015); F-72 bis F-83 kamen am 12. und 13.12. dazu | Bezahlen, Anteile und Zahlungsstand im Stripe-Testmodus | kein echtes Bezahlen (bewusst); nur im Demo-Modus | ADR-0015, Pull Request #66 |
| 5 | 15.12.2026 | Präsentation 7 vorbereiten, Tests reparieren | kein schriftlicher Plan gefunden | Präsentation 7; Tests an die Zahlungs-Demo angepasst | menschliches Review und weitere Nutzertests | 5 Commits vom 15.12. |
| 6 | 26.12.2026 | Abgabe vorbereiten | Issues #67, #70 und #71 | Impressum, Datenschutz, Fehler BUG-06, BUG-07 und BUG-11, Datenbankprüfung, Migrationen live | bei Redaktionsschluss offen: Pull Requests #74 bis #76, Nutzertests, Zeiterfassung | Issues, Pull Requests #68–#76 |

## So lässt sich die Übersicht prüfen

- Commits je Abschnitt: `git log --since=<Tag> --until=<Tag> origin/develop`
- Backlog zum Abschnitt 1: `git show 004a9fa:docs/backlog.md` (Zeile „Release 1: 14 Stories“)
- Pull Requests und Issues: `gh pr list --state all`, `gh issue list --state all`
- Arbeit vor dem 10.11.2026 (Erhebung, Präsentationen 1 bis 3, Prototyp) liegt außerhalb des Repositorys und fehlt hier.
