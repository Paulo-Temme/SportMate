# Review F-39 (Fassung 2: kompakte Anfrageseite, AK6–AK11)

Datum: 08.12.2026 · Geprüft: `git diff e776af0~1..HEAD` (Commits 0d010af Spec, 3465c2f Schnittstelle, e776af0 Tests rot, 15faddd Umsetzung, 3719f63 Locator nach Spec-Nachtrag) auf Branch `feature/F-39-anfrageseite-kompakt`, Stand `3719f63` · Prüfende Rolle: reviewer (Agent) · Leitfaden: `docs/review-leitfaden.md`
Ergebnis: **Freigabe mit Auflagen** (Agenten-Review; nichts blockierend, 2 × wichtig, 7 × Hinweis; menschliches Review offen). Auflagen: REV-01 und REV-02 vor dem Merge beheben oder per Spec-Nachtrag ausdrücklich zurückstellen.

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK6 | ja, alle 5 Testwerte der Spec (Unit) | teilweise | Ausnahme „Nr.“ aus dem Spec-Nachtrag greift nicht (nur kleingeschrieben); weitere übliche Fälle trennen falsch; nur „ca.“ getestet (REV-01) |
| AK7 | ja (Komponente: Listen, Reihenfolge, „Keine Angabe“; E2E: Listen mit Namen, y-Reihenfolge h1 → h2) | ja | `aria-labelledby` auf die h3 vorhanden |
| AK8 | ja (Komponente angemeldet + Gast; E2E Gast + Lea, Häkchenname unverändert) | ja | |
| AK9 | ja (Komponente + E2E: eine Nadel, `data-venue-id`, Name, Adresse am Rechner, „Karte offline“, kein fokussierbares Element) | ja im Testmodus | Mit echter Karte nimmt der Ausschnitt Fokus (REV-02); E2E prüft nur die Ersatzfläche. Mausrad nur manuell (in Spec vermerkt) |
| AK10 | ja (1280 × 800, x rechts von h1, nach Scrollen vollständig sichtbar) | ja | Sonde: klebt bei `top: 48px`, 24 px unter dem Demo-Hinweis (REV-03) |
| AK11 | ja (360 und 390 px: über h1, ≤ 180 px, keine Scrollleiste) | ja | Streifen 160 px |
| Q1 | teilweise (Überschriften und Nadel per Test; Fokus nur offline) | teilweise | h1 → h2 → h3 stimmt; Nadel `role="img"` mit „Halle <Name>“; online fokussierbare Attribution und englische Landmark „Map“ (REV-02) |
| Q2 | indirekt (Layout-E2E) | ja | `--space-5` zwischen Abschnitten, Fakten ab 600 px zweispaltig; zwei Literale in CSS (REV-05) |
| Q3 | – (Code-Prüfung) | ja | `next/dynamic` mit `ssr: false` und `MapPlaceholder`; Seite ohne Karte vollständig (Testmodus) |

