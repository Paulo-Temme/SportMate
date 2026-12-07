# Konsistenzbericht

Stand: `058cd5a` · Umfang: Hallenpilot nach Merge `origin/develop` und ID-Abgleich (ADR-0013): Code, Migration `0003`, Specs, Backlog, Architektur, Abgabetexte · Prüfbefehle: `make check`, `npm run build`, `npx playwright test`, `make trace`, `npm run docs-check`, gezielte `grep`-Abgleiche (siehe unten)

Diese Datei schreibt nur der auditor (`/audit`, `/sync`, `/abgabe`). Dieser Lauf (07.12.2026) wurde im Auftrag des
Orchestrators beim Merge durchgeführt und prüft den Hallenpilot gezielt, nicht die gesamte Doku vollständig.

## Befunde
| ID | Prüfung | Schwere | Stelle A (Wahrheit) | Stelle B (veraltet) | Problem | Behebt |
| --- | --- | --- | --- | --- | --- | --- |
| K-01 | Trace Story → Test | Hinweis | `make trace` | `docs/traceability.md`, Abschnitt „Lücken“ | 130 Lücken, alle bei Stories ohne eigene Spec-Datei (Release 1, z. B. F-05, F-08, F-31); Hallenpilot ohne Lücke | Specs für Release-1-Stories nachziehen (Team) |
| K-02 | Abweichung Umsetzung ↔ AKs | Hinweis | `docs/backlog.md` (Renats AKs) | Umsetzung F-35, F-37, F-39, F-40, F-42, F-43 | Abweichungen dokumentiert, nicht umgebaut (`abgabe/LUECKEN.md` Abschnitt F) | Teamentscheidung je Story |
| K-03 | Historische Reviews | Hinweis | Migration `0003` (ohne Rollen-RPC) | `specs/F-33`, `F-34`, `F-35`, `F-43`, `F-49`, `F-50`/review.md | nennen die entfernte RPC `set_operator_role`; Reviews sind Stand `4b72335` und bleiben unverändert | – (ADR-0013 erklärt) |

## Geprüft ohne Befund
- `VenueRepository` (`src/lib/data/venue-repository.ts`) ↔ Methodentabelle in `docs/architecture.md`: gleiche Methoden, `setDemoOperatorRole` optional.
- RPCs in `supabase/migrations/0003_venue_booking_pilot.sql` ↔ RPC-Tabelle in `docs/architecture.md` und `abgabe/design.md`: `save_venue`, `request_booking`, `decide_booking_request`, `cancel_booking_request`, `list_venue_occupancy`, `create_event`; keine `set_operator_role` mehr (auch statisch getestet).
- Keine alten Pilot-IDs (F-36, F-38; F-37 im Sinn „Belegung“) mehr in `src/`, `tests/`, `e2e/`, `supabase/`.
- Specs vorhanden für alle Stories, deren Backlog-Status auf eine Spec verweist (F-33, F-34, F-35, F-37, F-40, F-42, F-43, F-49, F-50).
- Testzahlen in `abgabe/testing.md` (Lauf nach dem ID-Abgleich) = Ausgaben der Läufe: Vitest 506 bestanden / 2 übersprungen, Playwright 186 / 2, Build grün.
- Abgabedokumente ohne Lücken-Kapitel, Rollenvermerke und „Entwurf vom“ (`docs-check`).
- Diagramme und PDFs neu erzeugt mit `node abgabe/build_pdfs.mjs` (Stand `058cd5a`).

## Ergebnis
0 blockierende Befunde, 3 Hinweise.
