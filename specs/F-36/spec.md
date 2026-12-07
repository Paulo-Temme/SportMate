# F-36: Betreiber bietet Halle an

Epic: E-8 Sportstätten-Buchungspilot · Priorität: mittel (Should) · Größe: M
Status: freigegeben am 07.12.2026 durch Orchestrator im Auftrag (menschliche Bestätigung offen)

## Story
Als Hallenbetreiberin möchte ich meine Halle mit Ort, Sportarten, Kapazität, Richtpreis, Regeln und buchbaren Zeitfenstern
anlegen und bearbeiten, damit Gruppen sie finden und anfragen können.

## Herkunft
Quelle: Teamentscheidung 07.12.2026 / Annahme (SIM-05 ist KI-Simulation, INT-03); SM-R15 (Sportstätten und Konditionen).
Annahme des Teams, nicht validiert: Kein realer Betreiber hat zugesagt (FB-28). Prüfung in den Nutzertests P6/P7 (ADR-0011).
Stakeholder: Hallenbetreiber (möglicher Partner laut Vision), Gruppenverantwortliche.
Begründung: Ohne angebotene Hallen gibt es nichts anzufragen; die Rolle „Betreiber“ schaltet das Anlegen frei.

## Szenario
Sam meldet sich an, schaltet im Profil „Ich biete Hallen an (Betreiber)“ ein und öffnet den Betreiberbereich. Er legt
„Testhalle Sam (Testdaten)“ in der Gutenbergstraße an: Volleyball und Badminton, 24 Personen, 30 € pro Stunde,
Stornobedingungen, Hallenregeln, Montag 17:00–22:00. Die Halle steht danach unter „Deine Hallen“ und in Entdecken unter „Hallen“.

## Akzeptanzkriterien (funktional)
- AK1 (Unit + E2E): Gegeben die angemeldete Demo-Person Sam ohne Rolle. Wenn sie eine Halle speichern will, dann erscheint „Bitte zuerst im Profil die Rolle Betreiber wählen.“ und nichts wird gespeichert. Wenn sie im Profil den Schalter „Ich biete Hallen an (Betreiber)“ einschaltet, dann erscheint der Link „Betreiberbereich“; ausgeschaltet verschwindet er. Gäste: „Bitte zuerst anmelden.“
- AK2 (Integration + E2E): Gegeben Sam mit Rolle Betreiber. Wenn er Name „Testhalle Sam (Testdaten)“, Adresse „Gutenbergstraße 1, 24941 Flensburg“, Kartenpunkt, Sportarten Volleyball und Badminton, Kapazität 24, Richtpreis 30 €, Stornobedingungen „Kostenlos stornierbar bis 48 Stunden vorher.“, Hallenregeln „Hallenschuhe mit heller Sohle.“ und das Zeitfenster Montag 17:00–22:00 speichert, dann steht die Halle unter „Deine Hallen“ und erscheint für alle in `listVenues` bzw. im Bereich „Hallen“.
- AK3 (Unit, Fehlerfälle und Randwerte): Gegeben eine sonst gültige Halle. Dann wird abgelehnt mit Meldung am Feld: Name mit 2 Zeichen („Bitte einen Namen mit 3–80 Zeichen angeben.“), 81 Zeichen; Adresse mit 4 Zeichen („Bitte eine Adresse mit 5–200 Zeichen angeben.“); keine Sportart („Bitte mindestens eine Sportart wählen.“); Kapazität 1 und 201 („Bitte 2 bis 200 Personen angeben.“), 2 und 200 werden angenommen; Richtpreis −1 Cent oder 50001 Cent („Bitte einen Richtpreis zwischen 0 und 500 € pro Stunde angeben.“); Stornobedingungen mit 9 Zeichen („Bitte Stornobedingungen mit 10–500 Zeichen angeben.“); Hallenregeln mit 501 Zeichen („Hallenregeln dürfen höchstens 500 Zeichen haben.“); kein Zeitfenster („Bitte mindestens ein buchbares Zeitfenster angeben.“); Zeitfenster 18:00–17:00 („Ein Zeitfenster muss nach seinem Beginn enden.“); 17:00–20:00 und 19:00–22:00 am selben Tag („Zeitfenster am selben Tag dürfen sich nicht überschneiden.“); 17:00–19:00 und 19:00–22:00 werden angenommen.
- AK4 (Unit + Integration): Gegeben die Demohalle „Halle Demo (Testdaten)“ der Betreiberin Nora. Wenn Nora den Richtpreis auf 28 € ändert, dann liefert `getVenue` 2800 Cent. Wenn Sam (auch mit Rolle) sie bearbeiten will, dann erscheint „Nur der Betreiber dieser Halle darf sie bearbeiten.“ und sie bleibt unverändert.
- AK5 (E2E + Komponente): Gegeben Entdecken. Wenn der Bereich „Hallen“ gewählt wird, dann zeigt die Liste alle Hallen (mindestens „Halle Demo (Testdaten)“) mit Richtpreis je Stunde, die Karte zeigt sie als Hallen-Marker (`data-testid="map-venue"`), und ein Klick auf die Halle öffnet `/hallen/<id>` mit ihrem Namen als Überschrift.

## Qualitätsanforderungen
- Q1 (Barrierefreiheit): Alle Formularfelder haben Beschriftungen; Fehler setzen `aria-invalid="true"`; der Rollen-Schalter ist ein `role="switch"` mit `aria-checked`.
- Q2 (Darstellung): Keine horizontale Scrollleiste bei 390 px Breite auf `/betreiber` und `/betreiber/halle`.

