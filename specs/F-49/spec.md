# F-49: Belegungskalender je Halle

Epic: E-8 Bereich für Hallenbetreiber, Teilziel 8.4 (bis 07.12.2026 als F-37 im Epic „E-8 Sportstätten-Buchungspilot“, ID-Abgleich ADR-0013) · Priorität: niedrig (Could) · Größe: M
Status: freigegeben am 07.12.2026 durch Orchestrator im Auftrag (menschliche Bestätigung offen)

## Story
Als Gruppenverantwortliche möchte ich sehen, wann eine Halle frei oder belegt ist, und als Betreiberin, welche Zeiten
angefragt oder bestätigt sind, damit Anfragen zu freien Zeiten passen.

## Herkunft
Quelle: Teamentscheidung 07.12.2026 / Annahme (SIM-05 ist KI-Simulation, INT-03); FB-25 (freie Zeiten nicht als garantiert
anzeigen), NFR-7 (keine Daten Dritter an Gruppen). Annahme des Teams, nicht validiert; Prüfung in P6/P7.
Stakeholder: Gruppenverantwortliche, Hallenbetreiber.
Begründung: Weniger Anfragen für belegte Zeiten; Betreiber sehen ihre Lage auf einen Blick, ohne zweiten Kalender (FB-28).

## Szenario
Lea öffnet „Halle Demo (Testdaten)“. Für morgen sieht sie 08:00–18:00 „Frei“, 18:00–20:00 „Belegt“, 20:00–22:00 „Frei“ – ohne
Namen. Nora sieht für denselben Tag 18:00–20:00 „Bestätigt · Lea · 10 Personen · Volleyball“ und angefragte Zeiten.

## Akzeptanzkriterien (funktional)
Halle mit Zeitfenstern Montag–Freitag 16:00–22:00, Samstag 10:00–14:00, Sonntag keines. Start 2026-12-07 (Montag).
- AK1 (Unit): Gegeben am 2026-12-07 eine bestätigte Buchung 18:00–20:00 und eine Anfrage 20:00–21:00. Wenn die öffentliche Sicht erzeugt wird, dann hat der Tag die Abschnitte 16:00–18:00 „Frei“, 18:00–20:00 „Belegt“, 20:00–22:00 „Frei“ und keinen Abschnitt mit Namen oder Detailtext.
- AK2 (Unit): Gegeben dieselben Daten mit Detail „Lea · 10 Personen · Volleyball“ an der Buchung und „Tom · 6 Personen · Badminton“ an der Anfrage. Wenn die Betreibersicht erzeugt wird, dann sind die Abschnitte 16:00–18:00 „Frei“, 18:00–20:00 „Bestätigt“ (Detail Lea…), 20:00–21:00 „Angefragt“ (Detail Tom…), 21:00–22:00 „Frei“. Überlappen sich Anfrage und Bestätigung, gewinnt „Bestätigt“. `describeBlockDetail` liefert „Lea · 10 Personen · Volleyball“.
- AK3 (Unit): Gegeben Start 2026-12-07. Dann liefert die Sicht genau 7 Tage 2026-12-07 bis 2026-12-13 mit Beschriftung wie „Mo, 07.12.“; der Sonntag 2026-12-13 ist `closed` mit Text „Geschlossen“ und ohne Abschnitte; Buchungen außerhalb der Zeitfenster oder außerhalb der 7 Tage erscheinen nicht. Blättern: `addDays('2026-12-07', 7)` = „2026-12-14“, `addDays('2026-12-07', -7)` = „2026-11-30“; über die Zeitumstellung (2027-03-28) bleibt jede Zeile ein Kalendertag.
- AK4 (Integration): Gegeben die Demodaten (Leas bestätigte Buchung morgen 18:00–20:00, Toms Anfrage morgen 20:00–22:00). Wenn Lea, Tom oder ein Gast `listOccupancy` aufruft, dann kommt nur der bestätigte Block ohne `detail`; ruft Nora (Betreiberin) auf, kommen beide Blöcke mit `detail`.
- AK5 (E2E): Gegeben die Hallen-Seite der Testhalle. Wenn Lea sie öffnet, dann zeigt der Kalender „Belegt“ und keinen Namen „Tom“; wenn Nora sie öffnet, dann zeigt er „Angefragt“ und „Bestätigt“ mit „Tom“. „Nächste 7 Tage“ blättert weiter, „Vorherige 7 Tage“ zurück.

## Qualitätsanforderungen
- Q1 (Barrierefreiheit): Jeder Abschnitt ist als Text lesbar („18:00–20:00 Belegt“), Farbe ist nicht die einzige Unterscheidung.

## Randbedingungen
- Öffentliche Belegung im Supabase-Modus nur über `list_venue_occupancy` (Zeitspannen bestätigter Buchungen, höchstens 31 Tage).

## Nicht enthalten
- Monatsansicht, Ziehen zum Anfragen, Export in externe Kalender.

## Entwurf
Neue Dateien: `src/lib/venues/occupancy-calendar.ts`, `berlin-clock.ts` (falls nicht schon durch F-43).
Öffentliche Funktionen:
- `buildOccupancyDays(venue: Pick<Venue, 'openingHours'>, blocks: readonly OccupancyBlock[], startDay: string, perspective: OccupancyPerspective, dayCount = 7): OccupancyDay[]`.
- `describeSegmentState(state: SegmentState): string` – „Frei“, „Belegt“, „Angefragt“, „Bestätigt“.
- `describeBlockDetail(request: Pick<BookingRequest, 'responsibleName' | 'groupSize' | 'sport'>): string` (operator-view).
- `addDays(day: string, count: number): string`, `readBerlinClock(iso)`, `toBerlinIso(day, clock)` (berlin-clock).
- `VenueRepository.listOccupancy(venueId, fromIso, toIso)`.
Änderungen am Datenmodell: RPC `list_venue_occupancy`. **Besondere Vorsicht: Rechte – menschliches Review nötig.**

## Oberfläche
Hallen-Seite, Abschnitt „Belegung“: Kopf mit Zeitraum („07.12. – 13.12.“) und Knöpfen „Vorherige 7 Tage“ / „Nächste 7 Tage“, je Tag eine Zeile mit Abschnitten (Text + Farbton: Frei = Ok-Ton, Belegt/Bestätigt = dunkel, Angefragt = Warnton), darunter der Hinweis aus F-33 AK4. Zustände: lädt (Skelett), Fehler („Belegung konnte nicht geladen werden.“).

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
| AK5 | E2E | `F-49 AK5: …` | `e2e/f-49-belegung.spec.ts` |

Hinweis tester: AK4 „Integration“ über das lokale Repository und den Supabase-Ersatz; gegen die echte DB manuell (M1). Bei Überschneidung zweier Anfragen zeigt die Betreibersicht beide Kurzangaben, getrennt durch „ / “.

## Änderungen
- 07.12.2026 (planner): Rollierende 7-Tage-Ansicht ab heute statt Kalenderwoche, damit „morgen“ auch an einem Sonntag sichtbar ist.
- 07.12.2026 (ID-Abgleich, ADR-0013): Story-ID F-37 → F-49, Ordner und Testnamen umbenannt; AKs unverändert.
