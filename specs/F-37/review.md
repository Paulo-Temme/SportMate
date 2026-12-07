# Review F-37 (Änderung AK2 → AK2a–AK2h, Hallen aufklappen)

Datum: 2026-12-07 · Geprüft: `git diff origin/develop...HEAD` bei Commit `994a1f2` (6 Commits, 12 Dateien, +498/−45) · Leitfaden: `docs/review-leitfaden.md`
Prüfende Rolle: reviewer (Agent) · Umfang: `src/lib/venues/venue-list-expansion*`, `src/components/venues/venue-result-list.*`,
`src/components/discover/discover-screen.tsx`, `src/components/sheet/bottom-sheet.tsx`, `src/components/map/event-map.module.css`,
`e2e/f-37-hallen-aufklappen.spec.ts`, `e2e/f-43-halle-pflegen.spec.ts`, `specs/F-37/spec.md`, `docs/backlog.md`
Ergebnis: Freigabe (nichts Blockierendes; 1 wichtig, 8 Hinweise)

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK1 | ja, `F-37 AK1: Bereich "Hallen" …` (`e2e/f-43-halle-pflegen.spec.ts:75`) plus vorhandene Unit-Tests | ja (unverändert) | Klick-Teil korrekt entfernt, Namen jetzt über Text statt Link |
| AK2 | entfällt laut Spec | – | alter Test-Teil „Klick öffnet die Halle“ ist weg, wie in der Spec genannt |
| AK2a | ja, E2E (`aria-expanded`, Adresse, „bis 16 Personen“, „Mo 17:00–22:00“, „Betrieben von Nora“, URL `/entdecken`) + Unit `toggleVenueRow(null, nord)` | ja | Werte aus `demo-venues.ts` statt „Mo 18:00–22:00“ der Spec (Spec sagt „z. B.“) |
| AK2b | ja, E2E (`aria-expanded="false"`, Details verborgen) + Unit | ja | – |
| AK2c | ja, Unit (3 Tests inkl. Folge Nord, Demo, Demo) + E2E | ja | `toggleVenueRow` (`venue-list-expansion.ts:11`) ist exakt die Regel aus dem Entwurf |
| AK2d | ja, E2E: „Frei“, „18:00–20:00 Belegt“, Hinweistext, Knopf wechselt zu „ausblenden“, keine Namen „Lea/Tom/Kim“, kein „Angefragt“ | ja | Gruppensicht kommt aus `OccupancyCalendar` (`perspective` aus `isViewerOperator`); Repository liefert Gästen nur Zeitspannen (`src/lib/data/venue-repository.ts:48`), NFR-7 eingehalten |
| AK2e | ja, 2 E2E: Kopfzeile und Karte (Zentrieren-Knopf) schließen; Klick auf Details und Blättern schließt nichts | ja | – |
| AK2f | ja, 2 E2E: Marker öffnet, `toBeInViewport`, zweiter Klick schließt; Marker einer anderen Halle schließt (wie AK2c) | ja | auf dem Handy wird das Sheet dafür von „peek“ auf „half“ gebracht (siehe REV-05) |
| AK2g | ja, E2E: `href="/hallen/demo-halle-nord"`, Navigation, h1 der Halle | ja | – |
| AK2h | ja, E2E: Tab bis zur Zeile, Enter öffnet, Escape schließt | ja | Fokus nach Escape aus den Details geht verloren (REV-01) |
| Q1 | indirekt (Tests lesen `aria-expanded`/`aria-controls`) | ja | Zeile 72 px hoch, Knöpfe `min-height: 44px` |
| Q2 | kein Test | ja | 0,25 s (`venue-result-list.tsx:77`), bei `prefers-reduced-motion` ohne Höhenanimation, Chevron über globale Regel `globals.css:172` |
| Q3 | kein Test im Repo | ja (Probe des reviewers) | REV-07 |
| AK3–AK6 | unverändert offen | – | nicht Teil dieser Änderung |

Nicht in der Spec, aber gebaut: Sheet springt bei Marker-Klick von „peek“ auf „half“ (`discover-screen.tsx:188`), Griff des Sheets als
`data-sheet-handle` markiert (`bottom-sheet.tsx:103`), Offline-Hinweis der Karte lässt Klicks durch (`event-map.module.css:88–94`).
Alle drei sind nötig, damit AK2e/AK2f auf dem Handy funktionieren, und im Protokoll begründet; Bewertung in REV-05.

