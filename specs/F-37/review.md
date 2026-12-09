# Review F-37 (Änderung AK2 → AK2a–AK2h, Hallen aufklappen)

Datum: 2026-12-07 · Geprüft: `git diff origin/develop...HEAD` bei Commit `994a1f2` (6 Commits, 12 Dateien, +498/−45) · Leitfaden: `docs/review-leitfaden.md`
Prüfende Rolle: reviewer (Agent) · Umfang: `src/lib/venues/venue-list-expansion*`, `src/components/venues/venue-result-list.*`,
`src/components/discover/discover-screen.tsx`, `src/components/sheet/bottom-sheet.tsx`, `src/components/map/event-map.module.css`,
`e2e/f-37-hallen-aufklappen.spec.ts`, `e2e/f-43-halle-pflegen.spec.ts`, `specs/F-37/spec.md`, `docs/backlog.md`
Ergebnis: Freigabe (nichts Blockierendes; 1 wichtig, 8 Hinweise) · Fassung 2 bei `54574e5`: Freigabe (0 blockierend, 3 wichtig, 7 Hinweise), siehe Abschnitt „Fassung 2“ am Ende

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

## Fassung 2

Datum: 2026-12-07 · Geprüft: `git diff 994a1f2..54574e5` (Code und Tests: `5b35ff8`, `59ff79b`; Spec/Backlog `a5e7c26`; Doku `3ef1f05`–`8bf6cc5`) · Ergebnis: Freigabe

### Stufe 1: Spec-Konformität (Fassung 2)
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK1 | ja, `F-37 AK1` (`e2e/f-43-halle-pflegen.spec.ts:75`) prüft „25 € / Std.“ und keine „Volleyball“ in der Zeile | ja | Unit-Teil prüft nur noch `describeHourlyPrice`, das die Liste nicht mehr nutzt (REV-10) |
| AK2a | ja, 3 E2E: geschlossene Zeile („Nordstraße 5“, „18 € / Std.“, keine Sportarten); offene Zeile (Kalender sofort, Hinweis, „bis 16 Personen“, „Betrieben von Nora“, keine Öffnungszeiten, kein Knopf „Freie Zeiten“, URL); Kalender Frei/Belegt ohne Namen | ja, bis auf „Straße“ (REV-11) | NFR-7 weiter geprüft (ehemals AK2d-Test, jetzt AK2a) |
| AK2b, AK2c, AK2e–AK2h | ja, unverändert bzw. AK2e ohne Klick auf „Freie Zeiten ansehen“ | ja | – |
| AK2d | entfällt; Test gelöscht | – | Löschung ist in der Spec unter „Wegfallende Tests“ genannt (`spec.md:13`) und vom tester gemacht; Prüfinhalt (Kalender, Hinweis, keine Namen) lebt in AK2a weiter. Zulässig, obwohl die Story Art „ändern“ hat: die freigegebene Spec nennt den Test ausdrücklich |
| Q3 | kein Test im Repo | ja (Probe: `scrollWidth` 360 = `clientWidth` 360 bei offener Zeile, Mobile und Desktop) | REV-07 bleibt |

Tests vor Code: ja. `5b35ff8` (Tests) liegt vor `59ff79b` (Code); laut tester-Protokoll waren die neuen Tests vorher rot. `git diff 5b35ff8 HEAD -- e2e '*.test.ts'` ist leer.
Feature-ID in allen Commits: ja. Umgangene Regeln: keine. Nichts gebaut, was nicht in der Spec steht (Preis-Pille, Kalender sofort, Öffnungszeiten und Knopf entfernt, ungenutztes CSS `.hours`, `.actions`, `.secondary` mit entfernt).

