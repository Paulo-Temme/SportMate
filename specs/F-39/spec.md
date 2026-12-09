# F-39: Hallendetails mit Ausstattung, Richtpreis und Mindestpreis

Epic: E-7 Halle finden und anfragen, Teilziel 7.2 · Priorität: Should · Größe: S → M (Fassung 2)
Art: ändern · Issue: #9 · Fassung 2 (kompakte Anfrageseite mit Kartenausschnitt): Inhalt gewünscht von Renat Schentler
(07.12.2026, Issue #9); Wortlaut AK6–AK11 vom Orchestrator im Auftrag festgelegt am 08.12.2026 (Renat arbeitet vom Handy
und hat Detailentscheidungen übertragen).
Status: freigegeben am 08.12.2026 durch Orchestrator im Auftrag (menschliche Bestätigung offen).
Bis Fassung 2 gab es keine eigene Spec; die Hallenseite `/hallen/[id]` entstand im Hallenpilot (F-36, heute F-42/F-43).

## Story
Als Gruppenverantwortliche möchte ich Ausstattung, Öffnungszeiten, Richtpreis und Mindestpreis einer Halle sehen, damit
ich die Kosten kenne, bevor ich anfrage. Fassung 2: Auf der Seite „Halle anfragen“ sehe ich Ausstattung und Hallenregeln
auf einen Blick und jederzeit, wo die Halle liegt.

