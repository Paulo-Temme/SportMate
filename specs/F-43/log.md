# Protokoll F-36

Freigaben in diesem Epic: Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen
(der Mensch hat autonomes Arbeiten erlaubt; Teamentscheidung „ganzer Pilot + Extras“ vom 07.12.2026).

## 2026-12-07 14:05 · orchestrator
- Geänderte Dateien: `docs/backlog.md` (E-8 hochgestuft, F-36–F-38 neu, Quelle „Teamentscheidung 07.12.2026 / Annahme (SIM-05 ist KI-Simulation, INT-03)“).
- Ausgeführte Befehle und Ergebnis: Ausgangslage `npm run check` auf develop @92d070d grün (Vitest 308 bestanden, 2 übersprungen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Hochstufung ohne neue Nutzerevidenz (FB-28), siehe ADR-0011.

## 2026-12-07 14:07 · architect
- Geänderte Dateien: `docs/architecture.md` (Abschnitt „Erweiterung E-8“: Bausteine, Schnittstelle VenueRepository, RPCs, Sequenz Anfrage→Bestätigung, Zustandsdiagramm, Klassen- und ER-Erweiterung, Sicherheit), `docs/decisions/0011-hochstufung-buchungspilot.md`, `docs/decisions/0012-doppelbestaetigung-und-betreiberrolle.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün; Commit 4a84b89.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (Datenmodell, Sicherheitskonzept E-8).

## 2026-12-07 14:20 · planner
- Geänderte Dateien: `specs/F-36/spec.md`, `specs/F-36/log.md`.
- Ausgeführte Befehle und Ergebnis: keine (nur Spec). Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Herkunft ist Annahme bzw. Teamentscheidung, nicht validiert (Prüfung P6/P7).

## 2026-12-07 14:50 · tester
- Geänderte Dateien: `tests/fixtures/sample-venues.ts`, `src/lib/venues/venue-validation.test.ts`, `berlin-clock.test.ts`, `venue-presentation.test.ts`, `src/lib/data/local-venue-repository.test.ts`, `venue-row-mapping.test.ts`, `supabase-venue-repository.test.ts`, `tests/integration/local-venue-flow.int.test.ts`, `e2e/f-43-halle-pflegen.spec.ts`, Zuordnungstabelle in `spec.md`.
- Ausgeführte Befehle und Ergebnis: `npx eslint .` grün (0 Befunde). `npx vitest run`: 7 Dateien rot, alle aus dem richtigen Grund (Module `venue-validation`, `berlin-clock`, `venue-presentation`, `local-venue-repository`, `venue-row-mapping`, `supabase-venue-repository` fehlen; `services.venues` undefiniert); 308 alte Tests grün, 2 übersprungen. `tsc` erwartungsgemäß rot (fehlende Module), wie bei früheren Test-Commits (F-31).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: keine.

## 2026-12-07 15:40 · tester (Korrektur)
- Geänderte Dateien: `src/lib/venues/venue-validation.test.ts` (`as const` machte die Tabellenfälle `readonly`, tsc-Fehler → `satisfies`), `e2e/f-43-halle-pflegen.spec.ts` (AK2 lud `/entdecken` neu; im Demo-Modus gehen dabei angelegte Hallen verloren (ADR-0010) → Wechsel über die Hauptnavigation). Orakel unverändert.
- Versuche: 1

## 2026-12-07 15:45 · coder
- Geänderte Dateien: `src/lib/venues/` (venue-model, venue-error, berlin-clock, venue-validation, venue-presentation, demo-venues), `src/lib/data/` (venue-repository, local-venue-repository, supabase-venue-repository, venue-row-mapping, data-services, supabase-error-translation: `translateVenueError`), `src/lib/events/failure-message.ts` (zeigt `VenueError`-Meldungen), `src/hooks/use-venue-query.ts`, `src/components/venues/` (Rollen-Schalter, Betreiberbereich, Hallenformular, Zeitfenster-Editor, Hallen-Seite, Hallen-Liste), `src/components/discover/` (Umschalter „Treffen | Hallen“, Hallen-Marker), `src/components/map/` (Marker-Art `venue`), Navigation, Routen `/hallen/[id]`, `/betreiber`, `/betreiber/halle`; `supabase/migrations/0003_venue_booking_pilot.sql` (Teil F-36: `profiles.is_operator`, `venues`, `venue_opening_hours`, RLS, `set_operator_role`, `save_venue`), `supabase/seed.sql` (zwei Testhallen „(Testdaten)“).
- Ausgeführte Befehle und Ergebnis: `make check` grün (ESLint 0 Befunde, tsc 0 Fehler, Vitest 38 Dateien bestanden/1 übersprungen, 371 Tests bestanden/2 übersprungen). `npx playwright test e2e/f-43-halle-pflegen.spec.ts`: 12 bestanden (6 je Projekt), nach Testkorrektur.
- Versuche: 2 (erster E2E-Lauf: AK2 rot wegen Neuladen im Test, siehe Korrektur)
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (`0003`, `seed.sql`). Migration nicht angewendet. `failure-message.ts` in `src/lib/events` importiert jetzt `VenueError` (Abhängigkeit events → venues nur für die Fehlermeldung).

## 2026-12-07 19:30 · orchestrator (Screenshots für die Präsentation)
- Dateien: `specs/F-36/screenshots/mobil-390-betreiberbereich.png`, `mobil-390-halle-belegung-betreiber.png` (390 × 844, Faktor 2), `desktop-entdecken-hallen.png`, `desktop-halle-anfrage.png` (1440 × 900).
- Erzeugt mit Playwright (Chromium) gegen `next dev` auf Port 3020 im Demo-Modus (Supabase-Variablen leer) mit Online-Karte (OpenFreeMap); Skript lag im Scratchpad, nicht im Repo. Inhalte sind Testdaten.

## 2026-12-07 19:45 · reviewer
- Geänderte Dateien: `specs/F-36/review.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (504/2 übersprungen), `npm run build` erfolgreich, `npx playwright test` 186 bestanden/2 übersprungen, `npx vitest run --coverage` (src/lib/venues 100 % Zeilen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Schema/Rechte – menschliches Review nötig** (Migration 0003, Seed). Ergebnis: Freigabe durch Agent; Freigabe durch Orchestrator im Auftrag am 07.12.2026, menschliche Bestätigung offen.

## 07.12.2026 · ID-Abgleich nach Merge von PR #1
- Pilot-Story F-36 aufgeteilt (ADR-0013): Halle pflegen → F-43 (dieser Ordner, vorher `specs/F-36`), Betreiberrolle → F-42, Hallen in Entdecken → F-37. Testnamen umbenannt, Verhalten unverändert. Frühere Einträge und Commit-Nachrichten nennen F-36.

## 2026-12-08 · planner (Fassung 2, Ausstattung)
- Geänderte Dateien: `specs/F-43/spec.md` (AK9–AK12, Besondere Vorsicht), `docs/backlog.md` (Status „in Arbeit“, Ticket #7).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec). Wortlaut im Auftrag festgelegt (Renat arbeitet vom Handy).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Datenbankschema – menschliches Review nötig** (Migration 0004).

## 2026-12-08 · coder (Schnittstelle Ausstattung, ohne Logik)
- Geänderte Dateien: `src/lib/venues/venue-model.ts` (`VenueInput.equipment: string[]`, `venueEquipmentOptions`, `venueLimits.equipmentItemMin/Max/equipmentMax`, `toVenueInput` kopiert die Liste), `src/lib/venues/demo-venues.ts`, `src/components/venues/venue-draft.ts` (`buildVenueInput`), `src/lib/data/venue-row-mapping.ts` (`mapVenueRow`): jeweils `equipment: []`. Nur damit es übersetzt: `tests/fixtures/sample-venues.ts` und `src/components/venues/occupancy-calendar.test.tsx` um `equipment: []` ergänzt, sonst unverändert.
- Ausgeführte Befehle und Ergebnis: ESLint und `tsc` ohne Befund; `npx vitest run`: 1 Test rot (`venue-row-mapping.test.ts` AK7 „bildet eine Zeile …“, `toEqual` ohne `equipment`; wird mit AK11 grün, Erwartung braucht dann `equipment: []`), 542 grün.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: keine Validierung, Oberfläche, Migration oder Abbildung umgesetzt (nur Schnittstelle).

## 2026-12-08 · tester (Fassung 2, Ausstattung)
- Geänderte Dateien: `src/lib/venues/venue-validation.test.ts` (AK9), `src/lib/data/local-venue-repository.test.ts` (AK9/AK11), `venue-row-mapping.test.ts`, `supabase-venue-repository.test.ts` (AK11), `e2e/f-43-halle-pflegen.spec.ts` (AK10, AK11), `specs/F-43/spec.md` (Zuordnung AK9–AK12, Testfall M3 für AK12, Vermerk „angepasst“).
- Angepasst (nur Form): `F-43 AK7: bildet eine Zeile mit Zeitfenstern …` um `equipment: []` ergänzt, grün. Der Test `F-43 AK7: baut die Parameter für save_venue …` bekam `p_equipment: []` in die Erwartung und ist rot, bis die Abbildung `p_equipment` sendet (AK11).
- Ausgeführte Befehle und Ergebnis: ESLint und `tsc` ohne Befund. `npx vitest run`: 12 rot, 548 grün, 2 übersprungen; alle 12 aus dem richtigen Grund (keine Prüfung der Ausstattung, kein Trimmen, Demohalle ohne Ausstattung, `p_equipment` und Spalte `equipment` fehlen). E2E im Scratch-Ordner (Port 3071): 12 bestanden, 4 rot (AK10 und AK11 je in beiden Projekten, Gruppe „Ausstattung“ fehlt im Formular).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: AK12 nur manuell (M3). Annahme zur Prüfung: Länge je Punkt nach dem Trimmen, Reihenfolge der Meldungen Punktlänge, Anzahl, Doppelte ist nicht festgelegt (Tests nutzen Fälle mit nur einem Fehler).

## 2026-12-08 · tester (Locator der Sportarten)
- Geänderte Dateien: `e2e/f-43-halle-pflegen.spec.ts` (AK7, AK10: Sportart-Checkboxen „Volleyball“ und „Badminton“ mit `exact: true`), `specs/F-43/spec.md` (Vermerk unter „Änderungen“).
- Grund: Playwright vergleicht Namen als Teilstring; mit den Ausstattungs-Checkboxen „Volleyballnetz“ und „Badmintonfelder“ (AK10) trafen die Locators zwei Elemente (Strict-Mode-Verstoß). Absicht der Tests unverändert. Weitere Sportart-Locators in `e2e/` geprüft: keine Kollision.
- Ausgeführte Befehle und Ergebnis: ESLint und `tsc` ohne Befund. E2E `f-43-halle-pflegen.spec.ts` im Scratch-Ordner (Port 3071) mit dem uncommitteten Code des Coders: 16 bestanden (beide Projekte).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: keine.

## 2026-12-08 · coder (Fassung 2, Ausstattung)
- Geänderte Dateien: `src/lib/venues/venue-validation.ts` (Ausstattungsregel, Meldungen aus `venueLimits`), `demo-venues.ts` (Noras Halle: Volleyballnetz, Badmintonfelder, Basketballkörbe, Umkleiden, Duschen; Nord: Badmintonfelder, Tischtennisplatten, Umkleiden), `src/lib/data/local-venue-repository.ts` (Trimmen), `venue-row-mapping.ts` (Spalte `equipment`, fehlt → `[]`, `p_equipment`), UI `src/components/venues/equipment-choice.tsx` (neu), `venue-form.tsx`, `venue-draft.ts`, `venue-detail-view.tsx`, CSS; `supabase/migrations/0004_venue_equipment.sql` (neu), `supabase/seed.sql`.
- Migration 0004: Spalte `venues.equipment text[] not null default '{}'` mit Prüfung `venues_equipment_valid` (Hilfsfunktion `private.is_valid_equipment`, unveränderlich); `save_venue` ohne alte Signatur neu mit `p_equipment`, Rechte, Rollen- und Besitzprüfung, Fehlercodes wie 0003. Nicht gegen eine Datenbank ausgeführt. **Besondere Vorsicht: Datenbankschema – menschliches Review nötig.**
- Ausgeführte Befehle und Ergebnis: ESLint und `tsc` ohne Befund; `npx vitest run` 560 bestanden, 2 übersprungen; Playwright komplett (Scratch-Kopie, Port 3071) 224 bestanden, 2 übersprungen.
- Versuche: 2 (erster E2E-Lauf rot: Locator-Kollision „Volleyball“/„Volleyballnetz“ im Test, vom Tester in cc7360a behoben).
- Auffälligkeiten / Mensch muss selbst lesen: Migration 0004 und Seed; AK12 nur manuell (M3).

## 2026-12-08 · reviewer (Fassung 2, Ausstattung)
- Geänderte Dateien: `specs/F-43/review.md` (Abschnitt „Fassung 2“, REV-05 bis REV-13), `specs/F-43/log.md`.
- Ausgeführte Befehle und Ergebnis: `npm run lint` 0 Befunde; `npm run typecheck` 0 Fehler; `npm run test` 560 bestanden, 2 übersprungen; Coverage `src/lib/venues` 100 % Zeilen / 93,3 % Zweige, `src/lib/data` 89,6 % Zeilen (geänderte Dateien je 100 % Zeilen); E2E `f-43-halle-pflegen.spec.ts --repeat-each 2` in der Scratch-Kopie (Port 3071) 32 bestanden. Sonde (390 px, Tastatur, Entfernen, Fehler am Feld) in der Scratch-Kopie, danach gelöscht. Testdateien seit cc7360a unverändert. Ein Probelauf von `npm run trace` hatte `docs/traceability.md` neu geschrieben; sofort mit `git checkout` zurückgesetzt.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Datenbankschema – menschliches Review nötig** (Migration 0004, Seed). Ergebnis: Freigabe durch Agent; 1 × wichtig (REV-05: Entfernen löscht alle gleichnamigen eigenen Punkte, Bug-Entwurf im Review), 8 × Hinweis. Doku zum Nachziehen im Review gelistet.

## 2026-12-08 · security-reviewer (Fassung 2)
- Geänderte Dateien: `specs/F-43/sicherheit.md` (Diff cc7360a..ad3f4c0: Migration 0004, seed, venue-row-mapping, local-venue-repository, UI Ausstattung).
- Ausgeführte Befehle und Ergebnis: Prüfung aus dem Code; Migration nicht gegen eine Datenbank ausgeführt (kein CLI/Postgres vorhanden). S1–S7 ok bzw. nicht betroffen; 0 blockierend, 0 wichtig, 5 Hinweise (H1 fehlendes revoke auf `private.is_valid_equipment`, H2 btrim nur Leerzeichen, H3 Zählung/Kleinschreibung TS gegen PG, H4 Aufbereitung vor der Rollenprüfung, H5 Constraint ohne Feldzuordnung). Ergebnis: Freigabe.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Datenbankschema – Mensch liest `0004_venue_equipment.sql` und `seed.sql` selbst.**

## 2026-12-08 · tester (Befunde aus dem Review: REV-05, REV-07, REV-08, REV-09)
- Geänderte Dateien: neu `src/components/venues/venue-draft.test.ts`; `src/lib/data/supabase-error-translation.test.ts`, `src/lib/data/venue-row-mapping.test.ts`, `e2e/f-43-halle-pflegen.spec.ts`; `specs/F-43/spec.md` (Zuordnungstabelle).
- Tests: REV-05 Unit (zweimal „Kletterwand“, „kletterwand“ nach „Kletterwand“) und E2E (nur ein „Kletterwand entfernen“; danach Fokus im Feld „Eigene Ausstattung“, REV-09); REV-07/H5 `venues_equipment_valid` → Feld `equipment` mit Regelmeldung; REV-08 Trimmen in `toSaveVenueParams`.
- Ausgeführte Befehle und Ergebnis: ESLint und `tsc` ohne Befund. Vitest: 3 rot aus dem richtigen Grund (Doppelte werden angehängt; Constraint ohne Feld), REV-08-Test schon grün (Code trimmt bereits, Test schließt die Lücke gegen Mutanten). E2E im Scratch-Ordner (Port 3071): neuer Test in beiden Projekten rot (2 statt 1 Entfernen-Knopf; die Fokus-Prüfung wird erst nach der Korrektur erreicht), 16 alte grün.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: keine.

## 2026-12-08 · coder (Befunde aus Review und Sicherheitsprüfung: REV-05 bis REV-11, H1, H5)
- Geänderte Dateien: `src/components/venues/venue-draft.ts` (`addCustomEquipment` ignoriert Doppelte ohne Rücksicht auf Groß-/Kleinschreibung, auch gegen angehakte feste Punkte; neu `removeCustomEquipment`), `equipment-choice.tsx` (nutzt den Helfer, Fokus nach Entfernen ins Feld „Eigene Ausstattung“, `aria-invalid`/`aria-describedby` am Feld, `aria-describedby` am Fieldset, `data-invalid` entfernt), `venue-form.module.css` (Klasse `fieldsetInvalid` mit Tokens), `src/lib/data/supabase-error-translation.ts` (`venues_equipment_valid` → `equipment`), `src/lib/venues/venue-validation.ts` (unerreichbaren Rückfallzweig entfernt, Verhalten gleich), `src/lib/data/venue-row-mapping.ts` (Kommentar korrigiert), `supabase/migrations/0004_venue_equipment.sql` (`revoke all on function private.is_valid_equipment(text[]) from public, anon, authenticated;`).
- Migration 0004 geändert (nur das `revoke`, Muster wie 0001/0003). **Besondere Vorsicht: Datenbankschema – menschliches Review nötig.** Weiterhin nicht gegen eine Datenbank ausgeführt.
- Tests: keine Testdatei geändert (`git diff a747585 HEAD -- e2e tests '*.test.ts' '*.test.tsx'` leer).
- Ausgeführte Befehle und Ergebnis: `npm run lint` 0 Befunde; `npm run typecheck` 0 Fehler; `npx vitest run` 566 bestanden, 2 übersprungen (56 Dateien, 1 übersprungen); Playwright komplett in der Scratch-Kopie (Port 3071) 226 bestanden, 2 übersprungen.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Migration 0004 (`revoke`) und Seed; AK12 weiter nur manuell (M3).

## Nachtrag 08.12.2026 (planner, Abgleich A-01, KON-26)
Die Verweise auf `specs/F-36` (Ordner heute `specs/F-43`) und `specs/F-38` (heute `specs/F-50`) sowie die RPC `set_operator_role` (entfallen, siehe `specs/F-42/spec.md`) bleiben als Stand der damaligen Einträge stehen. Das Protokoll wurde nicht geändert.
