> Hinweis (07.12.2026, ADR-0013): Dieses Review entstand unter der Pilot-Story-ID F-36 („Betreiber bietet Halle an“), heute F-42 (Rolle) und F-43 (Halle pflegen). Die IDs im Text sind unverändert.

# Review F-36

Datum: 07.12.2026 · Geprüft: `git diff develop...HEAD` bei Commit 4b72335 (Branch `feature/E-8-hallenpilot`; `main` ist für dieses Epic nicht die Basis) · Leitfaden: `docs/review-leitfaden.md`
Ergebnis: Freigabe (Agenten-Review; menschliches Review offen)

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK1 | ja (Repository, Supabase-Ersatz, E2E Schalter) | ja | |
| AK2 | ja (Repository, Integration, Zeilenabbildung, E2E) | ja | |
| AK3 | ja, 20 Tabellenfälle + Randwerte | ja | |
| AK4 | ja | ja | |
| AK5 | E2E (Liste, `map-venue`, Navigation) | ja | Komponententest durch E2E ersetzt (in Spec vermerkt) |

Nicht in der Spec, aber gebaut: Seitenleiste/Tab-Leiste markiert `/hallen` als „Entdecken“ und `/betreiber`, `/meine-anfragen` als „Profil“ (Navigation, unkritisch).
Tests vor Code committet, Feature-ID in allen Commits: ja. Je Story erst Test-Commit, dann Umsetzung; Testkorrekturen als eigene „Tests korrigiert“-Commits vor der Umsetzung (F-36 1d4448f, F-35 aade797, F-38 1b20050), Orakel jeweils unverändert. F-33 und F-34 haben bewusst einen gemeinsamen Test- und Umsetzungs-Commit (Präfix F-33), siehe Log.
Umgangene Regeln: keine (`any`, `@ts-ignore`, `eslint-disable`, `skip/only` im neuen Code nicht vorhanden; `as never` nur in einem Test für absichtlich ungültige Eingaben, `as unknown as` nur an der Supabase-Grenze mit Kommentar).

## Stufe 2: Entwurf und Codequalität
Geprüft: E1–E7, C1–C10, U, S1–S4. Kernlogik in `src/lib/venues` ohne I/O, Zeit als Parameter; Datenzugriff nur über `VenueRepository`; keine Komponente importiert `@supabase/*`; Meldungstexte je einmal in `src/lib/venues` und von `supabase-error-translation.ts` wiederverwendet; Farben nur über Tokens.

| Nr. | Datei:Zeile | Prüfpunkt | Problem | Schweregrad |
| --- | --- | --- | --- | --- |
| 1 | src/lib/events/failure-message.ts:3 | E2 | Kernlogik `events` importiert jetzt `venues/venue-error` (nur für die Fehlermeldung). Richtung bleibt innerhalb der Kernlogik, aber `venues` importiert auch `events` → gegenseitige Abhängigkeit der Module (kein Laufzeitzyklus). | sollte |
| 2 | src/components/map/cluster-pill.tsx | U5 | Gruppen-Marker sagt „N Treffen an dieser Stelle“ auch im Bereich „Hallen“. | Hinweis |
| 3 | src/lib/venues/venue-presentation.ts (describeOpeningHours) | U | Gleiche Zeitfenster an mehreren Tagen werden einzeln gelistet (7 Zeilen bei täglich gleichen Zeiten). | Hinweis |
| 4 | src/components/map/location-picker.tsx | U | Ortswahl heißt „Treffpunkt auf der Karte“ auch im Hallenformular. | Hinweis |

