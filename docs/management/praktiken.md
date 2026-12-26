# Praktiken

Welche Praktiken das Team einsetzt, warum, und woran man im Repo sieht, dass sie eingehalten werden.
Vollständige Literaturangaben: `abgabe/management.md`, Kapitel 12.

| Praktik | Woher | Warum hier | Nachweis im Repo | Quelle |
| --- | --- | --- | --- | --- |
| User Stories mit Akzeptanzkriterien | XP, Scrum | Anforderungen aus Nutzersicht, klein genug für einen Tag | `docs/backlog.md`, `specs/F-XX/spec.md` | Cohn (2004): User Stories Applied |
| Test-Driven Development | XP | Anforderung wird vor der Lösung prüfbar; schützt vor Code, den niemand verlangt hat | getrennte Commits Tests → Code, `make trace` | Beck (2002): Test-Driven Development |
| Kleine Schritte, ein Branch je Story, Pull Request | Trunk-nahe Entwicklung | Prüfbare Änderungen, `main` bleibt lauffähig | Branch-Namen, Pull Requests | Hammant: Short-Lived Feature Branches |
| Continuous Integration | XP, DevOps | Fehler fallen am Pull Request auf, nicht bei der Abgabe | `.github/workflows/ci.yml`, CI-Läufe | Fowler (2006): Continuous Integration |
| Reviews in zwei Stufen | Inspektion | Zweites Augenpaar findet, was Tests nicht finden | `specs/F-XX/review.md`, Reviews im Pull Request | Fagan (1976): Design and code inspections |
| Entscheidungsnotizen | Architecture Decision Records | Begründungen bleiben auffindbar | `docs/decisions/` | Nygard (2011): Documenting Architecture Decisions |
| Kontinuierliches Kundenfeedback | Startup-Sicht des Kurses | Annahmen werden an echten Personen geprüft | `docs/feedback.md`, Quelle je Story | Ries (2011): The Lean Startup |
| Retrospektive je Sprint | Scrum | Prozess wird regelmäßig angepasst | nur Vorlage in `docs/management/retros/`, noch keine durchgeführt | Schwaber, Sutherland (2020): The Scrum Guide |
| Entwicklung mit KI-Agenten in festen Rollen und Freigabepunkten | eigene Wahl | Wiederholbarer Ablauf; der Mensch entscheidet an sechs Stellen | `.claude/`, `specs/F-XX/log.md` | Hong u. a. (2024): MetaGPT (Rollen; die Freigabepunkte sind eigene Wahl) |
| Messung mit SE-Eval | eigene Wahl | Qualität über die Zeit sichtbar, unabhängig von der eigenen Konfiguration | Berichte je Epic | – |

## Lebenszyklusmodell
Iterativ und agentengestützt mit Freigabepunkten. Begründung und Vergleich mit Scrum und Wasserfall: `abgabe/management.md`, Kapitel 1.

## Rollen im Team
Quelle: Präsentation 1 (Folie 5), Hauptverantwortliche vom Team am 07.12.2026 bestätigt. Eine Vertretung je Rolle legt das Team nicht
fest (Teamentscheidung vom 26.12.2026, Renat Schentler).

| Verantwortung | Person |
| --- | --- |
| Anforderungen | Julien |
| Architektur und Entwurf | Renat |
| Implementierung | Paulo |
| Qualitätssicherung | Niklas |
| Management | Niklas |

## Iterationen
Geplant und erreicht je Arbeitsabschnitt: `docs/management/iterationen.md`.
