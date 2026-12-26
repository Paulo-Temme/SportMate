# SportMate – Projektmanagement

## 1. Lebenszyklusmodell und Vorgehen

### 1.1 Geplant (Präsentation 1, 30.09.2026)

- **Modell:** agil und iterativ, an Scrum angelehnt; zweiwöchige Iterationen mit Planung, Umsetzung, Review und Retrospektive.
- **Praktiken:** priorisierte User Stories, wöchentlicher Teamabgleich, Code-Reviews und automatisierte Tests bei jedem Push.
- **Begründung:** Bedarf und Buchungsablauf waren unsicher. Kurze Iterationen erlauben frühes Nutzerfeedback und passen
  zu den festen Präsentationsterminen.
- **Fertig bedeutet:** Akzeptanzkriterien erfüllt, Review abgeschlossen, Tests bestanden.

(Quelle: `SportMate_Praesentation_1.pptx`, Folie 6.)

### 1.2 Umgesetzt: iterativer, agentengestützter Prozess mit Freigabepunkten

Seit dem Aufsetzen des Repositorys (23.11.2026) arbeitet das Team nach dem in `docs/prozess.md` beschriebenen Ablauf:
Echtes Feedback und die Vision speisen das Backlog; je Epic werden Stories zerlegt; je Story entstehen Spec, Tests,
Code und Review in fester Reihenfolge durch KI-Agenten. Ein Mensch gibt an sechs Stellen frei und führt Push und Merge
selbst aus. Nach jedem Epic folgen Messung (SE-Eval), Retrospektive und eine Feedbackrunde mit der neuen Version.

Rechtecke sind Arbeitsschritte mit der
ausführenden Agentenrolle, Sechsecke die sechs Freigabepunkte (FP) des Menschen aus `docs/prozess.md`. Ohne Freigabe geht
der Orchestrator nicht weiter; ein blockierender Review-Befund schickt die Story einmal zurück an den coder, nach drei
gescheiterten Versuchen stoppt der Orchestrator und berichtet (`CLAUDE.md`).

```mermaid
flowchart TD
  V["Vision<br/>/start, docs/vision.md"] --> FP1{{"FP 1<br/>Vision freigeben"}}
  FP1 --> A["Architektur<br/>Rolle architect"]
  A --> FP3{{"FP 3<br/>Architektur freigeben"}}
  FB["Echtes Feedback auswerten<br/>/feedback, Rolle analyst"] --> FP2{{"FP 2<br/>Konsequenz je Feedback"}}
  FP2 --> BL["Backlog<br/>docs/backlog.md"]
  BL --> E["Epic in Stories zerlegen<br/>/epic, Orchestrator"]
  FP3 --> E
  E --> FP4{{"FP 4<br/>Story-Liste freigeben"}}
  FP4 --> S["Spec je Story<br/>/feature, Rolle planner"]
  S --> FP5{{"FP 5<br/>Spec freigeben"}}
  FP5 --> T["Fehlschlagende Tests<br/>Rolle tester"]
  T --> C["Tests grün machen<br/>Rolle coder, make check"]
  C --> R["Review in zwei Stufen<br/>Rolle reviewer"]
  R -->|blockierender Befund, einmal| C
  R --> FP6{{"FP 6<br/>Mensch probiert aus, zweite Person<br/>reviewt, Push und Merge"}}
  FP6 --> CI["CI prüft<br/>.github/workflows/ci.yml"]
  CI --> N{"Epic fertig?"}
  N -->|nein| S
  N -->|ja| SE["SE-Eval messen, /retro,<br/>Feedbackrunde mit neuer Version"]
  SE --> FB
  SE -.->|vor Präsentation und Abgabe| AB["Abgabedokumente<br/>/abgabe, Rolle reporter"]
  classDef gate fill:#fde7df,stroke:#c2431f
  class FP1,FP2,FP3,FP4,FP5,FP6 gate
```

Abbildung: Prozessdiagramm – Agentenrollen und Freigabepunkte


Wie oft die Freigabepunkte im Projekt tatsächlich durchlaufen wurden, ist nicht belegt: Vision, Backlog und
einzelne Specs tragen noch „Freigabe offen“, und die Commits für Release 1 liegen direkt auf `develop` statt auf einem Branch je
Story (Abschnitte 3.4 und 4). Der Hallenpilot E-8 lief am 07.12.2026 auf einem Branch für das ganze Epic
(`feature/E-8-hallenpilot`) mit Merge-Commit `7685d8a`, aber ohne Pull Request. Danach liefen die Stories auf eigenen Branches mit Pull Requests (42 Pull Requests, alle gemergt, Stand 26.12.2026; Abschnitt 10.5). Das Diagramm beschreibt daher den
vereinbarten Prozess, nicht einen nachgewiesenen Verlauf.

Bezug zu Scrum/XP: Iterationen im Takt der Präsentationen, Backlog mit MoSCoW-Priorität, User Stories mit
Akzeptanzkriterien, TDD, CI, Retrospektive je Sprint (`docs/management/praktiken.md`).

### 1.3 Vergleich mit Alternativen

Verglichen wird das umgesetzte Vorgehen mit dem in Präsentation 1 geplanten Scrum-nahen Vorgehen und mit dem
Wasserfallmodell. Die Einordnung beruht auf den Projektdokumenten.

