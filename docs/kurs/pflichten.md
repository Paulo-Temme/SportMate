# Pflichten aus der Aufgabenstellung

Quelle: Kursbeschreibung „Software-Projekt – Wintersemester 2026/27“, Prof. Kai Petersen, Hochschule Flensburg
(Original: `Software_Project_WS_2026_27.pdf`, nicht im Repo). Abschnittsnummern in Klammern beziehen sich auf das Original.
Verbindlich bleibt das Original. Diese Matrix ist die Prüfgrundlage für auditor (K10), tracker und presenter.

Spalten: **Bereich** = verantwortliche Teamrolle laut `docs/management/team.md` · **Automatisiert** = Agent oder Befehl,
der den Nachweis erzeugt oder pflegt · **Mensch** = was nur das Team leisten kann · **Status** = erfüllt / teilweise / offen,
gepflegt vom auditor mit Beleg. Stand der Statusspalte: 26.12.2026.

## A. Verbindliche Anforderungen an das Projekt (§4, §3.1, §10)

| ID | Forderung | Nachweis im Repo | Bereich | Automatisiert | Mensch | Status |
| --- | --- | --- | --- | --- | --- | --- |
| KP-01 | Alle zentralen Aktivitäten durchführen und jede dokumentieren: Anforderungen, Architektur, Implementierung, Test, Post-Mortem (§1, §4) | `docs/`, `abgabe/*.md` | alle | reporter, `/sync` | Freigaben | teilweise |
| KP-02 | Kontinuierlich Feedback realer Kundinnen/Kunden bzw. Expertinnen/Experten einholen und dokumentieren: wer (Rolle), wie, Ergebnis, Konsequenz (§2.2, §4) | `docs/feedback.md`, `docs/feedback/roh/` | Anforderungen | analyst, `/feedback` | Gespräche führen | teilweise |
| KP-03 | Traceability Feedback → Anforderung/Änderung → Umsetzung im Produkt (§2.3) | `docs/traceability.md`, `make trace` | Anforderungen | analyst, `make trace`, auditor K5 | – | teilweise |
| KP-04 | Konfigurationsmanagement (GitHub), Historie nachvollziehbar: wer hat wann was committet (§4) | Git-Historie, Pull Requests | Management | `/feature`, `/pr`, Schutz-Hook | **jede Person committet und pusht von eigenem Account** | teilweise |
| KP-05 | Analysen des eigenen Projekts: Produktivität, Aktivitäten des Teams, Aufwände (§4) | `docs/management/statistik.md`, `docs/management/board.md` | Management | `make stats`, `make board` | Zeiterfassung | teilweise |
| KP-06 | Projekt-Tracking mit Ticket-/Board-System, Fortschritt **jederzeit** sichtbar (§4) | GitHub Issues und Project-Board, Spalte „Ticket“ in `docs/backlog.md` | Management | tracker, `/board` | Link zum Board eintragen, Professor einladen | teilweise (39 Issues; Board-Link offen) |
| KP-07 | Defekte werden als Tickets nachverfolgt (§3.1 QA) | Issues mit Label `bug`, `docs/testing/fehlerprotokoll.md` | QA | tracker (aus reviewer, usability, Tests) | – | erfüllt (Issues zu BUG-01 bis BUG-11) |
| KP-08 | Zu Projektbeginn Beschreibung der geplanten Rollenverteilung (§3.1) | `docs/management/team.md`, P1-Folien | Management | – | – | erfüllt (bestätigt am 07.12.2026) |
| KP-09 | Jede Person verantwortet eine Rolle; Verantwortung = Koordination und Vollständigkeit (§3.1, §9) | `docs/management/team.md`, Issues je Bereich zugewiesen, PR-Autoren | Management | tracker weist Issues dem Bereich zu | Arbeit im eigenen Bereich | teilweise |
| KP-10 | Lebenszyklusmodell und Praktiken gewählt, begründet, mit Alternativen verglichen (§1, §3.2) | `abgabe/management.md` Kap. 1 und 4 | Management | reporter | – | erfüllt |
| KP-11 | Lauffähige Version online gehostet oder als Desktop-Anwendung, mit Start-/Installationsanleitung (§4, §10) | `README.md`, `abgabe/installation.md`, Vercel | Implementierung | reporter | Anleitung von externer Person testen lassen | teilweise (gehostete Version zeigt nicht den Stand von `main`) |
| KP-12 | Jedes Dokument nennt Autorinnen/Autoren mit relativem Beitrag in % (§10) | Kopf jedes Abgabedokuments | alle | – | **Anteile eintragen** | offen |
| KP-13 | Abgabe über Moodle als ZIP und Repository-Link mit vorgegebenen Dateinamen (§10) | `abgabe/pdf/`, `abgabe/build_pdfs.mjs` | Management | reporter, `/abgabe` | hochladen | teilweise |