Nicht in der Spec, aber gebaut: keine Funktion. `VenueLocationPin` als eigene Datei (von Karte und Ersatz geteilt, im Sinne von „Gleiche Logik einmal“).
Tests vor Code committet, Feature-ID in allen Commits: ja. Spec → Stub (3465c2f) → Tests rot (e776af0) → Umsetzung (15faddd) → Locator-Anpassung (3719f63). `git diff e776af0 HEAD -- '*.test.*' e2e` zeigt nur die zwei Änderungen aus 3719f63 (REV-08). Keine Co-Author-Zeilen.
Angepasste bestehende Tests: F-34 AK3 (E2E, in e776af0) ist durch AK8 ausdrücklich gedeckt; Absicht „Regeln und Storno stehen vor dem Absenden über dem Knopf“ bleibt, jetzt je Regelpunkt geprüft. F-43 AK10 (`region` → `list`, in 3719f63) ist durch den Nachtrag in AK7 gedeckt; Orakel (drei Punkte in Reihenfolge) unverändert.
Umgangene Regeln: keine (`any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `.only`, `.skip`, `console.log` im Diff nicht vorhanden).

## Stufe 2: Entwurf und Codequalität
Geprüft: E1–E7, C1–C10, U1–U6 (S entfällt, keine Daten- oder Rechteänderung). Abhängigkeitsrichtung stimmt (`src/lib/venues` ohne UI-Import; Komponenten → `lib`, `components/map`). Öffentliche Funktionen (`listHouseRules`, `VenueLocationMap`, `VenueLocationCanvas`, `VenueLocationPin`, `VenueOverview`, `VenueHeader`, `PageFrame`) haben Kommentare mit Zweck, Eingaben, Rückgabe, Fehlerfällen, Feature-ID. Namen nach Standard. Alle neuen Funktionen klein (kognitive Komplexität geschätzt ≤ 4).
MapLibre-Aufräumen in `venue-location-canvas.tsx:23–38`: richtig. Aufbau in `try/catch` (WebGL fehlt → `onUnavailable`), Stilfehler über `createThemedMap` → `onUnavailable`, Callback per Ref (kein Neuaufbau bei neuem Callback), Cleanup entfernt Marker und Karte (damit auch den `load`-Listener), Abhängigkeiten nur Koordinaten. Nadel per `createPortal` in ein einmal erzeugtes `host`-Element; unproblematisch, weil die Datei nur im Browser geladen wird. Fallback: `setFailed(true)` in `venue-location-map.tsx:27` tauscht auf die Ersatzfläche, die Karte wird dabei abgebaut.
`--banner-height` ist nicht auf `:root`, sondern auf `.shell` definiert (`src/components/app/app-shell.module.css:3, 8`: 0 px, im Demo-Modus 24 px); `getComputedStyle(:root)` ist darum leer, am `aside` ergibt die Variable 24 px. Die Rechnung `top: calc(var(--banner-height) + var(--space-6))` liefert 48 px (Sonde, siehe Prüfläufe).
`--space-5` (20 px): passt in das 4er-Raster und zur Benennung (`--space-n` = n × 4 px); die Spec Q2 setzte den Token voraus, `globals.css` und `docs/design.md` sind gleich nachgezogen. Kein anderer Code nutzte `--space-5` vorher, also keine Nebenwirkung.

| ID | Datei:Zeile | Prüfpunkt | Schweregrad | Beschreibung | Empfehlung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REV-01 | `src/lib/venues/venue-presentation.ts:56`, `src/lib/venues/venue-presentation.test.ts:56` | A3, A4, C9 | wichtig | Die Abkürzungsliste prüft nur Kleinschreibung: Das in der Spec genannte „Nr.“ wirkt nicht („Schlüssel bei Nr. 5 abholen.“ → [„Schlüssel bei Nr.“, „5 abholen.“]), ebenso „Max. 20 Personen“ oder „Ca. 10 min“ am Satzanfang. Weitere übliche Formen trennen falsch: „z. B. Hallenschuhe“ → [„…, z.“, „B.“, „Hallenschuhe.“], Ordnungszahlen „im 1. Obergeschoss“ → zwei Punkte. Die Regeln sind freier Text der Betreiber (F-43), solche Eingaben sind wahrscheinlich. Getestet ist nur „ca.“; Mutanten an den übrigen sieben Abkürzungen überleben. Der Regex ist mit Lookbehind und Lookahead in einer Zeile schwer lesbar. | Abkürzungen als benannte Liste (`houseRuleAbbreviations`) führen, daraus den Ausdruck bauen und unabhängig von Groß-/Kleinschreibung vergleichen (z. B. `(?<!\b(?:[Cc]a|[Mm]ax|…|[Nn]r)\.)`); „z. B.“, „d. h.“, „u. a.“ und Zahl + Punkt (`\d\.`) als Nicht-Trennstelle aufnehmen. Spec AK6 (planner) und Tests (tester) um „Nr. 5“, „Max. 20“, „z. B.“, „1. OG“ ergänzen. Alternative: nur an Zeilenumbrüchen trennen und im Formular einen Punkt je Zeile verlangen (einfacher, robuster). | offen |
| REV-02 | `src/components/venues/venue-location-canvas.tsx:27`, `src/components/map/themed-map.ts:54` | U2, U3, U5, A1 | wichtig | Mit echter Karte (Sonde, Dev-Server, 1280 × 800) enthält „Lage der Halle“ einen Tab-Stopp: den Attributionsknopf `<summary aria-label="Toggle attribution">`; aufgeklappt drei Links. Außerdem setzt MapLibre auf das Canvas `role="region" aria-label="Map"`, also eine englisch benannte Landmark im Bereich. Q1 verlangt „nimmt keinen Tastaturfokus“; der E2E-Test prüft nur die Ersatzfläche (Testmodus), der Fall ist ungetestet. | Entscheidung im Spec-Nachtrag: Die Pflicht-Attribution darf fokussierbar bleiben (Q1 entsprechend formulieren), aber Beschriftung deutsch. Canvas im Ausschnitt `aria-hidden="true"` setzen bzw. `role`/`aria-label` entfernen (die Nadel und die Adresse tragen die Information). Alternativ `attributionControl: false` und die Quelle als statischen Text unter der Adresse. Komponenten- oder E2E-Test mit Online-Modus nur, wenn lokal ohne Netz machbar; sonst manueller Testfall. | offen |
| REV-03 | `src/components/venues/venues.module.css:372` | U4, D1 | Hinweis | Der Abstand ist vorhanden, nicht null: Sonde misst vor dem Scrollen `aside.top` = 152 px, danach 48 px; der Demo-Hinweis endet bei 24 px, Abstand also 24 px (Bildschirmfoto in der Scratch-Kopie). Der Eindruck „klebt direkt am Banner“ entsteht, weil die Inhaltsspalte mit `banner-height + 64px` (88 px) beginnt und die Karte beim Scrollen 40 px näher an den Hinweis rückt als der Inhalt je steht. Spec „klebt 24 px unter dem oberen Rand“ ist mehrdeutig (Fensterkante oder Hinweis?). `--safe-top` fehlt in der Rechnung (am Rechner praktisch 0). | Spec präzisieren (Abstand zum Demo-Hinweis bzw. zur Fensterkante) und `top` an den Seitenrand angleichen, z. B. `calc(var(--safe-top) + var(--banner-height) + var(--space-8))`. | offen |
| REV-04 | `src/components/venues/venue-detail-view.tsx:63–65` | E4, C1 | Hinweis | `OverviewList` entscheidet die Klasse der Listenpunkte über den Vergleich `className === styles.equipmentList` (versteckte Kopplung an einen CSS-Namen). `key={item}` erzeugt bei doppeltem Regeltext (freier Text, z. B. zweimal „Bitte beachten.“) doppelte Schlüssel. | Prop `itemClassName` übergeben; Schlüssel aus Index und Text bilden. | offen |
| REV-05 | `src/components/venues/venue-location-map.module.css:35–36`, `src/components/venues/venues.module.css:367` | U4, E6 | Hinweis | `rgba(255, 255, 255, 0.8)` und `margin: 6px` sind Literale statt Tokens und wörtlich aus `src/components/landing/preview-map.module.css:29–31` kopiert. `.venueLayout > aside` koppelt das Layout an das Tag der Kindkomponente. | Attributions-Stil einmal in `components/map` (gemeinsame Klasse oder globale Regel) mit Token; Seitenspalte über eine Klasse statt über `aside` ansprechen. | offen |
| REV-06 | `src/components/venues/venue-location-canvas.tsx:1–61`, `src/components/venues/venue-location-map.tsx:27` | A3, C9 | Hinweis | Rückfall bei Kartenfehler ist umgesetzt, aber ungetestet: `venue-location-canvas.tsx` hat 0 % Abdeckung, der Zweig `failed` in `venue-location-map.tsx` ebenfalls. | Komponententest mit gemocktem `useCanRenderMap` (true) und `createThemedMap`, das wirft bzw. `onUnavailable` ruft → „Karte offline“ erscheint; Cleanup (`remove`) einmal prüfen. | offen |
| REV-07 | `src/lib/venues/venue-presentation.test.ts:56` | C9 | Hinweis | Testname „trennt nicht nach Punkt vor Kleinbuchstaben („ca. 10 min“)“ beschreibt den Grund falsch: nach „ca.“ folgt die Ziffer „10“, die laut Regel trennt; geschützt wird der Fall nur durch die Abkürzungsliste. | Umbenennen in „trennt nicht nach Abkürzungen wie „ca.““ (zusammen mit REV-01). | offen |
| REV-08 | Commit 3719f63: `e2e/f-39-anfrageseite.spec.ts:58–59`, `e2e/f-43-halle-pflegen.spec.ts:102` | A5, D1 | Hinweis | Zwei E2E-Tests wurden nach der Umsetzung angepasst (AK9 Adresse nur ab 1024 px, F-43 AK10 `list` statt `region`). Beides ist durch Spec-Nachträge gedeckt, vom tester committet und lässt das Orakel bestehen. Ursache: Widerspruch in der Spec zwischen AK9 („Adresse als Text“) und „Oberfläche“ (Adresse am Handy nur in den Fakten) sowie fehlender Hinweis auf F-43 AK10 bei „ersetzt den Abschnitt Ausstattung“. Die AK6-Ausnahme stand ebenfalls erst nach der Umsetzung in der Spec. | Akzeptieren. Künftig beim Ersetzen eines Abschnitts die abhängigen Tests anderer Stories schon in der Spec nennen. | akzeptiert |
| REV-09 | `src/components/venues/venue-location-pin.tsx:23` | C8 | Hinweis | `venue.sports[0] ?? 'Volleyball'` setzt eine fachliche Vorgabe in die Oberfläche; laut Validierung (F-43) hat jede Halle mindestens eine Sportart, der Rückfall ist im Normalfall unerreichbar (Zweigabdeckung 50 %). | Rückfall kommentieren oder `MarkerPillFace` für Hallen ohne Sportart-Icon zeichnen lassen. | offen |

## Prüfläufe (08.12.2026, Stand 3719f63)
`source ~/.nvm/nvm.sh && make check`: ESLint 0 Befunde, `tsc --noEmit` 0 Fehler, Vitest 60 Dateien bestanden / 1 übersprungen, **596 Tests bestanden, 2 übersprungen** (Supabase-Integration ohne Zugangsdaten). Exit 0.
Coverage (`vitest run --coverage`, nur `src/lib/venues` und `src/components/venues`, geänderte Dateien, Zeilen/Zweige): `venue-detail-view.tsx` 82,4/72,2, `venue-location-map.tsx` 87,5/50, `venue-location-pin.tsx` 100/50, `venue-location-canvas.tsx` 0/0 (nur im Browser). `venue-presentation.ts` nicht einzeln gemessen; `listHouseRules` hat keinen Zweig, die Abkürzungen sind aber nur mit „ca.“ getestet (REV-01).
Sonde Regex (Node, Kopie des Ausdrucks aus Z. 56): Ergebnisse siehe REV-01.
Sonde Oberfläche (Playwright-Skript gegen den laufenden Dev-Server Port 3000 dieses Ordners, Online-Karte, 1280 × 800; Skript danach gelöscht): `--banner-height` am `aside` = 24px, `top` = 48px; `aside.top` vor dem Scrollen 152 px, nach Scrollen zu „Halle anfragen“ 48 px, Unterkante 315 px (vollständig sichtbar); Demo-Hinweis Unterkante 24 px. Fokussierbar im Bereich: `summary` „Toggle attribution“ (Tab-Stopp nach „Alle Hallen“), drei Attributionslinks, Canvas `tabindex="-1"` mit `role="region" aria-label="Map"`.
Playwright komplett: nicht selbst gelaufen; Lauf des Orchestrators: 244 bestanden, 2 übersprungen.
Nicht geprüft: Mausrad scrollt die Seite über der Karte (manuell laut Spec), Bildschirmleser.

## Bug-Tickets (Entwürfe)
**Hallenregeln werden nach Abkürzungen und Ordnungszahlen falsch getrennt** (zu REV-01)
- Betroffene Story: F-39 (AK6) · Schweregrad: mittel (falsche Anzeige, keine Datenänderung)
- Schritte: Als Betreiber eine Halle mit den Regeln „Schlüssel bei Nr. 5 abholen. Max. 20 Personen. Nur Sportschuhe, z. B. Hallenschuhe.“ speichern; Hallenseite öffnen.
- Erwartet: drei Punkte unter „Hallenregeln“.
- Tatsächlich: sieben Punkte („Schlüssel bei Nr.“, „5 abholen.“, „Max.“, „20 Personen.“, „Nur Sportschuhe, z.“, „B.“, „Hallenschuhe.“).

**Kartenausschnitt „Lage der Halle“ nimmt Tastaturfokus und meldet englische Landmark** (zu REV-02)
- Betroffene Story: F-39 (Q1, AK9) · Schweregrad: niedrig
- Schritte: Hallenseite mit Netz und WebGL öffnen (nicht im Testmodus), auf „Alle Hallen“ fokussieren, Tab drücken; mit Bildschirmleser die Landmarks auflisten.
- Erwartet: Fokus springt in den Inhalt (Spec Q1); keine zusätzliche Landmark im Bereich.
- Tatsächlich: Fokus landet auf „Toggle attribution“ im Kartenausschnitt; Landmark „Map“ (englisch) im Bereich „Lage der Halle“.

## Technische Schulden
- REV-03, REV-04, REV-05, REV-07, REV-09 können aufgeschoben werden (Darstellung und Lesbarkeit, keine Fehlfunktion).
- REV-06: Test für den Kartenrückfall; gilt ebenso für `preview-map-canvas.tsx` (gleiches Muster), gemeinsam angehen.
- REV-02 betrifft in Teilen alle MapLibre-Karten (`createThemedMap` setzt die englischen Bezeichnungen); eine deutsche `locale` für MapLibre wäre eine Lösung für alle Karten.

## Doku, die nachziehen muss (Abgleich `sync`)
- `docs/architecture.md`/`abgabe/design.md`: Hallenseite mit Seitenspalte, neue Bausteine `venue-location-map`, `venue-location-canvas`, `venue-location-pin`, `PageFrame({ wide })`.
- `docs/diagramme/design-29-halle-finden.md` (Hallenseite: „Auf einen Blick“, Kartenausschnitt).
- `docs/traceability.md` per `make trace` (AK6–AK11), `docs/backlog.md` Status nach Merge.

## Mensch muss selbst lesen
nichts (kein Login, keine Rechte, keine Zahlungen, kein Datenbankschema).

Freigabe mit Auflagen

## Nachtrag (Orchestrator, 08.12.2026)
- REV-01 behoben (a8ed92b): Trennregel nach Spec-Nachtrag AK6, benannte Liste `houseRuleAbbreviations`, Prüfung je Satzende-Kandidat; Tests 433d8aa mit allen Fällen aus REV-01.
- REV-02 behoben: Kartenfläche `aria-hidden`, Quelle als Text „Karte: © OpenFreeMap, © OpenStreetMap“, MapLibre ohne Attributions-Steuerelement (neue Option `attribution` in `themed-map.ts`, Standard unverändert), Nadelname als verborgener Text. Gemessen mit echter Karte: 0 fokussierbare Elemente im Bereich (M1 in der Spec).
- REV-03 behoben: Sticky-`top` = oberer Inhaltsabstand des Seitenrahmens; gemessen 88 px vor und nach dem Scrollen.
- REV-04, REV-05, REV-09 behoben; REV-07 Testname korrigiert; REV-08 akzeptiert.
- REV-06 (Canvas ohne Test) als technische Schuld eingetragen.
- Prüfläufe nach den Korrekturen: `make check` grün (Vitest 603 bestanden, 2 übersprungen); Playwright komplett 244 bestanden, 2 übersprungen.
- Kein erneutes Review: nur „wichtig“-Befunde, je mit Test belegt (Vorgehen wie F-43/F-33).