## Randbedingungen
- Schreiben im Supabase-Modus nur per RPC (`set_operator_role`, `save_venue`), ADR-0007, ADR-0012.
- Wertelisten (Sportarten) wie `src/lib/events/event-model.ts`; Grenzwerte einmal in `venueLimits`, SQL-Checks gleich.

## Nicht enthalten
- Fotos, Ausstattungslisten, mehrere Betreiber je Halle, Löschen einer Halle, Feiertage/Ausnahmetage, Adresssuche (Geocoding).

## Entwurf
Betroffene Bausteine: `src/lib/venues` (neu), `VenueRepository` (neu), Profil, Entdecken, neue Seiten `/betreiber`, `/betreiber/halle`, `/hallen/[id]`.
Neue Dateien: `src/lib/venues/venue-model.ts`, `venue-error.ts`, `venue-validation.ts`, `berlin-clock.ts`, `demo-venues.ts`;
`src/lib/data/venue-repository.ts`, `local-venue-repository.ts`, `supabase-venue-repository.ts`, `venue-row-mapping.ts`;
`supabase/migrations/0003_venue_booking_pilot.sql` (Teil Rolle, Hallen, Zeitfenster); UI unter `src/components/venues/`.
Öffentliche Funktionen:
- `findVenueInputError(input: VenueInput): VenueError | null` – erstes ungültiges Feld in Formularreihenfolge.
- `validateVenueInput(input: VenueInput): void` – wirft `VenueError`.
- `describeVenueFieldRule(field: keyof VenueInput): string` – Meldung je Feld (für Übersetzung von `INVALID_INPUT`).
- `parseClock(text: string): number | null`, `formatClock(minutes: number): string` (berlin-clock).
- `VenueRepository.isOperator()`, `setOperator(enabled)`, `saveVenue(input, venueId?)`, `listVenues()`, `getVenue(id)`, `listOwnVenues()`.
- `createDemoVenues(): StoredVenue[]`, `toViewerVenue(stored, viewerId): Venue` (demo-venues).
Änderungen am Datenmodell: `profiles.is_operator`, Tabellen `venues`, `venue_opening_hours` (siehe `docs/architecture.md`, Erweiterung E-8).
**Besondere Vorsicht: Schema/Rechte – menschliches Review nötig.**

## Oberfläche
- Profil: Abschnitt „Hallen“ mit Schalter „Ich biete Hallen an (Betreiber)“, Links „Meine Anfragen“ und (mit Rolle) „Betreiberbereich“.
- `/betreiber`: ohne Rolle Hinweis mit Link zum Profil; mit Rolle „Deine Hallen“ (leer: „Noch keine Halle angelegt“ + „Halle anlegen“), je Halle Link zur Hallen-Seite und „Bearbeiten“.
- `/betreiber/halle` (neu) bzw. `/betreiber/halle?id=…` (bearbeiten): Formular, lädt (Skelett), Fehler am Feld, Erfolg: Meldung „Halle gespeichert“ und zurück zum Betreiberbereich.
- Entdecken: Umschalter „Treffen | Hallen“ über der Liste; im Bereich „Hallen“ Hallen-Liste und Hallen-Marker (eckige Pille mit Gebäude-Symbol).

## Offene Fragen
- Soll eine Halle gelöscht oder pausiert werden können? (nicht enthalten, nach P6 klären)

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK1, AK2 | Supabase-Modus, Migration 0003 angewendet, Testkonto | Profil → Rolle einschalten → Halle wie AK2 anlegen | Zeile in `venues` mit `operator_id` = Konto; `profiles.is_operator = true` | offen |
| M2 | AK4 | wie M1, zweites Testkonto mit Rolle | `rpc('save_venue', { p_venue_id: <Halle von Konto 1>, … })` mit Token von Konto 2 | Fehler `NOT_VENUE_OPERATOR`, Zeile unverändert | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit, E2E | `F-36 AK1: ohne Rolle …`, `… Rolle lässt sich ein- und ausschalten …`, `… setzt die Rolle per RPC …`, `F-36 AK1: Schalter im Profil …` | `src/lib/data/local-venue-repository.test.ts`, `src/lib/data/supabase-venue-repository.test.ts`, `e2e/f-36-halle-anbieten.spec.ts` |
| AK2 | Unit, Integration, E2E | `F-36 AK2: eine angelegte Halle steht unter "Deine Hallen" …`, `… Sam schaltet die Rolle ein …`, Zeilenabbildung | `local-venue-repository.test.ts`, `tests/integration/local-venue-flow.int.test.ts`, `venue-row-mapping.test.ts`, `supabase-venue-repository.test.ts`, `e2e/f-36-halle-anbieten.spec.ts` |
| AK3 | Unit, E2E | `F-36 AK3: lehnt … ab` (20 Fälle), Randwerte, Uhrzeiten | `src/lib/venues/venue-validation.test.ts`, `src/lib/venues/berlin-clock.test.ts`, `e2e/f-36-halle-anbieten.spec.ts` |
| AK4 | Unit, Integration | `F-36 AK4: Nora ändert ihre Demohalle, Sam darf sie nicht bearbeiten`, Übersetzung `NOT_VENUE_OPERATOR` | `local-venue-repository.test.ts`, `supabase-venue-repository.test.ts`, `tests/integration/local-venue-flow.int.test.ts` |
| AK5 | Unit, E2E | `F-36 AK5: Bereich "Hallen" in Entdecken …`, Anzeigetexte | `src/lib/venues/venue-presentation.test.ts`, `e2e/f-36-halle-anbieten.spec.ts` |

Hinweis tester: AK5 wird statt mit einem Komponententest per E2E geprüft (Liste, Marker und Navigation hängen an Seite und Karte).

## Änderungen
