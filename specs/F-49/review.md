> Hinweis (07.12.2026, ADR-0013): Dieses Review entstand unter der Story-ID F-37; die IDs im Text sind auf F-49 umgeschrieben.

# Review F-49

Datum: 07.12.2026 · Geprüft: `git diff develop...HEAD` bei Commit 4b72335 (Branch `feature/E-8-hallenpilot`; `main` ist für dieses Epic nicht die Basis) · Leitfaden: `docs/review-leitfaden.md`
Ergebnis: Freigabe (Agenten-Review; menschliches Review offen)

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK1 | ja | ja | öffentliche Sicht ohne Details, auch wenn welche geliefert würden |
| AK2 | ja | ja | überlappende Anfragen: Details mit „ / “ verbunden |
| AK3 | ja (7 Tage, geschlossen, Zeitumstellung) | ja | rollierende 7 Tage statt Kalenderwoche (Spec-Änderung) |
| AK4 | ja (Repository, Supabase-Ersatz) | ja | echte RLS nur manuell (M1) |
| AK5 | E2E | ja | |

Nicht in der Spec, aber gebaut: Hinweiszeile „Deine Sicht als Betreiber …“.
Tests vor Code committet, Feature-ID in allen Commits: ja. Je Story erst Test-Commit, dann Umsetzung; Testkorrekturen als eigene „Tests korrigiert“-Commits vor der Umsetzung (F-43 1d4448f, F-35 aade797, F-50 1b20050), Orakel jeweils unverändert. F-33 und F-34 haben bewusst einen gemeinsamen Test- und Umsetzungs-Commit (Präfix F-33), siehe Log.
Umgangene Regeln: keine (`any`, `@ts-ignore`, `eslint-disable`, `skip/only` im neuen Code nicht vorhanden; `as never` nur in einem Test für absichtlich ungültige Eingaben, `as unknown as` nur an der Supabase-Grenze mit Kommentar).

## Stufe 2: Entwurf und Codequalität
Geprüft: E1–E7, C1–C10, U, S1–S4. Kernlogik in `src/lib/venues` ohne I/O, Zeit als Parameter; Datenzugriff nur über `VenueRepository`; keine Komponente importiert `@supabase/*`; Meldungstexte je einmal in `src/lib/venues` und von `supabase-error-translation.ts` wiederverwendet; Farben nur über Tokens.

| Nr. | Datei:Zeile | Prüfpunkt | Problem | Schweregrad |
| --- | --- | --- | --- | --- |
| 1 | src/lib/data/supabase-venue-repository.ts (listOccupancy) | C | Betreibersicht filtert mit `gte('ends_at', von)`; berührende Buchungen werden geladen, im Kalender aber verworfen. | Hinweis |
| 2 | src/components/venues/occupancy-calendar.tsx | U6 | Bei 390 px werden lange Betreiber-Details umbrochen; lesbar (Screenshot `mobil-390-halle-belegung-betreiber.png`). | Hinweis |

## Prüfläufe
`make check` (07.12.2026, Stand 4b72335): ESLint 0 Befunde, `tsc` 0 Fehler, Vitest 51 Dateien bestanden / 1 übersprungen, **504 Tests bestanden, 2 übersprungen** (Supabase-Integration ohne Zugangsdaten).
`npm run build`: erfolgreich (14 Seiten, `/hallen/[id]` als Partial Prerender).
`make e2e` (`npx playwright test`, Mobile + Desktop Chrome, Demo-Modus, Offline-Karte): **186 bestanden, 2 übersprungen** (vorhandene nur-mobil/nur-Desktop-Tests aus F-31), 0 fehlgeschlagen.
`make coverage` (geänderte `src/lib`-Dateien, Zeilen): `src/lib/venues` gesamt 100 % Zeilen / 93,6 % Zweige (berlin-clock 100/68,8, occupancy-calendar 100/88,9, operator-view 100/88,9, booking-status 100/95); `local-venue-repository.ts` 100 % Zeilen, `supabase-venue-repository.ts` 100 % Zeilen / 75 % Zweige, `booking-row-mapping.ts`/`venue-row-mapping.ts` 100 % Zeilen, `supabase-error-translation.ts` 100 % Zeilen. Gesamt 94,96 % Zeilen.
Supabase-Integration gegen echte Datenbank: **nicht gelaufen** (Migration 0003 nicht angewendet).

## Bug-Tickets (Entwürfe)
Keine Verhaltensfehler gefunden.

