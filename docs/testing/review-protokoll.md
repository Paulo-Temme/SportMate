# Review-Protokoll: Gesamtstand vor Präsentation 5

| | |
| --- | --- |
| Datum | 23.11.2026 |
| Geprüfter Commit | `9f79927` (Branch `develop`); nicht committete Änderungen des Coders an `event-presentation.ts`/Tests nicht Gegenstand |
| Prüfende Rolle | reviewer (Agent) nach `docs/review-leitfaden.md` |
| Umfang | `src/lib/data/*` (Supabase-Repository, Auth, Fehlerübersetzung), `supabase/migrations/0001_initial_schema.sql` (RLS, `security definer`, Überbuchungsschutz), `src/components/**` (Barrierefreiheit, Design-Tokens, Logik-Duplikate), Architekturregeln (Abhängigkeitsrichtung), Testlage |
| Prüfläufe | `npx tsc --noEmit` 0 Fehler · `npx eslint src e2e tests` 0 Befunde · `npx vitest run --coverage` 243 bestanden / 2 übersprungen, Coverage `src/lib` 87,59 % Zeilen · `npx playwright test` 102/102 bestanden (Details `docs/testing/testbericht.md`) |
| Menschliches Review | **Mensch muss diesen Code selbst lesen:** `supabase/migrations/0001_initial_schema.sql`, `src/lib/data/supabase-auth-gateway.ts`, `src/lib/data/supabase-event-repository.ts` (Login, Rechte, Schema). |

