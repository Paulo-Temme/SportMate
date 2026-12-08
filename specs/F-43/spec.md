# F-43: Halle pflegen

Epic: E-8 Bereich für Hallenbetreiber, Teilziel 8.2 · Priorität: mittel (Should) · Größe: M
Art: neu · Issue: offen · Fassung 2 (Ausstattung, Art: ändern, Issue #7): Inhalt freigegeben am 07.12.2026 von Renat Schentler (Sammelfreigabe `/aenderung`); Wortlaut AK9–AK12 vom Orchestrator im Auftrag festgelegt am 08.12.2026 (Renat arbeitet vom Handy und hat Detailentscheidungen übertragen).
**Besondere Vorsicht: Datenbankschema (Migration 0004, RPC `save_venue`) – menschliches Review nötig.**
Status: freigegeben am 07.12.2026 durch Orchestrator im Auftrag (menschliche Bestätigung offen). Bis zum ID-Abgleich
(07.12.2026, ADR-0013) Teil der Pilot-Story F-36 „Betreiber bietet Halle an“; deren Rollenteil steht jetzt in F-42.

## Story
Als Hallenbetreiber möchte ich Adresse, Sportarten, Ausstattung, Richtpreis, Mindestdauer, Stornobedingungen und
Öffnungszeiten meiner Halle pflegen, damit Gruppen vor der Anfrage richtige Angaben sehen.

## Herkunft
Quelle: FB-26 (nötige Angaben), FB-27 (Preis und Stornobedingungen), FB-28 (kein zweiter Kalender: nur Stammdaten); SM-R15.
Teamentscheidung 07.12.2026 (ADR-0011) / Annahme (SIM-05 ist KI-Simulation, INT-03). Kein realer Betreiber hat zugesagt
(FB-28), Prüfung in P6/P7.
Stakeholder: Hallenbetreiber (möglicher Partner laut Vision), Gruppenverantwortliche.
Begründung: Ohne angebotene Hallen gibt es nichts anzufragen.

## Szenario
Sam hat die Betreiberrolle (im Demo-Modus über „Demo: als Betreiber ansehen“). Er legt „Testhalle Sam (Testdaten)“ in der
Gutenbergstraße an: Volleyball und Badminton, 24 Personen, 30 € pro Stunde, Stornobedingungen, Hallenregeln, Montag
17:00–22:00. Die Halle steht danach unter „Deine Hallen“ und in Entdecken unter „Hallen“. Nora ändert den Richtpreis ihrer
Demohalle auf 28 €.

## Akzeptanzkriterien (funktional)
AK1–AK6 aus `docs/backlog.md` (Gliederung vom 06.12.2026); AK7 und AK8 sind Ergänzungen aus der Umsetzung des Pilots.
Je AK steht, was umgesetzt ist und mit welchen Werten getestet wird.
- AK1 (Unit + Integration): Gegeben „Halle Demo Nord“ mit 25 € pro Stunde. Wenn der Betreiber 30 € speichert, dann zeigen die Hallendetails „Richtpreis 30 € pro Stunde“ (F-39). Umsetzung: erfüllt; getestet mit Noras „Halle Demo (Testdaten)“, 25 € → 28 €, `getVenue` liefert 2800 Cent.
- AK2 (Unit + E2E): Gegeben das Formular ohne Namen oder ohne Adresse. Wenn gespeichert wird, dann wird nichts gespeichert und das leere Feld ist mit „Pflichtfeld“ markiert. Umsetzung: teilweise; nichts wird gespeichert, das Feld trägt `aria-invalid="true"`, die Meldung lautet „Bitte einen Namen mit 3–80 Zeichen angeben.“ bzw. „Bitte eine Adresse mit 5–200 Zeichen angeben.“ statt „Pflichtfeld“.
- AK3 (Unit): Gegeben der Preis `-5`. Wenn gespeichert wird, dann erscheint „Der Preis muss 0 € oder mehr betragen“ und nichts wird gespeichert. Umsetzung: teilweise; −1 Cent und 50001 Cent werden abgelehnt mit „Bitte einen Richtpreis zwischen 0 und 500 € pro Stunde angeben.“
- AK4 (Unit): Gegeben Öffnungszeit von 22:00 bis 08:00. Wenn gespeichert wird, dann erscheint „Das Ende muss nach dem Beginn liegen“. Umsetzung: teilweise; Öffnungszeiten sind buchbare Zeitfenster je Wochentag, 18:00–17:00 ergibt „Ein Zeitfenster muss nach seinem Beginn enden.“
- AK5 (Unit): Gegeben eine offene Anfrage, die mit Richtpreis 50 € gesendet wurde. Wenn der Betreiber den Preis ändert, dann zeigt die Anfrage weiter 50 € (Preis zum Zeitpunkt des Absendens). Umsetzung: erfüllt über den gespeicherten Richtpreis der Anfrage; Test unter F-34 AK4.
- AK6 (Unit, manuell gegen die Datenbank): Gegeben der Betreiber von „Halle Demo Süd“. Wenn er per Datenbankaufruf „Halle Demo Nord“ ändern will, dann lehnt die RLS-Regel ab (Integrationstest). Umsetzung: teilweise; Sam darf Noras Halle nicht ändern („Nur der Betreiber dieser Halle darf sie bearbeiten.“) im Demo-Modus (Unit) und als übersetzter Fehler `NOT_VENUE_OPERATOR`; gegen die echte Datenbank nur manuell (M2), weil Migration `0003` nicht angewendet ist.
- AK7 (Unit + Integration + E2E, Ergänzung): Gegeben eine Person mit Betreiberrolle. Wenn sie Name „Testhalle Sam (Testdaten)“, Adresse „Gutenbergstraße 1, 24941 Flensburg“, Kartenpunkt, Sportarten Volleyball und Badminton, Kapazität 24, Richtpreis 30 €, Stornobedingungen „Kostenlos stornierbar bis 48 Stunden vorher.“, Hallenregeln „Hallenschuhe mit heller Sohle.“ und das Zeitfenster Montag 17:00–22:00 speichert, dann steht die Halle unter „Deine Hallen“ und erscheint für alle in `listVenues` bzw. im Bereich „Hallen“.
- AK8 (Unit, Ergänzung, Fehlerfälle und Randwerte): Gegeben eine sonst gültige Halle. Dann wird abgelehnt mit Meldung am Feld: Name mit 2 oder 81 Zeichen; Adresse mit 4 Zeichen; Kartenpunkt außerhalb; keine Sportart („Bitte mindestens eine Sportart wählen.“); Kapazität 1 und 201 („Bitte 2 bis 200 Personen angeben.“), 2 und 200 werden angenommen; Stornobedingungen mit 9 Zeichen („Bitte Stornobedingungen mit 10–500 Zeichen angeben.“); Hallenregeln mit 501 Zeichen; kein Zeitfenster („Bitte mindestens ein buchbares Zeitfenster angeben.“); 17:00–20:00 und 19:00–22:00 am selben Tag („Zeitfenster am selben Tag dürfen sich nicht überschneiden.“); 17:00–19:00 und 19:00–22:00 werden angenommen.

Fassung 2 (Ausstattung, 08.12.2026):
- AK9 (Unit): Die feste Auswahl `venueEquipmentOptions` ist in dieser Reihenfolge „Fußballtore“, „Basketballkörbe“, „Volleyballnetz“, „Badmintonfelder“, „Tischtennisplatten“, „Umkleiden“, „Duschen“. Gegeben eine sonst gültige Halle: keine Ausstattung wird angenommen; Punkte werden vor dem Speichern getrimmt; abgelehnt mit Meldung am Feld „Ausstattung“ werden ein Punkt mit 1 oder 41 Zeichen („Bitte jeden Ausstattungspunkt mit 2–40 Zeichen angeben.“), 21 Punkte („Bitte höchstens 20 Ausstattungspunkte angeben.“) und doppelte Punkte ohne Rücksicht auf Groß- und Kleinschreibung, z. B. „Umkleiden“ und „umkleiden“ („Jeden Ausstattungspunkt nur einmal angeben.“); 2, 40 Zeichen und 20 Punkte werden angenommen.
- AK10 (E2E): Gegeben Sam mit Betreiberrolle auf `/betreiber/halle`. Dann zeigt das Formular unter „Ausstattung“ die sieben Punkte als Kontrollkästchen und ein Feld „Eigene Ausstattung“ mit „Hinzufügen“; unter „Hallenregeln“ steht der Hinweis „Bedingungen gehören hierher, z. B. „Nur Hallenschuhe mit heller Sohle, keine Straßenschuhe.““. Wenn Sam die Halle aus AK7 mit „Fußballtore“, „Umkleiden“ und dem eigenen Punkt „Kletterwand“ speichert, dann zeigt ihre Hallenseite den Abschnitt „Ausstattung“ mit genau diesen drei Punkten. Ein eigener Punkt lässt sich vor dem Speichern mit „Kletterwand entfernen“ wieder löschen.
- AK11 (Unit + Integration): Gegeben Noras Demohalle mit Ausstattung „Volleyballnetz“, „Badmintonfelder“, „Basketballkörbe“, „Umkleiden“, „Duschen“. Wenn sie bearbeitet wird, dann sind genau diese Punkte angehakt; `saveVenue` und `getVenue` geben die Ausstattung im lokalen Modus unverändert zurück; der Supabase-Ersatz sendet sie als `p_equipment` und liest die Spalte `equipment` (fehlt sie, gilt eine leere Liste).
- AK12 (manuell, Migration): Migration `0004_venue_equipment.sql` ergänzt `venues.equipment text[] not null default '{}'` mit Prüfung (höchstens 20 Punkte, je 2–40 Zeichen, keine Doppelten) und gibt `save_venue` den Parameter `p_equipment`; ungültige Ausstattung ergibt `INVALID_INPUT` mit dem Namen der Prüfung. Bestehende Rechte bleiben (Lesen öffentlich, Schreiben nur per RPC durch die Betreiberin der Halle).

## Qualitätsanforderungen
- Q1 (Barrierefreiheit): Alle Formularfelder haben Beschriftungen; Fehler setzen `aria-invalid="true"`.
- Q2 (Darstellung): Keine horizontale Scrollleiste bei 390 px Breite auf `/betreiber` und `/betreiber/halle`.

## Randbedingungen
- Schreiben im Supabase-Modus nur per RPC `save_venue` (ADR-0007, ADR-0012); die Betreiberrolle vergibt das Team (F-42 AK4).
- Wertelisten (Sportarten) wie `src/lib/events/event-model.ts`; Grenzwerte einmal in `venueLimits`, SQL-Checks gleich.

## Nicht enthalten
- Fotos, mehrere Betreiber je Halle, Löschen einer Halle, Feiertage/Ausnahmetage, Adresssuche (Geocoding).
- Mindestdauer aus der User Story (fehlt in der Umsetzung, offen). Ausstattung seit Fassung 2 (AK9–AK12); Filtern nach Ausstattung ist nicht enthalten.

## Entwurf
Betroffene Bausteine: `src/lib/venues` (neu), `VenueRepository` (neu), Profil, Entdecken, neue Seiten `/betreiber`, `/betreiber/halle`, `/hallen/[id]`.
Fassung 2: `supabase/migrations/0004_venue_equipment.sql` (Spalte `equipment`, Prüfung `venues_equipment_valid` über `private.is_valid_equipment`, `save_venue` mit `p_equipment`), `src/components/venues/equipment-choice.tsx`; AK11 „Integration“ = Repository-Tests mit lokalem Speicher und Supabase-Ersatz, kein `*.int.test.ts`.
Neue Dateien: `src/lib/venues/venue-model.ts`, `venue-error.ts`, `venue-validation.ts`, `berlin-clock.ts`, `demo-venues.ts`;
`src/lib/data/venue-repository.ts`, `local-venue-repository.ts`, `supabase-venue-repository.ts`, `venue-row-mapping.ts`;
`supabase/migrations/0003_venue_booking_pilot.sql` (Teil Rolle, Hallen, Zeitfenster); UI unter `src/components/venues/`.
Öffentliche Funktionen:
- `findVenueInputError(input: VenueInput): VenueError | null` – erstes ungültiges Feld in Formularreihenfolge.
- `validateVenueInput(input: VenueInput): void` – wirft `VenueError`.
- `describeVenueFieldRule(field: keyof VenueInput): string` – Meldung je Feld (für Übersetzung von `INVALID_INPUT`).
- `parseClock(text: string): number | null`, `formatClock(minutes: number): string` (berlin-clock).
- `VenueRepository.saveVenue(input, venueId?)`, `listVenues()`, `getVenue(id)`, `listOwnVenues()` (Rolle und Betreiberbereich: `specs/F-42/spec.md`).
- `createDemoVenues(): StoredVenue[]`, `toViewerVenue(stored, viewerId): Venue` (demo-venues).
Änderungen am Datenmodell: `profiles.is_operator`, Tabellen `venues`, `venue_opening_hours` (siehe `docs/architecture.md`, Erweiterung E-8).
**Besondere Vorsicht: Schema/Rechte – menschliches Review nötig.**

## Oberfläche
- `/betreiber` (mit Rolle, F-42): „Deine Hallen“ (leer: „Noch keine Halle angelegt“ + „Halle anlegen“), je Halle Link zur Hallen-Seite und „Bearbeiten“.
- `/betreiber/halle` (neu) bzw. `/betreiber/halle?id=…` (bearbeiten): Formular, lädt (Skelett), Fehler am Feld, Erfolg: Meldung „Halle gespeichert“ und zurück zum Betreiberbereich.
- Entdecken: Umschalter „Treffen | Hallen“ über der Liste; im Bereich „Hallen“ Hallen-Liste und Hallen-Marker (eckige Pille mit Gebäude-Symbol).

## Offene Fragen
- Soll eine Halle gelöscht oder pausiert werden können? (nicht enthalten, nach P6 klären)
- Soll die Mindestdauer nachgezogen und sollen die Meldungen an den Wortlaut der AKs angepasst werden? (Team; Ausstattung erledigt mit Fassung 2)

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK7 | Supabase-Modus, Migration 0003 angewendet, Testkonto mit `profiles.is_operator = true` (vom Team per SQL gesetzt) | Halle wie AK7 anlegen | Zeile in `venues` mit `operator_id` = Konto | offen |
| M2 | AK6 | wie M1, zweites Testkonto mit Rolle | `rpc('save_venue', { p_venue_id: <Halle von Konto 1>, … })` mit Token von Konto 2 | Fehler `NOT_VENUE_OPERATOR`, Zeile unverändert | offen |
| M3 | AK12 | Datenbank mit Migration 0003, Migration `0004_venue_equipment.sql` noch nicht angewendet, Testkonto mit Betreiberrolle (wie M1) | 1. Migration 0004 anwenden. 2. `select equipment from venues` prüfen. 3. `rpc('save_venue', …, p_equipment: ['Umkleiden','Kletterwand'])` mit Token des Betreibers. 4. Dasselbe mit `['A']`, mit 21 Punkten, mit `['Umkleiden','umkleiden']`. 5. Als anderes Konto dieselbe Halle ändern. 6. Als Gast `venues` lesen und direkt `update venues set equipment = …` versuchen | 1./2. Spalte `equipment text[] not null default '{}'`, bestehende Hallen haben `{}`. 3. Zeile enthält genau die zwei Punkte. 4. jeweils `INVALID_INPUT` mit dem Detail `venues_equipment_valid` (eine gemeinsame Prüfung für Punktlänge, Höchstzahl und Doppelte), nichts gespeichert. 5. `NOT_VENUE_OPERATOR`. 6. Lesen öffentlich möglich, direktes Schreiben abgelehnt | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit, Integration | `F-43 AK1 und F-43 AK6: Nora ändert ihre Demohalle, Sam darf sie nicht bearbeiten` | `src/lib/data/local-venue-repository.test.ts` |
| AK2 | Unit, E2E | `F-43 AK2–AK4/AK8: lehnt %s ab` (Name, Adresse), `F-43 AK2: prüft die Eingaben …`, `F-43 AK2: zu kurzer Name …` | `src/lib/venues/venue-validation.test.ts`, `src/lib/data/supabase-venue-repository.test.ts`, `e2e/f-43-halle-pflegen.spec.ts` |
| AK3 | Unit | `F-43 AK2–AK4/AK8: lehnt %s ab` (Richtpreis), `F-43 AK3/AK8: Randwerte …` | `venue-validation.test.ts` |
| AK4 | Unit | `F-43 AK2–AK4/AK8: lehnt %s ab` (Zeitfenster), `F-43 AK4: liest … / lehnt … ab` (Uhrzeiten) | `venue-validation.test.ts`, `src/lib/venues/berlin-clock.test.ts` |
| AK5 | Unit | siehe `F-34 AK4: …gespeichert` | `src/lib/venues/booking-request.test.ts`, `src/lib/data/local-booking-requests.test.ts` |
| AK6 | Unit, manuell | `F-43 AK1 und F-43 AK6: …`, `F-43 AK6: übersetzt NOT_VENUE_OPERATOR …`; M2 | `local-venue-repository.test.ts`, `supabase-venue-repository.test.ts` |
| AK7 | Unit, Integration, E2E | `F-43 AK7: …` (Anlegen, getrimmte Texte, unbekannte Halle, `save_venue`, Zeilenabbildung, Ablauf über die Dienste, E2E) | `local-venue-repository.test.ts`, `supabase-venue-repository.test.ts`, `venue-row-mapping.test.ts`, `tests/integration/local-venue-flow.int.test.ts`, `venue-validation.test.ts`, `e2e/f-43-halle-pflegen.spec.ts` |
| AK8 | Unit | `F-43 AK2–AK4/AK8: lehnt %s ab`, `F-43 AK8: …` (Sportart, Wochentag, Feldregel, angrenzende Zeitfenster) | `venue-validation.test.ts` |
| AK9 | Unit, Integration | `F-43 AK9: …` (feste Auswahl, lehnt Punkt mit 1/41 Zeichen, 21 Punkte, Doppelte ab, nimmt 0/2/40 Zeichen/20 Punkte an, Feldregel; getrimmt speichern lokal) | `venue-validation.test.ts`, `local-venue-repository.test.ts` |
| AK9 (Review REV-07, REV-08) | Unit | `F-43 AK9: INVALID_INPUT mit venues_equipment_valid wird zum Feldfehler equipment …`; `F-43 AK9: trimmt die Ausstattungspunkte vor dem Senden als p_equipment` | `supabase-error-translation.test.ts`, `venue-row-mapping.test.ts` |
| AK10 (Review REV-05, REV-09) | Unit, E2E | `F-43 AK10: „Kletterwand“ zweimal hinzugefügt …`, `… „kletterwand“ nach „Kletterwand“ …`; `F-43 AK10: gleiche eigene Ausstattung entsteht nur einmal, nach dem Entfernen steht der Fokus im Feld` | `src/components/venues/venue-draft.test.ts`, `e2e/f-43-halle-pflegen.spec.ts` |
| AK10 | E2E | `F-43 AK10: Formular zeigt die Ausstattung, eigene Punkte lassen sich entfernen, die Hallenseite listet sie` (inkl. Hinweis unter „Hallenregeln“) | `e2e/f-43-halle-pflegen.spec.ts` |
| AK11 | Unit, Integration, E2E | `F-43 AK11: …` (Demohalle Nora, lokal unverändert, `p_equipment`, Spalte `equipment`, fehlt sie → `[]`; Nora sieht fünf Punkte angehakt) | `local-venue-repository.test.ts`, `venue-row-mapping.test.ts`, `supabase-venue-repository.test.ts`, `e2e/f-43-halle-pflegen.spec.ts` |
| AK12 | manuell | M3 (Migration 0004, `save_venue` mit `p_equipment`, Prüfungen, Rechte) | siehe „Manuelle Testfälle“ |

## Änderungen
- 07.12.2026 (planner): Spec als F-36 „Betreiber bietet Halle an“ freigegeben (Rolle, Anlegen, Prüfung, Rechte, Entdecken).
- 07.12.2026 (ID-Abgleich, ADR-0013): Rollenteil nach F-42, Hallen in Entdecken nach F-37; AKs der Gliederung vom 06.12.2026 übernommen, Umsetzungsstand je AK vermerkt; bisherige AKs → neue: AK1 → F-42 AK2/AK4, AK2 → AK7, AK3 → AK2/AK3/AK4/AK8, AK4 → AK1/AK6, AK5 → F-37 AK1/AK2.
- 08.12.2026 (tester, Fassung 2): Test `F-43 AK7: bildet eine Zeile mit Zeitfenstern sortiert und Sicht der Betreiberin ab` angepasst: erwartetes Objekt um `equipment: []` ergänzt (nur Form, kein neues Verhalten), ebenso `p_equipment: []` im Test der `save_venue`-Parameter.
- 08.12.2026, Fassung 2 (Wunsch des Teams, Renat; Sammelfreigabe `/aenderung`, Issue #7): Ausstattung als feste Auswahl plus eigene Punkte (AK9–AK12), Hinweis auf Bedingungen im Feld „Hallenregeln“, Migration 0004. Angepasst (nur Form, Absicht gleich): Erwartungen im Mapping-Test um `equipment: []`/`p_equipment: []` ergänzt, Locators der Sportarten eindeutig.
- 08.12.2026 (tester, Fassung 2): Locators der Sportart-Checkboxen in `F-43 AK7` und `F-43 AK10` mit `exact: true` eindeutig gemacht (Kollision mit „Volleyballnetz“/„Badmintonfelder“), Absicht der Tests unverändert.