## Technische Schulden
- Supabase-Integrationstests für E-8 (RLS, RPCs, Exclusion-Constraint) fehlen; erst nach Anwenden von 0003 möglich.
- Diff des Epics ist mit über 7 000 Zeilen weit größer als die 400-Zeilen-Grenze des Leitfadens; das menschliche Review sollte je Story (Commits) erfolgen.

## Mensch muss selbst lesen
Mensch muss diesen Code selbst lesen. `supabase/migrations/0003_venue_booking_pilot.sql` (Tabellen, RLS-Policy `booking_requests_select_involved`, RPCs `set_operator_role`, `save_venue`, `request_booking`, `decide_booking_request`, `cancel_booking_request`, `list_venue_occupancy` (auch `anon`), neues `create_event`, Exclusion-Constraint), `supabase/seed.sql` (Testhallen). Migration ist nicht angewendet und nicht gegen eine Datenbank getestet.

Freigabe

---

# Review F-49, Fassung 2 (Raster Tage × Stunden)

Datum: 07.12.2026 · Geprüft: Commits `bc0f0a5` (Spec), `f69d298` (Schnittstelle), `6f69b51` (Tests), `e875752` (Umsetzung) auf Branch `feature/F-49-belegung-raster`, HEAD `e875752` · Umfang: `src/lib/venues/occupancy-grid.ts` (+ Test), `src/components/venues/occupancy-calendar.tsx` und `.module.css`, `e2e/f-49-belegung.spec.ts`, `e2e/f-37-hallen-aufklappen.spec.ts`, `specs/F-49/spec.md` · Prüfende Rolle: reviewer (Agent) · Leitfaden: `docs/review-leitfaden.md`
Ergebnis: Freigabe (nichts blockierend; fünf Befunde „wichtig“, REV-03 bis REV-07, vor dem Merge beheben oder vom Menschen bewusst annehmen)

Nummerierung: Die Befunde 1 und 2 der Fassung 1 gelten als REV-01 und REV-02; Fassung 2 zählt ab REV-03 weiter.

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK6 | ja, 6 Unit-Tests, Orakel als vollständige Zustandslisten je Zelle | ja | Spalten 10–21, Mo/Sa/So wie spezifiziert; zusätzlich Randfälle (nur Werktage, 09:30–17:15) |
| AK7 | ja, 3 Unit-Tests mit wörtlichen Beschriftungen | ja, für Buchungen auf halben Stunden | Buchungen, die nicht auf :00/:30 liegen, werden falsch als „frei“ gezeigt (REV-05) |
| AK8 | ja, 6 Unit-Tests (Details, keine Namen öffentlich, `empty`) | ja | |
| AK9 | E2E: 3 Tests in `f-49-belegung.spec.ts`, Zelle in offener Hallenzeile über `F-37 AK2a` | ja | Text „Keine Öffnungszeiten in diesen 7 Tagen“ auf keiner Ebene geprüft (REV-08); Namen und Zustandswörter für Sehende nicht sichtbar (REV-04) |
| AK10 | E2E, prüft Seitenbreite, Überlauf des Kastens und Lage der Tagesspalte nach Scrollen | ja | Test wackelt wegen Einblend-Animation beim ersten Laden (REV-06) |
| AK5 (angepasst) | ja, drei Tests lesen Zellen statt Textzeilen | ja (über zugängliche Namen) | Absicht erhalten, siehe unten |
| Q1 | Zellbeschriftung je Zelle, Tabelle mit `th scope=row/col`, Caption | teilweise | Streifen für belegt/bestätigt vorhanden; frei, angefragt und geschlossen nur durch Farbe mit Kontrast ≈ 1:1 unterscheidbar (REV-03) |
| Q2 | nicht automatisiert | teilweise | Zellen 28 px (gemessen `td` 28 px), 200 ms und `prefers-reduced-motion` beim Blättern ja; Hellgelb nur lokal (REV-07); Bewegung auch beim ersten Laden (REV-06) |

