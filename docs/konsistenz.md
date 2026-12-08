# Konsistenzbericht

Stand: `ef8fa24` · Umfang: Testkorrektur F-23 AK3 (feste Uhrzeit, keine Doku betroffen) · davor F-56 (Vergangene Treffen nochmal organisieren): Architektur (Module, Ordner), `abgabe/design.md`, Backlog; PDFs nicht neu gebaut · davor F-55 (Betreiberbereich mit Kacheln und Karten, Issue #26): Architektur (Ordner, Module), `abgabe/design.md`, design-32/33 (Quellen), Backlog; PDFs nicht neu gebaut · davor F-54 (Meine Treffen als Karten, Issue #25): Architektur (Kernlogik-Tabelle, Ordner `components/card`), `abgabe/design.md`, design-18 (Quellen), Backlog; PDFs nicht neu gebaut · davor vollständiger Abgleich vor der Abgabe (A-01, Issue #23): alle Stories bis F-53, Architektur, Diagramme (design-06, design-30–33, mgmt-05/06), Backlog, Specs, Anleitungen, Abgabetexte, PDFs, Statistik und Board · davor F-52 (Stand `8369525`) · Prüfbefehle: `make check`, `make trace`, `make stats`, `make board`, `make diagrams`, `make pdf`, `npm run docs-check`

Prüfbefehle (zweiter Lauf auf `edf45f0`, Branch `docs/A-01-abgabe-abgleich`, 08.12.2026): make check grün (ESLint 0, tsc 0, Vitest „Test Files 72 passed | 1 skipped (73) · Tests 817 passed | 2 skipped (819)“) · make trace Lücken: 130 (Stand erster Lauf `a727900`, seitdem keine Änderung an Tests oder Specs-AKs) · make stats ok (erster Lauf) · make docs-check rot nur mit den erwarteten Meldungen: Abgleich-Stand noch `8369525` (setzt der Orchestrator) und Zahl der blockierenden Befunde aus dem ersten Bericht; keine Meldung zu internen Notizen · kein E2E-Lauf (Port 3010 durch fremden Server belegt); Playwright 280 / 2 übersprungen stammt aus dem Orchestrator-Lauf vom 08.12.2026 (Port 3071) und ist in `abgabe/testing.md` 4.2 so gekennzeichnet.

Diese Datei schreibt nur der auditor (`/audit`, `/sync`, `/abgabe`). Zweiter Lauf zu Aufgabe A-01 (Issue #23): geprüft sind K7–K10, K14 und jeder Befund des ersten Laufs (`e1ce8a7`) gegen die Korrekturen `3c7e88c` … `edf45f0` (architect, planner, diagrammer, coder, reporter, analyst). Offene Pull Requests #13–#22 sind weiterhin nirgends als gemergt beschrieben; gemergt sind nur #1, #6, #11, #12.

## Befunde
| ID | Prüfung | Schwere | Stelle A (Wahrheit) | Stelle B (veraltet) | Problem | Behebt |
| --- | --- | --- | --- | --- | --- | --- |
| KON-14 | K9 | sollte | `make check` 817/2; `abgabe/testing.md` 4.2 (Playwright 280/2); `docs/tech-debt.md` (29 Einträge); Migrationen `0004`–`0007`; F-51–F-53 | `abgabe/praesentation-6/SportMate_P6_kompakt.pptx` Folie 2 und 7 (506/186, „Offene technische Schulden (4)“, nur „Migration 0003“); Folien 4–5 Platzhalter „[folgt – vor P6 eintragen]“; `abgabe/praesentation-6/build_p6_kompakt.py:16` | unverändert offen; P6 ist am 09.12.2026: `/praesentation P6` neu laufen lassen, Ergebnisse des Nutzertests eintragen | Mensch |
| KON-15 | K10 | sollte | `abgabe/praesentation-6/` existiert | `docs/praesentationen.md:17` (P6 Folien „offen“) | unverändert offen | Mensch |
| KON-16 | K10 | sollte | `make board` (Issues, Label `bug` an #5, #19); `docs/testing/nutzertest-plan.md` | `docs/kurs/pflichten.md` KP-06, KP-07 „offen“ (belegt: teilweise); Nachweis KP-43 `docs/testing/nutzertests/` (Ordner fehlt; auch in `CLAUDE.md:48`, `docs/prozess.md:46`, `docs/abgabe.md:63`); KP-23–KP-25 nennen `docs/diagramme/design-01`, `-04`, `-13` (keine Dateien) | unverändert offen | Mensch |
| KON-17 | K5 | sollte | `docs/backlog.md` F-33, F-34, F-35 „teilweise“ (ADR-0011) | `docs/feedback.md` Zeilen FB-24–FB-28, FB-39 (Umsetzung „offen“, FB-28 „Buchungspilot bleibt Could/Won't“) | Register weiter auf dem früheren Stand; die Abgabe (`abgabe/feedback.md`, `abgabe/requirements.md`) sagt das jetzt sachlich. Konsequenzen entscheidet das Team | Mensch |
| KON-19 | K12 | sollte | `gh issue list` (11 Issues, nur #5 und #19 mit `bug`; 9 ohne Zuweisung) | `docs/testing/fehlerprotokoll.md` (BUG-01–BUG-04 ohne Issue); `docs/backlog.md` Spalte „Ticket“ (umgesetzte Stories ohne Ticket, nicht „nachgetragen“); `docs/management/team.md` (GitHub-Konten „offen“); #23 ohne Bereichs-Label | unverändert offen | Mensch |
| KON-30 | K8 | sollte | `docs/management/probleme.md` (9 Einträge); `docs/testing/fehlerprotokoll.md` (BUG-04 behoben); `abgabe/management.md:329` (BUG-04 „behoben“) | `abgabe/management.md:320` („`docs/management/probleme.md` ist noch leer“); `abgabe/management.md:333` (12-Stunden-Regel, BUG-04: „geplant“, Status „offen“) | Kapitel 8 widerspricht der Quelle und sich selbst; die Einträge aus `probleme.md` (08.12.2026) fehlen in der Tabelle | reporter |
| KON-22 | K6 | Hinweis | `package.json` (`lucide-react`) | `docs/decisions/` | `@supabase/ssr` ist erledigt (Eintrag in `docs/tech-debt.md`, Erwähnung in `docs/architecture.md:50`); `lucide-react` steht in der Architektur, hat aber weiter keine ADR | architect |
| KON-31 | K8 | Hinweis | `git branch -a` / Pull Requests: 8 Branches `feature/F-…` (F-33, F-37, F-39, F-43, F-49, F-51, F-52, F-53), 1 `fix/…`, 2 `docs/…` | `abgabe/management.md:199` („9 Feature-Branches und 1 Fehlerbehebungs-Branch“) | Zahl der Feature-Branches stimmt nicht | reporter |
| KON-24 | K4 | Hinweis | `make trace` (130 Lücken) | `docs/traceability.md` Abschnitt „Lücken“ | 72 Testverweise auf AKs von Stories ohne eigene Spec, 58 Feedback-Konsequenzen „Vorschlag“; unverändert | Mensch |
| KON-25 | K4 | Hinweis | `docs/backlog.md` (Renats AKs) | Umsetzung F-35, F-37, F-39, F-40, F-42, F-43 | dokumentierte Abweichungen, nicht umgebaut (`abgabe/LUECKEN.md` Abschnitt F); unverändert | Mensch |
| KON-27 | K13 | Hinweis | `docs/management/statistik.md`, `docs/management/board.md` | – | nur Zahlen: Commits Renat Schentler 126, nife1060 100 (94 mit KI-Co-Autor), Paulo-Temme 1, unter Julien keine; 12 Pull Requests alle vom Konto renatuni, Reviews: keine Daten | Mensch |
| KON-28 | K10 | Hinweis | `docs/kurs/pflichten.md` KP-12, KP-31, KP-32 | `abgabe/meta.json` (7 × `autoren` „offen“); `docs/management/retros/` (nur `_vorlage.md`); `docs/management/zeiterfassung.csv` (nur Kopf) | Autorenanteile, Retros und echte Stunden fehlen; unverändert | Mensch |

## Erledigt seit dem ersten Lauf
- KON-01: `abgabe/installation.md` 2.3 nennt `0001`–`0007` in Nummernfolge vor dem Seed und dass der Seed `0004` voraussetzt.
- KON-02: `docs/architecture.md:698` nennt die Gegenrichtung `events` → `venues` (`failure-message.ts` → `VenueError`) mit Verweis auf `docs/tech-debt.md`.
- KON-03: `abgabe/requirements.md:14` „53 Stories (F-01 bis F-53)“.
- KON-04: Backlog-Übersicht F-33 und F-43 „teilweise“, gleich Detail und Abgabe; keine zwei Stories „in Arbeit“ mehr.
- KON-05: BUG-05 überall „behoben auf Branch `fix/F-37-BUG-05-fokus-escape`, Pull Request #20 nicht gemergt, Issue #5 offen“ (`docs/testing/fehlerprotokoll.md`, `abgabe/testing.md`, `abgabe/installation.md:137`, `abgabe/management.md:282`).
- KON-06: `abgabe/testing.md` 4.2 „Letzter Lauf: 08.12.2026“ mit 817/2 und 280/2, frühere Läufe als 4.2a/4.2b mit Datum; `abgabe/implementation.md:189`, `abgabe/installation.md:116`, `README.md:105`, `abgabe/design.md:304`, `docs/architecture.md:600` auf Stand 08.12.2026 oder mit Datum als früherer Lauf.
- KON-07: Ordnerstruktur in `docs/architecture.md` = Baum (Routen Hallen/Betreiber/Meine Anfragen, `components/venues`, `landing`, `test-support`, `use-venue-query`, alle Dateien unter `lib/events`, `lib/map`, `lib/venues`, `lib/data` geprüft, e2e 141 × 2).
- KON-08: `design-06` mit alt-Block Überschneidungsregel, Quellen `time-overlap.ts` und `0006`, Katalog Stand `3c7e88c`.
- KON-09: `design-30`–`design-33` als Sequenzdiagramme mit Status „teilweise“; der Katalog sagt, was auf Branch und nicht gemergt ist.
- KON-10: Verteilungsdiagramm `abgabe/design.md:2209` („0003 bis 0007 noch nicht“), `abgabe/implementation.md:52` nennt `0001`–`0007`.
- KON-11: `supabase/README.md` und `README.md:79–81` nennen `0001`–`0007` vor dem Seed.
- KON-12: `abgabe/implementation.md:270` „29 Einträge“ = `docs/tech-debt.md` (29 Zeilen, Summe der Aufschlüsselung 29).
- KON-13: `abgabe/management.md` mit 14 ADRs, Branch und Pull Request je Story seit dem Hallenpilot, 227 Commits und Board-Zahlen mit Stand 08.12.2026 (Abschnitt 10.5); Ausnahme KON-31.
- KON-18: Backlog F-43 (Fassung 2, Migration `0004`, PR #14 offen) und F-33 (Fassung 2, Migration `0005`, PR #15 offen); `specs/F-43/spec.md` „Issue: #7“.
- KON-20: keine Arbeitsvermerke mehr zu Orchestrator/reporter oder „noch nicht nachgezogen“ in `abgabe/*.md`; verbliebene Rollennennungen beschreiben belegte Durchführungen (KI-Einsatz) und sind zulässig.
- KON-21: PDFs neu gebaut (`1f7ddda`), `abgabe/pdf/LINKS.txt`, `REPOSITORY.txt` und Archivnamen nennen einheitlich `338ad26`; nach `338ad26` wurden keine Abgabetexte mehr geändert.
- KON-23: Fehlerprotokoll mit vollständiger Tabelle BUG-01–BUG-06 und Abschnitt „Stand 08.12.2026“.
- KON-26: `specs/F-40/spec.md:40` nennt `booking-status.ts` (`cancelBooking` existiert), `specs/_entwurf/F-51.md` nennt `0007_custom_sport.sql`; historische Pilot-IDs in Protokollen per ADR-0013 erklärt.
- KON-29: Der Prototyp aus P3 (27.10.2026) heißt jetzt in `docs/feedback.md`, `docs/vision.md` und `abgabe/feedback.md` einheitlich „Prototyp aus P3“; der Verweis auf eine Datei außerhalb des Repositorys ist entfernt.

## Geprüft ohne Befund
- K7 Zahlen: Vitest 817/2 (dieser Lauf) in `abgabe/testing.md`, `abgabe/implementation.md`, `abgabe/installation.md`, `README.md`; Playwright 280/2 mit Herkunft; Fehler BUG-01–BUG-06 mit gleichem Status in Fehlerprotokoll, Testing, Installation und Management; ADR-Zahl 14 und Liste 0001–0014 in `docs/decisions/README.md`, `abgabe/design.md`, `abgabe/management.md`, `docs/architecture.md`; Migrationen `0001`–`0007` in allen Wiedergaben (Architektur, Design, Implementierung, Installation, beide READMEs).
- K8 Abgabe ↔ Quellen: Story-Status F-33, F-39, F-43, F-49–F-53 in `abgabe/requirements.md` 8.2 = Backlog; kein offener Pull Request #13–#22 als gemergt beschrieben; Verweise auf Dateien in `abgabe/*.md`, `docs/`, `specs/` maschinell geprüft: tote Pfade nur in KON-16 und in historischen Protokollen mit alten Pilot-IDs (`specs/F-36`, `specs/F-38`, ADR-0013).
- K9 Präsentationen: P5-Folien nennen ihren Stand (Endlauf 23.11.2026) und widersprechen dem Repo nicht; P6 siehe KON-14.
- K10 Aufgabe: Checklisten `docs/abgabe.md` und `docs/praesentationen.md` gelesen; offene Pflichtpunkte stehen in KON-15, KON-16, KON-19, KON-28.
- K14 Form: `make docs-check` ohne Befund zu internen Notizen; PDFs aktuell (KON-21). Stichprobe Schreibstil je Dokument (`abgabe/installation.md` 2.3, `abgabe/testing.md` 4.2, `abgabe/management.md` 10.5): einzelne Sätze über 25 Wörter und Pfade im Satz bleiben (Schwere Hinweis, kein eigener Befund).

## Ergebnis
0 blockierende, 12 weitere Befunde (6 sollte, 6 Hinweise); 19 Befunde des ersten Laufs erledigt.
