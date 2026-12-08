# F-52: Treffpunkt über PLZ und Ort suchen, Straße optional

Epic: E-4 Treffen organisieren · Priorität: mittel (Should) · Größe: M
Art: neu · Issue: #4
Status: freigegeben am 07.12.2026 von Renat Schentler (Sammelfreigabe `/aenderung`; gilt auch für ADR-0014)
Nachtrag 08.12.2026 (Orchestrator): Nach Lesen der Nutzungsregeln von Nominatim (Quelle in ADR-0014) ergänzt: AK7 um den
Zwischenspeicher für gleiche Anfragen, neues AK9 (Quellenangabe, Abschalten per Einstellung). Inhalt sonst unverändert.
Nachtrag 08.12.2026 (Orchestrator, nach Tests): AK6 wird nur auf Unit- und Komponentenebene geprüft (im Demo-Modus ohne Netz
nicht auslösbar); AK2 nur auf Komponentenebene (Offline-Karte im E2E nicht verschiebbar). Ein Ergebnis „nicht gefunden“ (`null`)
wird wie ein Treffer zwischengespeichert, damit dieselbe Anfrage nicht wiederholt an den Dienst geht (Nutzungsregeln, ADR-0014).

## Story
Als Organisatorin möchte ich beim Erstellen PLZ und Ort (und auf Wunsch die Straße) eingeben, damit die Nadel sofort an die richtige
Stelle springt und ich nur noch fein verschieben muss.

## Herkunft
Quelle: Annahme des Teams (Renat, 07.12.2026); passt zu FB-14 (Ort eingeben statt Standort freigeben) und F-10.
Stakeholder: Organisatorinnen und Organisatoren.
Begründung: Die Karte von Flensburg aus bis zu einem anderen Ort zu verschieben dauert lange.

## Szenario
Lea erstellt ein Treffen in Kiel. In Schritt 2 gibt sie „24103“ und „Kiel“ ein und wählt „Suchen“. Die Karte springt nach Kiel, die
Nadel steht in der Ortsmitte. Sie verschiebt die Karte bis zum Eingang der Halle und geht weiter.

## Akzeptanzkriterien (funktional)
- AK1 (E2E, Dienst gestubbt): Gegeben Schritt 2 mit den Feldern „PLZ“, „Ort“ und „Straße (optional)“. Wenn „24103“ und „Kiel“ eingegeben und „Suchen“ gewählt wird, dann springt die Karte zum gefundenen Punkt und die Nadel steht dort (der gespeicherte Punkt des Entwurfs ist dieser Punkt).
- AK2 (E2E): Gegeben die Karte ist nach einer Suche gesprungen. Wenn die Karte danach verschoben wird, dann gilt wie bisher der Punkt unter der Nadel (F-17).
- AK3 (Unit): Gegeben nur PLZ und Ort, keine Straße. Wenn gesucht wird, dann enthält die Anfrage an den Dienst keine Straße; mit Straße „Holstenstraße 1“ enthält sie die Straße. Die Straße wird nicht mit dem Treffen gespeichert.
- AK4 (Unit, Fehlerfall): Gegeben PLZ und Ort sind beide leer, oder die PLZ hat nicht 5 Ziffern. Wenn „Suchen“ gewählt wird, dann erscheint „Bitte PLZ (5 Ziffern) oder Ort angeben.“ und es geht keine Anfrage hinaus.
- AK5 (Unit + E2E, Fehlerfall): Gegeben der Dienst findet nichts. Dann erscheint „Ort nicht gefunden – prüfe PLZ und Ort.“ und die Karte bleibt, wo sie ist.
- AK6 (Unit + E2E, Fehlerfall): Gegeben der Dienst ist nicht erreichbar (Netzwerkfehler oder Zeitüberschreitung nach 8 s). Dann erscheint „Suche gerade nicht möglich – verschiebe die Karte selbst.“ und der Assistent bleibt bedienbar.
- AK7 (Unit): Gegeben mehrere „Suchen“ kurz hintereinander. Dann geht höchstens eine Anfrage pro Sekunde an den Dienst (Nutzungsregeln Nominatim), gesucht wird nur auf Knopfdruck oder Enter, nie beim Tippen. Eine schon gestellte gleiche Anfrage (gleiche PLZ, Ort, Straße nach Entfernen der Rand-Leerzeichen) wird aus dem Zwischenspeicher beantwortet und geht nicht erneut hinaus (Nachtrag 08.12.2026).
- AK8 (E2E, Demo-Modus): Gegeben der Demo-Modus ohne Netz. Dann ist die Suche über eine feste Beispielliste möglich (z. B. „24937 Flensburg“, „24103 Kiel“), andere Eingaben ergeben AK5.
- AK9 (Unit, Nachtrag 08.12.2026): Neben „Suchen“ steht die Quellenangabe „Suche: © OpenStreetMap-Mitwirkende“. Ist die Einstellung
  `NEXT_PUBLIC_PLACE_SEARCH` auf `off` gesetzt, wählt `data-services` eine Umsetzung, die nie eine Anfrage sendet und immer
  `PlaceSearchUnavailable` wirft (Ergebnis wie AK6).

