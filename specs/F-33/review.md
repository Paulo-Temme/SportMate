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
