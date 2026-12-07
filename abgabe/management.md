# SportMate – Projektmanagement

| | |
| --- | --- |
| Projekt | SportMate – Hochschul-Softwareprojekt, Wintersemester 2026/27 |
| Team | Julien, Renat, Paulo, Niklas |
| Hauptverantwortlich | Niklas (Rolle „Management und Qualitätssicherung“ laut Präsentation 1 vom 30.09.2026; vom Team am 07.12.2026 bestätigt) |
| Autorinnen und Autoren mit Anteil in % | |
| Stand | Entwurf vom 23.11.2026, zusammengestellt von der Agentenrolle reporter; 07.12.2026: Prozessdiagramm mit Freigabepunkten (M-1), Vergleich mit Scrum und Wasserfall, Rollentabelle, Gantt-Zeitplan (M-2), Gliederung der Reflexion ergänzt; nach dem Merge des Hallenpilots (`7685d8a`): Zeitplan und Gantt mit tatsächlichem Zeitraum aus `git log`, Statistik neu gezählt, Risiko E-8 |
| Repository | <https://github.com/Paulo-Temme/SportMate> (Branch `develop`) |
| Projekt-Board | **Link offen** – Einladung zum Board vom Team zu verschicken und hier einzutragen |
| Live-App | <https://sportmate-gamma.vercel.app> |

<div class="pagebreak"></div>

## Inhalt

1. Lebenszyklusmodell und Vorgehen
2. Rollen im Team
3. Arbeit mit KI-Agenten: Rollen, Freigabepunkte, was der Mensch entscheidet
4. Praktiken mit Nachweis im Repository
5. Werkzeuge
6. Zeitplan und Verlauf (P1–P7)
7. Was lief gut, was lief schlecht
8. Probleme und ihre Lösungen
9. Risiken
10. Statistik
11. Verbesserungsideen
12. Literatur
13. Lücken

Abkürzungen: **P1–P7** = Präsentationstermine des Kurses · **CI** = Continuous Integration, automatische Prüfung bei
jedem Pull Request · **PR** = Pull Request · **ADR** = Entscheidungsnotiz · **DoD** = Definition of Done ·
**TDD** = Test-Driven Development (Tests vor dem Code).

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

**Abbildung M-1: Prozessdiagramm – Agentenrollen und Freigabepunkte.** Rechtecke sind Arbeitsschritte mit der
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

Wie oft die Freigabepunkte im Projekt tatsächlich durchlaufen wurden, ist nicht belegt: Vision, Architektur, Backlog und
Specs tragen noch „Freigabe offen“, und die Commits für Release 1 liegen direkt auf `develop` statt auf einem Branch je
Story (Abschnitte 3.4 und 4). Der Hallenpilot E-8 lief am 07.12.2026 auf einem Branch für das ganze Epic
(`feature/E-8-hallenpilot`) mit Merge-Commit `7685d8a`, aber ohne Pull Request. Das Diagramm beschreibt daher den
vereinbarten Prozess, nicht einen nachgewiesenen Verlauf.

Bezug zu Scrum/XP: Iterationen im Takt der Präsentationen, Backlog mit MoSCoW-Priorität, User Stories mit
Akzeptanzkriterien, TDD, CI, Retrospektive je Sprint (`docs/management/praktiken.md`).

### 1.3 Vergleich mit Alternativen

Verglichen wird das umgesetzte Vorgehen mit dem in Präsentation 1 geplanten Scrum-nahen Vorgehen und mit dem
Wasserfallmodell. Die Bewertung ist eine Einordnung der Rolle reporter auf Grundlage der Projektdokumente; das Team muss
sie bestätigen oder korrigieren.

