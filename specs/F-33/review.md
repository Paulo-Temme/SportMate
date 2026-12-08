# Review F-33

Datum: 07.12.2026 · Geprüft: `git diff develop...HEAD` bei Commit 4b72335 (Branch `feature/E-8-hallenpilot`; `main` ist für dieses Epic nicht die Basis) · Leitfaden: `docs/review-leitfaden.md`
Ergebnis: Freigabe (Agenten-Review; menschliches Review offen)

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK1 | ja: Unit, lokales Repository, Supabase-Ersatz, E2E | ja | E2E mit Datum +3 Tage statt fest 10.12. (Uhr) |
| AK2 | ja | ja | Meldung am Feld Ende, `aria-invalid` |
| AK3 | ja, Schlüsselliste exakt | ja | `toOperatorRequestView` übernimmt Felder einzeln |
| AK4 | E2E | ja | Hinweis steht am Kalender |
| AK5 | ja, 21 Tabellenfälle | ja | |
| AK6 | ja | ja | |

Nicht in der Spec, aber gebaut: Hinweistext „Der Betreiber erhält nur Name und Kontakt …“ im Formular (unterstützt NFR-7, unkritisch).
Tests vor Code committet, Feature-ID in allen Commits: ja. Je Story erst Test-Commit, dann Umsetzung; Testkorrekturen als eigene „Tests korrigiert“-Commits vor der Umsetzung (F-36 1d4448f, F-35 aade797, F-38 1b20050), Orakel jeweils unverändert. F-33 und F-34 haben bewusst einen gemeinsamen Test- und Umsetzungs-Commit (Präfix F-33), siehe Log.
Umgangene Regeln: keine (`any`, `@ts-ignore`, `eslint-disable`, `skip/only` im neuen Code nicht vorhanden; `as never` nur in einem Test für absichtlich ungültige Eingaben, `as unknown as` nur an der Supabase-Grenze mit Kommentar).

## Stufe 2: Entwurf und Codequalität
Geprüft: E1–E7, C1–C10, U, S1–S4. Kernlogik in `src/lib/venues` ohne I/O, Zeit als Parameter; Datenzugriff nur über `VenueRepository`; keine Komponente importiert `@supabase/*`; Meldungstexte je einmal in `src/lib/venues` und von `supabase-error-translation.ts` wiederverwendet; Farben nur über Tokens.

| Nr. | Datei:Zeile | Prüfpunkt | Problem | Schweregrad |
| --- | --- | --- | --- | --- |
| 1 | src/components/venues/booking-request-form.tsx:150 | U/A4 | Betreiberin sieht auf ihrer eigenen Halle ebenfalls das Anfrageformular und könnte sich selbst anfragen. | Hinweis |
| 2 | src/lib/data/supabase-venue-repository.ts:75 | E5 | `requestBooking` prüft mit `new Date()` (wie `SupabaseEventRepository`); Datenbank prüft ohnehin erneut. | Hinweis |
| 3 | src/components/venues/booking-draft.ts:31 | C4 | Kontakt ist bei Demo-Personen leer vorbelegt (kein E-Mail); Nutzer muss tippen – gewollt. | Hinweis |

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

## Fassung 2

Datum: 08.12.2026 · Geprüft: Branch `feature/F-33-anfrage-ohne-sportart`, Commits 94daaca (Spec), f04b6ea (Rumpf), e37f61a (Tests), 711470c (Locator), 71532b2 (Umsetzung); HEAD 71532b2 · Prüfende Rolle: reviewer (Agent) · Leitfaden: `docs/review-leitfaden.md`
Umfang: `src/lib/venues` (responsible-person, booking-validation, operator-view, venue-model), `src/lib/data` (local-venue-repository, booking-row-mapping, supabase-error-translation), `src/components/venues` (booking-draft, booking-request-form, my-requests-view, operator-requests), `supabase/migrations/0005_booking_without_sport.sql` (nur offensichtliche Punkte; Sicherheit gesondert), Tests und E2E. Diff 9b2120d..71532b2: 23 Dateien, +455/−68 (über der Richtgröße 400, davon etwa 210 Zeilen Tests).
Ergebnis: Freigabe (Agenten-Review; menschliches Review offen). Nichts Blockierendes, 2 wichtig, 7 Hinweise.

### Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK7 | ja, E2E: kein Feld/keine Auswahl/kein Text „Sportart“, Name und Kontakt ohne `textbox`, „Kommt aus deinem Konto“, Anfrage unter „Meine Anfragen“ (`toHaveCount(1)`), Nora sieht Lea und Kontakt ohne Sportart und ohne „null“ | ja | Werte als `<p><span>Beschriftung</span> <strong>Wert</strong></p>` (REV-08) |
| AK8 | ja, Unit: `resolveResponsiblePerson` mit und ohne E-Mail; `sport: null` angenommen, Tischtennis abgelehnt | ja | die beiden Prüfungsfälle waren nach dem Rumpf schon grün (REV-10) |
| AK9 | ja, Unit (lokal: übergebene Werte „Mallory“ werden ersetzt; Supabase-Ersatz: ohne `p_responsible_name`/`p_contact`, `p_sport` nur mit Sportart; Lesen `sport: null`; Betreibersicht gleiche Schlüssel) und Integration (Lea → Nora) | ja | Supabase prüft übergebene Name/Kontakt trotzdem clientseitig (REV-07) |
| AK10 | manuell M3, offen | im Code ja | zusätzlicher Fehlercode `CONTACT_MISSING`, obwohl AK10 „Fehlercodes bleiben gleich“ sagt (REV-04) |
| AK1–AK6 | weiter grün | ja | angepasste Tests siehe unten |

Tests vor Code: ja. Reihenfolge Spec (94daaca) → Rumpf (f04b6ea, `resolveResponsiblePerson` wirft) → Tests (e37f61a, laut Log 11 rot) → Locator-Korrektur (711470c, nur Test, Erwartung gleich) → Umsetzung (71532b2). `git diff 711470c 71532b2 -- e2e tests '*.test.ts' '*.test.tsx'` ist leer: die Umsetzung hat keine Testdatei verändert. Alle Commits beginnen mit `F-33:`, Issue #8 steht im Backlog.
Angepasste Tests (Liste in der Spec) behalten ihre Absicht: `fillRequest` füllt nur noch Datum, Zeiten, Personen; F-33 AK1 (E2E) prüft weiter Halle und Status, jetzt über Tag und Uhrzeit statt „Volleyball“; `local-booking-requests` AK1 erwartet den Kontakt aus dem Konto; `booking-row-mapping` F-34 AK2 prüft weiter das Häkchen. Kein Test gelöscht, keine Erwartung abgeschwächt.
Umgangene Regeln: keine (`skip`/`only`/`any`/`@ts-ignore`/`eslint-disable`/`console.log` im Diff nicht vorhanden; `as unknown as` nur in Tests für Mock-Aufrufe).
Nicht in der Spec, aber gebaut: Fehlercode `CONTACT_MISSING` und dessen Text (REV-04), Sonderfall „Demo-Konto ohne E-Mail“ in `isValidContact` (REV-09).

### Stufe 2: Entwurf und Codequalität
Geprüft E1–E7, C1–C10, U1–U6; S nur offensichtlich. Kernlogik ohne UI- oder Datenimporte (`responsible-person.ts` importiert nur den Typ `AuthUser`); Funktionen klein (größte geänderte: `RequestFields`, ein Ausdruck ohne Verzweigung; `describeBlockDetail` jetzt verzweigungsärmer), kognitive Komplexität überall deutlich unter 15; Kopfkommentare und Funktionskommentare aktualisiert; Namen nach Standard. Name und Kontakt werden an genau einer Stelle bestimmt (`resolveResponsiblePerson`) und von Formular, Entwurf und lokalem Repository genutzt.

