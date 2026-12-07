# Protokoll F-49

Freigaben in diesem Epic: Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen
(der Mensch hat autonomes Arbeiten erlaubt; Teamentscheidung „ganzer Pilot + Extras“ vom 07.12.2026).

## 2026-12-07 14:05 · orchestrator
- Geänderte Dateien: `docs/backlog.md` (E-8 hochgestuft, F-43–F-50 neu, Quelle „Teamentscheidung 07.12.2026 / Annahme (SIM-05 ist KI-Simulation, INT-03)“).
- Ausgeführte Befehle und Ergebnis: Ausgangslage `npm run check` auf develop @92d070d grün (Vitest 308 bestanden, 2 übersprungen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Hochstufung ohne neue Nutzerevidenz (FB-28), siehe ADR-0011.

## 2026-12-07 14:07 · architect
- Geänderte Dateien: `docs/architecture.md` (Abschnitt „Erweiterung E-8“: Bausteine, Schnittstelle VenueRepository, RPCs, Sequenz Anfrage→Bestätigung, Zustandsdiagramm, Klassen- und ER-Erweiterung, Sicherheit), `docs/decisions/0011-hochstufung-buchungspilot.md`, `docs/decisions/0012-doppelbestaetigung-und-betreiberrolle.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün; Commit 4a84b89.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (Datenmodell, Sicherheitskonzept E-8).

## 2026-12-07 14:20 · planner
- Geänderte Dateien: `specs/F-49/spec.md`, `specs/F-49/log.md`.
- Ausgeführte Befehle und Ergebnis: keine (nur Spec). Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Herkunft ist Annahme bzw. Teamentscheidung, nicht validiert (Prüfung P6/P7).

## 2026-12-07 17:50 · tester
- Geänderte Dateien: `src/lib/venues/occupancy-calendar.test.ts`, `src/lib/data/local-occupancy.test.ts`, `supabase-venue-repository.test.ts` (Abschnitt F-49), `e2e/f-49-belegung.spec.ts`, Zuordnung in `spec.md`. Uhrzeit-/Tageshilfen (`addDays`, `toBerlinIso`, `readBerlinClock`) sind schon in F-43 getestet (`berlin-clock.test.ts`, Testnamen F-49 AK3).
- Ausgeführte Befehle und Ergebnis: `npx eslint .` grün. `npx vitest run`: 3 Dateien / 7 Tests rot aus dem richtigen Grund (`occupancy-calendar` fehlt, `describeBlockDetail` fehlt, `listOccupancy` fehlt); 468 alte grün.
- Versuche: 1

## 2026-12-07 18:10 · coder
- Geänderte Dateien: `src/lib/venues/occupancy-calendar.ts` (`buildOccupancyDays`, `describeSegmentState`, `describeDayRange`), `operator-view.ts` (`describeBlockDetail`, `toOccupancyBlocks`: öffentliche Sicht nur bestätigt ohne Details), `src/lib/data/` (venue-repository: `listOccupancy`; lokal und Supabase: Betreiberin liest `booking_requests` per RLS, alle anderen `list_venue_occupancy`), `src/components/venues/occupancy-calendar.tsx` (+ CSS, blätterbar, Hinweis zur Verfügbarkeit), Hallen-Seite; `supabase/migrations/0003_venue_booking_pilot.sql` (Teil F-49: `list_venue_occupancy`, auch für `anon`, nur Zeitspannen, höchstens 31 Tage).
- Ausgeführte Befehle und Ergebnis: `make check` grün (ESLint 0, tsc 0, Vitest 484 bestanden/2 übersprungen). E2E `f-37-belegung.spec.ts` + `f-33-hallenanfrage.spec.ts`: 20 bestanden.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Rechte – menschliches Review nötig** (`list_venue_occupancy` ist für Gäste freigegeben, liefert bewusst keine Personendaten). Zeitraumfilter der Betreibersicht nutzt `gte('ends_at', von)` (berührende Buchungen werden mitgeladen, fallen im Kalender aber heraus).

## 2026-12-07 19:45 · reviewer
- Geänderte Dateien: `specs/F-49/review.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (504/2 übersprungen), `npm run build` erfolgreich, `npx playwright test` 186 bestanden/2 übersprungen, `npx vitest run --coverage` (src/lib/venues 100 % Zeilen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (Migration 0003, Seed). Ergebnis: Freigabe durch Agent; Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen.

## 07.12.2026 · ID-Abgleich nach Merge von PR #1
- Story-ID F-37 → F-49 (ADR-0013). Ordner `specs/F-37` → `specs/F-49`, Testnamen und Kommentare umbenannt, Verhalten unverändert. Frühere Einträge und Commit-Nachrichten nennen die alte ID.

## 2026-12-07 · planner (Fassung 2)
- Geänderte Dateien: `specs/F-49/spec.md` (AK6–AK10, Q1/Q2, Entwurf `occupancy-grid.ts`, angepasste Tests genannt), `docs/backlog.md` (Status „in Arbeit“, Ticket #10).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec). Freigabe des Wortlauts durch Renat Schentler am 07.12.2026.
- Versuche: 1

## 2026-12-07 · coder (Fassung 2, Schnittstelle)
- Geänderte Dateien: `src/lib/venues/occupancy-grid.ts` (neu: Typen `GridCellState`, `GridHalf`, `GridCell`, `GridRow`, `OccupancyGrid`; `buildOccupancyGrid` und `describeGridCell` mit Kommentar zu AK6–AK8, Rümpfe werfen „noch nicht umgesetzt“), `specs/F-49/log.md`. Keine Logik, keine Oberfläche, keine Tests (Stub-first, `docs/learnings.md`).
- Ausgeführte Befehle und Ergebnis: `npm run lint` grün (ESLint 0 Fehler), `npm run typecheck` grün (tsc 0 Fehler).
- Versuche: 1

## 2026-12-07 · tester (Fassung 2)
- Geänderte Dateien: `src/lib/venues/occupancy-grid.test.ts` (neu, AK6–AK8), `e2e/f-49-belegung.spec.ts` (AK9, AK10 neu; drei AK5-Tests auf Zellen des Rasters angepasst, nicht gelöscht; Oberflächenvertrag im Kopfkommentar), `e2e/f-37-hallen-aufklappen.spec.ts` (`F-37 AK2a: der Kalender der offenen Zeile …` liest Zellen), Zuordnung in `specs/F-49/spec.md`.
- Ausgeführte Befehle und Ergebnis: `npm run lint` und `npm run typecheck` grün. `npx vitest run`: 15 neue Tests rot, alle mit „noch nicht umgesetzt“ (`occupancy-grid.ts`), 514 alte grün (2 übersprungen, schon vorher). E2E in sauberer Kopie (Port 3071; Port 3010 belegt): `f-49-belegung.spec.ts` und `f-37-hallen-aufklappen.spec.ts` 16 rot (8 je Projekt: 3 AK5, 3 AK9, AK10, F-37 AK2a), Grund: Tabelle bzw. Zellen im Bereich „Belegung“ fehlen; 20 alte grün.
- Versuche: 1
- Auffälligkeiten: „Keine Öffnungszeiten in diesen 7 Tagen“ per E2E nicht erreichbar (Demohallen immer geöffnet), nur im Unit-Test (`empty`) geprüft.

## 2026-12-07 · coder (Fassung 2, Umsetzung)
- Geänderte Dateien: `src/lib/venues/occupancy-grid.ts` (`buildOccupancyGrid`, `describeGridCell`, kleine Helfer; nutzt `formatClock`/`parseClock`), `src/components/venues/occupancy-calendar.tsx` und `.module.css` (Tabelle Tage × Stunden, Legende, Kasten `occupancy-scroll`, sticky Tagesspalte, Streifen für belegt/bestätigt; Hellgelb für „angefragt“ als lokale Variable `--warn-soft`, da `globals.css` kein Token dafür hat), `specs/F-49/log.md`. Tests unverändert.
- Ausgeführte Befehle und Ergebnis: `npm run lint` grün, `npm run typecheck` grün, `npx vitest run` 529 bestanden/2 übersprungen, volle Playwright-Suite in sauberer Kopie (Port 3071; Port 3010 belegt) 216 bestanden/2 übersprungen.
- Versuche: 3 (1: Zelle nur mit `aria-label`, `filter({ hasText: 'Tom' })` fand sie nicht, daher steht die Beschriftung als visuell verborgener Text in der Zelle; 2: verborgener Text ohne `position: relative` an der Zelle verbreiterte die Seite, AK10 rot; 3: grün).
- Auffälligkeiten: Die Zellbeschriftung steht als verborgener Text statt `aria-label`; der zugängliche Name ist derselbe.

## 2026-12-07 22:55 · reviewer (Fassung 2)
- Geänderte Dateien: `specs/F-49/review.md` (Abschnitt „Review F-49, Fassung 2“, REV-03 bis REV-14), `specs/F-49/log.md`. Kein Code, keine Tests geändert; Proben (Unit-Probe in `src/lib/venues`, E2E-Probe in der Kopie) wieder gelöscht.
- Ausgeführte Befehle und Ergebnis: `npm run lint` 0 Befunde, `npm run typecheck` 0 Fehler, `npm run test` 529 bestanden/2 übersprungen, `npx vitest run --coverage` (`occupancy-grid.ts` 100 % Zeilen / 93,75 % Zweige, `src/lib/venues` 100 % Zeilen). E2E `f-49-belegung.spec.ts` + `f-37-hallen-aufklappen.spec.ts` in sauberer Kopie (Port 3071): 35/1 fehlgeschlagen, mit `--repeat-each 3` 107/1 fehlgeschlagen – jeweils `F-49 AK10`, Ursache Einblend-Animation beim ersten Laden (REV-06). Testdateien seit `6f69b51` unverändert, keine Tests gelöscht.
- Versuche: 1
- Auffälligkeiten: wichtig REV-03 (frei/angefragt/geschlossen nur per Farbe, Kontrast ≈ 1:1), REV-04 (Betreiber-Details nur für Screenreader sichtbar), REV-05 (Buchung außerhalb :00/:30 erscheint als „frei“, Bug-Entwurf), REV-06 (Animation beim Laden, AK10 wackelt), REV-07 (lokales `--warn-soft` statt Token). Liste der nachzuziehenden Doku im Review. Kein Login, keine Rechte, kein Schema betroffen. Ergebnis: Freigabe durch Agent, menschliche Bestätigung offen.

## 2026-12-07 · planner (nach Review Fassung 2)
- Geänderte Dateien: `specs/F-49/spec.md` (AK7 ergänzt, AK11 neu, Q1/Q2 ergänzt), `docs/backlog.md`.
- Ausgeführte Befehle und Ergebnis: keine (nur Spec). Entscheidungen zu REV-03 (Muster) und REV-04 (Liste unter dem Raster) von Renat Schentler am 07.12.2026.
- Versuche: 1

## 2026-12-07 · coder (AK11, Schnittstelle)
- Geänderte Dateien: `src/lib/venues/occupancy-grid.ts` (neu: `listOperatorEntries` mit Kommentar zu AK11, Rumpf wirft „noch nicht umgesetzt“; Konstanten `noOperatorEntriesText`, `emptyGridText`), `src/components/venues/occupancy-calendar.tsx` (importiert `emptyGridText` statt festem Text, sonst unverändert), `specs/F-49/log.md`. Keine Logik, keine Tests (Stub-first, `docs/learnings.md`).
- Ausgeführte Befehle und Ergebnis: `npm run lint` grün (0 Fehler), `npm run typecheck` grün (0 Fehler), `npx vitest run src/lib/venues` 146 bestanden (12 Dateien).
- Versuche: 1

## 2026-12-07 · tester (Tests für Befunde aus dem Review: REV-05, AK11, REV-08, REV-13)
- Geänderte Dateien: `src/lib/venues/occupancy-grid.test.ts` (4 Tests AK7/REV-05: 18:15–18:30, 18:40–19:00, angefragt vor frei, bestätigt vor angefragt; 8 Tests AK11 `listOperatorEntries` und Texte), `src/components/venues/occupancy-calendar.test.tsx` (neu, REV-08, 2 Tests, Datenzugriff über `vi.mock` von `useAppServices`), `e2e/f-49-belegung.spec.ts` (2 Tests AK11, Kopfkommentar um Vertrag der Liste ergänzt), `e2e/support.ts` (`tomorrowShortWeekday` hierher verschoben, REV-13), `e2e/f-37-hallen-aufklappen.spec.ts` (nutzt den Helfer aus `support`), `specs/F-49/spec.md` (Zuordnungstabelle AK7, AK9, AK11). Keine Tests gelöscht oder abgeschwächt, kein Anwendungscode.
- Ausgeführte Befehle und Ergebnis: `npm run lint` und `npm run typecheck` grün. `npx vitest run`: 11 neue Tests rot (4× falsche Beschriftung „Mo 18:00–19:00 frei“ bzw. falscher Zustand, 7× Stub „noch nicht umgesetzt“), alle alten grün; 3 neue Tests grün (2 Komponententests REV-08, Textkonstanten AK11), weil der Text schon in der Umsetzung steht (Lücke geschlossen, kein Fehlverhalten). E2E in der Kopie (Port 3071): `f-49-belegung.spec.ts` + `f-37-hallen-aufklappen.spec.ts` 2 rot (`F-49 AK11: Nora sieht …`, je Projekt; Grund: `operator-entries` nicht vorhanden), 38 grün (darunter `F-49 AK11: Lea sieht die Liste … nicht`, grün schon vor der Umsetzung, schützt vor Rückschritt).
- Versuche: 1
- Auffälligkeiten: Der Lea-Test und die Komponententests sind vor der Umsetzung grün (Schutz, kein Rot-Beweis). Die Spec lässt offen, welches Detail eine Hälfte trägt, wenn bestätigt und angefragt sich in ihr mischen; der Test prüft dort nur den Zustand und das Muster „bestätigt · …“.

## 2026-12-07 · coder (Befunde aus dem Review: REV-03 bis REV-12, AK11)
- Geänderte Dateien: `src/lib/venues/occupancy-grid.ts` (Hälfte zeigt stärksten Zustand aller überlappenden Abschnitte, REV-05; `listOperatorEntries`, AK11; `describeGridState` als einzige Quelle der Zustandswörter, REV-09; Kurzname des Wochentags aus dem Tag statt aus dem Label, REV-10), `src/lib/venues/occupancy-calendar.ts` (`describeWeekday`, `describeDayLabel`), `src/components/venues/occupancy-calendar.tsx` (Liste `operator-entries` nur für Betreiber, keine Slide-in-Animation beim ersten Laden REV-06, Legende der Betreibersicht „Belegt / Bestätigt“, weil Betreiber nie „belegt“ sehen und beide dasselbe Muster tragen, REV-11; Scroll-Kasten mit `tabIndex`, `aria-label`, Fokusring, REV-12), `src/components/venues/occupancy-calendar.module.css` (Muster: Streifen, Kreuzmuster für geschlossen, gestrichelter Rand für angefragt, Legende gleich, REV-03), `src/app/globals.css` und `docs/design.md` (Token `--warn-soft`, REV-07). Keine Test-Datei geändert.
- Ausgeführte Befehle und Ergebnis: `npm run lint` und `npm run typecheck` grün; `npx vitest run` 543 bestanden, 2 übersprungen (vorher bereits übersprungen); volle Playwright-Suite in der Kopie (Port 3071) 220 bestanden, 2 übersprungen; `f-49-belegung.spec.ts --repeat-each 5` 90 von 90 bestanden (AK10 stabil).
- Versuche: 1

## 2026-12-07 23:20 · reviewer (Nachprüfung Fassung 2)
- Geänderte Dateien: `specs/F-49/review.md` (Abschnitt „Nachprüfung“), `specs/F-49/log.md`. Kein Code, keine Tests geändert; E2E-Proben in der Kopie gelöscht.
- Ausgeführte Befehle und Ergebnis: `npm run lint` 0, `npm run typecheck` 0, `npm run test` 543 bestanden/2 übersprungen, Coverage `src/lib/venues` 100 % Zeilen (`occupancy-grid.ts` 100/90,9), E2E f-49 + f-37 `--repeat-each 3` (Port 3071) 120/120 grün. Testdateien seit `5b0b23d` unverändert.
- Versuche: 1
- Auffälligkeiten: REV-03 bis REV-09 und REV-11 bis REV-13 behoben, REV-10 teilweise; neue Hinweise REV-15 (Kreuzmuster lauter als Streifen), REV-16 (Leerfall der Liste nicht gerendert getestet), REV-17 (kein Abstand vor der Liste), REV-18 (Sortierung per Text). Ergebnis: Freigabe durch Agent, menschliche Bestätigung offen.