| Kriterium | Umgesetzt: iterativ, agentengestützt mit Freigabepunkten | Alternative 1: Scrum (geplant in P1) | Alternative 2: Wasserfall |
| --- | --- | --- | --- |
| Umgang mit unsicheren Anforderungen | Feedback kann nach jedem Epic einfließen (`/feedback`, FP 2); Backlog bleibt änderbar | ebenso: Backlog-Refinement je Sprint | schwach: Anforderungen werden zu Beginn festgeschrieben, späte Änderungen sind teuer |
| Feste Präsentationstermine P1–P7 | Iterationen im Takt der Präsentationen; je Termin ein vorführbarer Stand | Sprints passen zu festen Terminen | passt zu festen Phasenterminen, liefert lauffähige Software aber erst spät |
| Nachvollziehbarkeit (Anforderung → Test → Code) | hoch: Spec, Tests, Code und Review je Story mit Protokoll `specs/F-XX/log.md`; `make trace` | abhängig von der Teamdisziplin, nicht vorgegeben | hoch durch Phasendokumente, aber ohne automatische Prüfung |
| Rollen und Meetings | Agentenrollen fest, Menschen entscheiden an sechs Punkten; keine festen Meetings vorgegeben | Product Owner, Scrum Master, Entwicklungsteam; Planning, Daily, Review, Retro | Phasenverantwortliche; Abnahme je Phase |
| Qualitätssicherung | Tests zuerst (TDD), zweistufiges Review, CI, SE-Eval je Epic | nicht vorgegeben, meist mit XP-Praktiken kombiniert | Testphase nach der Implementierung |
| Eignung für KI-Agenten | gut: klare Eingaben (Spec) und prüfbare Ausgaben (Tests, `make check`) je Schritt | mittel: Rollen und Rituale sind auf Menschen zugeschnitten | mittel: große Phasen ohne frühe Rückmeldung |
| Risiken | Arbeit konzentriert sich auf wenige Sitzungen und ein Git-Konto; Beiträge der Personen schwer sichtbar; Freigaben können übersprungen werden | Ritualaufwand für ein kleines Team im Semester | Fehler in den Anforderungen fallen erst in der Testphase auf |

**Begründung der Wahl.** Bedarf, Zielgruppe und Buchungsablauf waren zu Beginn unsicher (Hypothesen H-1 bis H-5); das
spricht gegen ein Wasserfallmodell und für kurze Iterationen mit Feedback (so schon in Präsentation 1, Folie 6). Gegenüber
Scrum wurde die Umsetzung je Story in feste Agentenschritte mit Freigabepunkten zerlegt, weil der Code überwiegend mit
KI-Agenten entsteht: Die festen Schritte (Spec → Tests → Code → Review) machen jeden Agentenschritt prüfbar und lassen
den Menschen dort entscheiden, wo Agenten nicht entscheiden sollen (Ziele, Konsequenzen aus Feedback, Architektur,
Merge). Was dabei von Scrum übrig bleibt (Backlog, User Stories, Retrospektive), zeigt Abschnitt 4.

Literatur zu den Alternativen (vom Team vor der Abgabe zu prüfen): Schwaber, K.; Sutherland, J. (2020): The Scrum Guide;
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

| Abgabedokument | Hauptverantwortlich | Dateiname | Vertretung |
| --- | --- | --- | --- |
| Anforderungen | Julien | `Julien_requirements.pdf` | offen |
| Architektur und Entwurf | Renat | `Renat_design.pdf` | offen |
| Implementierung (+ Start- und Installationsanleitung) | Paulo | Ordner `Paulo_implementation/`, `Paulo_installation.pdf` | offen |
| Testen | Niklas | `Niklas_testing.pdf`, Ordner `Niklas_testing/` | offen |
| Management | Niklas | `Niklas_management.pdf` | offen |
| Feedback-Dokumentation | Julien | `Julien_feedback.pdf` | offen |

Die Tabelle „Rollen im Team“ in `docs/management/praktiken.md` (mit Vertretung) ist noch leer; die Spalte „Vertretung“
bleibt offen, bis das Team sie festlegt.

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

### 3.4 Stand der Freigaben (23.11.2026)

Vision, Architektur, ADRs, Backlog und Specs tragen „Freigabe offen“; alle Feedback-Konsequenzen haben den Status
„Vorschlag“. Das menschliche Review der Migration und der Anmelde-/Datenzugriffsdateien steht laut Review-Protokoll aus.

## 4. Praktiken mit Nachweis im Repository