## Qualitätsanforderungen
- Q1 Datenschutz: An den Dienst gehen nur PLZ, Ort und Straße, keine Konto- oder Treffendaten; im Datenschutzhinweis nennen (F-45, falls vorhanden).
- Q2 Bedienbarkeit: Felder mit sichtbaren Labels, „Suchen“ ≥ 44 px, Fehler mit `role="alert"`.

## Randbedingungen
- Suche auf Deutschland begrenzt (`countrycodes=de`), Sprache Deutsch.
- Externer Dienst laut ADR-0014; im Test und im Demo-Modus nie echte Anfragen.
- Parameter an Nominatim: `format=json`, `limit=1`, `countrycodes=de`, `accept-language=de`, `postalcode`, `city`, optional `street`.

## Nicht enthalten
- Vorschläge beim Tippen (Autovervollständigung), Speichern der Adresse am Treffen, Ortssuche in Entdecken (bleibt F-10).

## Entwurf
Betroffene Bausteine: neuer Baustein „Ortssuche“ im Datenzugriff (`src/lib/geocoding/`) hinter einer Schnittstelle `PlaceSearch`
(Nominatim-Umsetzung und Demo-Umsetzung), Kernlogik für Prüfung und Anfrage, Oberfläche Schritt 2 (`step-place-time`, `location-picker`).
Neue oder geänderte Dateien: `src/lib/geocoding/place-search.ts` (Schnittstelle, Prüfung, Drossel), `nominatim-place-search.ts`,
`demo-place-search.ts` (+ Tests), `src/components/create-event/place-search-fields.tsx`, `location-picker.tsx` / `location-picker-map.tsx`
(Punkt von außen setzen), `data-services` (Auswahl Demo/echt).
Öffentliche Funktionen: `validatePlaceQuery(query): PlaceQueryError | null`; `PlaceSearch.findPlace(query): Promise<GeoPoint | null>`,
wirft `PlaceSearchUnavailable` bei Netzwerkfehler oder Zeitüberschreitung.
Änderungen am Datenmodell: keine.
Architektur (architect, lesend): **Architektur/ADR nötig** – neue externe Abhängigkeit (Nominatim, OpenStreetMap), neuer Baustein
Ortssuche, Verteilungssicht und Komponentendiagramm nachziehen; ADR-0014 „Ortssuche über Nominatim“ mit Alternativen (Photon,
kommerzielle Dienste mit Schlüssel, eigene PLZ-Liste) und Quellen (Nutzungsregeln Nominatim).

## Oberfläche
Über der Karte: Zeile „PLZ“ (schmal) + „Ort“, darunter „Straße (optional)“ und „Suchen“. Zustände: leer, sucht (Knopf zeigt „Sucht …“),
gefunden (Karte springt, Nadel hüpft), nicht gefunden, Dienst nicht erreichbar.

