# F-37: Hallen mit Standort auf Karte und Liste

Epic: E-7 Hallen finden und anfragen, Teilziel 7.1 · Priorität: mittel (Should) · Größe: M
Art: neu · Issue: offen
Status: Entwurf. Story und AKs aus `docs/backlog.md` (Gliederung vom 06.12.2026, Freigabe im Teamcall offen). Diese Spec
ordnet beim ID-Abgleich (07.12.2026, ADR-0013) die bereits gebaute Umsetzung aus dem Hallenpilot (Bereich „Hallen“ in
Entdecken, vorher Teil der Pilot-Story F-36 AK5) den AKs zu. Kein neuer Code.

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
Hallen mit Adresse, Sportarten und Richtpreis. Ein Klick öffnet die Seite der Halle.

## Akzeptanzkriterien (funktional)
Je AK steht, was die Umsetzung erfüllt und mit welchen Werten getestet wird.
- AK1 (Unit + E2E): Gegeben die Testhallen „Halle Demo Nord“, „Halle Demo Mitte“ und „Halle Demo Süd“. Wenn „Hallen“ geöffnet wird, dann zeigt die Karte drei Markierungen und die Liste drei Einträge mit Name, Stadtteil, Sportarten und Richtpreis („ab 25 € pro Stunde“). Umsetzung: teilweise; Bereich „Hallen“ in Entdecken mit Hallen-Markern (`data-testid="map-venue"`) und Liste; zwei Testhallen („Halle Demo (Testdaten)“, „Sporthalle Nord (Testdaten)“), Eintrag mit Adresse statt Stadtteil, Preis als „Richtpreis 25 € pro Stunde“.
- AK2 (E2E): Gegeben die Karte mit einer Halle. Wenn ihre Markierung oder ihr Listeneintrag gewählt wird, dann öffnen sich die Hallendetails (F-39). Umsetzung: erfüllt über den Listeneintrag (`/hallen/<id>`, Name als Überschrift).
- AK3 (offen): Gegeben Testdaten. Wenn die Seite angezeigt wird, dann tragen Seite und jede Halle den Hinweis „Testdaten – keine echte Halle“. Umsetzung: teilweise; „(Testdaten)“ im Namen jeder Testhalle, „Anfragen statt buchen · Testdaten“ über der Liste, Schild „Testdaten“ auf der Hallenseite; wörtlicher Hinweis fehlt, kein Test.
- AK4 (offen): Gegeben die Kartenkacheln laden nicht. Wenn die Seite angezeigt wird, dann bleibt die Liste bedienbar und die Karte zeigt „Karte nicht verfügbar“ (wie F-08 AK3). Umsetzung: dieselbe Offline-Karte wie für Treffen; für den Bereich „Hallen“ kein eigener Test.
- AK5 (offen): Gegeben keine Halle ist eingetragen. Wenn „Hallen“ geöffnet wird, dann erscheint „Noch keine Hallen eingetragen“. Umsetzung: Text vorhanden (`venue-result-list.tsx`), kein Test.
- AK6 (offen): Gegeben Bildschirmbreite 360 px. Wenn Karte und Liste angezeigt werden, dann gibt es kein horizontales Scrollen (NFR-3). Umsetzung: kein eigener Test für den Bereich „Hallen“.

## Qualitätsanforderungen
-

## Randbedingungen
- Hallen kommen aus `VenueRepository.listVenues()` (Demo-Modus lokal, Supabase-Modus Tabelle `venues`, Migration `0003`).

## Nicht enthalten
- Filter nach Sportart und Zeit (F-38).

## Entwurf
Vorhanden: `src/components/discover/discover-area-tabs.tsx`, `discover-screen.tsx` (Hallen-Marker), `src/components/venues/venue-result-list.tsx`,
`src/lib/venues/venue-presentation.ts` (`describeHourlyPrice`), Marker-Art `venue` in `src/components/map/map-marker-item.ts`.

## Oberfläche
Entdecken: Umschalter „Treffen | Hallen“; im Bereich „Hallen“ Liste und eckige Hallen-Marker. Zustände: lädt (Skelett), Fehler, leer.

## Offene Fragen
- Testdaten an die AKs anpassen (drei Hallen mit Stadtteil) oder AKs an die Umsetzung? (Team)

## Manuelle Testfälle
| Nr. | Kriterium | Vorbedingung | Schritte und Eingaben | Erwartetes Ergebnis | Ergebnis (Datum, wer, bestanden?) |
| --- | --- | --- | --- | --- | --- |
| M1 | AK1 | Supabase-Modus, Migration 0003 und Seed angewendet | Entdecken → „Hallen“ | Testhallen aus der Datenbank in Liste und Karte | offen |

## Zuordnung Kriterium → Ebene → Test → Datei
| Kriterium | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK1 | Unit, E2E | `F-37 AK1: …` (Preistext, Zeitfenster-Text, `listVenues` über Supabase), `F-37 AK1 und F-37 AK2: Bereich "Hallen" …` | `src/lib/venues/venue-presentation.test.ts`, `src/lib/data/supabase-venue-repository.test.ts`, `e2e/f-43-halle-pflegen.spec.ts` |
| AK2 | E2E | `F-37 AK1 und F-37 AK2: …` | `e2e/f-43-halle-pflegen.spec.ts` |
| AK3–AK6 | – | kein Test | – |

## Änderungen
- 07.12.2026 (ID-Abgleich, ADR-0013): Spec angelegt; Umsetzung aus der Pilot-Story F-36 (AK5) zugeordnet, Testnamen F-36 AK5 → F-37 AK1/AK2.
