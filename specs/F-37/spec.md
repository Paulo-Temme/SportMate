# F-37: Hallen mit Standort auf Karte und Liste – Details aufklappen statt neue Seite

Epic: E-7 Hallen finden und anfragen, Teilziel 7.1 · Priorität: mittel (Should) · Größe: M
Art: ändern (07.12.2026; vorher: neu, aus dem Hallenpilot zugeordnet) · Issue: #2
Status: freigegeben am 07.12.2026 von Renat Schentler (Sammelfreigabe `/aenderung`, Änderung AK2 → AK2a–AK2h; Fassung 2 von AK2a/AK2d ebenfalls am 07.12.2026 freigegeben). AK1, AK3–AK6 wie beim ID-Abgleich (ADR-0013), Freigabe im Teamcall offen.

## Änderung oder Entfernung
- Anlass: Wunsch des Teams (Renat, 07.12.2026): Eine Halle soll sich in der Liste aufklappen, statt eine neue Seite zu öffnen.
- Bisherige AKs → neue AKs:
  - AK2 alt: „Gegeben die Karte mit „Halle Demo Nord“. Wenn ihre Markierung oder ihr Listeneintrag gewählt wird, dann öffnen sich die Hallendetails (F-39).“
  - AK2 neu: ersetzt durch AK2a–AK2h (unten). AK1, AK3–AK6 bleiben unverändert.
- Wegfallende Tests: der Teil „Klick öffnet die Halle“ in `e2e/f-43-halle-pflegen.spec.ts`, Test „F-37 AK1 und F-37 AK2: Bereich "Hallen" in Entdecken zeigt Liste und Hallen-Marker, Klick öffnet die Halle“ – nur dieser Teil wird an AK2a angepasst; die Prüfung von Liste und Markern (AK1) bleibt.
- Fassung 2 (07.12.2026), wegfallend: Test „F-37 AK2d: "Freie Zeiten ansehen" zeigt Frei und Belegt ohne Namen und den Hinweis zur Verfügbarkeit“ in `e2e/f-37-hallen-aufklappen.spec.ts` (AK2d entfällt). Angepasst: AK2a (ersetzt durch drei Tests), AK2e (ohne Klick auf „Freie Zeiten ansehen“), AK1-Test in `e2e/f-43-halle-pflegen.spec.ts` (Preis „25 € / Std.“, keine Sportarten).
- Ebenfalls angepasst (nur Locator): `e2e/f-43-halle-pflegen.spec.ts`, Test „F-43 AK7: angelegte Halle steht unter 'Deine Hallen' und in Entdecken unter 'Hallen'“ – die Halle wird in Entdecken als Schaltfläche (statt Link) gesucht; geprüft wird weiter, dass sie dort steht.
- Geänderter Code: `src/components/venues/venue-result-list.tsx` (Eintrag ist kein Link mehr), `src/components/discover/discover-screen.tsx` (Klick auf Hallen-Marker), Wiederverwendung von `src/components/venues/occupancy-calendar.tsx`.
- Betroffene Doku und Diagramme: `docs/backlog.md` (F-37), `docs/requirements/use-cases.md` (Use Case 7.1), `docs/diagramme/design-29-halle-finden.md`, `abgabe/requirements.md`, `abgabe/design.md`, `abgabe/testing.md`.


## Story
Als Gruppenverantwortliche möchte ich Sporthallen mit Standort auf einer Karte und in einer Liste sehen, damit ich weiß, wo
meine Gruppe spielen kann.

## Herkunft
Quelle: FB-39, SM-R15; Teamentscheidung vom 06.12.2026 (Renat), Bestätigung im Teamcall offen. Hallen und Betreiber sind
gekennzeichnete Testdaten, solange kein realer Betreiber zugesagt hat (FB-28).
Stakeholder: Gruppenverantwortliche.
Begründung: Ohne Überblick über Hallen gibt es keine Anfrage.

## Szenario
Lea öffnet Entdecken und wählt den Bereich „Hallen“. Die Karte zeigt die Testhallen als eigene Marker-Art, die Liste dieselben
Hallen mit Name, Adresse und hervorgehobenem Richtpreis („25 € / Std.“). Ein Klick klappt die Halle in der Liste auf und zeigt sofort die Belegung der nächsten 7 Tage, darunter Personen und Betreiberin. Ein Klick neben die Liste schließt alles.