## Offene Fragen
- keine

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK1 | Live-App mit Netz | „24103“, „Kiel“, Suchen | Karte springt nach Kiel | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | E2E | `F-52 AK1: "24103" und "Kiel" lassen die Karte nach Kiel springen …`, `… Enter im Feld "Ort" …`, `… Treffer bleibt beim Weitergehen …`, `F-52 AK1 (Q2): "Suchen" ist mindestens 44 px hoch …` | `e2e/f-52-ortssuche.spec.ts` |
| AK1 | Komponente | `F-52 AK1`: Felder und Labels, Klick meldet Punkt, Zustand „Sucht …“; `data-latitude`/`data-longitude`; Kartenmittelpunkt springt zum neuen Startpunkt | `src/components/create-event/place-search-fields.test.tsx`, `src/components/map/location-picker.test.tsx`, `src/components/map/location-picker-map.test.tsx` |
| AK2 | Komponente (E2E nicht möglich, siehe Festlegungen) | `F-52 AK2: nach dem Sprung meldet Verschieben der Karte den neuen Mittelpunkt (F-17 bleibt)` | `src/components/map/location-picker-map.test.tsx` |
| AK3 | Unit | `F-52 AK3: …` (genaue Parameter, `street` nur wenn nicht leer, Kodierung, Basis-URL, URL an fetch) | `src/lib/geocoding/nominatim-place-search.test.ts` |
| AK3 | Komponente | `F-52 AK3: die eingegebene Straße geht in die Anfrage` | `src/components/create-event/place-search-fields.test.tsx` |
| AK4 | Unit | `F-52 AK4: …` (beide leer, PLZ „2410“, „24a03“, „241033“, nur Ort, nur PLZ, Rand-Leerzeichen) | `src/lib/geocoding/place-search.test.ts` |
| AK4 | Komponente, E2E | `F-52 AK4: sind PLZ und Ort leer …` (keine Anfrage, `role="alert"`); E2E `F-52 AK4: leere Felder …` | `src/components/create-event/place-search-fields.test.tsx`, `e2e/f-52-ortssuche.spec.ts` |
| AK5 | Unit | `F-52 AK5: ein leeres Ergebnis ergibt null`; Demo `F-52 AK5/AK8: …` | `src/lib/geocoding/nominatim-place-search.test.ts`, `src/lib/geocoding/demo-place-search.test.ts` |
| AK5 | Komponente, E2E | `F-52 AK5: findet der Dienst nichts …`; E2E `F-52 AK5: "99999" und "Nirgendwo" …` | `src/components/create-event/place-search-fields.test.tsx`, `e2e/f-52-ortssuche.spec.ts` |
| AK6 | Unit | `F-52 AK6: …` (Netzwerkfehler, Status 429/500/503, kein JSON, Meldungstext, Zeitüberschreitung 50 ms mit und ohne Abbruchsignal, Standard 8000 ms, rechtzeitige Antwort bleibt) | `src/lib/geocoding/nominatim-place-search.test.ts` |
| AK6 | Komponente | `F-52 AK6: ist der Dienst nicht erreichbar …` (Meldung, Felder bleiben bedienbar) | `src/components/create-event/place-search-fields.test.tsx` |
| AK7 | Unit | `F-52 AK7: …` (erste Anfrage ohne Warten, Abstand ≥ 1000 ms, Restwartezeit 600 ms, einstellbar, gleichzeitige Anfragen, Zwischenspeicher inkl. Trim, andere Straße, Fehler nicht gespeichert) | `src/lib/geocoding/place-search.test.ts` |
| AK7 | Komponente | `F-52 AK7: beim Tippen geht keine Anfrage hinaus`; Formular/Enter; kein zweiter Klick während der Suche | `src/components/create-event/place-search-fields.test.tsx` |
| AK8 | Unit, Integration der Dienste | `F-52 AK8: …` (Flensburg, Kiel, nur Ort, nur PLZ, Straße egal, unbekannt → null); Auswahl im lokalen Modus | `src/lib/geocoding/demo-place-search.test.ts`, `src/lib/data/data-services.test.ts` |
| AK8 | E2E | `F-52 AK8: "24937" und "Flensburg" …`, `… erst Kiel, dann Flensburg …`; jede Anfrage an Nominatim wird abgefangen und gezählt (muss 0 sein) | `e2e/f-52-ortssuche.spec.ts` |
| AK9 | Unit | `F-52 AK9: wirft immer PlaceSearchUnavailable …`; `selectPlaceSearch("off")` und `buildDataServices(..., 'off')` senden nie eine Anfrage (`fetch` gestubbt) | `src/lib/geocoding/unavailable-place-search.test.ts`, `src/lib/data/data-services.test.ts` |
| AK9 | Komponente, E2E | `F-52 AK9: neben "Suchen" steht die Quellenangabe …`; E2E `F-52 AK1 (Q2) … Quelle …` | `src/components/create-event/place-search-fields.test.tsx`, `e2e/f-52-ortssuche.spec.ts` |
| Q2 | E2E, Komponente | Höhe von „Suchen“ ≥ 44 px (E2E, `boundingBox`), Labels, `role="alert"` | `e2e/f-52-ortssuche.spec.ts`, `src/components/create-event/place-search-fields.test.tsx` |
| AK1, AK5, AK6, AK7, AK4, AK9 (Nachbesserung 08.12.2026) | Unit, Komponente | REV-01: `F-52 AK1 (REV-01)`, `F-52 AK5 (REV-01)` (Ergebnis nach Aushängen verworfen); SEC-02/REV-05: `F-52 AK6 (SEC-02/REV-05)` (12 ungültige Antworten) und `F-52 AK1 (SEC-02)` (Grenzwerte ±90/±180 gelten); SEC-03: `F-52 AK6 (SEC-03)`; SEC-06/REV-07: `F-52 AK3 (SEC-06/REV-07)`; SEC-04: `F-52 AK4 (SEC-04)`; SEC-05: `F-52 AK9 (SEC-05)` (`OFF`, `Off`, ` off `, `selectPlaceSearch` und `buildDataServices` in beiden Modi); REV-04: `F-52 AK1 (REV-04)` (`role="search"`, Name „Ort suchen“), `F-52 AK7 (REV-04)` (`aria-disabled` statt `disabled`, Fokus bleibt) | `src/lib/geocoding/nominatim-place-search.test.ts`, `src/lib/data/data-services.test.ts`, `src/components/create-event/place-search-fields.test.tsx` |

