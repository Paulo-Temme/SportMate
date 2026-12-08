# F-52: Treffpunkt über PLZ und Ort suchen, Straße optional

Epic: E-4 Treffen organisieren · Priorität: mittel (Should) · Größe: M
Art: neu · Issue: #4
Status: freigegeben am 07.12.2026 von Renat Schentler (Sammelfreigabe `/aenderung`; gilt auch für ADR-0014)
Nachtrag 08.12.2026 (Orchestrator): Nach Lesen der Nutzungsregeln von Nominatim (Quelle in ADR-0014) ergänzt: AK7 um den
Zwischenspeicher für gleiche Anfragen, neues AK9 (Quellenangabe, Abschalten per Einstellung). Inhalt sonst unverändert.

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
| AK1–AK9 | | vom tester eintragen | |

## Änderungen
-
