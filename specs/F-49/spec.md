# F-49: Belegungskalender je Halle

Epic: E-8 Bereich für Hallenbetreiber, Teilziel 8.4 (bis 07.12.2026 als F-37 im Epic „E-8 Sportstätten-Buchungspilot“, ID-Abgleich ADR-0013) · Priorität: niedrig (Could) · Größe: M
Status: freigegeben am 07.12.2026 durch Orchestrator im Auftrag (menschliche Bestätigung offen) · Fassung 2 (Raster, Art: ändern, Issue #10): Inhalt freigegeben am 07.12.2026 von Renat Schentler (Sammelfreigabe `/aenderung`), Wortlaut AK6–AK10 freigegeben am 07.12.2026 von Renat Schentler

- Fassung 2 (07.12.2026), angepasst, nicht gelöscht: die drei Tests in `e2e/f-49-belegung.spec.ts` (`F-49 AK5: …`) und `F-37 AK2a: der Kalender der offenen Zeile zeigt Frei und Belegt ohne Namen …` in `e2e/f-37-hallen-aufklappen.spec.ts` lesen die Zeiten künftig aus den Zellen des Rasters statt aus Textzeilen („18:00–20:00 Belegt“). AK1–AK4 und ihre Unit-Tests bleiben unverändert.

## Story
Als Gruppenverantwortliche möchte ich sehen, wann eine Halle frei oder belegt ist, und als Betreiberin, welche Zeiten
angefragt oder bestätigt sind, damit Anfragen zu freien Zeiten passen.

## Herkunft
Quelle: Teamentscheidung 07.12.2026 / Annahme (SIM-05 ist KI-Simulation, INT-03); FB-25 (freie Zeiten nicht als garantiert
anzeigen), NFR-7 (keine Daten Dritter an Gruppen). Annahme des Teams, nicht validiert; Prüfung in P6/P7.
Stakeholder: Gruppenverantwortliche, Hallenbetreiber.
Begründung: Weniger Anfragen für belegte Zeiten; Betreiber sehen ihre Lage auf einen Blick, ohne zweiten Kalender (FB-28).

## Szenario
Lea öffnet „Halle Demo (Testdaten)“. (Seit Fassung 2 als Raster: Zeile „morgen“, Zellen 18 und 19 rot gestreift.) Für morgen sieht sie 08:00–18:00 „Frei“, 18:00–20:00 „Belegt“, 20:00–22:00 „Frei“ – ohne
Namen. Nora sieht für denselben Tag 18:00–20:00 „Bestätigt · Lea · 10 Personen · Volleyball“ und angefragte Zeiten; seit Fassung 2 stehen diese Angaben in der Liste unter dem Raster (AK11).

## Akzeptanzkriterien (funktional)
Halle mit Zeitfenstern Montag–Freitag 16:00–22:00, Samstag 10:00–14:00, Sonntag keines. Start 2026-12-07 (Montag).
- AK1 (Unit): Gegeben am 2026-12-07 eine bestätigte Buchung 18:00–20:00 und eine Anfrage 20:00–21:00. Wenn die öffentliche Sicht erzeugt wird, dann hat der Tag die Abschnitte 16:00–18:00 „Frei“, 18:00–20:00 „Belegt“, 20:00–22:00 „Frei“ und keinen Abschnitt mit Namen oder Detailtext.
- AK2 (Unit): Gegeben dieselben Daten mit Detail „Lea · 10 Personen · Volleyball“ an der Buchung und „Tom · 6 Personen · Badminton“ an der Anfrage. Wenn die Betreibersicht erzeugt wird, dann sind die Abschnitte 16:00–18:00 „Frei“, 18:00–20:00 „Bestätigt“ (Detail Lea…), 20:00–21:00 „Angefragt“ (Detail Tom…), 21:00–22:00 „Frei“. Überlappen sich Anfrage und Bestätigung, gewinnt „Bestätigt“. `describeBlockDetail` liefert „Lea · 10 Personen · Volleyball“.
- AK3 (Unit): Gegeben Start 2026-12-07. Dann liefert die Sicht genau 7 Tage 2026-12-07 bis 2026-12-13 mit Beschriftung wie „Mo, 07.12.“; der Sonntag 2026-12-13 ist `closed` mit Text „Geschlossen“ und ohne Abschnitte; Buchungen außerhalb der Zeitfenster oder außerhalb der 7 Tage erscheinen nicht. Blättern: `addDays('2026-12-07', 7)` = „2026-12-14“, `addDays('2026-12-07', -7)` = „2026-11-30“; über die Zeitumstellung (2027-03-28) bleibt jede Zeile ein Kalendertag.
- AK4 (Integration): Gegeben die Demodaten (Leas bestätigte Buchung morgen 18:00–20:00, Toms Anfrage morgen 20:00–22:00). Wenn Lea, Tom oder ein Gast `listOccupancy` aufruft, dann kommt nur der bestätigte Block ohne `detail`; ruft Nora (Betreiberin) auf, kommen beide Blöcke mit `detail`.
- AK5 (E2E): Gegeben die Hallen-Seite der Testhalle. Wenn Lea sie öffnet, dann zeigt der Kalender „Belegt“ und keinen Namen „Tom“; wenn Nora sie öffnet, dann zeigt er „Angefragt“ und „Bestätigt“ mit „Tom“. „Nächste 7 Tage“ blättert weiter, „Vorherige 7 Tage“ zurück.

Fassung 2 (Raster, 07.12.2026). Gleiche Halle und Daten wie oben; Start 2026-12-07 (Montag).
- AK6 (Unit): Gegeben die öffentliche Sicht mit Leas bestätigter Buchung am 2026-12-07 18:00–20:00. Wenn das Raster erzeugt wird, dann hat es 7 Zeilen (Mo, 07.12. bis So, 13.12.) und Stundenspalten von der frühesten Öffnung bis zur spätesten Schließung in diesen 7 Tagen: 10, 11, …, 21 (12 Spalten). Montag: 10–15 „geschlossen“, 16–17 „frei“, 18–19 „belegt“, 20–21 „frei“. Samstag: 10–13 „frei“, 14–21 „geschlossen“. Sonntag: alle Zellen „geschlossen“.
- AK7 (Unit): Jede Zelle besteht aus zwei halben Stunden. Gegeben eine bestätigte Buchung am 2026-12-07 18:30–19:00. Dann ist die Zelle 18 halb „frei“, halb „belegt“ und heißt für Screenreader „Mo 18:00–18:30 frei, 18:30–19:00 belegt“. Sind beide Hälften gleich, heißt sie „Mo 18:00–19:00 belegt“; eine geschlossene Zelle „Mo 10:00–11:00 geschlossen“. Ergänzt 07.12.2026 (REV-05): Eine Hälfte zeigt den stärksten Zustand aller Abschnitte, die sie überlappen (belegt/bestätigt vor angefragt vor frei; „geschlossen“ nur, wenn die ganze Hälfte außerhalb der Zeitfenster liegt). Gegeben eine bestätigte Buchung 18:15–18:30, dann heißt Zelle 18 „Mo 18:00–18:30 belegt, 18:30–19:00 frei“; bei 18:40–19:00 „Mo 18:00–18:30 frei, 18:30–19:00 belegt“.
- AK8 (Unit): Gegeben die Betreibersicht mit Leas Buchung 18:00–20:00 (bestätigt, „Lea · 10 Personen · Volleyball“) und Toms Anfrage 20:00–21:00 („Tom · 6 Personen · Badminton“). Dann ist Zelle 20 „angefragt“ mit Namen „Mo 20:00–21:00 angefragt · Tom · 6 Personen · Badminton“, Zelle 18 „bestätigt“ mit „… bestätigt · Lea · 10 Personen · Volleyball“. Hat keiner der 7 Tage ein Zeitfenster, hat das Raster keine Spalten und meldet „leer“.
- AK9 (E2E): Gegeben die Hallenseite der Testhalle und die offene Zeile in Entdecken (F-37). Wenn Lea sie öffnet, dann zeigt der Abschnitt „Belegung“ ein Raster mit 7 Tageszeilen, die Legende „Frei · Belegt · Geschlossen“, eine Zelle „<Wochentag von morgen> 18:00–19:00 belegt“ und keinen Namen „Tom“ und kein „Angefragt“. Wenn Nora (Betreiberin) die Hallenseite öffnet, dann enthält die Legende zusätzlich „Angefragt“ und „Bestätigt“ und eine Zelle nennt „angefragt“ mit „Tom“. „Nächste 7 Tage“ und „Vorherige 7 Tage“ blättern wie bisher. Ohne Zeitfenster steht „Keine Öffnungszeiten in diesen 7 Tagen“.
- AK11 (Unit + E2E, ergänzt 07.12.2026, Entscheidung Renat zu REV-04): Gegeben die Betreibersicht. Dann steht unter dem Raster die Liste „Anfragen und Buchungen in diesen 7 Tagen“ mit je einem Eintrag pro Anfrage oder Buchung, sortiert nach Beginn, z. B. „Mo, 07.12. 18:00–20:00 bestätigt · Lea · 10 Personen · Volleyball“ und „Mo, 07.12. 20:00–21:00 angefragt · Tom · 6 Personen · Badminton“; auch Anfragen, die eine Buchung überlappen, stehen dort. Ohne Einträge: „Keine Anfragen in diesen 7 Tagen“. Gruppen und Gäste sehen die Liste nicht. E2E: Nora sieht auf der Hallenseite einen Eintrag mit „angefragt · Tom“ sichtbar; Lea sieht die Liste nicht.
- AK10 (E2E): Gegeben ein Bildschirm 360 px breit. Wenn das Raster angezeigt wird, dann scrollt die Seite nicht seitlich; das Raster wischt in seinem eigenen Kasten seitlich (breiter als der Kasten), und die Tagesspalte bleibt beim seitlichen Scrollen sichtbar.

## Qualitätsanforderungen
- Q1 (Barrierefreiheit): Jeder Abschnitt ist als Text lesbar („18:00–20:00 Belegt“), Farbe ist nicht die einzige Unterscheidung. Fassung 2: jede Zelle hat eine Beschriftung (AK7); „belegt“ und „bestätigt“ zusätzlich mit Streifen, „geschlossen“ grau; das Raster ist eine Tabelle mit Zeilen- und Spaltenköpfen. Ergänzt 07.12.2026 (REV-03, Entscheidung Renat): Farbe ist nie das einzige Merkmal: „belegt“/„bestätigt“ Streifen, „geschlossen“ feines Kreuz- oder Punktmuster, „angefragt“ gestrichelter Rand, „frei“ glatt; die Legende zeigt dieselben Muster.
- Q2 (Design): Farben aus `docs/design.md`: frei hellgrün (`--ok-soft`), belegt/bestätigt hellrot (`--danger-soft`) mit Streifen, angefragt hellgelb, geschlossen grau; Zellen mindestens 28 px breit, Bewegung nur beim Blättern (200 ms, `prefers-reduced-motion` beachtet), nicht beim ersten Laden (REV-06). Neue Farbe Hellgelb als Token `--warn-soft` in `src/app/globals.css` und `docs/design.md` (REV-07).

## Randbedingungen
- Öffentliche Belegung im Supabase-Modus nur über `list_venue_occupancy` (Zeitspannen bestätigter Buchungen, höchstens 31 Tage).

## Nicht enthalten
- Monatsansicht, Ziehen zum Anfragen, Export in externe Kalender.
- Fassung 2: Antippen einer Zelle zum Vorbelegen einer Anfrage; ein eigener Kalender im Betreiberbereich (die Betreiberin sieht das Raster mit Anfragen auf der Hallenseite ihrer Halle).

## Entwurf
Neue Dateien: `src/lib/venues/occupancy-calendar.ts`, `berlin-clock.ts` (falls nicht schon durch F-43).
Öffentliche Funktionen:
- `buildOccupancyDays(venue: Pick<Venue, 'openingHours'>, blocks: readonly OccupancyBlock[], startDay: string, perspective: OccupancyPerspective, dayCount = 7): OccupancyDay[]`.
- `describeSegmentState(state: SegmentState): string` – „Frei“, „Belegt“, „Angefragt“, „Bestätigt“.
- `describeBlockDetail(request: Pick<BookingRequest, 'responsibleName' | 'groupSize' | 'sport'>): string` (operator-view).
- `addDays(day: string, count: number): string`, `readBerlinClock(iso)`, `toBerlinIso(day, clock)` (berlin-clock).
- `VenueRepository.listOccupancy(venueId, fromIso, toIso)`.
Fassung 2: neue Datei `src/lib/venues/occupancy-grid.ts` mit `buildOccupancyGrid(days: readonly OccupancyDay[]): OccupancyGrid` (Spalten, Zeilen, Zellen mit zwei Hälften und Beschriftung, `empty`) und `describeGridCell(...)`; für AK11 `listOperatorEntries(blocks: readonly OccupancyBlock[], startDay: string, dayCount: number): string[]` (nur Blöcke mit Detail, im Zeitraum, nach Beginn sortiert); nutzt die Tage aus `buildOccupancyDays`, dessen Verhalten bleibt. Die Komponente `occupancy-calendar.tsx` zeichnet statt der Textzeilen die Tabelle. Kein neues Datenmodell, keine Migration.
Änderungen am Datenmodell: RPC `list_venue_occupancy`. **Besondere Vorsicht: Rechte – menschliches Review nötig.**

## Oberfläche
Hallen-Seite, Abschnitt „Belegung“: Kopf mit Zeitraum („07.12. – 13.12.“) und Knöpfen „Vorherige 7 Tage“ / „Nächste 7 Tage“, je Tag eine Zeile mit Abschnitten (Fassung 1; seit Fassung 2 ersetzt durch das Raster, siehe unten), darunter der Hinweis aus F-33 AK4. Zustände: lädt (Skelett), Fehler („Belegung konnte nicht geladen werden.“).

Fassung 2: Tabelle „Belegung“ mit fester erster Spalte (Wochentag, `position: sticky`) und Stundenköpfen; Legende mit Farbfeldern unter dem Kopf; Kasten mit eigenem seitlichem Scrollen (`overflow-x: auto`).

## Offene Fragen
- keine

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK4 | Supabase-Modus, Migration 0003, bestätigte und angefragte Buchung | als Gast `rpc('list_venue_occupancy', …)`; als fremdes Konto `select * from booking_requests` | Gast: nur Zeitspannen der bestätigten Buchung; Konto: keine fremden Zeilen | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit | `F-49 AK1: Gruppen sehen nur Frei und Belegt, ohne Namen`, `… zeigt die öffentliche Sicht keine` | `src/lib/venues/occupancy-calendar.test.ts` |
| AK2 | Unit | `F-49 AK2: Betreiberin sieht …`, `… gewinnt Bestätigt`, `Kurzangabe` | `occupancy-calendar.test.ts` |
| AK3 | Unit | `F-49 AK3: genau 7 Tage …`, `außerhalb …`, `Zeitumstellung`, `Zeitraum und Zustände`, Blättern (`addDays`) | `occupancy-calendar.test.ts`, `src/lib/venues/berlin-clock.test.ts` |
| AK4 | Unit (Repository), Unit (Supabase-Ersatz) | `F-49 AK4: …` | `src/lib/data/local-occupancy.test.ts`, `supabase-venue-repository.test.ts` |
| AK5 | E2E | `F-49 AK5: Lea sieht "belegt" …`, `… Nora sieht "angefragt" und "bestätigt" …`, `… blättert um 7 Tage` (Fassung 2: lesen Zellen des Rasters) | `e2e/f-49-belegung.spec.ts` |
| AK6 | Unit | `F-49 AK6: 7 Zeilen und Stundenspalten 10 bis 21 …`, `Montag zeigt geschlossen, frei, belegt, frei`, `Samstag 10–13 frei, 14–21 geschlossen; Sonntag nur geschlossen`, `ein Dienstag ohne Buchung …`, `Spalten ohne Samstag …`, `halbe Öffnungszeiten …` | `src/lib/venues/occupancy-grid.test.ts` |
| AK7 | Unit | `F-49 AK7: Buchung 18:30–19:00 macht Zelle 18 halb frei, halb belegt`, `gleiche Hälften heißen …`, `describeGridCell nennt Wochentag, Stunde und Zustand …`; REV-05: `F-49 AK7 (REV-05): bestätigte Buchung 18:15–18:30 …`, `… 18:40–19:00 …`, `… gewinnt "angefragt" vor "frei" …`, `… gewinnt "bestätigt" vor "angefragt" …` | `occupancy-grid.test.ts` |
| AK8 | Unit | `F-49 AK8: Betreibersicht nennt Zelle 20 angefragt …`, `die öffentliche Sicht enthält … keine Namen`, `describeGridCell hängt das Detail …`, `ohne Zeitfenster … leer`, `Sonntag-Fenster …`, `keine Tage …` | `occupancy-grid.test.ts` |
| AK9 | E2E | `F-49 AK9: Lea sieht Raster …`, `Nora sieht in der Legende …`, `nach "Nächste 7 Tage" …`; Blättern auch in `F-49 AK5: blättert …`; Zelle in offener Hallenzeile: `F-37 AK2a: der Kalender der offenen Zeile …` | `e2e/f-49-belegung.spec.ts`, `e2e/f-37-hallen-aufklappen.spec.ts` |
| AK11 | Unit + E2E | Unit: `F-49 AK11: nennt Leas Buchung und Toms Anfrage …`, `… eine Anfrage, die eine Buchung überlappt …`, `… Blöcke ohne Detail …`, `… außerhalb der 7 Tage …`, `… dayCount begrenzt …`, `… sortiert nach Beginn …`, `… ohne Blöcke …`, `… Texte … stehen wörtlich fest`; E2E: `F-49 AK11: Nora sieht unter dem Raster die sichtbare Liste …`, `F-49 AK11: Lea sieht die Liste der Anfragen nicht` | `occupancy-grid.test.ts`, `e2e/f-49-belegung.spec.ts` |
| AK10 | E2E | `F-49 AK10: bei 360 px scrollt die Seite nicht seitlich …` | `e2e/f-49-belegung.spec.ts` |
| AK9 (REV-08) | Komponente | `F-49 AK9: eine Halle ohne Öffnungszeiten zeigt "Keine Öffnungszeiten in diesen 7 Tagen" …`, `… mit Öffnungszeiten zeigt die Tabelle …` | `src/components/venues/occupancy-calendar.test.tsx` |

Hinweis tester (Fassung 2): „Keine Öffnungszeiten in diesen 7 Tagen“ (AK9) ist per E2E nicht erreichbar (REV-08: stattdessen Komponententest mit Testing Library, Datenzugriff über `vi.mock` von `useAppServices` ersetzt), weil beide Demohallen täglich oder fast täglich geöffnet sind und Blättern daran nichts ändert; der Fall `empty` ist im Unit-Test (AK8) geprüft. Oberflächenvertrag für die E2E-Tests steht im Kopfkommentar von `e2e/f-49-belegung.spec.ts`.

Hinweis tester: AK4 „Integration“ über das lokale Repository und den Supabase-Ersatz; gegen die echte DB manuell (M1). Bei Überschneidung zweier Anfragen zeigt die Betreibersicht beide Kurzangaben, getrennt durch „ / “.

## Änderungen
- 07.12.2026 (planner): Rollierende 7-Tage-Ansicht ab heute statt Kalenderwoche, damit „morgen“ auch an einem Sonntag sichtbar ist.
- 07.12.2026 (ID-Abgleich, ADR-0013): Story-ID F-37 → F-49, Ordner und Testnamen umbenannt; AKs unverändert.
- 07.12.2026, Fassung 2 (Wunsch des Teams, Renat; Sammelfreigabe `/aenderung`, Issue #10): Raster Tage × Stunden statt Textzeilen (AK6–AK10 neu); Farben und Legende; Gilt auf der Hallenseite und in der offenen Hallenzeile (F-37). Tests der AK5 und F-37 AK2a werden auf das Raster angepasst.
- 07.12.2026, nach Review Fassung 2 (Entscheidung Renat): AK7 ergänzt (stärkster Zustand je Hälfte, REV-05), AK11 neu (Liste der Anfragen für die Betreiberin, REV-04), Q1 Muster statt nur Farbe (REV-03), Q2 keine Bewegung beim ersten Laden (REV-06) und Token `--warn-soft` (REV-07).