## Akzeptanzkriterien (funktional)
Je AK steht, was die Umsetzung erfüllt und mit welchen Werten getestet wird.
- AK1 (Unit + E2E): Gegeben die Testhallen „Halle Demo Nord“, „Halle Demo Mitte“ und „Halle Demo Süd“. Wenn „Hallen“ geöffnet wird, dann zeigt die Karte drei Markierungen und die Liste drei Einträge mit Name, Stadtteil und Richtpreis („ab 25 € pro Stunde“), ohne Sportarten (Fassung 2 vom 07.12.2026: Sportarten entfernt). Umsetzung: teilweise; Bereich „Hallen“ in Entdecken mit Hallen-Markern (`data-testid="map-venue"`) und Liste; zwei Testhallen („Halle Demo (Testdaten)“, „Sporthalle Nord (Testdaten)“), Eintrag mit Adresse statt Stadtteil, Preis seit Fassung 2 als „25 € / Std.“.
- AK2 (entfällt seit 07.12.2026, ersetzt durch AK2a–AK2h): Gegeben die Karte mit einer Halle. Wenn ihre Markierung oder ihr Listeneintrag gewählt wird, dann öffnen sich die Hallendetails (F-39).
- AK2a (E2E) (Fassung 2, 07.12.2026): Gegeben die Liste der Hallen, keine ist offen. Dann zeigt jede Zeile nur Hallenname, Adresse (Straße, PLZ, Ort) und den Richtpreis hervorgehoben („25 € / Std.“), keine Sportarten. Wenn „Sporthalle Nord (Testdaten)“ angeklickt wird, dann klappt die Zeile auf und zeigt sofort den Belegungskalender (F-49), darunter „bis <Kapazität> Personen“ und „Betrieben von <Name der Betreiberin>“; keine Liste der Öffnungszeiten; die Seite bleibt `/entdecken`.
- AK2b (E2E): Gegeben „Sporthalle Nord (Testdaten)“ ist offen. Wenn dieselbe Zeile erneut angeklickt wird, dann ist sie wieder zugeklappt (`aria-expanded="false"`) und die Details sind nicht mehr sichtbar.
- AK2c (Unit + E2E): Gegeben „Sporthalle Nord (Testdaten)“ ist offen. Wenn „Halle Demo (Testdaten)“ angeklickt wird, dann ist „Sporthalle Nord (Testdaten)“ zugeklappt und „Halle Demo (Testdaten)“ bleibt zu. Wenn „Halle Demo (Testdaten)“ danach noch einmal angeklickt wird, dann klappt sie auf.
- AK2d (entfällt seit Fassung 2, 07.12.2026): ~~Knopf „Freie Zeiten ansehen“~~ – der Kalender erscheint beim Aufklappen sofort (AK2a). Der Hinweis „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“ steht beim Kalender.
- AK2e (E2E): Gegeben eine offene Halle mit offenem Kalender. Wenn außerhalb der Hallenliste geklickt wird (z. B. auf die Karte oder die Kopfzeile), dann sind Zeile und Kalender zugeklappt. Klicks innerhalb der offenen Zeile (Details, Kalender, Blättern) schließen nichts.
- AK2f (E2E): Gegeben die Karte zeigt die Hallen-Marker. Wenn ein Hallen-Marker angeklickt wird, dann verhält sich das wie ein Klick auf die zugehörige Zeile (AK2a–AK2c) und die Zeile wird in den sichtbaren Bereich gescrollt.
- AK2g (E2E): Gegeben eine offene Halle. Dann steht in der Zeile der Link „Halle anfragen“, der zur Seite `/hallen/<id>` mit dem Anfrageformular führt.
- AK2h (E2E, Tastatur): Gegeben die Liste. Wenn eine Zeile mit Tab erreicht und Enter gedrückt wird, dann klappt sie auf; Escape klappt die offene Zeile zu.
- AK3 (offen): Gegeben Testdaten. Wenn die Seite angezeigt wird, dann tragen Seite und jede Halle den Hinweis „Testdaten – keine echte Halle“. Umsetzung: teilweise; „(Testdaten)“ im Namen jeder Testhalle, „Anfragen statt buchen · Testdaten“ über der Liste, Schild „Testdaten“ auf der Hallenseite; wörtlicher Hinweis fehlt, kein Test.
- AK4 (offen): Gegeben die Kartenkacheln laden nicht. Wenn die Seite angezeigt wird, dann bleibt die Liste bedienbar und die Karte zeigt „Karte nicht verfügbar“ (wie F-08 AK3). Umsetzung: dieselbe Offline-Karte wie für Treffen; für den Bereich „Hallen“ kein eigener Test.
- AK5 (offen): Gegeben keine Halle ist eingetragen. Wenn „Hallen“ geöffnet wird, dann erscheint „Noch keine Hallen eingetragen“. Umsetzung: Text vorhanden (`venue-result-list.tsx`), kein Test.
- AK6 (offen): Gegeben Bildschirmbreite 360 px. Wenn Karte und Liste angezeigt werden, dann gibt es kein horizontales Scrollen (NFR-3). Umsetzung: kein eigener Test für den Bereich „Hallen“.