Entscheidung `responsibleName`/`contact` bleiben in `BookingRequestInput`, werden aber ignoriert: vertretbar als kleinste Änderung (Prüfung, `createBookingRequest`, AK3/AK5-Tests bleiben unverändert; der Kommentar in `venue-model.ts:60-63` sagt es). Nachteil: Der Typ verlangt Werte, die keiner nutzt, und die beiden Repositories behandeln sie verschieden (REV-07). Als technische Schuld vormerken: Eingabe ohne Person für `requestBooking`, interner Typ mit Person für Prüfung und Erzeugung.
`isValidContact` mit dem Demo-Text: im Demo-Modus nötig, sonst scheitert jede Demo-Anfrage. Der Text kann nicht mehr eingetippt werden (kein Eingabefeld), im Supabase-Modus lehnt die Datenbank ein Konto ohne E-Mail mit `CONTACT_MISSING` ab. Akzeptabel, aber nicht in der Spec festgehalten (REV-09).
Sportart `null` in allen Anzeigen: „Meine Anfragen“ (`my-requests-view.tsx:42`) und Betreiberliste (`operator-requests.tsx:30`) lassen „Sportart ·“ weg; Belegung der Betreiberin (`describeBlockDetail`, F-49) zeigt „Lea · 3 Personen“; F-50 (`booking-link.ts`, `booking-choice.tsx`) nutzt die Sportart nicht. Per Probe im Browser bestätigt: nirgends „null“.