| Praktik | Woher | Warum hier | Nachweis im Repo | Quelle |
| --- | --- | --- | --- | --- |
| User Stories mit Akzeptanzkriterien | XP, Scrum | Anforderungen aus Nutzersicht, klein genug für einen Tag | `docs/backlog.md`, `specs/F-XX/spec.md` | Cohn (2004): User Stories Applied |
| Test-Driven Development | XP | Anforderung wird vor der Lösung prüfbar; schützt vor Code, den niemand verlangt hat | getrennte Commits Tests → Code, `make trace` | Beck (2002): Test-Driven Development |
| Kleine Schritte, ein Branch je Story, Pull Request | Trunk-nahe Entwicklung | Prüfbare Änderungen, `main` bleibt lauffähig | Branch-Namen, Pull Requests | Quelle offen |
| Continuous Integration | XP, DevOps | Fehler fallen am Pull Request auf, nicht bei der Abgabe | `.github/workflows/ci.yml`, CI-Läufe | Quelle offen |
| Reviews in zwei Stufen | Inspektion | Zweites Augenpaar findet, was Tests nicht finden | `specs/F-XX/review.md`, Reviews im Pull Request | Fagan (1976): Design and code inspections |
| Entscheidungsnotizen | Architecture Decision Records | Begründungen bleiben auffindbar | `docs/decisions/` | Nygard (2011): Documenting Architecture Decisions |
| Kontinuierliches Kundenfeedback | Startup-Sicht des Kurses | Annahmen werden an echten Personen geprüft | `docs/feedback.md`, Quelle je Story | Quelle offen |
| Retrospektive je Sprint | Scrum | Prozess wird regelmäßig angepasst | `docs/management/retros/` | Quelle offen |
| Entwicklung mit KI-Agenten in festen Rollen und Freigabepunkten | eigene Wahl | Wiederholbarer Ablauf; der Mensch entscheidet an fünf Stellen | `.claude/`, `specs/F-XX/log.md` | Quelle offen |
| Messung mit SE-Eval | eigene Wahl | Qualität über die Zeit sichtbar, unabhängig von der eigenen Konfiguration | Berichte je Epic | – |

Beobachtbare Einhaltung (geprüft am 23.11.2026):

- **Feature-ID in jeder Commit-Nachricht:** 55 von 56 Commits bis zum Endlauf-Commit `004a9fa` beginnen mit `F-xx:`; Ausnahme ist der „Initial commit“.
- **Tests vor Code, getrennt committet:** z. B. `5b05ecf` (Tests Kernlogik) vor `1c5de92` (Kernlogik), `d93e8de`
  (Akzeptanztests F-22) vor `90cf99b` (Umsetzung F-22), `787d9f8` vor `08cd177` (F-06).
- **CI:** `.github/workflows/ci.yml` mit `make trace`, `setup`, `lint`, `typecheck`, `coverage`, `build` bei jedem PR und
  Push auf `main`/`develop`.
- **Entscheidungsnotizen:** 10 ADRs in `docs/decisions/`.
- **Protokolle der Agenten:** `specs/F-00`, `F-01`, `F-05`, `F-06`, `F-07`, `F-08`, `F-12`, `F-13`, `F-17`, `F-18`, `F-22`, `F-23`, `F-24`, `F-32` (`log.md`).
- **Ausnahme Tests vor Code:** `ded1894` (BUG-04) enthält Test und Umsetzung in einem Commit.
- **Hallenpilot E-8 (geprüft am 07.12.2026 aus `git log`):** 18 Commits auf `feature/E-8-hallenpilot`, alle mit Feature-ID
  (F-33 bis F-38); je Story erst ein Test-Commit, dann die Umsetzung (z. B. `5569524` vor `068f881` für F-36, `1e1be58` vor
  `1c978e0` für F-35); drei „Tests korrigiert“-Commits vor der jeweiligen Umsetzung; zwei neue ADRs (0011, 0012, jetzt 12 in
  `docs/decisions/`); Spec, Protokoll und Review je Story (`specs/F-33` … `specs/F-38`); Merge in `develop` als eigener
  Merge-Commit `7685d8a`. Nicht belegt: Pull Request, menschliches Review.
- **Nicht eingehalten bzw. nicht belegt:** ein Branch und PR je Story (alle 55 Agenten-Commits liegen direkt auf `develop`,
  Branches im Repository nur `main` und `develop`); Retrospektiven (nur Vorlage); Zeiterfassung (leer).

## 5. Werkzeuge