**Festlegungen tester (08.12.2026)**

- Prüfung ungültiger Anfragen (AK4) liegt in der Oberfläche (`PlaceSearchFields` ruft `validatePlaceQuery` vor `findPlace` auf), nicht in der Drossel. Die Drossel leitet jede Anfrage unverändert (außer getrimmt) an `inner` weiter und prüft nicht.
- Drossel: Die erste Anfrage wartet nicht; jede weitere beginnt frühestens `minIntervalMs` (Standard 1000) nach dem Beginn der vorigen Anfrage an `inner`, auch bei gleichzeitigem Start; `wait` bekommt die Restzeit. Zwischenspeicher gilt für gleiche, getrimmte Anfragen; Zwischenspeicher-Treffer warten nicht; Fehler (`PlaceSearchUnavailable`) werden nicht zwischengespeichert. An `inner` gehen die Felder ohne Rand-Leerzeichen. `null` („nicht gefunden“) wird wie ein Treffer zwischengespeichert (Entscheidung Orchestrator, 08.12.2026; Test `F-52 AK7: "nicht gefunden" (null) wird wie ein Treffer zwischengespeichert …`).
- `buildNominatimUrl`: `street` entfällt auch bei Straße aus Leerzeichen; Werte werden als Query-Parameter kodiert. `findPlace` verwirft nach `timeoutMs` auch dann, wenn `fetch` das Abbruchsignal ignoriert (Wettlauf mit Zeitgeber, Standard 8000 ms); ungültiges JSON und Nicht-2xx-Status ergeben `PlaceSearchUnavailable`.
- Oberfläche: Die Felder liegen in einem `<form>`, „Suchen“ ist `type="submit"` (Enter löst die Suche aus); während der Suche heißt der Knopf „Sucht …“ und löst keine zweite Anfrage aus; eine neue Suche entfernt die alte Meldung; Meldungen stehen als `role="alert"`.
- Kennzeichnung des Punkts: `LocationPicker` setzt am Element `role="group"` (Name „Treffpunkt auf der Karte“) die Attribute `data-latitude` und `data-longitude` mit dem aktuellen `value` (Zahl als Text, ohne Rundung durch die Oberfläche). Da `value` der Punkt des Entwurfs ist, weist das den gespeicherten Punkt nach (AK1), auch mit der Offline-Karte der E2E-Läufe.
- Kartensprung: `LocationPickerMap` bringt den Kartenmittelpunkt zum neuen `initial`, wenn sich dieses ändert (ohne neue Karte zu erzeugen); die Art (`jumpTo`, `setCenter`, `flyTo`, `easeTo`) ist frei. Verschieben danach meldet wie in F-17 über `onChange` den auf 6 Stellen gerundeten Mittelpunkt.
- AK2 nur Komponente: Die Offline-Karte der E2E-Läufe ist nicht verschiebbar (WebGL und Netz fehlen), deshalb prüft `location-picker-map.test.tsx` mit Ersatzkarte Sprung und Verschieben.
- AK6 nur Unit + Komponente: Im Demo-Modus ohne Netz gibt es keinen Weg, „Dienst nicht erreichbar“ auszulösen (die Demo-Suche wirft nie). Die Spezifikation „Unit + E2E“ wird dadurch auf Unit + Komponente verengt.
- E2E sichert ab, dass im Demo-Modus nie eine Anfrage an `nominatim.openstreetmap.org` geht (`page.route` fängt ab und zählt, erwartet 0).
- Q2 „Suchen“ ≥ 44 px wird im E2E über `boundingBox` geprüft; CSS-Module sind in jsdom nicht ausgewertet.

