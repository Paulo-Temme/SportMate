# Protokoll F-39

Freigaben: Fassung 2 freigegeben durch Orchestrator im Auftrag am 08.12.2026, menschliche Bestätigung offen
(Renat arbeitet vom Handy und hat Detailentscheidungen übertragen).

## 2026-12-08 · planner (Orchestrator im Auftrag)
- Geänderte Dateien: `specs/F-39/spec.md` (neu, Fassung 2, AK6–AK11), `specs/F-39/log.md`, `docs/backlog.md` (F-39 Status und Fassung 2).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Fassung 2 ist ein Teamwunsch (Annahme), nicht durch Feedback belegt. Keine Schemaänderung.

## 2026-12-08 · coder
- Geänderte Dateien: `src/lib/venues/venue-presentation.ts` (Stub `listHouseRules`), `src/components/venues/venue-location-map.tsx` (neu, Stub `VenueLocationMap`), `src/components/app/page-frame.tsx` (Option `wide`, setzt `data-wide`, ohne CSS), `specs/F-39/log.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (Lint, Typprüfung, 58 Testdateien bestanden, 1 übersprungen; 584 Tests bestanden, 2 übersprungen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Nur Schnittstellen-Stubs für den tester, kein Verhalten. Der Parameter von `listHouseRules` steht in der Fehlermeldung, die Karte nutzt `void venue`, damit Lint ohne Abschaltung grün bleibt.

## 2026-12-08 · tester
- Geänderte Dateien: `src/lib/venues/venue-presentation.test.ts`, `src/components/venues/venue-detail-view.test.tsx` (neu), `src/components/venues/venue-location-map.test.tsx` (neu), `src/components/venues/booking-request-form.test.tsx`, `e2e/f-39-anfrageseite.spec.ts` (neu), `e2e/f-33-hallenanfrage.spec.ts` (F-34 AK3 angepasst), `specs/F-39/spec.md` (Zuordnung), `specs/F-39/log.md`.
- Ausgeführte Befehle und Ergebnis: `npx eslint .` und `npx tsc --noEmit` grün; `npx vitest run`: 12 neue Tests rot, 584 alte grün (2 übersprungen wie zuvor); `npx playwright test e2e/f-39-anfrageseite.spec.ts --list`: 16 Tests erkannt (E2E nicht gelaufen, Server fehlt).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Die Tests verlangen benannte Listen (`role=list` mit Name „Ausstattung“/„Hallenregeln“). Mausrad scrollt Seite (AK9) ist nicht automatisch geprüft, nur kein Tastaturfokus. F-34 AK3 (E2E) ist bis zur Umsetzung rot.

## 2026-12-08 · coder
- Geänderte Dateien: `src/lib/venues/venue-presentation.ts` (`listHouseRules`), `src/components/app/page-frame.module.css` (`wide`), `src/app/hallen/[id]/page.tsx`, `src/components/venues/venue-detail-view.tsx` (Raster, „Auf einen Blick“), `venue-location-map.tsx` (+ `.module.css`), `venue-location-canvas.tsx` (neu), `venue-location-pin.tsx` (neu, von Karte und Canvas geteilt), `venues.module.css`, `booking-request-form.tsx` (TermsBox), `src/app/globals.css` und `docs/design.md` (Token `--space-5` = 20 px, fehlte bisher).
- Ausgeführte Befehle und Ergebnis: `make check` grün (Lint, Typprüfung, 60 Testdateien bestanden, 1 übersprungen; 596 Tests bestanden, 2 übersprungen). E2E nicht gelaufen (Orchestrator).
- Versuche: 4 (Lint: setState im Effect; Regex für „ca. 10“ zweimal nachgebessert)
- Auffälligkeiten / Mensch muss selbst lesen: (1) Spec AK6 nennt „Ziffer“ als Trennstelle, der Testwert „Bitte ca. 10 min vorher da sein.“ verlangt aber einen Punkt; gelöst mit Ausnahme nach Abkürzungen (ca, max, min, bzw, ggf, evtl, etc, nr). (2) `--space-5` war nicht definiert, neu ergänzt. (3) Sticky-Abstand ist `banner-height + --space-6`, damit die Karte nicht unter dem Demo-Hinweis klebt. (4) Adresse im Kartenbereich am Handy per CSS versteckt (steht in den Fakten). Mausrad/Karte im Browser nicht geprüft.

## 2026-12-08 · tester
- Geänderte Dateien: `e2e/f-39-anfrageseite.spec.ts` (AK9 prüft die Adresse bei 1280 × 800), `e2e/f-43-halle-pflegen.spec.ts` (F-43 AK10: `list` statt `region`), `specs/F-39/spec.md` (Nachträge), `specs/F-39/log.md`.
- Tests an Spec-Nachtrag angepasst. Ausgeführte Befehle und Ergebnis: `npx eslint .` siehe Commit; E2E nicht gelaufen.
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: keine.

## 2026-12-08 · reviewer
- Geänderte Dateien: `specs/F-39/review.md` (neu), `specs/F-39/log.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (ESLint 0, `tsc` 0, Vitest 596 bestanden, 2 übersprungen); Coverage der geänderten Komponenten (`venue-location-canvas.tsx` 0 %); Sonde Regex in Node; Sonde Playwright gegen Dev-Server Port 3000 (Sticky-Abstand 48 px = 24 px unter dem Demo-Hinweis, Fokus im Kartenausschnitt online). Playwright komplett nicht selbst gelaufen (Orchestrator: 244 bestanden, 2 übersprungen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Ergebnis „Freigabe mit Auflagen“: REV-01 (wichtig, `listHouseRules` trennt nach „Nr.“, „Max.“, „z. B.“, Ordnungszahlen) und REV-02 (wichtig, echte Karte nimmt Fokus über die Attribution, englische Landmark „Map“) beheben oder per Spec-Nachtrag zurückstellen; 7 Hinweise. Kein Login-, Rechte- oder Schemacode.

## 2026-12-08 · tester
- Geänderte Dateien: `src/lib/venues/venue-presentation.test.ts`, `src/components/venues/venue-location-map.test.tsx`, `specs/F-39/spec.md`, `specs/F-39/log.md`.
- Tests zu REV-01, REV-02, REV-07. Ausgeführte Befehle und Ergebnis: siehe Bericht (vitest, eslint).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: Die Kartenquelle ist als Text auch in der Ersatzfläche gefordert; „im Bereich“ der Spec deckt das.

## 2026-12-08 · coder
- Geänderte Dateien: `src/lib/venues/venue-presentation.ts` (REV-01: `houseRuleAbbreviations`, Satzende-Kandidaten mit Hilfsfunktion `isSentenceEnd`; Zahl, einzelner Buchstabe und Abkürzungen ohne Groß-/Kleinschreibung trennen nicht), `src/components/map/themed-map.ts` (Option `attribution: false`, Standard unverändert), `venue-location-canvas.tsx`, `venue-location-map.tsx` (+ `.module.css`: Kartenfläche `aria-hidden`, Quelle als Text „Karte: © OpenFreeMap, © OpenStreetMap“ im Rahmen, bei echter Karte visuell verborgener Text „Halle <Name>“ außerhalb der verborgenen Fläche; Prop `className`), `venues.module.css` (Klasse `sideColumn`, Sticky-`top` = `banner-height + 64px` wie der Seitenrahmen), `venue-detail-view.tsx` (REV-04: `itemClassName`, Schlüssel Index + Text), `venue-location-pin.tsx` (REV-09: Rückfall `?? 'Volleyball'` entfernt, der Typ `Sport[]` erlaubt es; für Hallen zeichnet `MarkerPillFace` ohnehin kein Sport-Icon).
- Ausgeführte Befehle und Ergebnis: `make check` grün (Lint, Typprüfung, 60 Testdateien bestanden, 1 übersprungen; 603 Tests bestanden, 2 übersprungen).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: REV-05: die kopierten Attributions-Literale entfallen, weil es kein Attributions-Steuerelement mehr gibt; die Quelle nutzt nur Tokens. Die Quelle liegt im 160-px-Rahmen (kein Mehrhöhe am Handy, AK11). Echte Karte (Fokus, Nadelname als Text) nur manuell M1. REV-06 nicht umgesetzt (Tech-Debt).