| ID | Datei:Zeile | Prüfpunkt | Schweregrad | Beschreibung | Empfehlung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REV-04 | `src/lib/data/supabase-error-translation.ts:24` | C5, S4, A4 | wichtig | `CONTACT_MISSING` steht in `eventMessages` (Treffen-RPCs). `request_booking` wird aber mit `translateVenueError` übersetzt, das nur `venueMessages` kennt (`:115`, `:174-177`). Probe: `translateVenueError({ message: 'CONTACT_MISSING' }).message` ergibt „Das hat nicht geklappt. Bitte später erneut versuchen.“ Der neue Text wird nie gezeigt. Kein Test deckt den Code (Code ohne vorher roten Test). Zudem nennt AK10 „Fehlercodes … bleiben gleich“, die Migration führt einen neuen Code ein; der Text verspricht „ergänze sie im Profil“, das Profil kann keine E-Mail ändern (`profile-view.tsx:58`). | Eintrag nach `venueMessages` verschieben, Text auf eine mögliche Handlung kürzen, Unit-Test „F-33 AK10: CONTACT_MISSING → …“ (tester zuerst); AK10 in der Spec um den Code ergänzen. | offen |
| REV-05 | `src/components/venues/booking-request-form.tsx:116`, `:125` | U1, C5 | wichtig | Fehler zu den Feldern `responsibleName`, `contact` (und `sport`) werden in `errors` gesetzt, aber kein Element zeigt sie mehr (Felder sind jetzt Text). Folge: Knopf „Anfrage senden“ tut sichtbar nichts. Erreichbar im Supabase-Modus bei E-Mail-Adressen über 120 Zeichen (Prüfung `contactMax`, Constraint `booking_requests_contact_length` → `VenueError` mit `field: 'contact'`, per Probe bestätigt). | Fehler ohne sichtbares Feld als Meldung (`role="alert"`) unter den Kontowerten oder als Toast zeigen; E2E- oder Komponententest dazu. | offen |
| REV-06 | `src/lib/venues/operator-view.ts:33`, `src/components/venues/my-requests-view.tsx:42` | A1, C9 | Hinweis | Der Zweig ohne Sportart in `describeBlockDetail` (F-49) und in „Meine Anfragen“ hat keinen Test (einziger Test `occupancy-calendar.test.ts:57` mit Volleyball; E2E AK7 prüft „ohne Sportart“ nur in der Betreiberliste). Mutation `filter(Boolean)` → ohne Filter überlebt. Verhalten per Probe korrekt. | Unit-Test `describeBlockDetail({ sport: null })` = „Lea · 10 Personen“; in E2E AK1 `not.toContainText('null')`. | offen |
| REV-07 | `src/lib/data/supabase-venue-repository.ts:74` | E6, A4 | Hinweis | Supabase prüft mit `validateBookingInput(input, …)` die übergebenen, nicht gesendeten Werte für Name und Kontakt; lokal werden sie vorher durch das Konto ersetzt (`local-venue-repository.ts:127`). Ein Aufruf mit ungültigem Namen scheitert also nur im Supabase-Modus, obwohl der Name ignoriert wird. Über die Oberfläche nicht erreichbar (sie übergibt die Kontowerte). | Mit REV-Schuld „Eingabe ohne Person“ lösen oder vor der Prüfung ebenfalls `resolveResponsiblePerson` anwenden. | offen |
| REV-08 | `src/components/venues/booking-request-form.tsx:74-80` | U2 | Hinweis | Kontowerte sind lesbar und ohne `textbox` (AK7), aber Beschriftung und Wert sind nur über die Nähe verbunden (`<p><span>…</span> <strong>…</strong></p>`). Für Screenreader verständlich, semantisch schwächer als eine Beschreibungsliste. 390 px und 360 px: keine waagerechte Scrollleiste; Knopf 52 px hoch, Häkchen-Beschriftung 44 px (Probe). | Optional `<dl>`/`<dt>`/`<dd>`; Locator in AK7 (`xpath=..`) bliebe gültig, wenn `dt` und `dd` im selben Elternelement stehen. | offen |
| REV-09 | `src/lib/venues/booking-validation.ts:31-34` | A4, E6 | Hinweis | Sonderfall „Demo-Konto ohne E-Mail“ in der Fachprüfung: begründet (Log des coders), aber weder in AK8 noch in der Spec erwähnt. Das Profil nennt denselben Zustand „Demo-Person ohne E-Mail“ (`profile-view.tsx:58`), zwei Texte für eine Sache. | In der Spec bei AK8 ergänzen; Texte angleichen (eine Konstante). | offen |
| REV-10 | `src/lib/venues/booking-validation.ts:65` (Commit f04b6ea) | A5 | Hinweis | Der Rumpf-Commit „ohne Logik“ enthält die Logikänderung `sport !== null` vor den Tests; die AK8-Prüfungstests waren deshalb nie rot. Vom Compiler erzwungen und im Log offen benannt. | Keine Nacharbeit; in Learnings: bei Typweitung den Zweig im Rumpf werfen lassen. | akzeptiert (Compiler, dokumentiert) |
| REV-11 | `src/components/venues/booking-request-form.tsx:63-65` | E4 | Hinweis | `GuidePrice` braucht jetzt `user`, nur weil es `buildBookingInput` für Beginn und Ende aufruft. | Zeiten direkt aus dem Entwurf berechnen (`toBerlinIso`) oder kleine Hilfsfunktion in `booking-draft.ts`. | offen |
| REV-12 | `specs/F-33/spec.md:65`, Herkunft `:17` | D1 | Hinweis | Abschnitt „Oberfläche“ beschreibt weiter Sportart-Auswahl und vorbelegte, bearbeitbare Person. Herkunft nennt FB-26, das die Sportart als Pflichtangabe der Betreiberin nennt; Fassung 2 macht sie freiwillig und nimmt sie aus dem Formular. Außerdem gibt die App jetzt immer die Konto-E-Mail an die Betreiberin weiter (vorher konnte man eine Telefonnummer eintragen). | Oberfläche an Fassung 2 anpassen; Abweichung zu FB-26 und die Weitergabe der E-Mail in Spec/Nachvollziehbarkeit begründen. | offen |

