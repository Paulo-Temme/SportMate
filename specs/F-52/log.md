# Protokoll F-52

Freigabe: Sammelfreigabe `/aenderung` am 07.12.2026 von Renat Schentler (gilt auch für ADR-0014); Nachtrag (AK7 Zwischenspeicher, AK9) durch Orchestrator im Auftrag am 08.12.2026 nach Lesen der Nominatim-Nutzungsregeln.

## 2026-12-08 · architect + planner (Orchestrator im Auftrag)
- Geänderte Dateien: `docs/decisions/0014-ortssuche-ueber-nominatim.md` (neu), `docs/decisions/README.md`, `specs/F-52/spec.md` (aus dem freigegebenen Entwurf), `specs/F-52/log.md`, `docs/backlog.md` (F-52 in E-4).
- Ausgeführte Befehle und Ergebnis: keine (nur Doku).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: neue externe Datenweitergabe (PLZ, Ort, Straße und IP-Adresse an die OSMF) – menschliches Review nötig; Datenschutzerklärung (F-45) offen.** Quelle ist Annahme.

## 2026-12-08 · coder (Schnittstellen-Stubs für den tester)
- Geänderte Dateien: `src/lib/geocoding/place-search.ts`, `nominatim-place-search.ts`, `demo-place-search.ts`, `unavailable-place-search.ts` (alle neu, Stubs), `src/components/create-event/place-search-fields.tsx` (neu, leeres Gerüst), `src/lib/data/data-services.ts` (`placeSearch` in `DataServices`, `selectPlaceSearch`), `src/components/app/app-services.tsx` (Typ `placeSearch`), `specs/F-52/log.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (Lint, Typprüfung, 713 Tests bestanden).
- Versuche: 1
- Auffälligkeiten: Kein Verhalten umgesetzt. Die Fabriken liefern Objekte, deren `findPlace` (bzw. `validatePlaceQuery`) `Error('noch nicht umgesetzt')` wirft; so bleibt die Servicefabrik aufrufbar. `PlaceSearchUnavailable` ist schon echt. `location-picker` unverändert.

## 2026-12-08 · tester (fehlschlagende Tests zu AK1–AK9)
- Geänderte Dateien: neu `src/lib/geocoding/place-search.test.ts`, `nominatim-place-search.test.ts`, `demo-place-search.test.ts`, `unavailable-place-search.test.ts`, `src/components/create-event/place-search-fields.test.tsx`, `src/components/map/location-picker.test.tsx`, `src/components/map/location-picker-map.test.tsx`, `e2e/f-52-ortssuche.spec.ts`; erweitert `src/lib/data/data-services.test.ts`; `specs/F-52/spec.md` (Zuordnungstabelle, „Festlegungen tester (08.12.2026)“), `specs/F-52/log.md`. Kein Anwendungscode geändert.
- Ausgeführte Befehle und Ergebnis: `npx eslint .` 0 Fehler (7 Warnungen `no-unused-vars` in den coder-Stubs, verschwinden mit der Umsetzung); `npx tsc --noEmit` grün; `npx vitest run`: 74 rot (alle F-52), 713 grün, 2 übersprungen; `npx playwright test e2e/f-52-ortssuche.spec.ts --list`: 16 Tests (8 je Projekt), E2E nicht ausgeführt.
- Versuche: 1
- Auffälligkeiten: Neue Festlegungen (Prüfung in der Oberfläche, `data-latitude`/`data-longitude` am Picker, AK2 nur Komponente, AK6 nur Unit + Komponente) stehen in der Spec; der Mensch sollte AK6/AK2 als Abweichung von der Freigabe gegenlesen. Rote Tests schlagen am fehlenden Verhalten fehl (Stubs werfen „noch nicht umgesetzt“), nicht an Testfehlern.

## 2026-12-08 · tester (Nachtrag Zwischenspeicher für „nicht gefunden“)
- Geänderte Dateien: `src/lib/geocoding/place-search.test.ts` (ein Test), `specs/F-52/spec.md` (Festlegung), `specs/F-52/log.md`.
- Ergebnis: eslint 0 Fehler, tsc grün; neuer Test rot (Stub), sonst unverändert.
- Versuche: 1

## 2026-12-08 · coder (Umsetzung)
- Geänderte Dateien: `src/lib/geocoding/place-search.ts`, `nominatim-place-search.ts`, `demo-place-search.ts`, `unavailable-place-search.ts`, `src/components/create-event/place-search-fields.tsx` (+ `.module.css`), `step-place-time.tsx`, `create-wizard.tsx`, `src/components/map/location-picker.tsx`, `location-picker-map.tsx`, `specs/F-52/log.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (Lint ohne Meldungen, Typprüfung, 788 Tests bestanden, 2 übersprungen). E2E `f-52-ortssuche.spec.ts` 16 von 16 grün (temporäre Konfigurationskopie auf Port 3072); zuvor F-17/F-51/F-53 zusammen mit F-52: 42 grün.
- Versuche: 2 (erster E2E-Lauf: 4 Fehlschläge durch Testfehler, siehe unten).
- Formular-Lösung: Schritt 2 liegt im `<form>` des Assistenten, die Suche ist ein eigenes `<form>`. Der Assistent rendert in Schritt 2 einen leeren Platz neben (vor) seinem Formular; `StepPlaceTime` zeigt `PlaceSearchFields` per Portal dorthin, im DOM also nicht verschachtelt. Da React Ereignisse durch Portale weiterreicht, ruft das Suchformular `stopPropagation()` auf, sonst würde Enter den Assistenten absenden. Folge: Die Suche steht über der Hallenauswahl und der Karte, nicht direkt über der Karte.
- Kartensprung: `LocationPickerMap` ruft `jumpTo` bei neuem `initial` auf, außer die Karte steht schon dort (verhindert Schleife über `moveend`). Kein eigenes Nadel-Hüpfen; das bestehende Hüpfen aus F-17 greift nach dem Sprung.
- Auffälligkeiten: Testfehler gemeldet: `getByRole('alert')` zählte den Next.js-Routenansager mit (`toHaveCount(0)`); der tester hat ihn behoben (Commit 5da9a28). Datenweitergabe an OSMF weiter Mensch-Review (siehe erster Eintrag).

