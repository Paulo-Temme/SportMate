> Hinweis (07.12.2026, ADR-0013): Dieses Review entstand unter der Pilot-Story-ID F-36 („Betreiber bietet Halle an“), heute F-42 (Rolle) und F-43 (Halle pflegen). Die IDs im Text sind unverändert.

# Review F-36

Datum: 07.12.2026 · Geprüft: `git diff develop...HEAD` bei Commit 4b72335 (Branch `feature/E-8-hallenpilot`; `main` ist für dieses Epic nicht die Basis) · Leitfaden: `docs/review-leitfaden.md`
Ergebnis: Freigabe (Agenten-Review; menschliches Review offen)

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK1 | ja (Repository, Supabase-Ersatz, E2E Schalter) | ja | |
| AK2 | ja (Repository, Integration, Zeilenabbildung, E2E) | ja | |
| AK3 | ja, 20 Tabellenfälle + Randwerte | ja | |
| AK4 | ja | ja | |
| AK5 | E2E (Liste, `map-venue`, Navigation) | ja | Komponententest durch E2E ersetzt (in Spec vermerkt) |

Nicht in der Spec, aber gebaut: Seitenleiste/Tab-Leiste markiert `/hallen` als „Entdecken“ und `/betreiber`, `/meine-anfragen` als „Profil“ (Navigation, unkritisch).
Tests vor Code committet, Feature-ID in allen Commits: ja. Je Story erst Test-Commit, dann Umsetzung; Testkorrekturen als eigene „Tests korrigiert“-Commits vor der Umsetzung (F-36 1d4448f, F-35 aade797, F-38 1b20050), Orakel jeweils unverändert. F-33 und F-34 haben bewusst einen gemeinsamen Test- und Umsetzungs-Commit (Präfix F-33), siehe Log.
Umgangene Regeln: keine (`any`, `@ts-ignore`, `eslint-disable`, `skip/only` im neuen Code nicht vorhanden; `as never` nur in einem Test für absichtlich ungültige Eingaben, `as unknown as` nur an der Supabase-Grenze mit Kommentar).

## Stufe 2: Entwurf und Codequalität
Geprüft: E1–E7, C1–C10, U, S1–S4. Kernlogik in `src/lib/venues` ohne I/O, Zeit als Parameter; Datenzugriff nur über `VenueRepository`; keine Komponente importiert `@supabase/*`; Meldungstexte je einmal in `src/lib/venues` und von `supabase-error-translation.ts` wiederverwendet; Farben nur über Tokens.

| Nr. | Datei:Zeile | Prüfpunkt | Problem | Schweregrad |
| --- | --- | --- | --- | --- |
| 1 | src/lib/events/failure-message.ts:3 | E2 | Kernlogik `events` importiert jetzt `venues/venue-error` (nur für die Fehlermeldung). Richtung bleibt innerhalb der Kernlogik, aber `venues` importiert auch `events` → gegenseitige Abhängigkeit der Module (kein Laufzeitzyklus). | sollte |
| 2 | src/components/map/cluster-pill.tsx | U5 | Gruppen-Marker sagt „N Treffen an dieser Stelle“ auch im Bereich „Hallen“. | Hinweis |
| 3 | src/lib/venues/venue-presentation.ts (describeOpeningHours) | U | Gleiche Zeitfenster an mehreren Tagen werden einzeln gelistet (7 Zeilen bei täglich gleichen Zeiten). | Hinweis |
| 4 | src/components/map/location-picker.tsx | U | Ortswahl heißt „Treffpunkt auf der Karte“ auch im Hallenformular. | Hinweis |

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