Migration 0005 (nur Offensichtliches, Sicherheit separat): `security definer`, `set search_path = ''`, Identität aus `private.require_profile()`, `revoke … from public, anon, authenticated` und `grant … to authenticated` auf die neue Signatur, alte Signatur per `drop function` entfernt; Name aus `profiles.display_name` (2–40 Zeichen, passt in 2–60). Auffällig nur: neuer Code `CONTACT_MISSING` (REV-04) und E-Mails über 120 Zeichen enden in `INVALID_INPUT`/`contact` ohne sichtbare Meldung (REV-05). Mensch muss diesen Code selbst lesen.

### Prüfläufe
- `npm run lint`: 0 Befunde. `npm run typecheck`: 0 Fehler.
- `npm run test`: 57 Dateien bestanden / 1 übersprungen, **581 Tests bestanden, 2 übersprungen** (Supabase-Integration ohne Zugangsdaten).
- Coverage (`vitest --coverage`, nur `src/lib/venues` und `src/lib/data`): `src/lib/venues` 100 % Zeilen / 93,85 % Zweige; `src/lib/data` 89,63 % Zeilen / 78,33 % Zweige. Geänderte Dateien (Zeilen/Zweige): `responsible-person.ts` 100/100, `booking-validation.ts` 100/100, `operator-view.ts` 100/88,9, `booking-creation.ts` 100/100, `booking-row-mapping.ts` 100/100, `local-venue-repository.ts` 100/92,5, `supabase-error-translation.ts` 100/90,6, `supabase-venue-repository.ts` 100/76,1.
- E2E im Scratch-Ordner (eigene `playwright.config.ts`, Port 3071, Mobile + Desktop Chrome): `f-33-hallenanfrage`, `f-35-betreiber-entscheidet` (enthält F-40 AK2; eine eigene f-40-Datei gibt es nicht), `f-50-treffen-mit-halle` mit `--repeat-each 2`: **56 bestanden**, 0 fehlgeschlagen.
- Proben (danach gelöscht): Formular bei 390 und 360 px (keine waagerechte Scrollleiste, Barrierebaum ohne Eingabefeld für Person/Kontakt), Anfrage ohne Sportart in „Meine Anfragen“, Betreiberliste und Belegungsliste der Betreiberin ohne „null“; `translateVenueError` für `CONTACT_MISSING` und `booking_requests_contact_length`.
- Supabase gegen echte Datenbank: nicht gelaufen (M3 offen).

### Bug-Tickets (Entwürfe)
**BUG-Entwurf zu REV-04** – Konto ohne E-Mail: Hallenanfrage zeigt nur „Das hat nicht geklappt“
- Schritte: Supabase-Modus mit Migration 0005; Konto ohne E-Mail (z. B. Anmeldung über Telefon) anmelden; Halle anfragen.
- Erwartet: verständliche Meldung, dass dem Konto eine E-Mail fehlt.
- Tatsächlich: `request_booking` meldet `CONTACT_MISSING`, `translateVenueError` kennt den Code nicht, Toast „Das hat nicht geklappt. Bitte später erneut versuchen.“
- Schweregrad: wichtig · Story: F-33 (Fassung 2)

**BUG-Entwurf zu REV-05** – Kontofehler im Anfrageformular unsichtbar
- Schritte: Supabase-Modus; Konto mit E-Mail-Adresse über 120 Zeichen; Halle anfragen, alle Felder gültig, Häkchen, „Anfrage senden“.
- Erwartet: Meldung zum Kontakt.
- Tatsächlich: Prüfung setzt Fehler am Feld `contact`, das es nicht mehr gibt; nichts passiert sichtbar.
- Schweregrad: wichtig (selten) · Story: F-33 (Fassung 2)