| Zweck | Geplant (Präsentation 1, Folie 7) | Eingesetzt (Nachweis) |
| --- | --- | --- |
| Anforderungen | GitHub Issues | Markdown im Repo: `docs/vision.md`, `docs/backlog.md`, `docs/feedback.md`, `specs/` |
| Entwurf | Claude Design o. ä. (Klickprototyp), diagrams.net | Mermaid-Diagramme in `docs/architecture.md`; Designleitlinien `docs/design.md` |
| Implementierung | VS Code, Git/GitHub, Codex und Claude Code; TypeScript, React, Supabase | Git/GitHub, Claude Code mit Agentenrollen (`.claude/`), Next.js/React/TypeScript, Supabase |
| Test | Vitest, Playwright | Vitest, Testing Library, Playwright; SE-Eval |
| Management | GitHub Projects und Actions; Markdown für Doku und Aufwand | GitHub Actions (CI); Board: Link offen; Zeiterfassung `docs/management/zeiterfassung.csv` (leer); Statistik `scripts/stats.mjs` |
| Hosting | – | Vercel (<https://sportmate-gamma.vercel.app>), Supabase |

## 6. Zeitplan und Verlauf (P1–P7)

| Termin | Thema / Stand | Ergebnis (Quelle) |
| --- | --- | --- |
| P1, 30.09.2026 | Idee, Hypothesen, Rollen, Lebenszyklus, Werkzeuge | `SportMate_Praesentation_1.pptx` |
| bis 14.10.2026 | Erhebung: Interviews (10./11.10.), Umfrage (11.10.) | FB-01 – FB-42 (`docs/feedback.md`) |
| P2, 14.10.2026 (Datum laut Foliensatz) | Anforderungen und Erhebungsergebnisse | Präsentation 2; `SportMate – Anforderungen.docx` |
| P3, 28.10.2026 (Unterlagen mit Stand 27.10.2026) | Architektur und Prototyp (Leaflet-Karte, Fachlogik, 9 ADRs, 81 Altanforderungen) | Ordner „P3 Neu“, Stand 27.10.2026 |
| bis 27.10.2026 | Feedbackrunde mit 4 Personen zur MVP-Demo | FB-43 – FB-58 |
| P4, Datum offen | Projektfortschritt seit P3: Architektur und Implementierung, Coding-Standards | `P4.pptx` |
| 10.11.2026 | Repository angelegt („Initial commit“) | `git log` |
| 23.11.2026 | Agentenvorlage übernommen, Next.js-Grundgerüst, Datenschicht, Release-1-Oberfläche, Tests, Testdokumentation, Präsentation 5, Behebung aller 4 Fehler und von 10 Review-Befunden, Endlauf (55 Commits bis `004a9fa`) | `git log`, `docs/testing/testbericht.md` |
| P5, 25.11.2026 | Qualität und Tests | Release 1 auf Vercel |
| 07.12.2026 | Hauptverantwortliche bestätigt; Teamentscheidung zur Hochstufung des Hallen-Buchungspilots (ADR-0011); Hallenpilot E-8 (F-33 … F-38) gebaut: 18 Commits auf `feature/E-8-hallenpilot` von 14:07 bis 14:54 Uhr, Merge `7685d8a` um 14:55 Uhr; Nutzertest-Kit für P6 (`docs/testing/nutzertest-plan.md`) | `git log`; Ergebnis: alle sechs Stories „teilweise“ – im Demo-Modus alle automatischen AKs grün (Vitest 504/2 übersprungen, Playwright 186/2 übersprungen, Endlauf reporter auf `7685d8a`), Migration `0003` nicht live angewendet, menschliches Review offen |
| P6, 09.12.2026 | Nutzertest mit echten Personen (NFR-1, H-2) | Ergebnis offen (Nutzertests laufen, Antworten stehen aus) |
| P7, 16.12.2026 | Abschluss und Reflexion | offen |

**Abbildung M-2: Gantt-Zeitplan der Präsentationen und belegten Projektabschnitte.** Rauten sind Präsentationstermine,
Balken belegte Arbeitsabschnitte. P4 fehlt, weil sein Datum in den Unterlagen nicht steht (offen). Für die Feedbackrunde
zur MVP-Demo ist nur das Enddatum (27.10.2026) bekannt; für den Nutzertest P6 ist kein Beginn belegt, der Balken beginnt
deshalb am Stand dieses Dokuments (07.12.2026). Der Hallenpilot E-8 liegt laut `git log` vollständig am 07.12.2026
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
  Nutzertest P6 (Beginn offen)     :active, f3, 2026-12-07, 2d
  section Entwicklung
  Repository angelegt              :milestone, d0, 2026-11-10, 0d
  Agentenlauf Release 1            :done, d1, 2026-11-23, 1d
  Hallenpilot E-8 (07.12., Merge)  :done, d2, 2026-12-07, 1d
```

Sprints/Iterationen mit geplantem und erreichtem Umfang sind im Repository nicht dokumentiert (keine Retros, Board-Link
fehlt). Für Release 1 waren 14 Stories geplant (`docs/backlog.md`); Akzeptanztests liegen für alle 14 vor, zusätzlich
für Teile von F-09, F-14, F-15, F-25 und F-31 (siehe Dokument „Anforderungen“, Abschnitt 7.2). Für den Hallenpilot E-8 hat
das Team am 07.12.2026 sechs Stories beschlossen (F-33 … F-38, ADR-0011); erreicht: alle sechs „teilweise“ (Demo-Modus grün,
Supabase-Modus offen).

## 7. Was lief gut, was lief schlecht (Reflexion)

`docs/management/retros/` enthält nur die Vorlage; es gibt keine durchgeführte Retrospektive. Eine Bewertung des Teams
wird hier deshalb nicht wiedergegeben (Regel der Rolle reporter). Die folgende Gliederung mit Leitfragen ist für die
Reflexion zu P7 (16.12.2026) vorbereitet; alle Antworten sind **offen**, bis das Team sie schreibt. Belegbare Fakten aus
dem Repository stehen jeweils als Anstoß dabei, sie ersetzen keine Bewertung.

### 7.1 Was lief gut?

Leitfragen: Welche Praktik hat uns spürbar geholfen (z. B. Tests zuerst, Review, Freigabepunkte)? Wo hat das Feedback
echter Personen das Produkt verbessert? Was hat in der Zusammenarbeit funktioniert?

Anstoß aus dem Repository: 4 von 4 gefundenen Fehlern behoben (`docs/testing/fehlerprotokoll.md`); getrennte Commits
„Tests vor Code“ (Abschnitt 4); Feedback-Konsequenzen mit Story-Bezug (Dokument „Feedback“).

Antwort des Teams: offen.

### 7.2 Was lief schlecht?

Leitfragen: Wo haben wir Zeit verloren? Welche Regel aus dem Prozess haben wir nicht eingehalten, und warum? Was hat
die Zusammenarbeit im Team erschwert?

Anstoß aus dem Repository: kein Branch und Pull Request je Story; Arbeit an zwei Tagen über ein Git-Konto; Zeiterfassung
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

Antwort des Teams: offen (Nutzertest P6 läuft, Ergebnisse folgen).

## 8. Probleme und ihre Lösungen

`docs/management/probleme.md` ist noch leer. Die folgenden Probleme sind in anderen Projektdokumenten belegt:

| Datum | Problem | Auswirkung | Lösung | Status | Quelle |
| --- | --- | --- | --- | --- | --- |
| 23.11.2026 | Supabase-Modus lud keine Treffen (PostgREST `PGRST201`, mehrdeutige Einbettung) | Kernablauf im Supabase-Modus nicht nutzbar | Beziehung im Abfragecode ausdrücklich benannt | behoben | BUG-01, Commit `67a90f1` |
| 23.11.2026 | Integrationstests hinterließen sichtbare Testtreffen in der echten Datenbank | Testdaten für alle Nutzenden sichtbar | Altdaten gelöscht; Test sagt jedes Treffen in `afterEach` ab, Titel mit „[Test]“ | behoben, live geprüft (4/4 Testtreffen abgesagt) | BUG-03, REV-03, Commit `d5d8a62` |
| 23.11.2026 | Toast „Du bist angemeldet“ nach Beitritt klang nach Login | Missverständnis | erst Akzeptanztests umgestellt, dann Text „Du bist dabei“ | behoben, Akzeptanztests grün im Endlauf | BUG-02, Commits `49eb701`, `6b9a4d9` |
| 23.11.2026 | Playwright startete nicht, weil parallel ein zweiter Dev-Server lief (Next.js 16 erlaubt einen je Ordner) | kein Testergebnis im Projektordner | Lauf auf sauberer Kopie des Commits (`git archive`, `npm ci`) | umgangen | `docs/testing/testbericht.md` |
| 23.11.2026 | Mutation Score 7,69 % trotz 100 % Zeilen-Coverage der Kernlogik | Kennzahl nicht verwertbar | als Messfehler unter Windows eingestuft, Wiederholung unter Linux offen | offen | `docs/teststrategie.md` Abschnitt 8 |
| 23.11.2026 | Treffen > 12 h: lokal angenommen, im Supabase-Modus falsche Meldung | unterschiedliches Verhalten der Modi | 12-h-Regel in der Kernlogik mit eigener Meldung | behoben, Unit-Tests grün | BUG-04, REV-01, Commit `ded1894` |
| 23.11.2026 | Beim Endlauf fehlten die Playwright-Browser auf dem Rechner (118 Abbrüche vor dem ersten Test) | kein E2E-Ergebnis | `npx playwright install chromium`, danach 117 bestanden, 1 gewollt übersprungen | gelöst | `docs/testing/testbericht.md` |
| 23.11.2026 | Playwright brauchte einen neueren Chromium-Build | E2E im Setup nicht lauffähig | Mensch führt `npx playwright install chromium` aus | gelöst | `specs/F-00/log.md` |
| P2/P3 → 23.11.2026 | Interviews waren in den Originaldateien als KI-Simulation vermerkt; Team stuft sie als reale Gespräche ein | Belastbarkeit der Erhebung unklar | Teamentscheidung dokumentiert, alte IDs SIM-01…04 durch INT-01…04 ersetzt | dokumentiert, Belege offen | `docs/feedback.md` |
| 23.11.2026 | Regel „höchstens 12 Stunden“ nur in SQL | Modi verhalten sich verschieden, falsche Meldung | Test und Regel in der Kernlogik geplant | offen | BUG-04, REV-01 |

## 9. Risiken

| Risiko | Folge | Gegenmaßnahme | Quelle |
| --- | --- | --- | --- |
| Kein automatischer Paralleltest auf den letzten Platz | Überbuchungsschutz nur durch Entwurf und Review belegt | Zeilensperre + Check-Constraint; manueller `psql`-Test beschrieben | ADR-0006, `supabase/README.md` |
| Doppelte Regeln in TypeScript und SQL | Modi verhalten sich verschieden (BUG-04) | Vertragstests, gleiche Grenzwerte | `docs/architecture.md`, Risiken |
| OpenFreeMap ohne Verfügbarkeitszusage | Karte fällt aus | Offline-Karte als Pflicht-Rückfall, Liste immer gleich | ADR-0004 |
| Supabase-Free-Tarif pausiert inaktive Projekte | Live-App ohne Daten | vor Präsentationen prüfen, Seed neu ausführen | ADR-0002, `docs/architecture.md` |
| Wenige reale Befragte, kein Nutzertest | Anforderungen nicht validiert (H-2, H-5) | Nutzertest P6, Rekrutierung offen | `docs/vision.md`, FB-11 |
| Kritische Masse: leere Plattform | Gruppen bleiben bei WhatsApp (FB-21) | Link teilen (F-15), Seed-Treffen für Demo | `docs/vision.md` H-5 |
| Code-Review nur durch Agenten | Sicherheitsfehler in Auth/RLS unentdeckt | menschliches Review der markierten Dateien (Freigabepunkt 6) | `docs/testing/review-protokoll.md` |
| Arbeit konzentriert auf ein Git-Konto und wenige Tage | Beiträge der Teammitglieder aus `git log` nicht ablesbar, Risiko für Bewertung „stetiger Fortschritt“ | Zeiterfassung und Board nachpflegen, künftig Commits/PRs je Person | Statistik unten |
| Hallenpilot auf Annahmebasis (ADR-0011) | Aufwand in eine Funktion, die reale Betreiber evtl. nicht nutzen (FB-28); Migration `0003` ungeprüft in der echten DB; falsche Reihenfolge beim Bereitstellen bricht das Laden der Treffen | Prüfung im Nutzertest P6/P7; erst menschliches Review und Migration, dann Code bereitstellen | ADR-0011, Review F-38 |

## 10. Statistik

Neu gezählt am 07.12.2026 aus `git log` des Branches `develop`, Stand Merge-Commit `7685d8a` (Hallenpilot gemergt):
**94 Commits**, davon 93 ohne Merge und 1 Merge-Commit. Bis zum Endlauf-Commit `004a9fa` (23.11.2026) waren es 56; danach
17 weitere Commits am 23.11.2026 (Dokumentation, Startseite F-31) und 20 am 07.12.2026 (2 auf `develop`, 18 auf
`feature/E-8-hallenpilot`) plus der Merge. 93 der 94 Commit-Nachrichten enthalten „Co-Authored-By: Claude“ (alle außer dem
„Initial commit“). `make stats` (`docs/management/statistik.md`) wurde nicht ausgeführt; die Zahlen stammen direkt aus
`git log`. SE-Eval (letzte Messung auf `004a9fa`): 55 Commits ohne Merges (ohne „Initial commit“ im Sprint), Commit-Größe
Median 121 Zeilen, P90 1.028 Zeilen, 100 % mit KI-Co-Autor; eine SE-Eval-Messung nach E-8 liegt nicht vor (offen).

### 10.1 Commits je Person und Woche

| Git-Konto | Person (laut Git-Konto) | KW 46 (10.11.2026) | KW 48 (23.11.2026) | KW 50 (07.12.2026) | Summe |
| --- | --- | ---: | ---: | ---: | ---: |
| `Paulo-Temme` | Paulo | 1 | 0 | 0 | 1 |
| `nife1060` | Niklas | 0 | 72 | 20 (+1 Merge) | 92 (+1 Merge) |
| Julien, Renat | – | 0 | 0 | 0 | 0 |

Alle Commits von `nife1060` stammen vom 23.11.2026 bzw. 07.12.2026 und wurden im Agentenprozess erzeugt; auch der
Merge-Commit `7685d8a` liegt auf diesem Konto. Die Commits zeigen daher, **über welches Konto** eingecheckt wurde, nicht,
wer wie viel beigetragen hat. Arbeit vor dem 23.11.2026 (Erhebung, Präsentationen P1–P4, Prototyp aus P3) liegt außerhalb
dieses Repositorys.

### 10.2 Commits je Story

Stand `7685d8a`, ohne Merge-Commit, gezählt nach dem Präfix der Commit-Nachricht (`F-00` steht für projektweite Arbeit wie
Grundgerüst, Testberichte und Dokumentation):

| Feature-ID | F-00 | F-01 | F-02 | F-05 | F-06 | F-08 | F-12 | F-13 | F-17 | F-18 | F-22 | F-24 | F-31 | F-32 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Commits | 20 | 5 | 1 | 10 | 2 | 6 | 4 | 1 | 3 | 1 | 10 | 1 | 7 | 3 |

| Feature-ID (E-8) | F-33 | F-34 | F-35 | F-36 | F-37 | F-38 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Commits | 5 | 0 (gemeinsam mit F-33 unter Präfix F-33) | 3 | 4 | 3 | 3 |

Dazu 1 „Initial commit“ ohne Feature-ID. Zum Vergleich auf `004a9fa`: F-00 9, F-08 5, F-31 0, E-8 0, sonst gleich.

### 10.3 Codezuwachs

| | hinzugefügt | entfernt |
| --- | ---: | ---: |
| alle Textdateien (Binärdateien nicht gezählt), Stand `7685d8a` | 45.363 | 2.987 |
| ohne `package-lock.json`, Stand `7685d8a` | 37.027 | 2.987 |
| davon Merge des Hallenpilots (`git diff --shortstat 7685d8a^1 7685d8a`) | 8.046 | 67 |
| zum Vergleich: alle Textdateien, Stand `004a9fa` | 31.497 | 808 |

Stand Commit `7685d8a`: 429 versionierte Dateien, davon 227 unter `src/`; 13.742 Zeilen in `src/**/*.ts(x)` (einschließlich
Tests). Stand `004a9fa`: 299 Dateien, 146 unter `src/`, 8.012 Zeilen. SE-Eval misst für `004a9fa` 4.990 Codezeilen App (SLOC,
ohne Tests) und 34,13 % Anteil Testcode; für `7685d8a` gibt es keine SE-Eval-Messung (offen).

### 10.4 Hauptbeitragende je Datei

Bis auf die ursprüngliche `README.md` (Initial commit von `Paulo-Temme`) wurden alle versionierten Dateien über das
Konto `nife1060` angelegt.

### 10.5 Aufwand je Person und Tätigkeit

**Offen.** `docs/management/zeiterfassung.csv` enthält nur die Kopfzeile (Format: `datum;person;stunden;feature;taetigkeit`,
Tätigkeiten Anforderungen | Architektur | Implementierung | QA | Management). Es liegen keine echten Zeitdaten vor.

## 11. Verbesserungsideen

Im Repository sind keine Verbesserungsideen des Teams aus Retrospektiven dokumentiert. Aus den Prüfdokumenten
vorgeschlagene Maßnahmen (keine Teambewertung): Supabase-Integrationstests vor jedem Merge mit Datenzugriffsänderungen
ausführen (REV-02, offen), Supabase-Integration in die CI holen, Mutation Testing unter
Linux/CI wiederholen (`docs/teststrategie.md`), Komplexitätsregel per ESLint-Plugin prüfen (REV-14).

## 12. Literatur

Quellen, die in den Projektdokumenten genannt werden (vom Team vor der Abgabe zu prüfen, `docs/coding-standards.md`):

- Bass, L.; Clements, P.; Kazman, R. (2012): Software Architecture in Practice. 3. Auflage. Addison-Wesley. – Qualitätsmerkmale als Architekturtreiber.
- Beck, K. (2002): Test-Driven Development: By Example. Addison-Wesley. – TDD.
- Campbell, G. A. (2018): Cognitive Complexity. A new way of measuring understandability. SonarSource. – Komplexitätsgrenze 15.
- Cohn, M. (2004): User Stories Applied. Addison-Wesley. – User Stories mit Akzeptanzkriterien.
- Fagan, M. E. (1976): Design and code inspections to reduce errors in program development. IBM Systems Journal 15(3). – Reviews.
- Fowler, M. (2002): Patterns of Enterprise Application Architecture. Addison-Wesley. – Repository-Muster (ADR-0003).
- Fowler, M. (2015): MonolithFirst. Blogbeitrag. – ADR-0001.
- Martin, R. C. (2008): Clean Code. Prentice Hall. – Namensregeln.
- Nygard, M. (2011): Documenting Architecture Decisions. Blogbeitrag. – Format der ADRs.
- Parnas, D. L. (1972): On the criteria to be used in decomposing systems into modules. Communications of the ACM 15(12). – Information Hiding.
- PostgreSQL-Dokumentation, Kapitel „Explicit Locking“. – Zeilensperre (ADR-0006).

Quelle offen laut `docs/management/praktiken.md`: kleine Schritte/Branch je Story, Continuous Integration, kontinuierliches
Kundenfeedback, Retrospektive, Entwicklung mit KI-Agenten. ISTQB-Lehrplan ohne Version und Seite (`docs/teststrategie.md`).

## 13. Lücken

Siehe auch `abgabe/LUECKEN.md`.

| Bewertungskriterium | Was fehlt | Was das Team nachliefern muss |
| --- | --- | --- |
| Werkzeuge | Link und Einladung zum Projekt-Board | Board-Link eintragen, Einladung an die Lehrenden verschicken |
| Statistik: Aufwand | Zeiterfassung leer | echte Stunden je Person und Tätigkeit nachtragen (nur tatsächliche Werte), danach `make stats` |
| Stetiger Fortschritt | Commits nur an drei Tagen (10.11., 23.11., 07.12.2026), fast alle über ein Konto; Sprints nicht dokumentiert | Sprints/Iterationen mit geplant/erreicht (z. B. aus dem Board) beschreiben; Beiträge je Person erläutern |
| Reflexion | keine Retrospektive in `docs/management/retros/`; `probleme.md` leer; Gliederung mit Leitfragen liegt vor (Abschnitt 7) | Retros zu den bisherigen Iterationen und P7-Reflexion schreiben (`/retro`), Antworten in 7.1–7.5 eintragen |
| Begründetes Modell | erledigt: Vergleich mit Scrum und Wasserfall (1.3) als Entwurf, vom Team zu bestätigen; offen: Vertretung in der Rollentabelle | Vergleich bestätigen; Vertretung festlegen; in `docs/management/praktiken.md` übernehmen |
| Praktiken sichtbar eingehalten | kein Branch/PR je Story nachweisbar; E-8 auf einem Branch je Epic mit Merge-Commit, aber ohne PR | erklären oder künftig einhalten |
| Literatur | mehrere „Quelle offen“ | Quellen ergänzen und prüfen |
| Termine | erledigt: P6 09.12.2026, P7 16.12.2026; offen: Datum P4 | Datum P4 aus dem Kursplan eintragen |