| Kriterium | Umgesetzt: iterativ, agentengestützt mit Freigabepunkten | Alternative 1: Scrum (geplant in P1) | Alternative 2: Wasserfall |
| --- | --- | --- | --- |
| Umgang mit unsicheren Anforderungen | Feedback kann nach jedem Epic einfließen (`/feedback`, FP 2); Backlog bleibt änderbar | ebenso: Backlog-Refinement je Sprint | schwach: Anforderungen werden zu Beginn festgeschrieben, späte Änderungen sind teuer |
| Feste Präsentationstermine P1–P7 | Iterationen im Takt der Präsentationen; je Termin ein vorführbarer Stand | Sprints passen zu festen Terminen | passt zu festen Phasenterminen, liefert lauffähige Software aber erst spät |
| Nachvollziehbarkeit (Anforderung → Test → Code) | hoch: Spec, Tests, Code und Review je Story mit Protokoll `specs/F-XX/log.md`; `make trace` | abhängig von der Teamdisziplin, nicht vorgegeben | hoch durch Phasendokumente, aber ohne automatische Prüfung |
| Rollen und Meetings | Agentenrollen fest, Menschen entscheiden an sechs Punkten; keine festen Meetings vorgegeben | Product Owner, Scrum Master, Entwicklungsteam; Planning, Daily, Review, Retro | Phasenverantwortliche; Abnahme je Phase |
| Qualitätssicherung | Tests zuerst (TDD), zweistufiges Review, CI, SE-Eval je Epic | nicht vorgegeben, meist mit XP-Praktiken kombiniert | Testphase nach der Implementierung |
| Eignung für KI-Agenten | gut: klare Eingaben (Spec) und prüfbare Ausgaben (Tests, `make check`) je Schritt | mittel: Rollen und Rituale sind auf Menschen zugeschnitten | mittel: große Phasen ohne frühe Rückmeldung |
| Risiken | Arbeit konzentriert sich auf wenige Sitzungen und zwei Personen; Beiträge der Personen schwer sichtbar; Freigaben können übersprungen werden | Ritualaufwand für ein kleines Team im Semester | Fehler in den Anforderungen fallen erst in der Testphase auf |

**Begründung der Wahl.** Bedarf, Zielgruppe und Buchungsablauf waren zu Beginn unsicher (Hypothesen H-1 bis H-5); das
spricht gegen ein Wasserfallmodell und für kurze Iterationen mit Feedback (so schon in Präsentation 1, Folie 6). Gegenüber
Scrum wurde die Umsetzung je Story in feste Agentenschritte mit Freigabepunkten zerlegt, weil der Code überwiegend mit
KI-Agenten entsteht: Die festen Schritte (Spec → Tests → Code → Review) machen jeden Agentenschritt prüfbar und lassen
den Menschen dort entscheiden, wo Agenten nicht entscheiden sollen (Ziele, Konsequenzen aus Feedback, Architektur,
Merge). Was dabei von Scrum übrig bleibt (Backlog, User Stories, Retrospektive), zeigt Abschnitt 4.

Literatur zu den Alternativen: Schwaber, K.; Sutherland, J. (2020): The Scrum Guide;
Royce, W. W. (1970): Managing the Development of Large Software Systems. Proceedings of IEEE WESCON.

## 2. Rollen im Team

| Verantwortung | Person | Aufgaben laut Präsentation 1 (Folie 5) |
| --- | --- | --- |
| Anforderungen | Julien | Interviews, User Stories und Akzeptanzkriterien; Kundenfeedback dokumentieren |
| Architektur und Entwurf | Renat | Systemstruktur, Datenmodell und Oberflächenentwurf |
| Implementierung | Paulo | Entwicklung koordinieren, Code integrieren, Coding-Regeln pflegen |
| Management und Qualitätssicherung | Niklas | Planung, Board, Tests und Fortschrittsdokumentation |

„Alle entwickeln und reviewen. Die Rollen sichern Koordination und vollständige Ergebnisse.“ (Folie 5)

Hauptverantwortliche für die Abgabedokumente, vom Team am 07.12.2026 bestätigt:

| Abgabedokument | Hauptverantwortlich | Dateiname |
| --- | --- | --- |
| Anforderungen | Julien | `Julien_requirements.pdf` |
| Architektur und Entwurf | Renat | `Renat_design.pdf` |
| Implementierung (+ Start- und Installationsanleitung) | Paulo | Ordner `Paulo_implementation/`, `Paulo_installation.pdf` |
| Testen | Niklas | `Niklas_testing.pdf`, Ordner `Niklas_testing/` |
| Management | Niklas | `Niklas_management.pdf` |
| Feedback-Dokumentation | Julien | `Julien_feedback.pdf` |

## 3. Arbeit mit KI-Agenten: Rollen, Freigabepunkte, was der Mensch entscheidet

### 3.1 Agentenrollen

| Rolle | Aufgabe | Schreibt nur in | Modell |
| --- | --- | --- | --- |
| Orchestrator (Hauptsitzung) | steuert Reihenfolge, prüft Ergebnisse, hält an Freigabepunkten | `docs/backlog.md`, `docs/learnings.md`, `docs/tech-debt.md`, `docs/management/` | Standard der Sitzung |
| analyst | echtes Feedback auswerten, Konsequenzen vorschlagen | `docs/feedback.md`, `docs/feedback/` | stark |
| architect | Architekturtreiber, Stil, Bausteine, Detailentwurf, Datenmodell | `docs/architecture.md`, `docs/decisions/` | stark |
| planner | Story in prüfbare Spec übersetzen | `specs/` | stark |
| tester | fehlschlagende Tests aus der Spec | Testdateien, `specs/` | mittel |
| coder | Tests grün machen | alles außer Testdateien, Spec und Review | mittel |
| reviewer | gegen Spec, Architektur und Regeln prüfen | `specs/F-XX/review.md`, `log.md` | stark |
| reporter | Abgabedokumente zusammenstellen | `abgabe/` | mittel |
| weitere: diagrammer, auditor, presenter, usability, tracker, security-reviewer | Diagramme, Konsistenz, Folien, Nutzertests, Issues, Sicherheit | je eigener Bereich (`docs/prozess.md`) | stark oder mittel |

Die Spalte „Schreibt nur in“ setzt der Schutz-Hook `.claude/hooks/guard.mjs` durch. Er lehnt außerdem für alle Agenten
`git push`, `git pull`, `git merge`, Commits auf `main`, `--no-verify` und `.env`-Dateien ab. Grenze: Der Hook prüft
Schreibwerkzeuge und git-Befehle; er ersetzt nicht das Lesen des Diffs durch den Menschen (`docs/prozess.md`).

Weitere Regeln für Agenten (`CLAUDE.md`): Der Orchestrator schreibt selbst keinen Anwendungscode, prüft nach jedem
Schritt das Ergebnis (Datei vorhanden, `make check`, Protokolleintrag), hält an Freigabepunkten an und stoppt nach drei
gescheiterten Versuchen. „Fertig“ heißt: Der Prüfbefehl ist gelaufen und seine Ausgabe wird genannt. Nichts erfinden:
kein Feedback, keine Personen, keine Messwerte, keine Literatur.

### 3.2 Freigabepunkte des Menschen