## 2026-12-08 · tester (Tests zu Review- und Sicherheitsbefunden)
- Geänderte Dateien: `src/lib/geocoding/nominatim-place-search.test.ts`, `src/lib/data/data-services.test.ts`, `src/components/create-event/place-search-fields.test.tsx` (nur ergänzt), `specs/F-52/spec.md` (Zuordnungstabelle, Festlegungen), `specs/F-52/log.md`. Kein Anwendungscode.
- Befunde abgedeckt: REV-01, SEC-02/REV-05, SEC-03, SEC-06/REV-07, SEC-04, SEC-05, REV-04.
- Bestehende Tests angepasst: keine nötig. Kein bestehender Test erwartete `disabled === true` während der Suche (nur `disabled === false` nach Fehler, bleibt gültig); die Festlegung „Knopf während der Suche gesperrt“ gilt nun als `aria-disabled`, geprüft im neuen Test REV-04.
- Ergebnis: eslint 0 Fehler, tsc grün; `npx vitest run`: 20 rot (alle neu), 797 grün, 2 übersprungen. Einige neue Fälle sind schon grün, weil die Umsetzung sie zufällig erfüllt (Grenzwerte, `lat` leer/fehlt/Infinity, Fokus in jsdom, REV-01 mit `null`); sie sichern die Festlegung ab.
- Versuche: 1

## 2026-12-08 · coder (Review- und Sicherheitsbefunde)
- Geänderte Dateien: `src/lib/geocoding/nominatim-place-search.ts`, `src/lib/data/data-services.ts`, `src/components/create-event/place-search-fields.tsx` (+ `.module.css`), `create-wizard.tsx`, `specs/F-52/log.md`.
- Umgesetzt: REV-01 (Ergebnis nach Aushängen verworfen, kein Aufruf, keine Meldung, kein State-Update), SEC-02/REV-05 (`lat`/`lon` nur als Text, endlich, ±90/±180), SEC-03 (`credentials: 'omit'`, `referrerPolicy: 'strict-origin-when-cross-origin'`), SEC-06/REV-07 (leere PLZ/Ort entfallen wie die Straße), SEC-04 (`maxLength` 5/100/100), SEC-05 (`off` ohne Beachtung von Groß-/Kleinschreibung und Rand-Leerzeichen, eine Hilfsfunktion für beide Stellen), REV-04 (`role="search"`, Name „Ort suchen“, `aria-disabled` statt `disabled`, zweite Anfrage weiter durch Sperre verhindert), REV-09 (JSDoc-Leerzeile).
- Ergebnis: `make check` grün (Lint ohne Meldungen, Typprüfung, 817 Tests bestanden, 2 übersprungen); E2E `f-52-ortssuche.spec.ts` 16 von 16 grün (Port 3072, Kopie gelöscht).
- Versuche: 1. Auffälligkeiten: keine.