**Testreihenfolge (A5):** Stub `f69d298` (nur Typen und werfende Rümpfe) → Tests `6f69b51` → Umsetzung `e875752`. `git diff 6f69b51 e875752 -- '*.test.*' e2e/ tests/` ist leer; Arbeitsbaum sauber. Alle Commits beginnen mit `F-49:`, Issue #10 genannt.
**Angepasste Tests (keiner gelöscht):** `F-49 AK5` (drei Tests) und `F-37 AK2a: der Kalender der offenen Zeile …` lesen statt „18:00–20:00 Belegt“ die Zelle „<Wochentag> 18:00–19:00 belegt“; die Negativprüfungen (keine Namen, kein „Angefragt“) bleiben und wurden um `getByRole('cell', { name: /angefragt/ })` = 0 ergänzt. Nora-Test prüft weiter „bestätigt · Lea · 8 Personen · Badminton“ und „angefragt · … Tom · 6 Personen · Volleyball“. Blättertest unverändert im Orakel. Absicht erhalten; Orakel nicht abgeschwächt (eine Zelle statt der Zweistundenspanne ist gleich streng, weil die Spanne jetzt aus Zellen besteht).
**Nicht in der Spec, aber gebaut:** nichts Neues (Hinweiszeile für Betreiber bleibt aus Fassung 1).
**Umgangene Regeln (A6):** keine (`any`, `@ts-ignore`, `eslint-disable`, `skip`/`only`, `console.log`, `as unknown as` im Diff nicht vorhanden).

**Zellbeschriftung als visuell verborgener Text statt `aria-label`:** angenommen, sogar vorzuziehen. `aria-label` auf `td` ist zwar zulässig, wird aber von Screenreadern im Tabellenmodus uneinheitlich angesagt (häufig wird der Inhalt statt des Labels gelesen); echter Textinhalt wird überall gelesen, ergibt denselben zugänglichen Namen und macht die Negativprüfungen der E2E-Tests (`not.toContainText('Tom')`) strenger. Die Halbzellen sind `aria-hidden`, `.cell` hat `position: relative`, die Seite läuft nicht über (gemessen). Nachteile, hinnehmbar: Text taucht beim Kopieren und in der Seitensuche auf; die Beschriftung wiederholt Tag und Stunde, die Screenreader zusätzlich aus den Kopfzellen ansagen. Das eigentliche Problem ist nicht die Technik, sondern dass Sehende denselben Inhalt nicht sehen (REV-03, REV-04).

## Stufe 2: Entwurf und Codequalität
Geprüft: E1–E7, C1–C10, U1–U6. Kernlogik `occupancy-grid.ts` in `src/lib/venues`, ohne Oberfläche, ohne Uhr; nutzt `buildOccupancyDays`, `formatClock`, `parseClock` (keine neue Zeitlogik). Funktionen klein (je 2–8 Zeilen, kognitive Komplexität ≤ 3, geschätzt; kein sonarjs im Projekt), öffentliche Funktionen und Typen kommentiert mit Zweck, Eingaben, Rückgabe, Fehlerfällen, Feature-ID. Namen nach Standard (`buildOccupancyGrid`, `describeGridCell`, `GridRowView`). Mobil 360 px (Pixel 7, Probe): `documentElement.scrollWidth` 360, Kasten 326 px breit, Inhalt 476 px, Tagesspalte bleibt beim Scrollen stehen.