## Prüfläufe
`make check` (07.12.2026, Stand 4b72335): ESLint 0 Befunde, `tsc` 0 Fehler, Vitest 51 Dateien bestanden / 1 übersprungen, **504 Tests bestanden, 2 übersprungen** (Supabase-Integration ohne Zugangsdaten).
`npm run build`: erfolgreich (14 Seiten, `/hallen/[id]` als Partial Prerender).
`make e2e` (`npx playwright test`, Mobile + Desktop Chrome, Demo-Modus, Offline-Karte): **186 bestanden, 2 übersprungen** (vorhandene nur-mobil/nur-Desktop-Tests aus F-31), 0 fehlgeschlagen.
`make coverage` (geänderte `src/lib`-Dateien, Zeilen): `src/lib/venues` gesamt 100 % Zeilen / 93,6 % Zweige (berlin-clock 100/68,8, occupancy-calendar 100/88,9, operator-view 100/88,9, booking-status 100/95); `local-venue-repository.ts` 100 % Zeilen, `supabase-venue-repository.ts` 100 % Zeilen / 75 % Zweige, `booking-row-mapping.ts`/`venue-row-mapping.ts` 100 % Zeilen, `supabase-error-translation.ts` 100 % Zeilen. Gesamt 94,96 % Zeilen.
Supabase-Integration gegen echte Datenbank: **nicht gelaufen** (Migration 0003 nicht angewendet).

## Bug-Tickets (Entwürfe)
Keine Verhaltensfehler gefunden.

## Technische Schulden
- Supabase-Integrationstests für E-8 (RLS, RPCs, Exclusion-Constraint) fehlen; erst nach Anwenden von 0003 möglich.
- Diff des Epics ist mit über 7 000 Zeilen weit größer als die 400-Zeilen-Grenze des Leitfadens; das menschliche Review sollte je Story (Commits) erfolgen.

## Mensch muss selbst lesen
Mensch muss diesen Code selbst lesen. `supabase/migrations/0003_venue_booking_pilot.sql` (Tabellen, RLS-Policy `booking_requests_select_involved`, RPCs `set_operator_role`, `save_venue`, `request_booking`, `decide_booking_request`, `cancel_booking_request`, `list_venue_occupancy` (auch `anon`), neues `create_event`, Exclusion-Constraint), `supabase/seed.sql` (Testhallen). Migration ist nicht angewendet und nicht gegen eine Datenbank getestet.

Freigabe

---

# Fassung 2 (Ausstattung, AK9–AK12, Issue #7)

Datum: 08.12.2026 · Geprüft: `git diff e1788ce..ad3f4c0` (Commits 4f77796 Spec, 7680abb Schnittstelle, 1dd816d Tests, cc7360a Locator, ad3f4c0 Umsetzung) auf Branch `feature/F-43-ausstattung`, Stand `ad3f4c0` · Umfang: `src/lib/venues`, `src/lib/data`, `src/components/venues`, `e2e/f-43-halle-pflegen.spec.ts`, `supabase/migrations/0004_venue_equipment.sql`, `supabase/seed.sql` (524 Zeilen in `src`/`e2e`/`tests`/`supabase`, davon 150 Migration) · Prüfende Rolle: reviewer (Agent) · Leitfaden: `docs/review-leitfaden.md`
Ergebnis: Freigabe (Agenten-Review; keine blockierenden Befunde, 1 × wichtig, 8 × Hinweis; menschliches Review der Migration offen). Sicherheit der Migration prüft der security-reviewer gesondert (`specs/F-43/sicherheit.md`).

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK9 | ja: feste Auswahl wörtlich in Reihenfolge; 1/41 Zeichen, 21 Punkte, „Umkleiden“/„umkleiden“ mit Meldung und `field: 'equipment'`; 0, 2, 40 Zeichen, 20 Punkte angenommen; Trimmen im lokalen Modus | ja | Trimmen im Supabase-Weg ohne Test (REV-08) |
| AK10 | ja (E2E, beide Projekte): 7 Kästchen ungehakt, Feld und „Hinzufügen“, Hinweistext wörtlich, „Kletterwand entfernen“, Hallenseite listet genau drei Punkte in Reihenfolge | ja | Fehler beim Entfernen gleichnamiger Punkte (REV-05) |
| AK11 | ja: Demohalle Nora (Unit + E2E angehakt), lokal unverändert zurück, `p_equipment` (Abbildung und Ersatz-Client), Spalte `equipment`, fehlt → `[]` | ja | Ebene „Integration“ nur über Repository-Tests mit Ersatz, keine `*.int.test.ts` (REV-13) |
| AK12 | manuell (M3), offen | im Code ja: Spalte `text[] not null default '{}'`, Check `venues_equipment_valid` (≤ 20, 2–40 nach `btrim`, Doppelte über `lower(btrim())`), `save_venue` mit `p_equipment`, Fehler `INVALID_INPUT` + Constraint-Name, `EXECUTE` nur `authenticated` | Nicht gegen eine Datenbank ausgeführt. M3 erwartet je Fall einen eigenen Prüfungsnamen, die Migration hat einen gemeinsamen (REV-13) |