## Qualitätsanforderungen
- Q1 Bedienbarkeit: Zeilen sind Schaltflächen mit `aria-expanded` und `aria-controls`; Trefferfläche ≥ 44 px (docs/design.md).
- Q2 Bewegung: Aufklappen 150–350 ms, mit `prefers-reduced-motion` ohne Animation.
- Q3 360 px Breite ohne horizontales Scrollen auch mit offenem Kalender (NFR-3).


## Randbedingungen
- Hallen kommen aus `VenueRepository.listVenues()` (Demo-Modus lokal, Supabase-Modus Tabelle `venues`, Migration `0003`).

## Nicht enthalten
- Filter nach Sportart und Zeit (F-38).

## Entwurf
Änderung 07.12.2026:
Betroffene Bausteine: Oberfläche Entdecken (`discover-screen`, `venue-result-list`), Kalender `occupancy-calendar` (Wiederverwendung,
ggf. kompakte Variante), Kernlogik: neue reine Funktion für den Klappzustand, damit AK2c als Unit-Test prüfbar ist.
Neue oder geänderte Dateien: `src/lib/venues/venue-list-expansion.ts` (+ Test), `src/components/venues/venue-result-list.tsx`,
`src/components/venues/venue-result-list.module.css`, `src/components/discover/discover-screen.tsx`, ggf. `occupancy-calendar.tsx`.
Öffentliche Funktionen: `toggleVenueRow(openId: string | null, clickedId: string): string | null` – gleiche Halle → `null`,
eine andere offen → `null`, keine offen → `clickedId`. Fehlerfälle: keine.
Änderungen am Datenmodell: keine.
Architektur (architect, lesend): keine Änderung.


Vorher vorhanden:
Vorhanden: `src/components/discover/discover-area-tabs.tsx`, `discover-screen.tsx` (Hallen-Marker), `src/components/venues/venue-result-list.tsx`,
`src/lib/venues/venue-presentation.ts` (`describeHourlyPrice`), Marker-Art `venue` in `src/components/map/map-marker-item.ts`.

## Oberfläche
Änderung 07.12.2026: Zustände: lädt (Skelett), Fehler, leer („Noch keine Hallen eingetragen.“), Zeile zu, Zeile offen, Kalender offen, Kalender lädt/Fehler
(vorhandene Zustände aus `occupancy-calendar`). Bedienung mit Tastatur (AK2h).

Bisher: Entdecken: Umschalter „Treffen | Hallen“; im Bereich „Hallen“ Liste und eckige Hallen-Marker. Zustände: lädt (Skelett), Fehler, leer.