## Stufe 1: Spec-Konformität (Stichprobe über den Gesamtstand)
- A1/A2: Jede Release-1-Story mit AK hat Akzeptanztests mit sichtbarem Orakel (51 Tests, `docs/testing/testfaelle.md`). Teilnahme-Regeln zusätzlich auf Unit- und Integrationsebene.
- A6: Keine Funde für `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `.skip(`, `.only(`, `.todo(` in `src`, `e2e`, `tests`. ESLint läuft mit `noInlineConfig`. Einziges Überspringen: `describe.skipIf(!enabled)` der Supabase-Integration (erlaubt).
- A5 (Tests vor Code) für den Gesamtstand nicht je Story geprüft; Commit-Reihenfolge in `git log` zeigt Test-Commits vor den Umsetzungs-Commits (z. B. `d93e8de` vor `90cf99b`).

## Positive Feststellungen (geprüft, kein Befund)
- **E2 Abhängigkeitsrichtung:** `src/lib/events` und `src/lib/auth` importieren nichts aus `src/lib/data`, `src/components`, `src/app`, `src/hooks` (grep ohne Treffer). Datenzugriff → Kernlogik ist nach ADR-0003 erlaubt.
- **E3 Information Hiding:** keine Komponente/Seite/Hook importiert `@supabase/*`; die Oberfläche kennt nur `EventRepository`, `AuthGateway`, `data-services` (`src/components/app/app-services.tsx:4-6`).
- **E6:** Teilnahme-Button-Logik einmal in `resolveJoinAction` und von Liste und Detail genutzt; Fehlertexte der DB-Codes an einer Stelle (`supabase-error-translation.ts`).
- **S1 RLS:** auf `profiles`, `events`, `participations` aktiv (Migration Z. 232-234); `participations` nur eigene Zeilen (Z. 250-251); fremde Teilnehmernamen nur über `list_event_participants` mit Mitgliedschaftsprüfung (Z. 447-475).
- **S2 RPC/`security definer`:** alle Funktionen mit `set search_path = ''`, voll qualifizierten Namen, Identität nur aus `auth.uid()` über `private.require_profile()`; Tabellenrechte auf `select` zurückgesetzt (Z. 255-258), `EXECUTE` für `public, anon` entzogen und nur `authenticated` gewährt (Z. 481-495); Hilfsschema `private` ohne Rechte für Rollen (Z. 30-31).
- **S3 Überbuchungsschutz:** `join_event` sperrt die Eventzeile mit `select … for update` (Z. 341) und prüft danach `participant_count + external_participants >= capacity` (Z. 358); zusätzlich Check-Constraint `events_not_overbooked` (Z. 117) als zweites Netz; Zähler nur per Trigger gepflegt, auch bei Kaskadenlöschung (Z. 149-171). Zwei gleichzeitige Beitritte auf den letzten Platz werden dadurch serialisiert. Kein automatischer Paralleltest (Grenze, `docs/teststrategie.md` Abschnitt 8).
- **S4:** stabile Fehlercodes, deutsche Übersetzung inkl. Feldzuordnung der Constraints.
- **C5 Fehlertexte deutsch:** alle sichtbaren Meldungen deutsch; keine englischen Reste gefunden.
- **U2:** Formularfehler mit `aria-invalid` (durch TC-A-39/40, TC-K-07 belegt); Sheet-Griff ist ein echter Button mit `aria-label`, `aria-expanded` und Pfeiltasten (`bottom-sheet.tsx:100-108`); Dialoge mit `role`, `aria-modal`, `aria-labelledby`.

## Befunde

| ID | Datei:Zeile | Prüfpunkt | Schweregrad | Beschreibung | Empfehlung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REV-01 | `src/lib/events/event-validation.ts:79-82`; `src/lib/data/supabase-error-translation.ts:35`; `supabase/migrations/0001_initial_schema.sql:115` | E6, C5 | wichtig | Die Datenbank erlaubt höchstens 12 h Dauer (`events_max_duration`, auch `docs/architecture.md` Z. 486), die Kernlogik kennt diese Regel nicht. Folge: Im lokalen Modus werden Treffen > 12 h angenommen, im Supabase-Modus lehnt die DB ab, und die Übersetzung liefert für `events_max_duration` die erste Regel des Feldes `endsAt`: „Das Ende muss nach dem Beginn liegen.“ – falsch für z. B. 06:00–19:00. Verhaltensfehler → **BUG-04**. | Regel „höchstens 12 Stunden“ mit eigener Meldung in `event-validation.ts` (Grenzwert in `eventLimits`), Übersetzung auf diese Meldung abbilden; zuerst Test (Unit: 12 h ok, 12 h 1 min abgelehnt; Übersetzung `events_max_duration`). | behoben `ded1894` (= BUG-04) |
| REV-02 | `src/lib/data/supabase-event-repository.ts` (38,3 % Zeilen, 32,4 % Zweige); `src/lib/data/supabase-auth-gateway.ts` (51,7 % / 17,9 %) | A3, Teststrategie | wichtig | Der Supabase-Datenzugriff ist im Standardlauf (`make check`, CI) nur zu einem Drittel bis zur Hälfte abgedeckt; der Rest nur durch die beiden Integrationstests, die ohne `SUPABASE_INTEGRATION=1` übersprungen werden. Ungedeckt u. a. `listEvents` mit `mine`, Fehlerzweige `loadFailedMessage`, `onAuthChange`, `signUp` ohne Sitzung/Identität. BUG-01 zeigte, dass genau hier Fehler entstehen. | Unit-Tests mit gemocktem Client für die fehlenden Zweige; Supabase-Integrationstests vor jedem Merge mit Änderungen in `src/lib/data` oder `supabase/` von Hand laufen lassen und im Testbericht nennen. | offen – ausgeglichen durch Integrationslauf mit echter DB am 23.11.2026 (285/285); CI und `make check` überspringen ihn weiter, Standard-Coverage `supabase-event-repository.ts` 36,95 % Zeilen |
| REV-03 | `tests/integration/supabase-event-repository.int.test.ts:2, 33` | C6, Teststrategie (Testdaten) | wichtig | Der Test legt veröffentlichte Treffen „Integrationstest Treffen“ in der echten DB an und räumt im Fall TC-I-08 nicht auf; sie waren in der App sichtbar. = **BUG-03** (vom Orchestrator gefunden). | Testtreffen im Test immer absagen (`finally`) oder als `is_demo`/eigenes Testprojekt; langfristig eigene Supabase-Instanz für Tests. | behoben `d5d8a62` (= BUG-03, live geprüft) |
| REV-04 | `src/components/event/day-label.ts:11-17` vs. `src/lib/events/event-search.ts:23-38` | E1, E6 | wichtig | „Heute/Morgen“-Berechnung (Mittag-UTC-Anker, +1 Tag) ist eine zweite Kopie der Kalenderlogik aus `buildCalendarWindow` und liegt in der Oberfläche. Sie hat keinen eigenen Test und fällt aus der Mutationsmessung (`src/lib`). | Funktion in `src/lib/events` (z. B. `event-presentation.ts`) verschieben, `addDays`/Kalenderfenster wiederverwenden, Unit-Test mit festem `now` inkl. Zeitumstellung. | behoben `126600d` (`describeDayLabel` in `src/lib/events/event-presentation.ts`, `day-label.ts` entfernt) |
| REV-05 | `src/components/event/confirm-dialog.tsx:33-39, 66-71` | U3 | wichtig | Modaler `alertdialog` setzt den Fokus auf „Abbrechen“, hat aber keine Fokusfalle (Tab verlässt den Dialog in die verdeckte Seite) und gibt den Fokus nach dem Schließen nicht an den Auslöser zurück. Escape ruft `onCancel` auch während `busy`. | Fokusfalle (Tab/Shift+Tab zwischen beiden Buttons), vorheriges `document.activeElement` merken und zurückgeben (wie `filter-panel.tsx:109-116`); Escape bei `busy` ignorieren. Komponententest mit Tastatur. | behoben `41fe6e9` (`src/lib/ui/focus-trap.ts`, `src/hooks/use-dialog-focus.ts`) |
| REV-06 | `src/components/discover/filter-panel.tsx:107-117` | U3 | Hinweis | Filterdialog gibt den Fokus zurück, hat aber ebenfalls keine Fokusfalle. | Gemeinsame kleine Hilfsfunktion für Fokusfalle in beiden Dialogen (keine Doppelung). | behoben `41fe6e9` (gemeinsame Fokusfalle) |
| REV-07 | z. B. `src/components/discover/discover-screen.module.css:6`, `src/components/event/event-detail.module.css:46,159,231`, `src/components/map/event-map.module.css:13-21`, `src/components/auth/auth-form.module.css:25,99` (23 Stellen in 13 Dateien, zusätzlich 21× `#ffffff`) | U4 | wichtig | Harte Farbwerte statt Design-Tokens: wiederkehrend `#f2f1ec` (Kartenhintergrund, 8×), `#efede8` (5×), `#f7e6e2` (3×), `#e8f3ed` (2×), `#7fd3ad`, `#fbfaf8`, `#ecd1cb`, `#f1f0ec`. Keiner davon steht in `docs/design.md`; `#ffffff` entspricht `--surface`. | Fehlende Tokens anlegen (z. B. `--map-bg`, `--surface-muted`, `--danger-soft`, `--ok-soft`) in `globals.css` und `docs/design.md`, Module umstellen. | behoben `c369461` (0 Hex-Werte mehr in `src/components/**/*.css`) |
| REV-08 | `src/lib/events/event-validation.ts:15` vs. `supabase/migrations/0001_initial_schema.sql:97` | E6 (ADR-0009) | Hinweis | Kostenobergrenze: TS 5000 Cent, SQL 10000 Cent. Kein Fehlverhalten (TS ist strenger), aber zwei Wahrheiten für denselben Grenzwert. | Grenzwerte im SQL an `eventLimits` angleichen oder Abweichung in ADR-0009 begründen. | behoben `004a9fa` (Migration `0002_cost_limit.sql`, vom Orchestrator geprüft und angewendet) |
| REV-09 | `supabase/migrations/0001_initial_schema.sql:10-11` | D3 | Hinweis | Kopfkommentar „NICHT gegen eine Datenbank ausgeführt“ ist seit 23.11.2026 überholt (Integrationstests und Smoke-Test liefen gegen die DB). | Zustand mit Datum aktualisieren (Änderung an Migrationen nur mit menschlichem Review). | offen (Kopfkommentar unverändert) |
| REV-10 | `supabase/migrations/0001_initial_schema.sql:245-246`; `src/lib/data/event-row-mapping.ts:32-35` | S1, Datenschutz | Hinweis | `events` ist für `anon` vollständig lesbar, inkl. `organizer_id` (Konto-UUID). Keine Kontaktdaten, aber Kennungen sind öffentlich verknüpfbar. Entspricht der Architektur (öffentliche Karte); bewusst entscheiden. | Entscheidung in ADR festhalten oder Spalte über View ohne `organizer_id` für `anon` ausliefern. | offen (keine ADR, `organizer_id` weiter für `anon` lesbar) |
| REV-11 | `src/lib/data/supabase-event-repository.ts:12`; `src/lib/data/supabase-error-translation.ts:18` | E6, C5 | Hinweis | Meldung „Dieses Treffen gibt es nicht.“ steht zweimal. | Repository nutzt die Übersetzung (`translateEventError({ message: 'EVENT_NOT_FOUND' })`) oder eine gemeinsame Konstante. | behoben `7fa4ade` |
| REV-12 | `src/lib/data/supabase-auth-gateway.ts:60-68` | C5 | Hinweis | `onAuthChange` ruft den Listener per `setTimeout` auf; nach dem Abbestellen kann ein bereits geplanter Rückruf noch eintreffen (Zustandsänderung nach dem Aushängen einer Komponente). | Flag `active` beim Abbestellen auf `false` setzen und im Rückruf prüfen. | behoben `df3522f` |
| REV-13 | `src/lib/data/supabase-event-repository.ts:49, 62` | C7 | Hinweis | `data as unknown as EventRow` ohne Laufzeitprüfung; eine umbenannte Spalte fiele erst in der Oberfläche als `undefined` auf (vgl. BUG-01, ebenfalls nur gegen echte DB sichtbar). | Generierte Typen (`supabase gen types`) und typisierten Client nutzen; bis dahin Kommentar mit Begründung an der Stelle. | offen (`data as unknown as EventRow` weiter in `supabase-event-repository.ts:47, 60`) |
| REV-14 | `eslint.config.mjs:9-16` | C3 | Hinweis | Die Regel „kognitive Komplexität ≤ 15“ wird von ESLint im Projekt nicht geprüft (kein `sonarjs`/`complexity`); nur SE-Eval misst sie (letzte Messung: 0 Funktionen > 15). | Entweder `eslint-plugin-sonarjs` mit `cognitive-complexity: 15` aufnehmen (neue Abhängigkeit → ADR) oder in `docs/coding-standards.md` klarstellen, dass Review und SE-Eval durchsetzen (erledigt im Dokument). | offen (in `docs/coding-standards.md` klargestellt: Review und SE-Eval setzen durch; keine Lint-Regel) |
| REV-15 | `e2e/f-22-teilnahme.spec.ts:26, 36`; `e2e/f-02-gast.spec.ts:23` | A2, Vorgehen | Hinweis | Akzeptanztests prüfen den mehrdeutigen Toast „Du bist angemeldet“ (BUG-02). Die Behebung ändert ein Orakel: zuerst müssen die Tests (Rolle tester) auf den neuen Text umgestellt und rot sein, dann die Umsetzung. | BUG-02 als Mini-Story mit Test-Commit vor Code-Commit abwickeln. | behoben `49eb701` (Tests rot) + `6b9a4d9` (Umsetzung) |

## Zusammenfassung
- (Stand Review 23.11.2026, vor den Korrekturen) blockierend: 0 · wichtig: 6 (REV-01 … REV-05, REV-07) · Hinweis: 9 (REV-06, REV-08 … REV-15)
- Neue Fehler im Fehlerprotokoll: **BUG-04** (aus REV-01). REV-03 = BUG-03, REV-15 betrifft BUG-02.
- Kein blockierender Befund: Sicherheitsmodell (RLS, RPC, Zeilensperre) ist schlüssig umgesetzt. Freigabe für die Präsentation unter dem Vorbehalt des menschlichen Reviews der Migration und der Auth-Dateien.

## Nachprüfung Endstand 23.11.2026 (tester/reporter)
Geprüfter Commit `004a9fa` (Branch `develop`). Status je Befund aus `git log` und Lesen des Codes; Prüfläufe siehe
`docs/testing/testbericht.md`, Abschnitt „Vergleich mit früheren Läufen“ (Vitest 283/2 übersprungen, mit DB 285/285; Playwright 117/1 übersprungen; tsc 0; ESLint 0).

| Status | Anzahl | Befunde |
| --- | ---: | --- |
| behoben (mit Commit) | 10 | REV-01, REV-03, REV-04, REV-05, REV-06, REV-07, REV-08, REV-11, REV-12, REV-15 |
| offen | 5 | REV-02 (wichtig, durch Integrationslauf ausgeglichen), REV-09, REV-10, REV-13, REV-14 (Hinweise) |

Anmerkungen:
- `ded1894` (BUG-04/REV-01) enthält Test und Umsetzung in einem Commit; die Regel „erst Tests, dann Code“ (A5) ist dort nicht
  durch getrennte Commits belegt. BUG-02 wurde regelkonform abgewickelt (`49eb701` Tests rot, dann `6b9a4d9`).
- Menschliches Review der Migrationen (`0001`, `0002`) und der Auth-/Repository-Dateien steht weiter aus.

## Technische Schulden (Vorschlag für `docs/tech-debt.md`, trägt der Orchestrator ein)
- REV-07 Tokens: aufschiebbar bis nach P5, rein optisch, keine Funktion betroffen.
- REV-10 öffentliche `organizer_id`: aufschiebbar, solange nur Kursbetrieb mit Testkonten; vor echtem Nutzertest (P6) entscheiden.
- REV-13 generierte Typen: aufschiebbar, Risiko durch Integrationstests abgefedert.
- REV-14 Komplexitätsregel im Lint: aufschiebbar, SE-Eval misst.