1. Vision
2. Konsequenz aus jedem Feedback
3. Architektur (beim Start und wenn ein Epic sie ändert)
4. Liste der Stories eines Epics
5. Spec jeder Story
6. Push und Merge jeder Story, nach eigenem Ausprobieren der App und Review durch eine zweite Person

Zusätzlich liest ein Mensch Code zu Login, Rechten, Zahlungen und Datenbankschema selbst; Agenten markieren solche
Stellen im Protokoll („Besondere Vorsicht“, z. B. `specs/F-01/log.md`).

### 3.3 Befehle

| Befehl | Wann | Ergebnis |
| --- | --- | --- |
| `/start` | einmal pro Projekt | Vision und Architektur |
| `/feedback <Rohmaterial>` | nach jedem Gespräch, Nutzertest, jeder Umfrage | Einträge im Feedback-Register, entschiedene Konsequenzen |
| `/epic <Beschreibung>` | pro Epic | Stories im Backlog mit Quelle, Architektur geprüft |
| `/feature F-XX` | pro Story | Spec, Tests, Code, Review auf einem Branch |
| `/status` | jederzeit | Stand von Backlog, Branch, laufender Story, Feedback |
| `/retro <Sprint>` | je Sprint | Retrospektive mit Fakten aus dem Repo und Antworten des Teams |
| `/abgabe [Bereich]` | vor Präsentationen und vor der Abgabe | Entwürfe der Abgabedokumente mit Liste der Lücken |

### 3.4 Stand der Freigaben (26.12.2026)

Alle ADRs sind angenommen und alle Feedback-Konsequenzen entschieden (0001–0010, 0012 und FB-01 – FB-58 am 26.12.2026,
Renat Schentler). Vision, Backlog und einzelne Specs tragen noch „Freigabe offen“. Das menschliche Review der Migration und der Anmelde-/Datenzugriffsdateien steht laut Review-Protokoll aus.

## 4. Praktiken mit Nachweis im Repository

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

Beobachtbare Einhaltung (geprüft am 23.11.2026):

- **Feature-ID in jeder Commit-Nachricht:** 55 von 56 Commits bis zum Endlauf-Commit `004a9fa` beginnen mit `F-xx:`; Ausnahme ist der „Initial commit“.
- **Tests vor Code, getrennt committet:** z. B. `5b05ecf` (Tests Kernlogik) vor `1c5de92` (Kernlogik), `d93e8de`
  (Akzeptanztests F-22) vor `90cf99b` (Umsetzung F-22), `787d9f8` vor `08cd177` (F-06).
- **CI:** `.github/workflows/ci.yml` mit `make trace`, `setup`, `lint`, `typecheck`, `coverage`, `build` bei jedem PR und
  Push auf `main`/`develop`.
- **Entscheidungsnotizen:** 15 ADRs in `docs/decisions/` (0001 bis 0015).
- **Protokolle der Agenten:** `specs/F-00`, `F-01`, `F-05`, `F-06`, `F-07`, `F-08`, `F-12`, `F-13`, `F-17`, `F-18`, `F-22`, `F-23`, `F-24`, `F-32` (`log.md`).
- **Ausnahme Tests vor Code:** `ded1894` (BUG-04) enthält Test und Umsetzung in einem Commit.
- **Hallenpilot E-8 (geprüft am 07.12.2026 aus `git log`):** 18 Commits auf `feature/E-8-hallenpilot`, alle mit Feature-ID
  (F-33 bis F-38, alte Pilot-IDs; heute F-4x usw. laut ADR-0013); je Story erst ein Test-Commit, dann die Umsetzung (z. B. `5569524` vor `068f881` für F-36 (heute F-42/F-43), `1e1be58` vor
  `1c978e0` für F-35); drei „Tests korrigiert“-Commits vor der jeweiligen Umsetzung; zwei neue ADRs (0011, 0012); Spec, Protokoll und Review je Story (damals `specs/F-33` … `specs/F-38`, heute `specs/F-43`, `F-49`, `F-50` statt `F-36` – `F-38`); Merge in `develop` als eigener
  Merge-Commit `7685d8a`. Nicht belegt: Pull Request, menschliches Review.
