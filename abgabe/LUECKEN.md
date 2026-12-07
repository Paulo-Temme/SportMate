# Lücken für die Abgabe

Stand: 07.12.2026 (zuvor 23.11.2026 nach dem Endlauf auf Commit `004a9fa`), zusammengestellt von der Agentenrolle reporter.
Grundlage: Repository auf Branch `develop`, alte Unterlagen in `Dokumentationen/`, `P3 Neu/`,
`SportMate_Praesentation_1.pptx`, `P4.pptx`. Was hier steht, darf nicht geschönt in die Dokumente; das Team liefert es nach
oder streicht die Aussage.

## A. Muss vor der Abgabe erledigt werden

| # | Lücke | Betrifft | Was zu tun ist |
| --- | --- | --- | --- |
| A1 | ~~Hauptverantwortliche bestätigen~~ **erledigt am 07.12.2026:** Julien = Anforderungen + Feedback, Renat = Design, Paulo = Implementierung (+ Installation), Niklas = Management + Testen. In allen Dokumentköpfen, in `abgabe/management.md` (Rollentabelle) und in `abgabe/build_pdfs.mjs` (`OWNERS`) vermerkt | alle Dateinamen | – |
| A2 | **Autorinnen und Autoren mit Anteil in %** in jedem Dokument leer | alle | je Dokument eintragen |
| A3 | **Projekt-Board:** kein Link, keine Einladung | Management, Testen (Bug-Tickets) | Board-Link eintragen, Einladung an die Lehrenden verschicken, Bug-Tickets BUG-01 … BUG-04 im Board |
| A4 | **Zeiterfassung leer** (`docs/management/zeiterfassung.csv` nur Kopfzeile) | Management (Aufwand je Person und Tätigkeit) | nur echte Stunden nachtragen; danach `make stats`; sonst bleibt „offen“ |
| A5 | **Gesprächsdaten der Interviews** INT-01 … INT-04 und der Feedbackrunde zum MVP unbekannt (Datum der Transkripte statt Gesprächsdatum) | Anforderungen, Feedback | Datum, Form (persönlich/online/telefonisch), Dauer je Gespräch nachtragen |
| A6 | **Status der Interviews:** Originaldateien und P2/P3-Unterlagen vermerken „KI-Simulation – keine reale Erhebung“; Teamentscheidung vom 23.11.2026 stuft sie als reale, KI-gestützt ausformulierte Gespräche ein | Anforderungen, Feedback, Bewertung „Belege für Erhebung“ | Teamentscheidung belegen (z. B. Notizen der Originalantworten) oder Einordnung ändern; die Dokumente nennen den Widerspruch offen |
| A7 | **Nutzertest mit echten Personen (P6, 09.12.2026)** läuft, Ergebnisse stehen aus (NFR-1, H-2). Vorbereitet am 07.12.2026: `docs/testing/nutzertest-plan.md`, `docs/feedback/vorlage-nutzertest-protokoll.md`, `docs/testing/leitfaden-knappe-antworten.md`, leere Ergebnistabellen in `abgabe/testing.md` 8.2 und `abgabe/feedback.md` 7.1. Vor dem Test offen: REV-10 entscheiden, Testkonten anlegen, Messdefinition Zeit/NFR-2 und SUS-Zielwert festlegen | Testen, Feedback, Anforderungen | Protokolle in `docs/feedback/roh/`, `/feedback`, Tabellen nur mit echten Werten füllen |
| A8 | **Feedback zur lauffähigen Software** fehlt (letzte Runde zur MVP-Demo bis 27.10.2026) | Feedback | Runde mit der Live-Version durchführen |
| A9 | **Reflexion/Retrospektiven** fehlen (`docs/management/retros/` nur Vorlage, `probleme.md` leer); P7-Reflexion (16.12.2026) offen. Gliederung mit Leitfragen liegt in `abgabe/management.md` Abschnitt 7 | Management | `/retro` je Iteration; Antworten in 7.1–7.5 |
| A10 | **Freigaben** fehlen: Vision, Architektur, ADR 0001–0010, Backlog (inkl. neuer AKs F-01 AK6, F-05 AK5, F-08 AK5/AK6, F-24 AK4 und geändertem F-08 AK1), Specs „Freigabe offen“; alle 58 Feedback-Konsequenzen „Vorschlag“ (Umsetzungsstand ist separat eingetragen) | alle | Freigaben mit Datum und Name eintragen; Konsequenzen entscheiden |
| A11 | **Menschliches Review** der Migrationen `0001` und `0002` und der Dateien zu Login/Rechten steht aus (Review-Protokoll) | Testen, Implementierung | Review durchführen und vermerken |
| A12 | Startanleitung nicht von einer Person außerhalb des Teams ausprobiert (Checkliste `docs/abgabe.md`) | Lauffähige Software | ausprobieren lassen, Ergebnis vermerken |
| A13 | **F-12 AK1/AK2 Wortlaut** weicht von der Umsetzung ab (Termin „Do, 26.11., 18:00–20:00 Uhr · 2 Std.“ ohne Jahr; Alter ohne „(Wunsch des Organisators)“); F-13 AK2-Hinweis und AK4 ohne Test; F-22 AK4 ohne Paralleltest | Anforderungen, Testen | AK anpassen oder Umsetzung/Tests nachziehen; bis dahin bleiben die drei Stories „teilweise“ |