## Herkunft
Quelle: DR-5.4.1, SM-R15; FB-27 (Preis vor dem Absenden), FB-39 (Kosten vorher sehen). Fassung 2: Annahme
(Teamwunsch Renat Schentler vom 07.12.2026, Issue #9), nicht durch Feedback belegt; Prüfung im Nutzertest P6/P7.
Stakeholder: Gruppenverantwortliche.
Begründung: Die Seite war lang; Ausstattung stand weit unten, Hallenregeln nur im Formular, der Ort nur als Adresse.

## Szenario
Lea öffnet in Entdecken „Halle Demo (Testdaten)“ und wählt „Halle anfragen“. Oben sieht sie Sportarten, Name, Adresse
und Richtpreis, darunter „Auf einen Blick“: fünf Ausstattungspunkte und zwei Hallenregeln als Liste. Am Rechner steht
rechts ein kleiner Kartenausschnitt mit der Hallennadel, der beim Scrollen zum Formular mitwandert. Auf dem Handy liegt
der Ausschnitt schmal über dem Namen.

## Akzeptanzkriterien (funktional)
AK1–AK5 aus `docs/backlog.md` bleiben unverändert (AK1 und AK4 offen, siehe „Nicht enthalten“). Je AK steht der Testwert.
- AK1–AK5: siehe Backlog; AK2 ist seit F-43 Fassung 2 erfüllt (Abschnitt „Ausstattung“), AK3 und AK5 teilweise.

Fassung 2 (08.12.2026):
- AK6 (Unit): `listHouseRules(text)` zerlegt die Hallenregeln in Listenpunkte: an Zeilenumbrüchen und nach „.“, „!“ oder
  „?“, wenn danach Leerraum und ein Großbuchstabe folgt. Nach „.“ wird nicht getrennt, wenn davor eine Zahl („1.“), ein
  einzelner Buchstabe („z. B.“, „u. a.“) oder eine Abkürzung aus der festen Liste steht: ca, max, min, bzw, ggf, evtl,
  etc, inkl, zzgl, usw, vgl, nr – ohne Rücksicht auf Groß- und Kleinschreibung. Punkte werden getrimmt, leere entfallen.
  (Nachtrag 08.12.2026 nach Review REV-01: vorher trennte auch eine folgende Ziffer, und die Abkürzungen galten nur klein.)
  Testwerte: „Nur Hallenschuhe mit heller Sohle. Halle nach der Nutzung besenrein verlassen. (Testdaten)“ →
  [„Nur Hallenschuhe mit heller Sohle.“, „Halle nach der Nutzung besenrein verlassen. (Testdaten)“];
  „Keine Straßenschuhe\nGetränke nur in Flaschen“ → zwei Punkte; „“ und „   “ → leere Liste;
  „Erst umziehen!  Dann rein?“ → [„Erst umziehen!“, „Dann rein?“]; je ein Punkt: „Bitte ca. 10 min vorher da sein.“,
  „Ca. 10 min vorher da sein.“, „Max. 20 Personen.“, „Schlüssel bei Nr. 5 abholen.“, „Bitte z. B. Hallenschuhe tragen.“,
  „Umkleiden im 1. Obergeschoss.“, „Bälle inkl. Pumpe mitbringen.“
- AK7 (Komponente + E2E): Gegeben Noras Demohalle. Wenn die Hallenseite geöffnet wird, dann folgt direkt auf den Kopf
  (Sportarten, Name, Fakten) der Abschnitt „Auf einen Blick“ (Überschrift h2) mit den Listen „Ausstattung“ (h3, die fünf
  Punkte) und „Hallenregeln“ (h3, die zwei Punkte aus AK6). Reihenfolge der Abschnitte: Kopf, „Auf einen Blick“,
  „Belegung“, „Halle anfragen“. Ist eine Liste leer, steht dort „Keine Angabe“ (geprüft mit einer Halle ohne Ausstattung
  und ohne Regeln). Der Test F-43 AK10 wird angepasst: „Ausstattung“ ist jetzt eine benannte Liste
  (`list`), kein eigener Abschnitt (`region`) mehr.
- AK8 (Komponente + E2E): Gegeben das Anfrageformular. Dann zeigt der Kasten über „Anfrage senden“ die Stornobedingungen
  und den Satz „Die Hallenregeln stehen oben unter „Auf einen Blick“.“ statt der Regeln im Volltext; das Häkchen heißt
  weiter „Hallenregeln und Stornobedingungen gelesen“. Gäste sehen denselben Kasten. Der Test F-34 AK3 wird angepasst: die
  Stornobedingungen und beide Regelpunkte stehen über dem Knopf „Anfrage senden“.
- AK9 (E2E): Gegeben Noras Demohalle. Dann gibt es den Bereich „Lage der Halle“ (Landmark `complementary`) mit genau einer
  Hallennadel (`data-testid="map-venue"`, `data-venue-id` = Kennung der Halle); am Rechner (ab 1024 px) steht darunter die
  Adresse als Text (auf dem Handy steht sie nur in den Fakten, siehe „Oberfläche“; Nachtrag 08.12.2026). Ohne Karte
  (Testmodus, kein WebGL, kein Netz) zeigt der Bereich eine Ersatzfläche „Karte offline“ mit derselben Nadel in der Mitte.
  Der Ausschnitt ist nicht bedienbar (kein Verschieben, kein Zoomen, Mausrad scrollt die Seite).
  Am Rechner hält der Ausschnitt beim Scrollen denselben Abstand nach oben wie der Seiteninhalt (Nachtrag nach REV-03).
- AK10 (E2E, Rechner): Gegeben ein Fenster von 1280 × 800 px. Dann steht „Lage der Halle“ rechts neben der Inhaltsspalte
  (linke Kante rechts von der rechten Kante der Überschrift h1). Wenn bis zur Überschrift „Halle anfragen“ gescrollt
  wird, dann liegt „Lage der Halle“ weiter vollständig im sichtbaren Bereich.
- AK11 (E2E, Handy): Gegeben ein Fenster von 390 × 844 px. Dann liegt „Lage der Halle“ über der Überschrift h1 und ist
  höchstens 180 px hoch. Bei 360 px und 390 px Breite gibt es keine horizontale Scrollleiste.

## Qualitätsanforderungen
- Q1 (Barrierefreiheit): Überschriften in richtiger Reihenfolge (h1 → h2 → h3); die Nadel trägt „Halle <Name>“ als
  zugänglichen Namen; der Kartenausschnitt nimmt keinen Tastaturfokus – auch mit echter Karte: die Kartenfläche ist
  `aria-hidden`, und statt des aufklappbaren Quellen-Knopfs steht die Kartenquelle als Text „Karte: © OpenFreeMap,
  © OpenStreetMap“ im Bereich (Nachtrag 08.12.2026 nach Review REV-02; Komponententest mit echter Kartenfläche nicht
  möglich, Prüfung manuell M1).
- Q2 (Darstellung): kompakter als vorher: Abstände zwischen Abschnitten `--space-5` statt `--space-6`, Fakten ab 600 px in
  zwei Spalten. Farben nur über Tokens (`docs/design.md`).
- Q3 (Leistung): Der Kartencode wird erst im Browser geladen (wie F-08); die Seite bleibt ohne Karte vollständig nutzbar.

## Randbedingungen
- Kein neues Feld im Datenmodell, keine Migration. Kartenstil und Ersatz wie F-08 (`createThemedMap`, `useCanRenderMap`).
- Gleiche Logik einmal: die Hallennadel nutzt `MarkerPillFace` (venue) wie in Entdecken (F-37).

## Nicht enthalten
- Mindestdauer und Mindestpreis (AK1) und „Preis auf Anfrage“ (AK4): brauchen neue Felder in F-43, offen.
- Wegbeschreibung, Vergrößern der Karte, Sprung zur Halle in Entdecken.

## Entwurf
Betroffene Bausteine: Hallenseite `/hallen/[id]`, `PageFrame`, Kartenbausteine (F-08), `venue-presentation`.
- `src/lib/venues/venue-presentation.ts`: neu `listHouseRules(text: string): string[]` (AK6).
- `src/components/app/page-frame.tsx`: neue Option `wide` (Inhaltsbreite bis 1040 px) für die Hallenseite.
- `src/components/venues/venue-detail-view.tsx`: Raster aus Inhaltsspalte und Seitenspalte; Abschnitt „Auf einen Blick“
  (ersetzt den bisherigen Abschnitt „Ausstattung“).
- `src/components/venues/venue-location-map.tsx` (neu): Bereich „Lage der Halle“; wählt Karte oder Ersatz über
  `useCanRenderMap`; `venue-location-canvas.tsx` (neu, nur im Browser geladen) zeichnet MapLibre mit
  `interactive: false`, Zoom 15, Mitte auf der Halle, Nadel über `MarkerPillFace`.
- `src/components/venues/booking-request-form.tsx`: `TermsBox` ohne Regeltext, mit Verweis (AK8).
- CSS: `venues.module.css` (Raster, `position: sticky` ab 1024 px, Handy-Streifen 160 px).
Öffentliche Funktionen: `listHouseRules`, `VenueLocationMap({ venue })`, `PageFrame({ wide })`.
Änderungen am Datenmodell: keine.

## Oberfläche
- Rechner (ab 1024 px): links Inhalt (max. 640 px), rechts Spalte 320 px mit „Lage der Halle“ (Kartenausschnitt 4:3,
  darunter die Adresse), klebt 24 px unter dem oberen Rand.
- Handy und Tablet (unter 1024 px): Kartenausschnitt als Streifen 160 px hoch über dem Namen, Adresse steht in den Fakten.
- Ladezustand: Kartenplatzhalter (F-08); Fehler oder offline: Ersatzfläche „Karte offline“ mit Nadel.

## Zuordnung AK → Test
| AK | Ebene | Test | Datei |
| --- | --- | --- | --- |
| AK6 | Unit | `F-39 AK6: …` (5 Fälle: Demotext, Zeilenumbruch, „ca. 10 min“, leer/Leerraum, „!“ und „?“) | `src/lib/venues/venue-presentation.test.ts` |
| AK7 | Komponente | `F-39 AK7: …` (Listen mit Punkten, Reihenfolge der Abschnitte, „Keine Angabe“) | `src/components/venues/venue-detail-view.test.tsx` |
| AK7 | E2E | `F-39 AK7: „Auf einen Blick“ steht nach dem Kopf …` | `e2e/f-39-anfrageseite.spec.ts` |
| AK8 | Komponente | `F-39 AK8: …` (angemeldet und Gast: Verweis, kein Regeltext) | `src/components/venues/booking-request-form.test.tsx` |
| AK8 | E2E | `F-39 AK8: …` (Gast, angemeldet); `F-34 AK3` angepasst (Regelpunkte einzeln) | `e2e/f-39-anfrageseite.spec.ts`, `e2e/f-33-hallenanfrage.spec.ts` |
| AK9 | Komponente | `F-39 AK9: zeigt „Lage der Halle“ …` (Ersatzfläche, eine Nadel, Adresse) | `src/components/venues/venue-location-map.test.tsx` |
| AK9 | E2E | `F-39 AK9: …` (Nadel, Adresse, „Karte offline“, kein Tastaturfokus) | `e2e/f-39-anfrageseite.spec.ts` |
| AK10 | E2E | `F-39 AK10: …` (1280 × 800, rechts, bleibt beim Scrollen sichtbar) | `e2e/f-39-anfrageseite.spec.ts` |
| AK11 | E2E | `F-39 AK11: … (360 px)` und `(390 px)` | `e2e/f-39-anfrageseite.spec.ts` |
| AK6 (REV-01, REV-07) | Unit | `F-39 AK6 (REV-01): „…“ bleibt ein einziger Punkt` (6 Werte); Name zu „ca.“ korrigiert | `src/lib/venues/venue-presentation.test.ts` |
| Q1/AK9 (REV-02) | Komponente | `F-39 AK9 (REV-02, Q1): die Kartenquelle steht als Text …` | `src/components/venues/venue-location-map.test.tsx` |

Hinweis für den coder: Die Listen „Ausstattung“ und „Hallenregeln“ brauchen einen zugänglichen Namen (`aria-labelledby` auf die h3),
die Nadel `aria-label="Halle <Name>"`. Nicht bedienbar (AK9, Mausrad) ist nur im Browser prüfbar und steht als Fokus-Test im E2E; Mausrad manuell.

## Manuelle Tests
- M1 (Q1, AK9, echte Karte, Rechner 1280 × 800 und Handy 390 × 844): `/hallen/demo-halle` öffnen. Mit Tab durch die Seite
  gehen: kein Fokus im Bereich „Lage der Halle“; Mausrad über dem Ausschnitt scrollt die Seite; die Kartenquelle steht als
  Text; beim Scrollen bis „Halle anfragen“ bleibt der Ausschnitt rechts sichtbar mit gleichem Abstand nach oben.
  Ergebnis 08.12.2026 (Orchestrator, Dev-Server mit echter Karte, 1280 × 800): kein fokussierbares Element im Bereich, die
  MapLibre-Fläche liegt unter `aria-hidden`, die Quelle steht als Text; Abstand nach oben vor und nach dem Scrollen zu
  „Halle anfragen“ 88 px wie der Seiteninhalt. Mausrad nicht von Hand geprüft (Karte mit `interactive: false`
  erzeugt); Handy 375 × 812: Streifen 160 px über dem Namen. Teilweise bestanden, Mausrad offen für einen Menschen.

## Offene Fragen
- Soll der Ausschnitt per Klick zur großen Karte in Entdecken führen? (nach P6 klären)