Nicht in der Spec, aber gebaut: Ausstattung der zweiten Demohalle „Sporthalle Nord“ (`demo-venues.ts`, `seed.sql`; Testdaten, unkritisch). Abschnitt „Ausstattung“ der Hallenseite entfällt bei leerer Liste (sinnvoll, nicht spezifiziert).
Tests vor Code committet, Feature-ID in allen Commits: ja. Reihenfolge Spec → Schnittstelle ohne Logik (7680abb) → Tests (1dd816d, 12 Unit rot, 4 E2E rot aus dem richtigen Grund laut Log) → Locator-Korrektur (cc7360a) → Umsetzung (ad3f4c0). `git diff cc7360a ad3f4c0 -- '*.test.*' e2e tests` ist leer: die Testdateien sind seit cc7360a unverändert. Keine Co-Author-/„Generated“-Zeilen.
Angepasste bestehende Tests: (1) `venue-row-mapping.test.ts` „F-43 AK7: bildet eine Zeile …“ und „… Parameter für save_venue …“ nur um `equipment: []` bzw. `p_equipment: []` ergänzt; Absicht (vollständige Abbildung, `toEqual`) bleibt und wird strenger. (2) `e2e/f-43-halle-pflegen.spec.ts` AK7 und AK10: Sportart-Kästchen mit `exact: true`; nötig wegen „Volleyballnetz“/„Badmintonfelder“, Orakel unverändert. Beide Absichten erhalten.
Umgangene Regeln: keine (`any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `.only`, `.skip`, `console.log` im Diff nicht vorhanden; `as VenueRow` nur im Test für die Zeile mit Zusatzspalte).

## Stufe 2: Entwurf und Codequalität
Geprüft: E1–E7, C1–C10, U1–U6 (S nur offensichtlich). Validierung und Grenzwerte einmal in `venueLimits`/`venue-validation.ts`, Meldungen aus den Grenzwerten erzeugt; SQL-Grenzen gleich (ADR-0009); Datenzugriff nur in `src/lib/data`; keine Komponente importiert `@supabase/*`; neue Funktionen klein (keine über 10 Zeilen Logik, kognitive Komplexität geschätzt ≤ 5, kein sonarjs im Projekt); öffentliche Funktionen (`EquipmentChoice`, `listCustomEquipment`, `toggleEquipmentOption`, `addCustomEquipment`) kommentiert mit Zweck, Eingaben, Rückgabe, Feature-ID; Namen nach Standard; Farben/Abstände über Tokens, `44px` wie im vorhandenen Formular-CSS.
Oberfläche (Sonde in der Scratch-Kopie, 390 × 844, danach gelöscht): `fieldset`/`legend` „Ausstattung“; Kästchen über `label` beschriftet; alle Kästchen, „Hinzufügen“ und „… entfernen“ 44 px hoch (Entfernen 44 × 44); Enter im Feld fügt hinzu und sendet das Formular nicht ab; Punkt mit 40 Zeichen ohne Leerzeichen erzeugt kein seitliches Scrollen; Fehler am Feld erscheint als `role="alert"` in der Gruppe, Kästchen tragen `aria-invalid="true"`.

| ID | Datei:Zeile | Prüfpunkt | Schweregrad | Beschreibung | Empfehlung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REV-05 | `src/components/venues/equipment-choice.tsx:66`, `src/components/venues/venue-draft.ts:108` | C5, E6 | wichtig | `addCustomEquipment` hängt auch einen schon vorhandenen gleichen Punkt an; „… entfernen“ filtert per `entry !== item` und löscht dann **alle** gleichnamigen Punkte. Sonde: „Kletterwand“ zweimal hinzugefügt → 2 Chips, einmal „Kletterwand entfernen“ → 0 Chips. Die Entfernen-Logik steht als einzige nicht in `venue-draft.ts`. | `removeCustomEquipment(equipment, index)` in `venue-draft.ts` und in der Komponente nutzen; zusätzlich gleiche Punkte (ohne Groß-/Kleinschreibung) beim Hinzufügen ignorieren oder sofort melden. Unit-Test für die Helfer. | offen |
| REV-06 | `src/lib/venues/venue-validation.ts:114` | E4, C3 | Hinweis | Sonderfall `broken.field === 'equipment' ? (findEquipmentMessage(...) ?? broken.message) : broken.message`: die Regel trägt eine feste Meldung, die echte wird ein zweites Mal berechnet; der Zweig `?? broken.message` ist unerreichbar (Zweigabdeckung der Datei 95 %). | Regeln eine Funktion `describe(input)` geben oder die Ausstattung wie die Zeitfenster (`findSlotMessage`) außerhalb der Tabelle prüfen. | offen |
| REV-07 | `src/lib/data/supabase-error-translation.ts:141–150` | C5, S4 | Hinweis | `venues_equipment_valid` fehlt in `venueConstraintFields`; lehnt die Datenbank die Ausstattung ab, kommt „Bitte die Eingaben prüfen.“ ohne Feld. Der Test „F-43 AK9: die Feldregel für equipment nennt die Grenzen (für Datenbankfehler)“ setzt die Verdrahtung voraus. Praktisch nur erreichbar, wenn die Prüfung im Browser umgangen wird. | Zeile `venues_equipment_valid: 'equipment'` ergänzen (mit Test durch den tester). | offen |
| REV-08 | `src/lib/data/venue-row-mapping.ts:96` | A3, C9 | Hinweis | Trimmen in `toSaveVenueParams` ist ungetestet (Tests übergeben bereits getrimmte Punkte); ein Mutant ohne `trim` überlebt. AK9 „vor dem Speichern getrimmt“ ist nur für den lokalen Modus belegt. | Test mit `'  Umkleiden '` → `p_equipment: ['Umkleiden']`. | offen |
| REV-09 | `src/components/venues/equipment-choice.tsx:66` | U3 | Hinweis | Nach „… entfernen“ verschwindet der fokussierte Knopf, der Fokus fällt auf `body` (Sonde: `document.activeElement` = BODY). Tastaturnutzende verlieren die Stelle. | Fokus nach dem Entfernen auf das Feld „Eigene Ausstattung“ oder den nächsten Chip setzen. | offen |
| REV-10 | `src/components/venues/equipment-choice.tsx:25, 50` | U2, C8 | Hinweis | Feld „Eigene Ausstattung“ bekommt bei Fehler kein `aria-invalid` und keinen Bezug zur Meldung (`aria-describedby`); `data-invalid` am `fieldset` hat keine CSS-Regel (wirkungslos). Gleiches Muster wie `SportChoice`. | Meldung per `aria-describedby` an die Gruppe binden, `data-invalid` entfernen oder stylen. | offen |
| REV-11 | `src/lib/data/venue-row-mapping.ts:19` | C2 | Hinweis | Kommentar „Fehlt bei Zeilen aus Datenbanken vor Migration 0004“ führt in die Irre: `venueRowColumns` fragt `equipment` ab, ohne 0004 schlägt die Abfrage fehl, die Rückfallebene `?? []` greift dann nie. Die Migration nennt die Reihenfolge richtig („Muss VOR dem Deployment … laufen“). | Kommentar auf „Rückfall, falls die Spalte in der Antwort fehlt; 0004 muss vor dem Code laufen“ ändern. | offen |
| REV-12 | Commit 7680abb: `src/components/venues/occupancy-calendar.test.tsx`, `tests/fixtures/sample-venues.ts` | A5 | Hinweis | Der coder hat zwei Testdateien geändert (Regel „Wer umsetzt, ändert keine Tests“). Nur `equipment: []` für den Typ, kein Orakel berührt, im Log offen benannt. | Akzeptieren; künftig Typ-Anpassungen an Testdateien im tester-Schritt. | akzeptiert (nur Typform) |
| REV-13 | `specs/F-43/spec.md:42, 78, 86, 58–70, 108` | D1 | Hinweis | Spec nicht ganz stimmig: „Bestehende Tests bleiben unverändert“ (Z. 108) widerspricht den zwei angepassten Tests (Z. 107, 109); M3 erwartet je Fall einen eigenen Prüfungsnamen, die Migration liefert für alle drei `venues_equipment_valid`; „Entwurf“ nennt weder `0004_venue_equipment.sql` noch `equipment-choice.tsx`; „Offene Fragen“ fragt noch, ob Ausstattung nachgezogen wird; AK11 nennt „Integration“, es gibt dafür keinen `*.int.test.ts`. | planner: Sätze angleichen, M3-Erwartung auf `venues_equipment_valid` ändern, Entwurf ergänzen, offene Frage auf Mindestdauer kürzen. | offen |

## Prüfläufe (08.12.2026, Stand ad3f4c0)
`npm run lint`: 0 Befunde · `npm run typecheck`: 0 Fehler · `npm run test`: 55 Dateien bestanden / 1 übersprungen, **560 Tests bestanden, 2 übersprungen** (Supabase-Integration ohne Zugangsdaten).
Coverage (`vitest run --coverage`, nur `src/lib/venues` und `src/lib/data`): gesamt 93,6 % Zeilen / 84,0 % Zweige; `src/lib/venues` 100 % Zeilen / 93,3 % Zweige. Geänderte Dateien (Zeilen/Zweige): `venue-validation.ts` 100/95, `venue-model.ts` 100/100, `demo-venues.ts` 100/100, `local-venue-repository.ts` 100/92,5, `venue-row-mapping.ts` 100/81,8, `supabase-venue-repository.ts` 100/76,1, `supabase-error-translation.ts` 100/90,6.
E2E `e2e/f-43-halle-pflegen.spec.ts --repeat-each 2` in der Scratch-Kopie (Port 3071, Mobile + Desktop Chrome, Demo-Modus, Offline-Karte): **32 bestanden**, 0 fehlgeschlagen, keine Wackler.
Sonde (eigene Datei in der Scratch-Kopie, nach dem Lauf gelöscht): Ergebnisse siehe Stufe 2 und REV-05/REV-09/REV-10.
Nicht gelaufen: Supabase-Integration gegen eine echte Datenbank (0003 und 0004 nicht angewendet), komplette E2E-Suite (vom coder gemeldet: 224 bestanden, 2 übersprungen).

## Bug-Tickets (Entwürfe)
**Gleichnamige eigene Ausstattung: Entfernen löscht alle Einträge** (zu REV-05)
- Betroffene Story: F-43 (AK10) · Schweregrad: niedrig (Umweg: Punkt neu hinzufügen)
- Schritte: Demo als Sam, Rolle einschalten, Betreiberbereich → „Halle anlegen“; unter „Eigene Ausstattung“ zweimal „Kletterwand“ eingeben und „Hinzufügen“; einmal „Kletterwand entfernen“.
- Erwartet: Doppelter Punkt wird gar nicht erst angelegt oder gemeldet; Entfernen löscht genau einen Eintrag.
- Tatsächlich: Zwei gleiche Chips entstehen; ein Klick auf „Kletterwand entfernen“ löscht beide.

## Technische Schulden
- REV-06, REV-09, REV-10, REV-11 können aufgeschoben werden (keine Fehlfunktion im normalen Ablauf); REV-05 beheben oder als Schuld eintragen.
- Supabase-Integrationstest für `venues_equipment_valid` und `save_venue(p_equipment)` fehlt, erst nach Anwenden von 0003/0004 möglich (Eintrag F-43 in `docs/tech-debt.md` vom 07.12.2026 erweitern).

## Doku, die nachziehen muss (Abgleich `sync`)
- `docs/architecture.md`: Klassendiagramm E-8 (Z. ~751, `Venue`/`VenueInput` ohne `equipment`), ER-Diagramm (Z. ~889, `venues` ohne `equipment text[]`), Tabelle der Grenzwerte (Z. ~947), RPC-Tabelle `save_venue` ohne `p_equipment` (Z. 678), Migrationsliste ohne 0004 (Z. 7, 555, 672). Dasselbe gespiegelt in `abgabe/design.md` (Z. ~1955, 1996, 233).
- `docs/diagramme/design-32-halle-pflegen.md` (noch „geplant“, nennt Mindestdauer und „Pflichtfeld“) und das gerenderte SVG; ggf. `design-29-halle-finden.md` (Hallenseite zeigt jetzt Ausstattung).
- `docs/requirements/use-cases.md` Use Case 8.1 (Z. 405 ff., Stand) und Use Case 7.x (Z. 356: Ausstattung auf der Hallenseite jetzt vorhanden); gespiegelt `abgabe/requirements.md` (F-43 Status Z. 775 und Tabelle Z. 1695 „Ausstattung … fehlen“, F-39 Z. 682/1688: Ausstattung auf der Hallenseite teilweise erfüllt).
- `abgabe/LUECKEN.md` Z. 90 (F-39) und Z. 94 (F-43): „Ausstattung fehlt“ ist überholt; Migration 0004 zu A14 ergänzen.
- `abgabe/testing.md`: E2E-Liste (Z. ~323) ohne AK10/AK11, manuelle Fälle ohne M3, Zahlen.
- `docs/traceability.md`: `make trace` erzeugt die Zeilen AK9–AK12 (Probelauf zeigte sie; Datei wurde vom Review nicht verändert).
- `supabase/README.md`: Prüfschritte für 0004 (D3); `docs/backlog.md` Status nach Merge.

## Mensch muss selbst lesen
Mensch muss diesen Code selbst lesen. `supabase/migrations/0004_venue_equipment.sql` (neue Spalte mit Check über `private.is_valid_equipment`, `drop`/`create` von `save_venue` als `security definer` mit `set search_path = ''`, `EXECUTE` nur `authenticated`) und `supabase/seed.sql`. Nicht gegen eine Datenbank ausgeführt; Reihenfolge 0004 vor dem Code-Deployment, sonst schlagen alle Hallenabfragen fehl (Spalte `equipment` in `venueRowColumns`). Offensichtliche Sicherheitsprobleme habe ich nicht gefunden; Detailprüfung beim security-reviewer.

Freigabe

### Nachtrag 08.12.2026 (Orchestrator)
REV-05 (wichtig) und die Hinweise REV-06, REV-07, REV-08 (Test), REV-09, REV-10, REV-11 sowie H1 und H5 der Sicherheitsprüfung sind behoben: Tests `a747585`, Umsetzung `7d92939`. Prüfläufe: `make check` grün (566 bestanden, 2 übersprungen), Playwright gesamt 226 bestanden, 2 übersprungen (Lauf des coder). Keine erneute Prüfung durch den reviewer, weil kein Befund blockierend war. Offen bleiben REV-12 (akzeptiert), REV-13 (Spec angepasst in `cef8ad8`) und H2–H4 (`docs/tech-debt.md`).

### Nachtrag 08.12.2026 (planner, Abgleich A-01, KON-26)
Die RPC `set_operator_role` ist entfallen (Selbstvergabe der Betreiberrolle, siehe `specs/F-42/spec.md` und ADR-0012). Der Review bleibt als Stand der Prüfung unverändert.