## Offene Fragen
- Testdaten an die AKs anpassen (drei Hallen mit Stadtteil) oder AKs an die Umsetzung? (Team)

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M2 | AK2a–AK2e | Handy, 390 px, Demo-Modus | Entdecken → Hallen → Halle antippen → neben die Liste tippen | Zeile klappt auf, Kalender erscheint sofort, alles schließt sich | offen |
| M1 | AK1 | Supabase-Modus, Migration 0003 und Seed angewendet | Entdecken → „Hallen“ | Testhallen aus der Datenbank in Liste und Karte | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit, E2E | `F-37 AK1: …` (Preistext, Zeitfenster-Text, `listVenues` über Supabase), `F-37 AK1: Bereich "Hallen" in Entdecken zeigt Liste und Hallen-Marker` (angepasst 07.12.2026, Klick-Teil entfällt, jetzt AK2a) | `src/lib/venues/venue-presentation.test.ts`, `src/lib/data/supabase-venue-repository.test.ts`, `e2e/f-43-halle-pflegen.spec.ts` |
| AK2 | – | entfällt (07.12.2026) | – |
| AK2a | E2E | `F-37 AK2a: geschlossene Zeile zeigt nur Name, Straße und Preis "18 € / Std." ohne Sportarten`, `F-37 AK2a: Klick klappt die Zeile auf und zeigt sofort den Belegungskalender, Personen und Betreiberin, keine Öffnungszeiten`, `F-37 AK2a: der Kalender der offenen Zeile zeigt Frei und Belegt ohne Namen (Sicht für Gruppen, F-49)` | `e2e/f-37-hallen-aufklappen.spec.ts` |
| AK2a | Unit | `F-37 AK2a: klappt die angeklickte Zeile auf, wenn keine offen ist` | `src/lib/venues/venue-list-expansion.test.ts` |
| AK2b | E2E | `F-37 AK2b: erneuter Klick auf dieselbe Zeile klappt sie wieder zu` | `e2e/f-37-hallen-aufklappen.spec.ts` |
| AK2b | Unit | `F-37 AK2b: klappt dieselbe Zeile beim erneuten Klick zu` | `src/lib/venues/venue-list-expansion.test.ts` |
| AK2c | Unit | `F-37 AK2c: klappt die offene Zeile zu, wenn eine andere angeklickt wird (die andere bleibt zu)`, `F-37 AK2c: klappt die andere Zeile beim nächsten Klick auf, Reihenfolge Nord, Demo, Demo`, `F-37 AK2c: behandelt Kennungen unterscheidbar nach Groß- und Kleinschreibung` | `src/lib/venues/venue-list-expansion.test.ts` |
| AK2c | E2E | `F-37 AK2c: Klick auf eine andere Halle schließt die offene, erst der nächste Klick öffnet die andere` | `e2e/f-37-hallen-aufklappen.spec.ts` |
| AK2d | – | entfällt seit Fassung 2 (07.12.2026); Test `F-37 AK2d: "Freie Zeiten ansehen" zeigt Frei und Belegt ohne Namen und den Hinweis zur Verfügbarkeit` gelöscht, Hinweis und Kalender in AK2a geprüft | – |
| AK2e | E2E | `F-37 AK2e: Klick auf die Kopfzeile schließt Zeile und Kalender, Klicks in der Zeile schließen nichts`, `F-37 AK2e: Klick auf die Karte (Zentrieren-Knopf) schließt die offene Zeile` | `e2e/f-37-hallen-aufklappen.spec.ts` |
| AK2f | E2E | `F-37 AK2f: Klick auf den Hallen-Marker klappt die Zeile auf, scrollt sie ins Bild und schließt sie beim zweiten Klick`, `F-37 AK2f: Klick auf den Marker einer anderen Halle schließt die offene Zeile (wie AK2c)` | `e2e/f-37-hallen-aufklappen.spec.ts` |
| AK2g | E2E | `F-37 AK2g: in der offenen Zeile führt "Halle anfragen" zur Hallenseite mit dem Anfrageformular` | `e2e/f-37-hallen-aufklappen.spec.ts` |
| AK2h | E2E (Tastatur) | `F-37 AK2h: Tab erreicht die Zeile, Enter klappt sie auf, Escape klappt sie zu` | `e2e/f-37-hallen-aufklappen.spec.ts` |
| AK3–AK6 | – | kein Test | – |

## Änderungen
- 07.12.2026 (ID-Abgleich, ADR-0013): Spec angelegt; Umsetzung aus der Pilot-Story F-36 (AK5) zugeordnet, Testnamen F-36 AK5 → F-37 AK1/AK2.
- 07.12.2026 (Wunsch des Teams, Renat; Sammelfreigabe `/aenderung`; Issue #2): AK2 durch AK2a–AK2h ersetzt, Hallen klappen in der Liste auf statt eine neue Seite zu öffnen.
- 07.12.2026, Fassung 2 (Wunsch des Teams, Renat; Sammelfreigabe `/aenderung`, Issue #2): Zeile ohne Sportarten, Preis hervorgehoben; Kalender sofort beim Aufklappen; Öffnungszeiten-Liste und Knopf „Freie Zeiten ansehen“ entfallen (AK2a neu, AK2d entfällt). Tests der alten AK2a/AK2d werden angepasst.
- 07.12.2026, Klärung REV-11 (Entscheidung Renat Schentler): Die Zeile zeigt die ganze Adresse (Straße, PLZ, Ort), nicht nur die Straße. AK2a sagt jetzt „Adresse“; Code und Tests bleiben unverändert.
