# Konsistenzbericht

Stand: `88ab56e` · Umfang: F-33 Fassung 2 (ohne Sportart, Person aus dem Konto, Migration 0005), F-43 Fassung 2 (Ausstattung, Migration 0004), F-49 Fassung 2 (Raster, Anfragenliste) und F-37 Fassung 2 (Hallen aufklappen, Zeile mit Preis, Kalender sofort, Branch `feature/F-37-hallen-aufklappen`): Backlog, Spec, Use Case 7.1, design-29, Architektur, Abgabetexte requirements/design/testing, Traceability · Prüfbefehle: `make check`, `make trace`, `make diagrams`, `npm run docs-check`, `grep` nach altem Wortlaut

Diese Datei schreibt nur der auditor (`/audit`, `/sync`, `/abgabe`). Dieser Lauf (07.12.2026, abends) wurde im Auftrag des Orchestrators für F-37 durchgeführt und prüft die Änderung
gezielt, nicht die gesamte Doku vollständig. Die Befunde K-01 bis K-03 des vorigen Laufs bleiben bestehen.

## Befunde
| ID | Prüfung | Schwere | Stelle A (Wahrheit) | Stelle B (veraltet) | Problem | Behebt |
| --- | --- | --- | --- | --- | --- | --- |
| K-01 | Trace Story → Test | Hinweis | `make trace` | `docs/traceability.md`, Abschnitt „Lücken“ | 130 Lücken, alle bei Stories ohne eigene Spec-Datei (Release 1, z. B. F-05, F-08, F-31); Hallenpilot ohne Lücke | Specs für Release-1-Stories nachziehen (Team) |
| K-02 | Abweichung Umsetzung ↔ AKs | Hinweis | `docs/backlog.md` (Renats AKs) | Umsetzung F-35, F-37, F-39, F-40, F-42, F-43 | Abweichungen dokumentiert, nicht umgebaut (`abgabe/LUECKEN.md` Abschnitt F) | Teamentscheidung je Story |
| K-03 | Historische Reviews | Hinweis | Migration `0003` (ohne Rollen-RPC) | `specs/F-33`, `F-34`, `F-35`, `F-43`, `F-49`, `F-50`/review.md | nennen die entfernte RPC `set_operator_role`; Reviews sind Stand `4b72335` und bleiben unverändert | – (ADR-0013 erklärt) |

## Geprüft ohne Befund
- F-37: AK2a–AK2h stehen gleich in `docs/backlog.md`, `specs/F-37/spec.md`, `abgabe/requirements.md`; Use Case 7.1 Schritt 4 und `design-29` beschreiben das Aufklappen; kein alter Wortlaut „Klick öffnet die Halle“ mehr in `docs/` und `abgabe/`; neuer Baustein `venue-list-expansion` in `docs/architecture.md`; Testnamen in `abgabe/testing.md` = Testdateien.
- `VenueRepository` (`src/lib/data/venue-repository.ts`) ↔ Methodentabelle in `docs/architecture.md`: gleiche Methoden, `setDemoOperatorRole` optional.
- RPCs in `supabase/migrations/0003_venue_booking_pilot.sql` ↔ RPC-Tabelle in `docs/architecture.md` und `abgabe/design.md`: `save_venue`, `request_booking`, `decide_booking_request`, `cancel_booking_request`, `list_venue_occupancy`, `create_event`; keine `set_operator_role` mehr (auch statisch getestet).
- Keine alten Pilot-IDs (F-36, F-38; F-37 im Sinn „Belegung“) mehr in `src/`, `tests/`, `e2e/`, `supabase/`.
- Specs vorhanden für alle Stories, deren Backlog-Status auf eine Spec verweist (F-33, F-34, F-35, F-37, F-40, F-42, F-43, F-49, F-50).
- Testzahlen in `abgabe/testing.md` (Lauf nach dem ID-Abgleich) = Ausgaben der Läufe: Vitest 506 bestanden / 2 übersprungen, Playwright 186 / 2, Build grün.
- Abgabedokumente ohne Lücken-Kapitel, Rollenvermerke und „Entwurf vom“ (`docs-check`).
- Diagramme und PDFs neu erzeugt mit `node abgabe/build_pdfs.mjs` (Stand `058cd5a`).

## Ergebnis
0 blockierende Befunde, 3 Hinweise.