### Technische Schulden
- `BookingRequestInput` trägt Name und Kontakt, die `requestBooking` ignoriert; Trennung in Eingabe ohne Person und internen Typ mit Person (REV-07). Aufschiebbar, weil die Oberfläche immer die Kontowerte übergibt.
- Supabase-Integrationstests für `request_booking` (0005) fehlen weiter; erst nach Anwenden der Migration möglich.

### Doku, die nachziehen muss (für `sync`)
- `docs/architecture.md`: RPC-Tabelle Z. 679 (neue Signatur ohne `p_responsible_name`/`p_contact`, `p_sport` Standard NULL, Code `CONTACT_MISSING`); ER-Diagramm `booking_requests.sport` (Z. ~925) als freiwillig; Datenregeln Z. 953–955 (Zeile `sport`: NULL oder angebotene Sportart; `responsible_name`/`contact` aus dem Konto); Migrationsliste um 0005.
- `abgabe/design.md`: gleiche Stellen gespiegelt (RPC-Liste Z. 234, Sequenz Z. 1317 „Sportart“, Datenregeln Z. 2002 ff., ER).
- `abgabe/requirements.md`: Use Case 7.2 Schritt 2 (Z. 1451) und Ergebnis (Z. 1458–1459); F-35 AK5 (Z. 768), F-49 AK2 (Z. 809) und Use Case Betreiber (Z. 1509) nennen „Sportart“ als feste Angabe.
- `docs/diagramme/design-30-halle-anfragen.md` Z. 20 und 32 (Eingabe ohne Sportart, Name/Kontakt aus dem Konto), danach `make diagrams`.
- `docs/traceability.md` FB-26 (Sportart als Pflichtangabe laut Feedback, jetzt freiwillig) und Zuordnung AK7–AK10.
- `specs/F-35/spec.md` Q2 (Z. 38) und Oberfläche (Z. 57): Sportart nur, wenn angegeben. `specs/F-34/spec.md` nennt keine Sportart. `specs/F-33/spec.md` Oberfläche (REV-12).
- `abgabe/implementation.md` Z. 67 (Migrationen um 0005), `abgabe/testing.md` E2E-Liste (F-33 AK7) und manueller Fall M3, `docs/konsistenz.md` Z. 18 (RPC-Quelle 0003 → auch 0005).

### Mensch muss selbst lesen
Mensch muss diesen Code selbst lesen. `supabase/migrations/0005_booking_without_sport.sql` (Spalte `booking_requests.sport` nullable, neuer Check, `request_booking` neu mit Name und E-Mail aus `profiles`/`auth.users`, Rechte). Nicht gegen eine Datenbank ausgeführt.

Zusammenfassung: 0 blockierend, 2 wichtig (REV-04, REV-05), 7 Hinweise (REV-06 bis REV-12).

Freigabe

### Nachtrag 08.12.2026 (Orchestrator)
REV-04/W1, REV-05, REV-08, REV-11 und P1 sind behoben (Tests `fe1fba4`, Umsetzung `ea0a0aa`); REV-06 durch Test abgesichert; REV-09 und REV-12 in der Spec geklärt (`1d93639`). Prüfläufe: Vitest 584 bestanden, 2 übersprungen; Playwright gesamt 228 bestanden, 2 übersprungen (zweiter Lauf des coder; im ersten Lauf eine Zeitüberschreitung in `smoke F-05 AK5` beim ersten Kompilieren von `/erstellen`, nicht berührt). Offen: REV-07 (`docs/tech-debt.md`), REV-10 akzeptiert, manueller Test M3. Keine erneute Prüfung durch den reviewer, weil kein Befund blockierend war.

### Nachtrag 08.12.2026 (planner, Abgleich A-01, KON-26)
Die RPC `set_operator_role` ist entfallen (Selbstvergabe der Betreiberrolle, siehe `specs/F-42/spec.md` und ADR-0012). Der Review bleibt als Stand der Prüfung unverändert.