### Stufe 2: Befunde (Fassung 2)
| Nr. | Datei:Zeile | Prüfpunkt | Problem | Schweregrad |
| --- | --- | --- | --- | --- |
| REV-10 | `src/lib/venues/venue-presentation.ts:26–33` | A1/C9, E6 | Neue Kernlogik `describeHourlyPriceShort` ohne Unit-Test. Die E2E-Tests decken nur Beträge > 0 („18 € / Std.“, „25 € / Std.“); der Zweig „Kostenlos“ (0 Cent) ist nirgends geprüft. Coverage `src/lib/venues` sank von 98,98 % auf 98 % Funktionen und von 100 % auf 99,5 % Zeilen; im Mutation Testing (SE-Eval prüft `src/lib`) überlebt jede Mutante des 0-Zweigs. Nicht blockierend, weil AK2a auf der festgelegten Ebene (E2E) getestet ist und die Funktion eine Zeile lang ist. Die Unterscheidung 0 → „Kostenlos“ steht jetzt zweimal (neben `describeHourlyPrice`). Empfehlung: Unit-Test `F-37 AK2a: describeHourlyPriceShort(2500) = "25 € / Std.", (0) = "Kostenlos"` in `venue-presentation.test.ts` (tester); die Spec-Zuordnung von AK1 „Unit: Preistext“ auf die neue Funktion umstellen. | wichtig |
| REV-11 | `src/components/venues/venue-result-list.tsx:52`, `e2e/f-37-hallen-aufklappen.spec.ts:31` | A2, D1 | AK2a verlangt „nur Hallenname, Straße und den Richtpreis“. Die Zeile zeigt die ganze Adresse („Nordstraße 5, 24939 Flensburg (Testdaten)“). Der Test prüft nur `toContainText('Nordstraße 5')` und würde eine reine Straßenanzeige genauso bestehen wie die ganze Adresse; das Orakel unterscheidet die beiden Fälle also nicht. Empfehlung: Team entscheidet, ob „Straße“ wörtlich gemeint ist (dann Kernfunktion für die Straße, Test mit `not.toContainText('24939')`) oder die Spec „Adresse“ sagt. | wichtig |
| REV-12 | `specs/F-37/spec.md:31–32,35,90` | D1 | Die Spec beschreibt an mehreren Stellen noch die alte Fassung: Szenario (Sportarten, Öffnungszeiten, „Freie Zeiten ansehen“), Umsetzungsnotiz zu AK1 („Preis als ‚Richtpreis 25 € pro Stunde‘“), manueller Test M2 („→ ‚Freie Zeiten ansehen‘“). Auch der Abschnitt „Oberfläche“ nennt den Zustand „Kalender offen“ getrennt von „Zeile offen“. M2 ist so nicht mehr ausführbar (A7). | Hinweis |