## Änderungen

- 08.12.2026 (Orchestrator, nach Review und Sicherheitsreview): Festlegungen für die Nachbesserung.
  - REV-01: Ein Suchergebnis, das erst nach Verlassen von Schritt 2 ankommt, wird verworfen (kein `onPlaceFound`, keine Meldung).
  - SEC-02/REV-05: Ein Treffer gilt nur, wenn `lat` und `lon` Text sind, sich in endliche Zahlen wandeln lassen und im Bereich ±90 bzw. ±180 liegen; sonst `PlaceSearchUnavailable`.
  - SEC-03: `fetch` an Nominatim mit `credentials: 'omit'` und `referrerPolicy: 'strict-origin-when-cross-origin'`.
  - SEC-06/REV-07: Leere `postalcode` und `city` werden nicht gesendet (wie `street`).
  - SEC-04: Eingabegrenzen PLZ 5, Ort 100, Straße 100 Zeichen (`maxLength`).
  - SEC-05: `NEXT_PUBLIC_PLACE_SEARCH` schaltet bei `off` unabhängig von Groß- und Kleinschreibung und Rand-Leerzeichen ab.
  - REV-04: Das Suchformular hat `role="search"` und die Beschriftung „Ort suchen“; „Suchen“ wird während der Suche mit `aria-disabled` statt `disabled` gesperrt (Fokus bleibt).
  - REV-02: Die Suche steht über der Hallenauswahl, nicht direkt über der Karte (getrennte Formulare, siehe Protokoll); bewusst so belassen.
  - REV-03, REV-06, REV-08, SEC-07, SEC-08: bewusst nicht in dieser Story; SEC-01 (Datenschutzerklärung) als technische Schuld bis F-45.

**Festlegungen tester zu Review und Sicherheitsprüfung (08.12.2026):** Die Fälle `lat`/`lon` als Zahl statt Text, `null`, `true` und außerhalb ±90/±180 ergeben `PlaceSearchUnavailable`; die Grenzwerte selbst gelten. `fetch` bekommt `signal`, `credentials: 'omit'` und `referrerPolicy: 'strict-origin-when-cross-origin'`. Ein Test prüft, dass „Suchen“ während der Suche `aria-disabled="true"` trägt und nicht `disabled` ist. Die Feldgrenzen werden als `maxLength` 5/100/100 geprüft; `validatePlaceQuery` bleibt unverändert (keine Längenprüfung gefordert).