- **Branch und Pull Request je Story:** seit dem Hallenpilot eingehalten (42 Pull Requests, alle gemergt; Stand 26.12.2026).
  Ausnahmen: Die Stripe-Demo mit 18 Stories kam als ein Pull Request (#66), F-54 bis F-56 ebenso (#27). Die 55 Commits bis `004a9fa` liegen direkt auf `develop`.
- **Nicht belegt:** Reviews im Pull Request (GitHub zeigt bei keinem der 42 Pull Requests eines); Retrospektiven (nur Vorlage); Zeiterfassung (leer).

## 5. Werkzeuge

| Zweck | Geplant (Präsentation 1, Folie 7) | Eingesetzt (Nachweis) |
| --- | --- | --- |
| Anforderungen | GitHub Issues | Markdown im Repo: `docs/vision.md`, `docs/backlog.md`, `docs/feedback.md`, `specs/` |
| Entwurf | Claude Design o. ä. (Klickprototyp), diagrams.net | Mermaid-Diagramme in `docs/architecture.md`; Designleitlinien `docs/design.md` |
| Implementierung | VS Code, Git/GitHub, Codex und Claude Code; TypeScript, React, Supabase | Git/GitHub, Claude Code mit Agentenrollen (`.claude/`), Next.js/React/TypeScript, Supabase |
| Test | Vitest, Playwright | Vitest, Testing Library, Playwright; SE-Eval |
| Management | GitHub Projects und Actions; Markdown für Doku und Aufwand | GitHub Actions (CI); GitHub Issues und Pull Requests (39 Issues, 42 Pull Requests, Stand 26.12.2026); Link zum Projekt-Board: offen; Zeiterfassung `docs/management/zeiterfassung.csv` (leer); Statistik `scripts/stats.mjs` |
| Hosting | – | Vercel (<https://sportmate-gamma.vercel.app>), Supabase |

## 6. Zeitplan und Verlauf (P1–P7)

| Termin | Thema / Stand | Ergebnis (Quelle) |
| --- | --- | --- |
| P1, 30.09.2026 | Idee, Hypothesen, Rollen, Lebenszyklus, Werkzeuge | `SportMate_Praesentation_1.pptx` |
| bis 14.10.2026 | Erhebung: Interviews (10./11.10.), Umfrage (11.10.) | FB-01 – FB-42 (`docs/feedback.md`) |
| P2, 14.10.2026 (Datum laut Foliensatz) | Anforderungen und Erhebungsergebnisse | Präsentation 2; `SportMate – Anforderungen.docx` |
| P3, 28.10.2026 (Unterlagen mit Stand 27.10.2026) | Architektur und Prototyp (Leaflet-Karte, Fachlogik, 9 ADRs, 81 Altanforderungen) | Ordner „P3 Neu“, Stand 27.10.2026 |
| bis 27.10.2026 | Feedbackrunde mit 4 Personen zur MVP-Demo | FB-43 – FB-58 |
| P4 (zwischen P3 und P5) | Projektfortschritt seit P3: Architektur und Implementierung, Coding-Standards | `P4.pptx` |
| 10.11.2026 | Repository angelegt („Initial commit“) | `git log` |
| 23.11.2026 | Agentenvorlage übernommen, Next.js-Grundgerüst, Datenschicht, Release-1-Oberfläche, Tests, Testdokumentation, Präsentation 5, Behebung aller 4 Fehler und von 10 Review-Befunden, Endlauf (55 Commits bis `004a9fa`) | `git log`, `docs/testing/testbericht.md` |
| P5, 25.11.2026 | Qualität und Tests | Release 1 auf Vercel |
| 07.12.2026 | Hauptverantwortliche bestätigt; Teamentscheidung zur Hochstufung des Hallen-Buchungspilots (ADR-0011); Hallenpilot E-8 (damals F-33 … F-38, Zuordnung in ADR-0013) gebaut: 18 Commits auf `feature/E-8-hallenpilot` von 14:07 bis 14:54 Uhr, Merge `7685d8a` um 14:55 Uhr; Nutzertest-Kit für P6 (`docs/testing/nutzertest-plan.md`) | `git log`; Ergebnis: alle sechs Stories „teilweise“ – im Demo-Modus alle automatischen AKs grün (Vitest 504/2 übersprungen, Playwright 186/2 übersprungen, Endlauf reporter auf `7685d8a`), Migration `0003` damals nicht angewendet (live seit 26.12.2026), menschliches Review offen |
| P6, 09.12.2026 | Nutzertest mit echten Personen (NFR-1, H-2) | Runde 1 am 08.12.2026 mit 1 Person: 5 von 5 Aufgaben gelöst; Folgen F-57, F-58 umgesetzt, F-59 offen; 4 weitere Personen offen |
| 09.12.–14.12.2026 | Stripe-Demo: Bezahlen einer Hallenbuchung im Testmodus (F-64 bis F-83) | Pull Request #66, gemergt am 14.12.2026 |
| P7, 16.12.2026 | Abschluss und Reflexion | Präsentation 7 (`abgabe/praesentation-7/`) |
| 26.12.2026 | Abgabe vorbereiten: Impressum und Datenschutz, Fehlerbehebung, Prüfung der Migrationen | Pull Requests #68, #69 und #72 bis #77 gemergt |

Rauten sind Präsentationstermine,
Balken belegte Arbeitsabschnitte. P4 steht nur in der Tabelle. Für die Feedbackrunde
zur MVP-Demo ist nur das Enddatum (27.10.2026) bekannt; die erste Runde des Nutzertests lief am 08.12.2026. Der Hallenpilot E-8 liegt laut `git log` vollständig am 07.12.2026
(erster Commit 14:07 Uhr, Merge 14:55 Uhr); Mermaid zeigt ihn als Balken von einem Tag.

```mermaid
gantt
  title SportMate – Präsentationen und Projektverlauf (WS 2026/27)
  dateFormat YYYY-MM-DD
  axisFormat %d.%m.
  todayMarker off
  section Präsentationen
  P1 Idee, Rollen, Vorgehen        :milestone, p1, 2026-09-30, 0d
  P2 Anforderungen                 :milestone, p2, 2026-10-14, 0d
  P3 Architektur und Prototyp      :milestone, p3, 2026-10-28, 0d
  P5 Qualität und Tests            :milestone, p5, 2026-11-25, 0d
  P6 Nutzertest                    :milestone, p6, 2026-12-09, 0d
  P7 Abschluss und Reflexion       :milestone, p7, 2026-12-16, 0d
  section Erhebung und Feedback
  Interviews und Umfrage           :done, f1, 2026-10-10, 2d
  Feedbackrunde MVP (Ende 27.10.)  :done, f2, 2026-10-27, 1d
  Nutzertest Runde 1 (1 Person)    :done, f3, 2026-12-08, 1d
  section Entwicklung
  Repository angelegt              :milestone, d0, 2026-11-10, 0d
  Agentenlauf Release 1            :done, d1, 2026-11-23, 1d
  Hallenpilot E-8 (07.12., Merge)  :done, d2, 2026-12-07, 1d
  Verbesserungen und Fehler        :done, d3, 2026-12-07, 3d
  Stripe-Demo                      :done, d4, 2026-12-09, 6d
  Abgabe vorbereiten               :done, d5, 2026-12-26, 1d
```

Abbildung: Gantt-Zeitplan der Präsentationen und belegten Projektabschnitte


### 6.1 Iterationen: geplant und erreicht

Geplant waren zweiwöchige Iterationen (Abschnitt 1.1). Eine schriftliche Sprintplanung gab es nicht. Tatsächlich haben wir in sechs
Arbeitsabschnitten gearbeitet. Die Übersicht ist nachträglich aus Commits, Pull Requests, Issues, Backlog und Entscheidungsnotizen
entstanden. „Geplant“ nennt nur, was zur selben Zeit schriftlich festgehalten war; das Ziel haben wir daraus abgeleitet.

Tabelle: Arbeitsabschnitte mit geplantem und erreichtem Umfang

| Nr. | Zeitraum | Ziel | Geplanter Umfang | Erreicht | Nicht erreicht | Beleg |
| ---: | --- | --- | --- | --- | --- | --- |
| 1 | 23.11.2026 | Release 1 lauffähig machen | 14 Stories „Release 1“ im Backlog | App mit Karte, Suche, Konto, Erstellen und Teilnehmen; am Abend 11 Stories umgesetzt | 3 Stories teilweise (F-12, F-13, F-22); alle 14 seit 26.12.2026 umgesetzt | 72 Commits, Backlog und Testbericht vom selben Tag |
| 2 | 06.12.2026–07.12.2026 | Anforderungen ordnen, Hallenpilot zeigen | Gliederung in 9 Epics; sechs Stories des Hallenpilots (ADR-0011) | 26 Use Cases, Diagrammkatalog, Hallenpilot mit Betreiberseite im Demo-Modus | alle sechs Stories „teilweise“, damals ohne Datenbanklauf; F-38 und F-41 offen | Pull Request #1, ADR-0011 bis ADR-0013 |
| 3 | 07.12.2026–09.12.2026 | Hallenpilot verbessern, Nutzertest auswerten, Präsentation 6 | 9 Issues im Meilenstein „P7 – Abschluss & Abgabe“, dazu 23 weitere Issues vom 08. und 09.12. | die 9 Issues des Meilensteins und 18 der weiteren bis 09.12. geschlossen; Nutzertest mit 1 Person | 4 von 5 Testpersonen; F-59 (Überblick vor dem Veröffentlichen); BUG-06 und BUG-07 erst am 26.12. behoben | Issues #2–#62, Pull Requests #6–#65 |
| 4 | 09.12.2026–14.12.2026 | Bezahlen einer Halle als Demo zeigen | Stories F-64 bis F-67, F-70 und F-71 (ADR-0015); F-72 bis F-83 kamen am 12. und 13.12. dazu | Bezahlen, Anteile und Zahlungsstand im Stripe-Testmodus | kein echtes Bezahlen (bewusst); nur im Demo-Modus | ADR-0015, Pull Request #66 |
| 5 | 15.12.2026 | Präsentation 7 vorbereiten, Tests reparieren | kein schriftlicher Plan gefunden | Präsentation 7; Tests an die Zahlungs-Demo angepasst | menschliches Review und weitere Nutzertests | 5 Commits vom 15.12. |
| 6 | 26.12.2026 | Abgabe vorbereiten | Issues #67, #70 und #71 | Impressum, Datenschutz, Fehler BUG-06, BUG-07 und BUG-11, Datenbankprüfung, Migrationen live | Nutzertests, Zeiterfassung | Issues, Pull Requests #68, #69, #72–#77 |

Der Umfang wuchs mehrfach während der Arbeit, zum Beispiel beim Bezahlen von 6 auf 18 Stories mit eigenen Commits. Nach Release 1 gab
es keinen festen Umfang je Abschnitt, an dem wir „geplant gegen erreicht“ streng messen können.

## 7. Was lief gut, was lief schlecht (Reflexion)

`docs/management/retros/` enthält nur die Vorlage; es gibt keine durchgeführte Retrospektive. Eine Bewertung des Teams
wird hier deshalb nicht wiedergegeben. Die folgende Gliederung mit Leitfragen ist für die
Reflexion zu P7 (16.12.2026) vorbereitet; alle Antworten sind **offen**, bis das Team sie schreibt. Belegbare Fakten aus
dem Repository stehen jeweils als Anstoß dabei, sie ersetzen keine Bewertung.

### 7.1 Was lief gut?

Leitfragen: Welche Praktik hat uns spürbar geholfen (z. B. Tests zuerst, Review, Freigabepunkte)? Wo hat das Feedback
echter Personen das Produkt verbessert? Was hat in der Zusammenarbeit funktioniert?

Anstoß aus dem Repository: 11 Fehler gefunden, alle behoben und in `develop` (`docs/testing/fehlerprotokoll.md`, Stand 26.12.2026); getrennte Commits
„Tests vor Code“ (Abschnitt 4); Feedback-Konsequenzen mit Story-Bezug (Dokument „Feedback“).

Antwort des Teams: offen.

### 7.2 Was lief schlecht?

Leitfragen: Wo haben wir Zeit verloren? Welche Regel aus dem Prozess haben wir nicht eingehalten, und warum? Was hat
die Zusammenarbeit im Team erschwert?

Anstoß aus dem Repository: Branch und Pull Request je Story erst seit dem 07.12.2026; 37 von 42 Pull Requests stammen vom Konto renatuni; kein Review auf GitHub; Zeiterfassung
leer; Freigaben offen (Abschnitte 3.4, 4, 10).

Antwort des Teams: offen.

### 7.3 Was würden wir anders machen?

Leitfragen: Was würden wir bei einem neuen Projekt von Anfang an anders aufsetzen (Board, Zeiterfassung, Branches,
Nutzertests früher)? Welches Vorgehensmodell würden wir rückblickend wählen?

Antwort des Teams: offen.

### 7.4 Arbeit mit KI-Agenten

Leitfragen: Wo haben die Agenten Zeit gespart, wo mussten wir nacharbeiten? Haben die Freigabepunkte funktioniert? Wie
haben wir sichergestellt, dass wir den erzeugten Code verstehen (menschliches Review)?

Antwort des Teams: offen.

### 7.5 Kundenfeedback und Nutzertests

Leitfragen: Welche Aussage hat das Produkt am stärksten verändert? Was hat der Nutzertest P6 gezeigt, das wir nicht
erwartet hatten? Wie gehen wir mit Kritik um, die wir nicht umsetzen?

Antwort des Teams: offen. Ergebnisse der ersten Runde (1 Person, 08.12.2026) stehen im Dokument „Feedback“, Abschnitt 7.1.

## 8. Probleme und ihre Lösungen

Tabelle: Probleme im Projekt, neueste zuerst

| Datum | Problem | Auswirkung | Lösung | Status | Beleg |
| --- | --- | --- | --- | --- | --- |
| 26.12.2026 | Die gehostete Version zeigt nicht den Stand von `main` | Impressum und Datenschutz liefern dort 404 | Ursache in Klärung; voller Stand über den lokalen Start | offen | `abgabe/installation.md` |
| 26.12.2026 | Betreiberin kann im Supabase-Modus kein Bild ihrer Halle hochladen | Hochladen nur im Demo-Modus möglich | Regeln prüfen den Dateipfad; in der Datenbank korrigiert | gelöst | BUG-11, Pull Request #73 |
| 09.12.2026 | Ortssuche findet PLZ und Ort oft nicht oder übernimmt eine falsche PLZ | Treffpunkt falsch oder nicht wählbar | Eingegebene PLZ hat Vorrang, Stadt wird mitgespeichert | gelöst | BUG-09, BUG-10 |
| 09.12.2026 | Treffen-Symbole fehlen nach der Rückkehr auf die Karte | Karte wirkt leer | Marker werden auf der neuen Karte wieder gesetzt | gelöst | BUG-08 |
| 08.12.2026 | Smoke-Test der Tab-Leiste schlägt gelegentlich fehl | Rote Läufe ohne Fehler in der App | Test klickt als angemeldete Person | gelöst am 26.12.2026 | BUG-07, Pull Request #68 |
| 08.12.2026 | Kein Pull Request trägt ein Review auf GitHub | Lesen durch eine zweite Person ist nicht belegt | Vorschlag: vor dem Mergen im Pull Request freigeben; vom Team noch nicht entschieden | offen | Kapitel 10.5 |
| 08.12.2026 | Neue Felder machten ältere Akzeptanztests mehrdeutig | 8 rote Läufe | Tests suchen den genauen Namen und das Datum | gelöst | F-43, F-33 |
| 08.12.2026 | Beispiel in der Spec war falsch, ein Test widersprach einem Kriterium | Umsetzung gestoppt | Spec und Test berichtigt, dann weitergebaut | gelöst | F-53 |
| 07.12.2026 | Tastaturfokus geht beim Schließen und Blättern verloren | Bedienung per Tastatur bricht ab | Fokus wird vorher auf die passende Schaltfläche gesetzt | gelöst | BUG-05, BUG-06 |
| 07.12.2026 | Test-Commit abgelehnt, weil das neue Modul noch fehlte | Tests blieben ungespeichert | Zuerst die Schnittstelle ohne Logik committen, dann die Tests | gelöst | F-37 |
| 07.12.2026 | Port 3010 von einem alten Entwicklungsserver belegt | Akzeptanztests liefen gegen die falsche App | Lauf in einer Kopie mit freiem Port | umgangen | F-37 |
| 23.11.2026 | Supabase-Modus lud keine Treffen (mehrdeutige Beziehung) | Kernablauf nicht nutzbar | Beziehung in der Abfrage ausdrücklich benannt | gelöst | BUG-01 |
| 23.11.2026 | Integrationstests hinterließen Testtreffen in der echten Datenbank | Testdaten für alle sichtbar | Altdaten gelöscht; Tests sagen ihre Treffen danach ab | gelöst | BUG-03 |
| 23.11.2026 | Meldung „Du bist angemeldet“ nach dem Beitritt klang nach Login | Missverständnis | Neuer Text „Du bist dabei“ | gelöst | BUG-02 |
| 23.11.2026 | Treffen über 12 Stunden: Demo- und Supabase-Modus verhielten sich verschieden | Falsche Fehlermeldung | 12-Stunden-Regel mit eigener Meldung in der Kernlogik | gelöst | BUG-04 |
| 23.11.2026 | Playwright startete nicht (zweiter Entwicklungsserver, fehlender Browser) | Kein Ergebnis der Akzeptanztests | Lauf auf sauberer Kopie; Browser nachinstalliert | gelöst | `docs/testing/testbericht.md` |
| 23.11.2026 | Mutation Score 7,69 % trotz 100 % Zeilenabdeckung der Kernlogik | Kennzahl nicht verwertbar | Als Messfehler unter Windows eingestuft; Wiederholung unter Linux steht aus | offen | `docs/teststrategie.md` |
| 23.11.2026 | Interviews waren in den Originaldateien als KI-Simulation vermerkt | Belastbarkeit der Erhebung unklar | Team stuft sie als reale Gespräche ein und hat das dokumentiert | Belege offen | `docs/feedback.md` |

## 9. Risiken

| Risiko | Folge | Gegenmaßnahme | Quelle |
| --- | --- | --- | --- |
| Kein automatischer Paralleltest auf den letzten Platz | Überbuchungsschutz nur durch Entwurf und Review belegt | Zeilensperre + Check-Constraint; Lauf mit zwei Verbindungen am 26.12.2026 auf lokalem PostgreSQL richtig (100 von 100 Runden) | ADR-0006, `docs/testing/supabase-pruefung.md` |
| Doppelte Regeln in TypeScript und SQL | Modi verhalten sich verschieden (BUG-04) | Vertragstests, gleiche Grenzwerte | `docs/architecture.md`, Risiken |
| OpenFreeMap ohne Verfügbarkeitszusage | Karte fällt aus | Offline-Karte als Pflicht-Rückfall, Liste immer gleich | ADR-0004 |
| Supabase-Free-Tarif pausiert inaktive Projekte | Live-App ohne Daten | vor Präsentationen prüfen, Seed neu ausführen | ADR-0002, `docs/architecture.md` |
| Wenige reale Befragte, Nutzertest bisher mit 1 Person | Anforderungen nicht ausreichend validiert (H-2, H-5) | weitere Testpersonen, Rekrutierung offen | `docs/vision.md`, FB-11 |
| Kritische Masse: leere Plattform | Gruppen bleiben bei WhatsApp (FB-21) | Link teilen (F-15), Seed-Treffen für Demo | `docs/vision.md` H-5 |
| Code-Review nur durch Agenten | Sicherheitsfehler in Auth/RLS unentdeckt | menschliches Review der markierten Dateien (Freigabepunkt 6) | `docs/testing/review-protokoll.md` |
| Arbeit konzentriert auf wenige Tage und zwei Personen | Beiträge der Teammitglieder aus `git log` nicht vollständig ablesbar, Risiko für Bewertung „stetiger Fortschritt“ | Zeiterfassung und Board nachpflegen, Commits und Pull Requests je Person | Statistik (Kapitel 10) |
| Hallenpilot auf Annahmebasis (ADR-0011) | Aufwand in eine Funktion, die reale Betreiber evtl. nicht nutzen (FB-28); Betreiberbereich und Bild-Upload in der Live-App nicht mit echtem Konto getestet | Datenbankregeln lokal geprüft; Ablauf im Demo-Modus von Hand durchgespielt (26.12.2026); Migrationen live angewendet | ADR-0011, `docs/testing/testbericht.md` |

## 10. Statistik

Alle Zahlen außer 10.2 gelten für `origin/develop` am 26.12.2026 (Commit `a99f8ad`), gezählt mit `make stats` und auf GitHub. Commits enthalten
hier auch Merges; `docs/management/statistik.md` zählt ohne Merges und trennt die Konten. Die Zahlen zeigen Aktivität, keine Leistung.
SE-Eval (letzte Messung auf `004a9fa`): 55 Commits ohne Merges, Commit-Größe Median 121 Zeilen, P90 1.028 Zeilen. Eine
SE-Eval-Messung nach dem Hallenpilot liegt nicht vor (offen).

### 10.1 Commits je Person und Woche

Der Entwicklungsstand hat **435 Commits**, davon 44 Merges. Sie liegen an 11 Tagen zwischen dem 10.11. und dem 26.12.2026.

Tabelle: Commits je Person

| Person | GitHub-Konto | Commits | davon Merges | Aktive Tage | Pull Requests |
| --- | --- | ---: | ---: | ---: | ---: |
| Renat | renatuni | 228 | 11 | 5 | 37 |
| Niklas | nife1060 | 142 | 30 | 5 | 3 |
| Paulo | Paulo-Temme | 49 | 2 | 5 | 1 |
| Julien | Julien0550 | 16 | 1 | 1 | 1 |

Tabelle: Commits je Woche und Person

| Woche ab | Renat | Niklas | Paulo | Julien | Summe |
| --- | ---: | ---: | ---: | ---: | ---: |
| 09.11.2026 | 0 | 0 | 1 | 0 | 1 |
| 16.11.2026 | 0 | 0 | 0 | 0 | 0 |
| 23.11.2026 | 0 | 72 | 0 | 0 | 72 |
| 30.11.2026 | 1 | 0 | 0 | 0 | 1 |
| 07.12.2026 | 186 | 65 | 46 | 16 | 313 |
| 14.12.2026 | 0 | 5 | 2 | 0 | 7 |
| 21.12.2026 | 41 | 0 | 0 | 0 | 41 |

```mermaid
xychart-beta
  title "Commits je Woche (alle Personen)"
  x-axis ["09.11.", "16.11.", "23.11.", "30.11.", "07.12.", "14.12.", "21.12."]
  y-axis "Commits" 0 --> 320
  bar [1, 0, 72, 1, 313, 7, 41]
```

Abbildung: Commits je Woche

Jeder Balken zeigt die Commits einer Woche, die am genannten Montag beginnt. Gut 70 % der Commits liegen in der Woche ab dem 07.12.2026.

Tabelle: Wer welche Stories eingecheckt hat (aus Commits und Pull Requests)

| Person | Stories und Aufgaben |
| --- | --- |
| Renat | Epics und Use Cases, Hallenliste und Belegungsraster (F-37, F-49), Ausstattung und Anfrage (F-43, F-33, F-39), Überschneidung, eigene Sportart und Ortssuche (F-53, F-51, F-52), Folgen des Nutzertests (F-57, F-58), F-31, F-60 bis F-62, Impressum und Datenschutz (F-44, F-45), Fehler BUG-05 bis BUG-09 und BUG-11 |
| Niklas | Grundgerüst und Release 1 am 23.11.2026, Hallenpilot (F-33 bis F-35, F-42, F-43, F-49, F-50), Profil (F-03), Melden und Blockieren (F-63), Fehler BUG-10, Präsentation 7 |
| Paulo | Anlegen des Repositorys, Stripe-Demo (F-64 bis F-67 und F-70 bis F-83) |
| Julien | Karten für „Meine Treffen“ und den Betreiberbereich (F-54, F-55), vergangene Treffen nochmal organisieren (F-56) |

**So lesen wir die Verteilung.** Die Commits sind ungleich verteilt, nach Personen und nach Tagen. Sie zeigen, über welches Konto
eingecheckt wurde, nicht, wer wie viel beigetragen hat:

- **Nicht sichtbar ist Arbeit außerhalb von Git.** Das Repository beginnt am 10.11.2026. Erhebung, die Präsentationen 1 bis 3 und
  der erste Prototyp lagen davor. Auch Interviews, Abstimmung und Ausprobieren erzeugen keine Commits.
- **Viele Commits entstanden mit KI-Agenten.** 95 Commits nennen einen KI-Co-Autor, alle vom Konto nife1060 zwischen dem 23.11. und dem
  07.12.2026. Danach schreiben wir diesen Vermerk nicht mehr in die Commits. Die Zahl ist deshalb eine Untergrenze. Der Ablauf legt
  Spec, Tests und Code einzeln ab; das erhöht die Zahl der Commits.
- **Die Arbeit ballt sich vor Präsentationen.** 72 Commits liegen zwei Tage vor Präsentation 5, 281 in den drei Tagen bis Präsentation 6.
  Als Gründe nennt Präsentation 7: Die Ideenfindung hat lange gedauert, die Anfangsphase hatte keinen klaren Plan, und die Arbeitsweise
  mit KI-Agenten kam erst spät.

### 10.2 Commits je Story bis zum Hallenpilot

Stand `7685d8a` (07.12.2026), ohne Merge-Commit, gezählt nach dem Präfix der Commit-Nachricht (`F-00` steht für projektweite Arbeit wie
Grundgerüst, Testberichte und Dokumentation):

| Feature-ID | F-00 | F-01 | F-02 | F-05 | F-06 | F-08 | F-12 | F-13 | F-17 | F-18 | F-22 | F-24 | F-31 | F-32 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Commits | 20 | 5 | 1 | 10 | 2 | 6 | 4 | 1 | 3 | 1 | 10 | 1 | 7 | 3 |

| Commit-Präfix (E-8, alte Pilot-IDs, ADR-0013) | F-33 | F-34 | F-35 | F-36 (heute F-42/F-43) | F-37 (heute F-49) | F-38 (heute F-50) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Commits | 5 | 0 (gemeinsam mit F-33 unter Präfix F-33) | 3 | 4 | 3 | 3 |

Dazu 1 „Initial commit“ ohne Feature-ID. Zum Vergleich auf `004a9fa`: F-00 9, F-08 5, F-31 0, E-8 0, sonst gleich.

### 10.3 Codezuwachs

Tabelle: Codezuwachs je Woche (Zeilen ohne Lockfiles und erzeugte Dateien)

| Woche ab | Zeilen + | Zeilen − | Netto | Stand (Zeilen) |
| --- | ---: | ---: | ---: | ---: |
| 09.11.2026 | 1 | 0 | 1 | 1 |
| 23.11.2026 | 27.829 | 2.726 | 25.103 | 25.104 |
| 30.11.2026 | 6.517 | 937 | 5.580 | 30.684 |
| 07.12.2026 | 46.831 | 6.540 | 40.291 | 70.975 |
| 14.12.2026 | 460 | 28 | 432 | 71.407 |
| 21.12.2026 | 4.399 | 1.865 | 2.534 | 73.941 |

```mermaid
xychart-beta
  title "Zeilen im Repository (kumuliert, Ende der Woche)"
  x-axis ["09.11.", "23.11.", "30.11.", "07.12.", "14.12.", "21.12."]
  y-axis "Zeilen" 0 --> 80000
  line [1, 25104, 30684, 70975, 71407, 73941]
```

Abbildung: Codezuwachs über die Zeit

Die Linie zeigt den Stand der Zeilen am Ende der Woche, die am genannten Montag beginnt (2026). Wochen ohne Commits fehlen in der Statistik und damit im Diagramm. Zeilen sind ein grobes Maß für Umfang, nicht für Leistung; auch Doku und Tests zählen mit.

Das Repository hat 959 versionierte Dateien, davon 474 unter `src/`. Am 07.12.2026 waren es 429 und 227. SE-Eval misst für `004a9fa` 4.990 Codezeilen App (SLOC, ohne Tests) und 34,13 % Anteil Testcode.

### 10.4 Hauptbeitragende je Datei

Hauptbeitragend ist, wer in einer Datei die meisten Zeilen hinzugefügt hat. Von 896 ausgewerteten Dateien ist das bei 436 Niklas, bei 278 Renat,
bei 153 Paulo und bei 29 Julien. Schwerpunkte: Niklas `src/lib/events` und `supabase/`, Renat `docs/`, Paulo `src/lib/payments`,
Julien „Meine Treffen“ und Betreiberkarten. Mehrere Namen eines Kontos sind hier zusammengelegt; die Liste je Datei steht in
`docs/management/statistik.md`.

### 10.5 Board, Issues und Pull Requests

Stand 26.12.2026, gezählt auf GitHub: 39 Issues, davon 38 geschlossen (vier davon nachgetragen: BUG-01 bis BUG-04); 42 Pull Requests, alle gemergt. Alle 9 Issues des
Meilensteins „P7 – Abschluss & Abgabe“ waren am 09.12.2026 geschlossen. Gemergt haben Niklas 28 (davon 25
von Renat), Renat 12, Paulo und Julien je 1. Ein Review ist auf GitHub bei keinem Pull Request eingetragen. Ob vor dem Mergen gelesen wurde, ist dort nicht belegt.

### 10.6 Aufwand je Person und Tätigkeit

Geplant haben wir nur die Größe jeder Story (S, M oder L, `docs/backlog.md`), keine Stunden.

**Offen.** `docs/management/zeiterfassung.csv` enthält nur die Kopfzeile (Format: `datum;person;stunden;feature;taetigkeit`,
Tätigkeiten Anforderungen | Architektur | Implementierung | QA | Management). Es liegen keine echten Zeitdaten vor.

## 11. Verbesserungsideen

Im Repository sind keine Verbesserungsideen des Teams aus Retrospektiven dokumentiert. Aus den Prüfdokumenten
vorgeschlagene Maßnahmen (keine Teambewertung): Supabase-Integrationstests vor jedem Merge mit Datenzugriffsänderungen
ausführen (REV-02, offen), Supabase-Integration in die CI holen, Mutation Testing unter
Linux/CI wiederholen (`docs/teststrategie.md`), Komplexitätsregel per ESLint-Plugin prüfen (REV-14).

## 12. Literatur

Existenz und Thema der Quellen sind am 26.12.2026 geprüft. Dokumentationen zu einzelnen Entscheidungen stehen bei den ADRs.

- Bass, L.; Clements, P.; Kazman, R. (2012): Software Architecture in Practice. 3. Auflage. Addison-Wesley. – Qualitätsmerkmale als Architekturtreiber.
- Beck, K. (2002): Test-Driven Development: By Example. Addison-Wesley. – TDD.
- Campbell, G. A. (2018): Cognitive Complexity. A new way of measuring understandability. SonarSource. – Komplexitätsgrenze 15.
- Cohn, M. (2004): User Stories Applied. Addison-Wesley. – User Stories mit Akzeptanzkriterien.
- Fagan, M. E. (1976): Design and code inspections to reduce errors in program development. IBM Systems Journal 15(3). – Reviews.
- Fowler, M. (2002): Patterns of Enterprise Application Architecture. Addison-Wesley. – Repository-Muster (ADR-0003).
- Fowler, M. (2006): Continuous Integration. <https://martinfowler.com/articles/continuousIntegration.html> – CI.
- Fowler, M. (2015): MonolithFirst. Blogbeitrag. – ADR-0001.
- Hammant, P.: Short-Lived Feature Branches. <https://trunkbaseddevelopment.com/short-lived-feature-branches/> – ein Branch je Story.
- Hong, S. u. a. (2024): MetaGPT. Meta Programming for a Multi-Agent Collaborative Framework. ICLR. <https://arxiv.org/abs/2308.00352> – Agenten in festen Rollen.
- Martin, R. C. (2008): Clean Code. Prentice Hall. – Namensregeln.
- Nygard, M. (2011): Documenting Architecture Decisions. Blogbeitrag. – Format der ADRs.
- Parnas, D. L. (1972): On the criteria to be used in decomposing systems into modules. Communications of the ACM 15(12). – Information Hiding.
- PostgreSQL-Dokumentation, Kapitel „Explicit Locking“. – Zeilensperre (ADR-0006).
- Ries, E. (2011): The Lean Startup. Crown Business. – kontinuierliches Kundenfeedback.
- Royce, W. W. (1970): Managing the Development of Large Software Systems. Proceedings of IEEE WESCON. – Wasserfallmodell.
- Schwaber, K.; Sutherland, J. (2020): The Scrum Guide. <https://scrumguides.org/> – Scrum, Retrospektive.