### Stand der früheren Befunde
| Nr. | Stand bei `54574e5` |
| --- | --- |
| REV-01 | gilt weiter, jetzt `venue-result-list.tsx:86`. Probe erneut: Fokus auf „Halle anfragen“ oder im Kalender, Escape → `document.activeElement` = `BODY` (Mobile und Desktop). Bereits als BUG-05 (Issue #5) erfasst; im Fehlerprotokoll steht noch das alte Beispiel „Freie Zeiten ansehen“. wichtig. |
| REV-02 | gilt weiter, jetzt `venue-result-list.tsx:25–26` gegen `venue-detail-view.tsx:34,47`. Hinweis. |
| REV-03 | gilt abgeschwächt: `VenueDetails` ist kleiner (kein Zustand mehr), die Datei hat aber weiter Liste, Zeile, Details und den Hook (`venue-result-list.tsx:77`). Hinweis. |
| REV-04 | gilt weiter (`venue-list-expansion.ts:1`, Testdatei ohne Kopfsatz). Hinweis. |
| REV-05 | gilt weiter, unverändert (keine Änderung an `bottom-sheet.tsx`, `event-map.module.css`, `discover-screen.tsx`). Hinweis. |
| REV-06 | gilt weiter (`venue-result-list.tsx:81,88`). Hinweis. |
| REV-07 | gilt weiter; Probe bestanden, Test fehlt. Hinweis. |
| REV-08 | gilt weiter und betrifft jetzt jede offene Zeile, da der Kalender sofort erscheint. Hinweis. |
| REV-09 | behoben: `spec.md:11` nennt jetzt AK2a–AK2h. |

### Prüfläufe (Fassung 2)
- `npm run lint`: grün (Exit 0). `npm run typecheck`: grün (Exit 0).
- `npm run test`: 53 Dateien bestanden, 1 übersprungen; 511 Tests bestanden, 2 übersprungen, 0 rot.
- Coverage `src/lib/venues`: 98,03 % Anweisungen, 92,67 % Zweige, 98 % Funktionen, 99,5 % Zeilen.
- E2E in der Kopie (Port 3071) nach Abgleich von `src/` und `e2e/`: `f-37-hallen-aufklappen` und `f-43-halle-pflegen` 34 bestanden
  (Mobile und Desktop), dazu 2 temporäre Proben (Q3, Fokus nach Escape), danach gelöscht. Gesamte Suite laut coder: 208 bestanden, 2 übersprungen, 0 rot.

### Doku, die noch die alte Zeile beschreibt (nicht geändert, für `sync`)
- `docs/requirements/use-cases.md:348` (Schritt 1 „mit Stadtteil, Sportarten und Richtpreis“), `:355–357` (Schritt 4: Adresse, Öffnungszeiten), `:359` (Alternative c „Freie Zeiten ansehen“).
- `docs/diagramme/design-29-halle-finden.md:19` (Liste mit Sportarten), `:29` (Zeile mit Öffnungszeiten), `:30–32` (`opt „Freie Zeiten ansehen“`); SVG neu rendern.
- `abgabe/design.md:1188` und `:1198`: Kopie von design-29 auf noch älterem Stand (Sportarten, Öffnungszeiten, Hallendetails ohne Aufklappen).
- `abgabe/requirements.md:658` (AK1 mit Sportarten), `:660` (AK2a–AK2h mit Öffnungszeiten und „Freie Zeiten“), `:1429` (UC 7.1 Schritt 1 mit Sportarten).
- `abgabe/testing.md:326` („freie Zeiten“, „10 Tests je Gerät“; jetzt 11 Tests je Gerät).
- `docs/traceability.md:111–116`: AK2a–AK2h fehlen als Zeilen (nur „AK2 entfällt … ersetzt durch AK2a–AK2h“), Testdateien `e2e/f-37-hallen-aufklappen.spec.ts` und `src/lib/venues/venue-list-expansion.test.ts` nicht genannt.
- `docs/testing/fehlerprotokoll.md:11` (BUG-05 nennt als Beispiel „Freie Zeiten ansehen“, das es nicht mehr gibt).
- `abgabe/LUECKEN.md:88` (AK1: „Richtpreis 25 € pro Stunde“ statt „ab 25 €“; jetzt „25 € / Std.“).
- `specs/F-37/spec.md` siehe REV-12. `docs/architecture.md:613,970–971` passt zu Fassung 2.

### Technische Schulden (Fassung 2)
- REV-10 bevorzugt sofort beheben (ein Unit-Test, tester), sonst eintragen: Mutation Testing in `src/lib` zeigt die Lücke.
- REV-11: bis zur Entscheidung des Teams als offene Frage in der Spec führen.

### Mensch muss selbst lesen (Fassung 2)
Nichts: kein Login, keine Rechte, keine Zahlungen, kein Datenbankschema.

Zusammenfassung Fassung 2: 0 blockierend, 3 wichtig (REV-01, REV-10, REV-11), 7 Hinweise (REV-02–REV-08, REV-12; REV-09 behoben). Freigabe.

## BUG-05 (08.12.2026)

Geprüft: `git diff 8f23d36..HEAD` bei `56e2c0b` (Commits `79a7e37` Tests, `56e2c0b` Fix), Issue #5, REV-01. Rolle: reviewer.
Umfang: `src/components/venues/venue-result-list.tsx` (+5/−1), `src/components/venues/venue-result-list.test.tsx` (neu, 67 Zeilen),
`e2e/f-37-hallen-aufklappen.spec.ts` (+16), `docs/testing/fehlerprotokoll.md`, `specs/F-37/log.md`.

### Ergebnis der Prüfung
- **Fix wirkt für alle fokussierbaren Elemente der offenen Zeile.** `venue-result-list.tsx:89–90` prüft, ob der Fokus irgendwo im
  `li` der offenen Zeile liegt, nicht nur auf dem Link. Probe des reviewers in der Kopie (Port 3071, Mobile Chrome und Desktop
  Chrome, temporäre Datei, danach gelöscht): Fokus auf „Nächste 7 Tage“, auf „Vorherige 7 Tage“ (nach einem Wochenwechsel) und auf dem
  Belegungsraster (`occupancy-scroll`, `tabIndex=0`) → Escape → Zeile zu, Fokus auf „Halle Demo (Testdaten)“; 6 von 6 bestanden.
  Nach Ablauf der Animation führt Tab zur nächsten Zeile „Sporthalle Nord“, nicht an den Seitenanfang.
- **Nebenwirkungen: keine gefunden.** Escape ohne offene Zeile: der Listener hängt nur bei `openId !== null` (`:79`, `:111`), Probe:
  Fokus bleibt auf der geschlossenen Zeile. Fokus außerhalb der Zeile (z. B. Karte, Tab-Leiste): Bedingung `:90` falsch, nur
  `onClose` wie vorher (Komponententest 2). Andere Dialoge: Der Filterdialog (`filter-panel.tsx:108`) ist im Bereich „Hallen“ nicht
  erreichbar, weil Suche und Filter dort ausgeblendet sind (`discover-screen.tsx:239,251`); weitere Escape-Behandlung auf der Seite
  gibt es nicht (grep `Escape` in `src`), das Sheet reagiert nicht auf Escape. Der Selektor `button[aria-expanded="true"]` ist auf die
  Liste begrenzt (`listRef`), der Griff des Sheets (`bottom-sheet.tsx:105`, ebenfalls `aria-expanded`) wird nicht getroffen; in den
  Details gibt es kein weiteres `aria-expanded`.
- **Tests prüfen Verhalten:** Orakel sind `document.activeElement` bzw. `toBeFocused()` und `aria-expanded`, nicht Interna. Der
  Komponententest ersetzt nur den Kalender (Datenzugriff) und `scrollIntoView` (jsdom). Test 2 (Fokus außerhalb bleibt) war schon vor
  dem Fix grün; als Schutz gegen ein zu breites „Fokus immer auf die Zeile“ sinnvoll.
- **Reihenfolge:** `79a7e37` enthält nur Tests und Protokoll, `56e2c0b` nur Code, Fehlerprotokoll und Protokoll;
  `git diff 79a7e37 56e2c0b -- e2e '*.test.tsx'` leer. Nachgeprüft rot bei `79a7e37` (Stand per `git archive` in die Kopie):
  Vitest 1 rot/1 grün, Playwright 2 rot (Mobile/Desktop) an `toBeFocused()` (`f-37-hallen-aufklappen.spec.ts:185`), also aus dem
  richtigen Grund. Beide Commits beginnen mit `F-37:`.
- **Kommentar und Komplexität:** Kommentar `:87–88` nennt BUG-05/AK2h, Grund und Ausnahme; `onKeyDown` hat eine Bedingung und eine
  frühe Rückkehr, weit unter Grenze C3. Keine Umgehungen (`skip`, `only`, `any`, `eslint-disable`, `@ts-…`).

### Befunde

| ID | Datei:Zeile | Prüfpunkt | Schweregrad | Beschreibung | Empfehlung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REV-13 | `e2e/f-37-hallen-aufklappen.spec.ts:172`, `src/components/venues/venue-result-list.test.tsx:47` | A3 | Hinweis | Beide Tests setzen den Fokus nur auf „Halle anfragen“. Kalender-Knöpfe und Belegungsraster sind nur durch die Probe des reviewers belegt; der Fix ist allgemein (`li.contains`), eine Umstellung auf „nur der Link“ würde aber kein Test bemerken. | Im Komponententest einen zweiten Fall mit Fokus auf einem Element außerhalb des Links (z. B. Belegungsraster, dazu Kalender nicht wegmocken oder ein fokussierbares Element im Mock) ergänzen. | offen |
| REV-14 | `src/components/venues/venue-result-list.tsx:57–70` | U3 | Hinweis | Während der Schließ-Animation (0,25 s) bleiben die Details im DOM und fokussierbar. Probe: Tab sofort nach Escape landet auf „Nächste 7 Tage“ der zugehenden Zeile, nach 400 ms auf der nächsten Zeile. Nicht durch den Fix entstanden (gilt auch für Schließen per Enter), bei `prefers-reduced-motion` nicht vorhanden. | `inert` auf den austretenden `motion.div` setzen oder hinnehmen. | offen |
| REV-15 | `src/components/venues/occupancy-calendar.tsx:142` | U3 | Hinweis | Nicht Teil des Fixes, bei der Probe aufgefallen: Wird „Vorherige 7 Tage“ per Tastatur bis heute gedrückt, wird der Knopf `disabled`, während er den Fokus hat; der Fokus fällt dann auf `body` (gleiches Muster wie BUG-05, auch auf der Hallenseite). | Eigenes Issue; z. B. Fokus auf „Nächste 7 Tage“ setzen, wenn der Knopf deaktiviert wird. | offen |

REV-01 / BUG-05: **behoben** (`56e2c0b`).

### Prüfläufe
- `make check` (selbst ausgeführt): lint grün, typecheck grün, Vitest 63 Dateien bestanden, 1 übersprungen; 664 Tests bestanden, 2 übersprungen, 0 rot.
- Playwright `e2e/f-37-hallen-aufklappen.spec.ts` in der Kopie (Port 3071) nach Abgleich von `src/` und `e2e/`: 24 bestanden, 0 rot (Mobile und Desktop).
- Temporäre Probe (Kalender-Knöpfe, Belegungsraster, Escape ohne offene Zeile, Tab nach Escape): 8 bestanden auf beiden Geräten; Datei gelöscht.

### Mensch muss selbst lesen
Nichts: kein Login, keine Rechte, keine Zahlungen, kein Datenbankschema.

Zusammenfassung BUG-05: 0 blockierend, 0 wichtig, 3 Hinweise (REV-13–REV-15). REV-01 behoben. **Freigabe.**