Tests vor Code committet, Feature-ID in allen Commits: ja. Reihenfolge `c7260a4` (Schnittstelle, wirft „noch nicht umgesetzt“) →
`d251a76` (Tests) → `b79e8cb` (Code). `git diff d251a76 b79e8cb -- e2e '*.test.ts'` ist leer; einzige spätere Teständerung ist
`994a1f2` (Locator `link` → `button` in `F-43 AK7`, `e2e/f-43-halle-pflegen.spec.ts:63`, in Spec und Protokoll dokumentiert, prüft
weiter dasselbe). Alle 6 Commits beginnen mit `F-37:`. Ticket im Backlog: #2.
Umgangene Regeln: keine (`skip`, `only`, `any`, `@ts-…`, `eslint-disable` im Diff nicht vorhanden). Gelöschte Tests: nur der in der
Spec genannte Klick-Teil.

## Stufe 2: Entwurf und Codequalität
| Nr. | Datei:Zeile | Prüfpunkt | Problem | Schweregrad |
| --- | --- | --- | --- | --- |
| REV-01 | `src/components/venues/venue-result-list.tsx:100–101` | U3 | Escape schließt die Zeile auch dann, wenn der Fokus in den Details liegt (z. B. auf „Freie Zeiten ansehen“ oder im Kalender). Die Details werden ausgehängt, der Fokus fällt auf `body` (Probe des reviewers in der Kopie, Mobile und Desktop: `document.activeElement` = `BODY`). Tastaturnutzende verlieren ihre Position. Empfehlung: liegt der Fokus beim Schließen in der Zeile, ihn auf die Zeilen-Schaltfläche setzen. | wichtig |
| REV-02 | `src/components/venues/venue-result-list.tsx:27,33` | E6 | „bis {capacity} Personen“ und „Betrieben von …“ stehen ein zweites Mal neben `venue-detail-view.tsx:34,47`. Die Texte weichen schon ab: die Hallenseite zeigt der Betreiberin „Betrieben von dir“, die Liste „Betrieben von Nora“. Empfehlung: Texte als Funktionen in `venue-presentation.ts` oder eine gemeinsame Faktenkomponente. | Hinweis |
| REV-03 | `src/components/venues/venue-result-list.tsx:92` | E4 | Die Datei hat jetzt vier Aufgaben (Liste, Zeile, Details, Klick-außerhalb-Hook, 139 Zeilen). `useCloseOnOutside` passt nach `src/hooks/`, die Details in eine eigene Datei. | Hinweis |
| REV-04 | `src/lib/venues/venue-list-expansion.ts:1`, `src/lib/venues/venue-list-expansion.test.ts:1` | C2 | Kopfzeile der Datei nennt keine Feature-ID (nur der Funktionskommentar nennt `F-37`); die Testdatei hat keinen Kopfsatz. | Hinweis |
| REV-05 | `src/components/sheet/bottom-sheet.tsx:103`, `src/components/map/event-map.module.css:88–94`, `src/components/discover/discover-screen.tsx:188` | A4 | Änderungen außerhalb der Hallenliste. Geprüft und unbedenklich: `data-sheet-handle` wird nur in `venue-result-list.tsx:97` gelesen (grep über `src`, `e2e`, `tests`); der Listener hängt nur, solange die Hallenliste sichtbar und eine Zeile offen ist, die Treffenliste ist nicht betroffen. `pointer-events: none` trifft nur das Text-Schild „Karte offline“, der Knopf „Alle zeigen“ bleibt klickbar; die Treffen-Marker darunter werden dadurch erst erreichbar. Gesamte E2E-Suite laut tester grün. Kleinigkeit: `.offlineReset` steht jetzt in drei Regelblöcken (`event-map.module.css:92,97,122`), `pointer-events: auto` gehört in den Block bei Zeile 122. | Hinweis |
| REV-06 | `src/components/venues/venue-result-list.tsx:96,103` | U1 | Geschlossen wird bei `pointerdown`, nicht bei Klick: schon das Ansetzen zum Verschieben der Karte (oder zum Ziehen des Sheets an der Kopfzeile statt am Griff) klappt die Zeile zu. AK2e spricht von „Klick“; vertretbar, im manuellen Test M2 auf dem Handy beobachten. | Hinweis |
| REV-07 | `specs/F-37/spec.md` Q3 | A1/U6 | Q3 (360 px mit offenem Kalender) hat keinen Test. Probe des reviewers in der Kopie: `scrollWidth` 360 = `clientWidth` 360, erfüllt. Empfehlung: Prüfung in den Test zu F-37 AK6 aufnehmen, wenn AK6 umgesetzt wird. | Hinweis |
| REV-08 | `src/components/venues/occupancy-calendar.tsx:53–55` (wiederverwendet) | U2 | In der Liste steht jetzt eine `h2` „Belegung“ mit fester `id="belegung-titel"` innerhalb eines Listeneintrags. Da höchstens eine Zeile offen ist, gibt es keine doppelte ID; die Überschriftenebene passt aber zur Hallenseite, nicht zum Sheet. | Hinweis |
| REV-09 | `specs/F-37/spec.md:11` | D1 | „AK2 neu: ersetzt durch AK2a–AK2f“, die Spec definiert aber AK2a–AK2h. | Hinweis |