## B. Inhaltliche Lücken je Dokument

| Dokument | Lücke |
| --- | --- |
| Anforderungen | Specs nur für F-01 und F-22; Release 1: 11 umgesetzt, 3 teilweise (F-12, F-13, F-22, siehe A13); offene Entscheidungen Passwortlänge 8/12 (F04), Messdefinition NFR-2; `docs/traceability.md` (aus `make trace`) liegt nicht im Repo. Erledigt: Backlog-Status nach Endlauf, F-32 AK1 mit tatsächlichem Bannertext |
| Architektur und Entwurf | ~~kein Aktivitätsdiagramm~~ erledigt 07.12.2026 (D-3); neu sichtbar: Paketzyklus `hooks` ↔ `components/app` ohne ADR (D-2); Supabase-Region und Vercel-Branch nicht belegt (D-12); Literatur für ADR-0002, 0007, 0008, 0009, 0010 fehlt; neue npm-Abhängigkeiten ohne ADR; REV-10 (öffentliche `organizer_id`) ohne Entscheidung. Erledigt: Klassendiagramm, Ordnerstruktur, Bausteine, Tabelle „Anforderung → Realisierung“ an den Code (`004a9fa`) angeglichen |
| Implementierung | `docs/tech-debt.md` leer (offene Befunde REV-02, -09, -10, -13, -14 nicht eingetragen; in `abgabe/implementation.md` Abschnitt 6 seit 07.12.2026 vollständig aufgelistet, Entscheidung offen); kein Branch/PR je Story nachweisbar (alle Commits direkt auf `develop`); `ded1894` (BUG-04) Test und Code in einem Commit |
| Lauffähige Software | ob Vercel von `main` oder `develop` baut, ist nicht dokumentiert; Produktion wird nach diesem Stand neu bereitgestellt (Orchestrator) |
| Testen | CI ohne E2E und ohne Supabase-Integration (Abbildung T-2), Nachweis grüner CI-Läufe offen; Zahlen in `abgabe/testing.md` beziehen sich auf `004a9fa`, danach folgten Code-Commits zu F-31 (Startseite, bis `b98064f`), die im Testbericht, aber nicht im Abgabedokument nachgezogen sind; kein automatischer Paralleltest (NFR-5); Supabase-Integration nicht in CI (REV-02, von Hand 285/285); Mutation Score nicht verwertbar (Linux-Lauf offen); keine `specs/F-XX/review.md`; ISTQB-Quelle ohne Version. Erledigt: Endlauf auf dem Abgabestand (Vitest 283/2, Playwright 117/1, tsc 0, ESLint 0), Fehlerprotokoll 4/4 behoben, zweite SE-Eval-Messung |
| Management | Vergleich mit Scrum und Wasserfall als Entwurf ergänzt (07.12.2026, vom Team zu bestätigen); Vertretung in der Rollentabelle offen; Sprints geplant/erreicht nicht dokumentiert; Termin P4 fehlt (P6 09.12., P7 16.12. eingetragen); Literatur zu den Alternativen (Scrum Guide 2020, Royce 1970) vom Team zu prüfen; „Quelle offen“ bei mehreren Praktiken; alle 55 Agenten-Commits über ein Git-Konto an einem Tag – Beiträge der anderen Personen müssen anders belegt werden (Zeiterfassung, Board) |
| Feedback | Nutzertest P6 (R5) ohne Ergebnis; Bewertung von FB-58/F-31 nach den Startseiten-Commits nicht im Register nachgezogen; Wirkungsbelege aus dem Prototyp (`FEEDBACK-01.md`, `LANDINGPAGE.md`, `Interviews/04_Interviewauswertung_und_Einfluss.md`) liegen nicht im Repository; Freigabe der Konsequenzen offen |