## B. Ergebnisse je Rolle (§3.1)

| ID | Forderung | Nachweis im Repo | Bereich | Automatisiert | Mensch | Status |
| --- | --- | --- | --- | --- | --- | --- |
| KP-20 | Anforderungen von realen Personen erhoben (z. B. Interviews), dokumentiert (User Stories, Modelle, natürlichsprachlich), validiert (Feedback zu Prototypen/Mock-ups) | `docs/backlog.md`, `specs/`, `docs/feedback.md` | Anforderungen | planner, analyst, usability | Erhebung | teilweise |
| KP-21 | Beschreibung, wie Requirements Engineering und Feedback-Erhebung durchgeführt wurden | `abgabe/requirements.md` Kap. 1 | Anforderungen | reporter | – | teilweise |
| KP-22 | Dokumentation der Anforderungen inkl. Feedback-Herkunft | `abgabe/requirements.md`, Spalte „Quelle“ im Backlog | Anforderungen | reporter, auditor K5 | – | teilweise |
| KP-23 | Komponenten und Interaktionen (z. B. Komponentendiagramme) | `docs/architecture.md` (Kontext-, Paket- und Verteilungsdiagramm) | Architektur | diagrammer | – | teilweise |
| KP-24 | Systemverhalten (Sequenz- und Aktivitätsdiagramme) | `docs/diagramme/design-04` bis `-08`, `-16` bis `-34` | Architektur | diagrammer | – | teilweise |
| KP-25 | Struktur (UML-Klassendiagramme) und Datenmodell (ER-Diagramme) | `docs/architecture.md` (Klassen- und ER-Diagramme) | Architektur | diagrammer | – | teilweise |
| KP-26 | Begründung der Wahl von Modelltypen und Beschreibungssprachen | Feld „Notation“ je Diagramm, `abgabe/design.md` Kap. 1 | Architektur | diagrammer, reporter | – | teilweise |
| KP-27 | Quellcode erfüllt die Anforderungen, Implementierungsdokumentation, Coding-Guidelines definiert und eingehalten | `src/`, `docs/coding-standards.md`, ESLint in CI | Implementierung | coder, reviewer, Schutz-Hook | – | teilweise |
| KP-28 | Wiederholbare Testfälle (manuell und/oder automatisiert) | `docs/testing/testfaelle.md`, Tests im Repo, `make check` | QA | tester | manuelle Tests ausführen | teilweise |
| KP-29 | Reviews/Inspektionen der Artefakte mit Inspektions-Guidelines | `docs/review-leitfaden.md`, `specs/F-XX/review.md`, Reviews in PRs | QA | reviewer, security-reviewer | **zweite Person reviewt jeden PR** | teilweise (kein Review auf GitHub eingetragen) |
| KP-30 | Testergebnisse: bestanden/fehlgeschlagen, gefundene Defekte als Tickets | `docs/testing/testbericht.md`, Issues `bug` | QA | tester, tracker | – | teilweise |
| KP-31 | Reflexionsdokument: eingesetzte Praktiken, was gut/schlecht lief, Verbesserungsideen | `abgabe/management.md`, `docs/management/retros/` | Management | reporter, `/retro` | **Antworten in der Retro** | offen |
| KP-32 | Statistik: Aufwand je Teammitglied nach Aktivität (Requirements, Architektur, Implementierung, QA, Management) | `docs/management/zeiterfassung.csv`, `statistik.md` | Management | `make stats` | **echte Stunden eintragen** | offen |
| KP-33 | Statistik: Produktivität (Anzahl/Frequenz der Commits, Codezuwachs über die Zeit, Hauptbeitragende je Datei) | `docs/management/statistik.md` | Management | `make stats`, diagrammer (mgmt-05/06) | – | erfüllt (Kap. 10, Stand `a99f8ad`) |

## C. Präsentationen (§5, §6) – Details in `docs/praesentationen.md`