| ID | Datei:Zeile | Prüfpunkt | Schweregrad | Beschreibung | Empfehlung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REV-03 | `src/components/venues/occupancy-calendar.module.css:160-175` | U2, Q1 (WCAG 1.4.1, 1.4.11) | wichtig | Frei (`--ok-soft` #E8F3ED), angefragt (#FBF1D3) und geschlossen (`--surface-muted` #EFEDE8) unterscheiden sich für Sehende nur durch Farbe, untereinander mit Kontrast 1,01–1,04:1, gegen Weiß 1,14–1,17:1. Die Textbeschriftung ist visuell verborgen. Im Screenshot (Betreibersicht, Desktop) sind Angefragt und Frei kaum zu trennen. Die Umsetzung folgt Q1/Q2 wörtlich (nur belegt/bestätigt mit Streifen), Q1 verlangt aber zugleich „Farbe ist nicht die einzige Unterscheidung“. | planner: Q1/Q2 schärfen; coder: zweites Merkmal für „angefragt“ (z. B. gepunktetes Muster oder Rand in `--warn`) und „geschlossen“ (z. B. Schraffur in `--line-strong` oder deutlich dunkleres Grau), Kontrast der Zellgrenzen ≥ 3:1 zum Nachbarzustand. | offen |
| REV-04 | `src/components/venues/occupancy-calendar.tsx:47` | A4, U2 | wichtig | Details der Betreibersicht („Tom · 6 Personen · Volleyball“) und die Zustandswörter stehen nur im verborgenen Text. Eine sehende Betreiberin sieht nur Farbflächen, keine Namen; in Fassung 1 standen sie sichtbar da (AK2/AK5: „zeigt … mit Tom“). Die E2E-Tests sind grün, weil sie den zugänglichen Namen prüfen. Antippen ist laut Spec ausgeschlossen. | Mensch/planner entscheiden: entweder sichtbare Angaben für die Betreibersicht (z. B. Liste der Anfragen der Woche unter dem Raster) oder bewusst annehmen mit Verweis auf den Betreiberbereich. | offen |
| REV-05 | `src/lib/venues/occupancy-grid.ts:44-49` | C (Verhalten), FB-25 | wichtig | `buildHalf` nimmt den Zustand des Abschnitts, der den **Beginn** der Halbstunde abdeckt. Eine bestätigte Buchung 18:15–18:30 (Berliner Zeit) ergibt die Zelle „Mo 18:00–19:00 frei“, ebenso 18:40–19:00 und 18:10–18:20 (Probe). Das Anfrageformular erlaubt jede Minute (`booking-request-form.tsx:83-84`, `type="time"`). Gruppen sehen belegte Zeit als frei. | Spec ergänzen (AK7): eine Hälfte zeigt den stärksten Zustand aller Abschnitte, die sie überlappen (bestätigt/belegt > angefragt > frei; geschlossen nur, wenn ganz geschlossen); tester ergänzt Unit-Test, coder passt `buildHalf` an. Bug-Ticket unten. | offen |
| REV-06 | `src/components/venues/occupancy-calendar.tsx:127-137` | Q2, U6, A2 | wichtig | `AnimatePresence initial={false}` wirkt nur auf Kinder beim ersten Rendern; das Raster kommt erst nach „lädt“ dazu und gleitet daher auch beim ersten Laden von x = 12 px ein (gemessen: Transform 9,4 → 1,1 → 0 px in ca. 150 ms). Q2 erlaubt Bewegung nur beim Blättern. Folge: `F-49 AK10` misst Kasten und Tagesspalte nacheinander während der Bewegung und wackelt: 1 Fehlschlag im ersten Lauf (Desktop Chrome, Tagesspalte 1,3 px links vom Kasten), 1 von 108 im Wiederholungslauf (Mobile Chrome), 0 von 16 einzeln. Ursache schon in Fassung 1 angelegt, durch AK10 jetzt sichtbar. | coder: Einblenden nur nach Blättern (z. B. `initial={false}` am `motion.div`, solange nicht geblättert wurde); Tests bleiben unverändert. | offen |
| REV-07 | `src/components/venues/occupancy-calendar.module.css:3-4` | U4 | wichtig | Lokale Variable `--warn-soft: #fbf1d3` ist ein harter Hex-Wert in einer `*.module.css`. Der Kommentar „docs/design.md nennt es“ stimmt nicht: `docs/design.md` hat kein Hellgelb-Token, Q2 sagt nur „hellgelb“. Ein lokales Token umgeht die Regel „neue Farbe = neues Token in `docs/design.md`“. | `--warn-soft` in `src/app/globals.css` und in die Token-Tabelle von `docs/design.md` aufnehmen (mit Verwendung), lokale Definition und falschen Kommentar entfernen. Zusammen mit REV-03 lösen. | offen |
| REV-08 | `src/components/venues/occupancy-calendar.tsx:87` | A1, A3 | Hinweis | Satz aus AK9 „Ohne Zeitfenster steht ‚Keine Öffnungszeiten in diesen 7 Tagen‘“ ist auf keiner Ebene geprüft; geprüft ist nur `empty` im Unit-Test. E2E ist nicht erreichbar (Hinweis tester), Komponententests mit Testing Library gibt es im Projekt aber (z. B. `src/components/event/event-card.test.tsx`). | tester: Komponententest für `OccupancyCalendar` mit Halle ohne Zeitfenster, oder Text als Konstante in `src/lib/venues` mit Unit-Test. | offen |
| REV-09 | `src/components/venues/occupancy-calendar.tsx:22-24`, `src/lib/venues/occupancy-grid.ts:23-29`, `src/lib/venues/occupancy-calendar.ts:19-24` | E6, C5 | Hinweis | Zustandswörter stehen an drei Stellen: klein im Raster, groß in `segmentLabels`, „Geschlossen“ als Literal in der Komponente. | Eine Funktion in `occupancy-grid.ts` (z. B. `describeGridState`) für Legende und Beschriftung. | offen |
| REV-10 | `src/lib/venues/occupancy-grid.ts:52`, `:31-33` | E4, C5 | Hinweis | `shortWeekday` wird aus den ersten zwei Zeichen von `day.label` geschnitten und hängt damit am Format „Mo, 07.12.“; `readMinutes` macht aus ungültigen Uhrzeiten still 00:00 (einziger nicht abgedeckter Zweig). | Wochentag aus `weekdayLabels` und dem Tag ableiten; ungültige Zeiten nicht in 0 umdeuten (Abschnitte sind ohnehin gültig, Fallback entbehrlich). | offen |
| REV-11 | `src/components/venues/occupancy-calendar.tsx:17-20`, `.module.css:164-167` | U | Hinweis | Legende der Betreiberin zeigt „Belegt“ und „Bestätigt“ mit gleichem Farbfeld; „belegt“ kommt in der Betreibersicht nie vor (`operator-view.ts:42` liefert dort `confirmed`). Spec-konform (AK9 „zusätzlich“), aber verwirrend. | planner: Legende der Betreibersicht ohne „Belegt“ erwägen. | offen |
| REV-12 | `src/components/venues/occupancy-calendar.tsx:61` | U3 | Hinweis | Der Scrollkasten ist nicht fokussierbar. Chrome (ab 130) und Firefox machen Scrollkästen selbst fokussierbar, Safari nicht: dort können Tastaturnutzende bei 360 px die späten Stunden nicht erreichen. | `tabIndex={0}` mit `role="region"` und `aria-labelledby` auf die Caption, sichtbarer Fokus. | offen |
| REV-13 | `e2e/f-49-belegung.spec.ts:14`, `e2e/f-37-hallen-aufklappen.spec.ts:10` | E6 (Tests) | Hinweis | `tomorrowShortWeekday` ist in zwei E2E-Dateien wörtlich gleich. | tester: nach `e2e/support.ts` verschieben. | offen |
| REV-14 | Diff `bc0f0a5^..e875752` | Leitfaden „Größe“ | Hinweis | 534 Zeilen hinzu, 79 entfernt in `src/` und `e2e/` (über 400); davon 153 Zeilen Unit-Test. Gut prüfbar, da in vier Commits getrennt. | keine Aktion. | akzeptiert |

## Prüfläufe
`npm run lint`: ESLint 0 Befunde. `npm run typecheck`: `next typegen` und `tsc --noEmit` 0 Fehler.
`npm run test` (Vitest): 54 Dateien bestanden, 1 übersprungen; **529 Tests bestanden, 2 übersprungen** (Supabase-Integration ohne Zugangsdaten).
`npx vitest run --coverage` (Zeilen / Zweige / Funktionen): `src/lib/venues` gesamt 100 % / 93,71 % / 99,12 %; `occupancy-grid.ts` 100 / 93,75 / 100 (fehlender Zweig: `?? 0` in `readMinutes`, REV-10); `occupancy-calendar.ts` 100 / 88,88 / 95; `berlin-clock.ts` 100 / 68,75 / 100; `operator-view.ts` 100 / 88,88 / 100. Gesamt 95,1 % Zeilen.
E2E (`npx playwright test e2e/f-49-belegung.spec.ts e2e/f-37-hallen-aufklappen.spec.ts`, saubere Kopie, Port 3071, Mobile + Desktop Chrome): erster Lauf **35 bestanden, 1 fehlgeschlagen** (`F-49 AK10`, Desktop Chrome, REV-06); `-g AK10 --repeat-each 8`: 16 bestanden; beide Dateien `--repeat-each 3`: **107 bestanden, 1 fehlgeschlagen** (`F-49 AK10`, Mobile Chrome). Alle übrigen Tests stabil grün.
`npm run build` und volle Playwright-Suite: in diesem Schritt nicht gelaufen (coder meldet 216/2 übersprungen).

## Bug-Tickets (Entwürfe)
**BUG-Entwurf: Raster zeigt belegte Viertelstunden als frei** (REV-05)
- Schritte: Halle mit Zeitfenster Mo 16:00–22:00; bestätigte Buchung Mo 18:15–18:30 (oder 18:40–19:00); Hallenseite öffnen, Zelle 18 lesen.
- Erwartet: Zelle 18 zeigt (mindestens in der betroffenen Hälfte) „belegt“.
- Tatsächlich: „Mo 18:00–19:00 frei“, Zelle ganz hellgrün.
- Schweregrad: mittel (falsche Verfügbarkeit, Anfrage scheitert erst bei der Betreiberin). Betroffene Story: F-49 (AK7), F-33.

**BUG-Entwurf: Belegungsraster gleitet beim ersten Laden ein; AK10 wackelt** (REV-06)
- Schritte: Hallenseite öffnen, Lage des Rasters in den ersten 200 ms messen; oder E2E `F-49 AK10` mehrfach parallel laufen lassen.
- Erwartet: Bewegung nur beim Blättern (Q2), Raster steht sofort.
- Tatsächlich: Raster gleitet 12 px von rechts ein; AK10 schlug in 2 von ca. 130 Läufen fehl.
- Schweregrad: niedrig (Optik, wackelnder Test). Betroffene Story: F-49 (Q2, AK10).

## Doku, die noch das alte Textzeilen-Bild zeigt (für `sync`)
- `docs/architecture.md:547`, `:623`, `:848-851` (Klassendiagramm nur `OccupancyCalendar`, ohne `occupancy-grid`/`buildOccupancyGrid`/`describeGridCell`), `:971` (Anforderung → Realisierung ohne `occupancy-grid` und ohne offene Hallenzeile); gespiegelt in `abgabe/design.md:164`, `:269`, `:1800-1828`, `:2197` und gerendert in `abgabe/diagramme/design-32.svg`.
- `docs/diagramme/design-29-halle-finden.md:29` („7 Tage ‚Frei‘ / ‚Belegt‘“ statt Raster mit Legende), gerendert in `abgabe/diagramme/design-29.svg`.
- `docs/design.md` Token-Tabelle: kein Hellgelb-Token, kein Abschnitt zu Belegungsfarben/Streifen (REV-07).
- `docs/traceability.md`: keine Zeilen für F-49 AK6–AK10 (`make trace`).
- `abgabe/testing.md:123` (Testzahlen ohne `occupancy-grid.test.ts`, 15 Tests), `:328-330` (alte AK5-Titel „Belegt“/„Angefragt“, AK9/AK10 fehlen), `:448` (Zahlen Stand 4b72335); `docs/testing/testfaelle.md` ohne F-49-Fassung-2-Fälle.
- `abgabe/requirements.md:242-243` („Gruppen nur ‚Frei‘/‚Belegt‘, der Betreiber zusätzlich ‚Angefragt‘ mit Kurzangaben“ – Kurzangaben sind jetzt nur für Screenreader lesbar, REV-04), `:1697` („AK1–AK5 grün“).
- `abgabe/installation.md:70` („Belegungskalender zeigt die nächsten 7 Tage“ – Raster und Legende nennen).
- `docs/testing/nutzertest-plan.md:76` und `docs/feedback/vorlage-nutzertest-protokoll.md:73` (Beobachtungspunkt „‚Frei‘/‚Belegt‘ richtig gelesen?“ auf Raster/Legende umstellen).
- `abgabe/praesentation-6/build_p6_kompakt.py:432` (Screenshot `desktop-halle-anfrage.png` zeigt den alten Kalender, neu aufnehmen) und `:243`, `:274`.
- `specs/F-49/spec.md` Abschnitte „Szenario“ und „Oberfläche“ beschreiben noch Textzeilen („18:00–20:00 ‚Belegt‘“, „je Tag eine Zeile mit Abschnitten“); als Fassung 1 kennzeichnen oder anpassen (planner).

## Technische Schulden
- REV-08 bis REV-13 können aufgeschoben werden (keine Fehlfunktion, geringe Folgen).
- REV-03/REV-07 und REV-04 brauchen eine Entscheidung zu Q1/Q2 und zur Betreibersicht; werden sie nicht vor dem Merge behoben, als Schuld mit Begründung in `docs/tech-debt.md` eintragen.

## Zusammenfassung
blockierend 0 · wichtig 5 (REV-03 bis REV-07) · Hinweis 7 (REV-08 bis REV-14).

## Mensch muss selbst lesen
Fassung 2 ändert weder Login, Rechte, Zahlungen noch das Datenbankschema (keine Migration, `listOccupancy` unverändert). Das menschliche Review aus Fassung 1 (Migration 0003, `list_venue_occupancy`) bleibt offen.

Freigabe