## C. Nachzuziehen nach dem Hallen-Buchungspilot (E-8)

Der Hallenpilot (F-33 … F-38) wird parallel gebaut. Die Stellen, die danach ergänzt werden müssen, sind in den Dokumenten
mit `<!-- TODO E-8 … -->` markiert (Suche: `grep -n "TODO E-8" abgabe/*.md docs/testing/*.md docs/feedback/*.md`):

| Datei | Was nachzuziehen ist |
| --- | --- |
| `abgabe/requirements.md` | Abbildung A-1 (Story-IDs F-36 … F-38, Status „in Arbeit“), Abschnitt E-8, Tabelle 7.2 |
| `abgabe/design.md` | D-1, D-2, neues Sequenz- und Zustandsdiagramm der Hallenanfrage, ER-Diagramm D-11, RLS 7.2, ADRs, Abschnitt 11 |
| `abgabe/implementation.md` | neue Ordner in Abschnitt 2, neue Review-Befunde in Abschnitt 6 |
| `abgabe/testing.md` | Aufgabe A6 im Nutzertest |
| `abgabe/management.md` | Zeitplan (Tabelle und Gantt M-2) mit tatsächlichem Zeitraum |
| `abgabe/feedback.md` | Runde R5 (A6), Konsequenzen FB-24 – FB-27 |
| `docs/testing/nutzertest-plan.md`, `docs/feedback/vorlage-nutzertest-protokoll.md` | Testhalle, Aufgabe A6 und Beobachtungspunkte |

## D. Hinweise zur PDF-Erzeugung

- Erzeugen: `node abgabe/build_pdfs.mjs` im Projektordner (braucht Netz für `marked@12.0.2` und `mermaid@10.9.1` von
  cdn.jsdelivr.net sowie `npx playwright install chromium`).
- Ausgabe: `abgabe/pdf/` – `Julien_requirements.pdf`, `Renat_design.pdf`, `Paulo_implementation/` (PDF, `REPOSITORY.txt`,
  Quellcode-Archiv des committeten Stands), `Paulo_installation.pdf`, `Niklas_testing.pdf`, `Niklas_testing/`
  (Testcode-Archiv), `Niklas_management.pdf`, `Julien_feedback.pdf`, `LINKS.txt`. Diagramme zusätzlich als SVG in
  `abgabe/diagramme/`.
- Die Abschnitte, die wörtlich aus `docs/` übernommen sind (Backlog, Architektur, Teststrategie, Testfälle, Review,
  Feedback-Register), wurden beim Erstellen eingefügt. Ändern sich die Quellen, müssen diese Abschnitte in den
  Markdown-Dateien von Hand nachgezogen werden.
- Zahlen (Tests, Coverage, Commits) beziehen sich auf den Endlauf-Commit `004a9fa`. Danach folgten Code-Commits zu F-31
  (bis `b98064f`), und der Hallenpilot ändert den Code erneut: Endlauf und Zählungen vor der Abgabe wiederholen.
- Diagramme (Stand 07.12.2026): Anforderungen 1 (A-1), Architektur 12 (D-1 … D-12), Testen 2 (T-1, T-2), Management 2
  (M-1, M-2). Mermaid kennt keine Use-Case-, Paket-, Aktivitäts- und Verteilungsdiagramme; sie sind als Flowchart
  nachgebildet, die Abbildungsregel steht jeweils unter dem Diagramm.