| ID | Forderung | Nachweis | Bereich | Automatisiert | Mensch | Status |
| --- | --- | --- | --- | --- | --- | --- |
| KP-40 | Alle zwei Wochen Präsentation, Pflicht, Bestanden/Nicht bestanden; Voraussetzung für die Abgabe | `abgabe/praesentation-<n>/` | Management | presenter, `/praesentation` | vortragen, alle eingebunden | teilweise |
| KP-41 | Jede Präsentation zeigt Projekt-Tracking: Board/Tickets, Burndown/Fortschritt, Commit-Aktivität | Folie „Tracking“ | Management | presenter, `make board`, `make stats` | Board-Screenshot | offen |
| KP-42 | Jede Präsentation zeigt das Feedback seit der letzten Präsentation und seine Konsequenzen | Folie „Feedback“ | Anforderungen | presenter, analyst | – | teilweise |
| KP-43 | P6: End-User-Tests mit realen Personen, Ergebnisse und Konsequenzen | `docs/testing/nutzertests/` | QA | usability, `/nutzertest` | **weitere Personen testen** (bisher 1 von 5) | teilweise |

## D. Bewertungsrubrik (§7, §8) – je Kriterium 0–3 Punkte, 60 insgesamt

| ID | Kategorie | Kriterium | Für „3 – Vorbildlich“ nötig | Hauptnachweis |
| --- | --- | --- | --- | --- |
| KP-50 | Anforderungen | Detailgrad & Klarheit | außergewöhnlich detailliert, für Außenstehende umsetzbar | Specs mit Gegeben-Wenn-Dann |
| KP-51 | Anforderungen | Notation | durchgängig passend und konsistent | Backlog, Specs, Use-Case-Diagramme |
| KP-52 | Anforderungen | Dokumentationsformen | vielfältig und komplementär | Stories + AKs + Use Cases + Szenarien + Qualitätsanforderungen |
| KP-53 | Anforderungen | Erhebung & Validierung | umfassend und systematisch | Feedback-Register, Nutzertests, Traceability |
| KP-54 | Architektur | High-Level-Struktur | umfassend, strukturell und Verhalten | Kontext, Komponenten, Verteilung, Sequenzen |
| KP-55 | Architektur | Detailentwurf | gründlich, Struktur und Verhalten | Klassen, ER, Aktivität, Zustand |
| KP-56 | Architektur | Begründung | alle Entscheidungen überzeugend begründet | ADRs mit Alternativen und Quellen |
| KP-57 | Architektur | Entwurfsprinzipien | alle Prinzipien vorbildlich beachtet | Modularisierung, Information Hiding, lose Kopplung, hohe Kohäsion mit Codebeleg |
| KP-58 | Implementierung | Projektstruktur | modular und sauber | Ordnerstruktur nach Architektur |
| KP-59 | Implementierung | Doku aus Code | fördert Verständnis und Nutzung | Kommentare je öffentlicher Funktion, README |
| KP-60 | Implementierung | Coding-Standards | begründet, vollständig eingehalten, durchgesetzt | `docs/coding-standards.md`, ESLint/CI, Schutz-Hook |
| KP-61 | Implementierung | Konsistenz zur Architektur | spiegelt sie perfekt wider | auditor K1/K2 ohne Befund |
| KP-62 | Testen | Testfälle | detailliert über alle Ebenen | Unit, Komponente/Integration, Akzeptanz/E2E, manuell |
| KP-63 | Testen | Testausführung | alle wiederholbar, ausführbar, dokumentiert | `make check`, `make e2e`, CI-Läufe |
| KP-64 | Testen | Reviews & Inspektionen | umfassendes Material, detaillierte Guidelines | Review-Leitfaden, Reviews in PRs |
| KP-65 | Testen | Ergebnisdokumentation | alle Ergebnisse, klare Bug-Beschreibungen | Testbericht, Bug-Issues nach Vorlage |
| KP-66 | Management | Entwicklungspraktiken | alle beschrieben, begründet, in Arbeitsprodukten sichtbar | Praktiken + Issues, PRs, Reviews, Retros |
| KP-67 | Management | Kontinuierlicher Fortschritt | vorbildlich kontinuierlich, detaillierte Statistiken | Commits/PRs/Issues über die Zeit, Burndown |
| KP-68 | Management | Problemdokumentation | alle Probleme mit nachvollziehbaren Lösungen | `docs/management/probleme.md`, Retros |
| KP-69 | Management | Literatur & Referenzen | alle Entscheidungen stark gestützt | Quellen in ADRs und Praktiken |