Geprüft ohne Befund: E1 (reine Klapplogik in `src/lib/venues`, UI in `src/components`), E2 (`venue-list-expansion.ts` importiert
nichts; UI → Kernlogik), E3, E5 (`toggleVenueRow` rein), C1 (Namen mit Verb, kebab-case), C3 (alle neuen Funktionen flach, höchstens
zwei Ebenen), C5, C7, C8, C10 (keine neue Abhängigkeit), U2 (echte `button`/`a`, Zeile mit `aria-expanded`/`aria-controls`, Kalender-Knopf
ebenfalls), U3 Fokusring (`.card:focus-visible`, `.primary/.secondary:focus-visible`), U4 (nur Tokens), U5, U6 (Reduced Motion).
Datenschutz: Gruppensicht des Kalenders ohne Namen und ohne „Angefragt“ (Test AK2d), Betreiberin sieht wie auf der Hallenseite ihre Sicht (F-49).

## Prüfläufe
- `npm run lint`: grün (Exit 0).
- `npm run typecheck`: grün.
- `npm run test`: 53 Dateien bestanden, 1 übersprungen; 511 Tests bestanden, 2 übersprungen, 0 rot.
- `npm run coverage`: `src/lib/venues` 98,41 % Anweisungen, 93,65 % Zweige, 100 % Zeilen; `venue-list-expansion.ts` beide Zweige durch Unit-Tests gedeckt.
- E2E: nicht im Repo (Port 3010 belegt). In der Kopie `/private/tmp/claude-501/s/969710836001/scratchpad/e2erun/` nach Abgleich von
  `src/` und `e2e/` mit dem Branch: `e2e/f-37-hallen-aufklappen.spec.ts` und `e2e/f-43-halle-pflegen.spec.ts` 32 bestanden (Mobile und
  Desktop), dazu 2 temporäre Proben des reviewers (Q3, Fokus nach Escape), danach gelöscht. Gesamte Suite laut tester: 206 bestanden,
  2 übersprungen, 0 rot.

## Bug-Tickets (Entwürfe)
**Fokus geht verloren, wenn Escape eine Hallenzeile aus den Details heraus schließt** (zu REV-01)
- Betroffene Story: F-37 (AK2h, Q1) · Schweregrad: mittel (Barrierefreiheit, Umweg: erneut von vorn tabben)
- Schritte: 1. `/entdecken`, Tab „Hallen“. 2. „Halle Demo (Testdaten)“ mit Enter aufklappen. 3. Mit Tab auf „Freie Zeiten ansehen“. 4. Escape.
- Erwartet: Zeile zu, Fokus auf der Zeilen-Schaltfläche „Halle Demo (Testdaten)“.
- Tatsächlich: Zeile zu, Fokus auf `body`; der nächste Tab beginnt am Seitenanfang.

## Technische Schulden
- REV-02/REV-03: Detailtexte und Klick-außerhalb-Hook zusammenführen bzw. auslagern, wenn F-39 (Hallendetails) wieder angefasst wird;
  bis dahin ist die Doppelung klein und sichtbar.
- REV-07: Test für 360 px mit offenem Kalender zusammen mit F-37 AK6 schreiben.

## Doku, die das alte Verhalten beschreibt (nicht geändert, für `sync`)
- `docs/architecture.md:613` und Bausteindiagramm E-8: `DiscoverVenues` nutzt jetzt auch `occupancy-calendar` und das neue Modul
  `venue-list-expansion` (fehlt in „Kernlogik src/lib/venues“).
- `docs/requirements/use-cases.md:344` (Stand „Hallenseite“) und Schritt 4 (Zeile 355): „Sie wählt eine Halle“ → Zeile klappt in der Liste auf, Anfrage über „Halle anfragen“.
- `docs/diagramme/design-29-halle-finden.md`: Schritt „Halle wählen“ und Stand.
- `docs/traceability.md:112`: AK2 → AK2a–AK2h mit `e2e/f-37-hallen-aufklappen.spec.ts` und `src/lib/venues/venue-list-expansion.test.ts`.
- `abgabe/requirements.md:656–659` (alter AK2-Text), `abgabe/testing.md:325` (alter Testname), `abgabe/design.md:163` (Hallenliste).

## Mensch muss selbst lesen
Nichts: kein Login, keine Rechte, keine Zahlungen, kein Datenbankschema betroffen.

Zusammenfassung: 0 blockierend, 1 wichtig (REV-01), 8 Hinweise. Freigabe.
