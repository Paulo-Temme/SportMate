# SportMate – Implementierung

## 1. Repository, gehostete Version, Start und Installation

| | |
| --- | --- |
| Repository | <https://github.com/Paulo-Temme/SportMate>, Arbeitsbranch `develop` |
| Gehostete Version | <https://sportmate-gamma.vercel.app> (Vercel; Antwort HTTP 200 am 23.11.2026 geprüft) |
| Stack | Next.js 16.4.6 (App Router), React 19.3, TypeScript strict, MapLibre GL 6, `motion`, `lucide-react`, `@supabase/supabase-js` 2; Tests mit Vitest 5, Testing Library, Playwright 1.65 |
| Laufzeit | Node.js ab 22 (`package.json`, `engines`) |

Kurzanleitung (ausführlich im separaten Dokument „Installation“ und im `README.md`):

```bash
git clone https://github.com/Paulo-Temme/SportMate.git
cd SportMate
git switch develop
npm ci
npm run dev          # http://localhost:3000, ohne Konfiguration im Demo-Modus
```

Supabase-Modus: `.env.example` nach `.env.local` kopieren und `NEXT_PUBLIC_SUPABASE_URL` sowie
`NEXT_PUBLIC_SUPABASE_ANON_KEY` eintragen; Schema nach `supabase/README.md` einspielen.

Befehlsvertrag (`Makefile`, gleichnamige npm-Skripte): `make setup | lint | typecheck | test | coverage | check | build | e2e | trace | stats`.
Die CI (`.github/workflows/ci.yml`) führt bei jedem Pull Request und Push auf `main`/`develop` aus:
`make trace` (zeigt Lücken, blockiert nicht), `make setup`, `make lint`, `make typecheck`, `make coverage`, `make build`
auf Ubuntu mit Node 22, ohne Supabase-Variablen.

## 2. Aufbau des Projekts

Die Ordner folgen den Bausteinen der Architektur (`docs/architecture.md`, Ordnerstruktur; ADR-0001, ADR-0003):

| Ordner | Baustein | Inhalt |
| --- | --- | --- |
| `src/app/` | Seiten/Routen | Entdecken (`(entdecken)/page.tsx`), Detail (`(entdecken)/treffen/[id]`), `meine-treffen`, `erstellen`, `profil`, `anmelden`; E-8: `hallen/[id]` (Halle mit „Auf einen Blick“, Kartenausschnitt, Belegung und Anfrageformular), `meine-anfragen`, `betreiber`, `betreiber/halle` (Halle anlegen/bearbeiten); `globals.css` mit Design-Tokens |
| `src/components/map/` | Kartenbühne | MapLibre-Karte, Marker, Ortswahl, Offline-Karte |
| `src/components/sheet/` | Bottom Sheet | Rastpunkte, Gesten, Tastatur |
| `src/components/discover/` | Entdecken | Suchleiste, Sportarten-Chips, Filterdialog, Trefferliste, Erstbesuch-Hinweis |
| `src/components/event/` | Treffen | Trefferkarte, Detailansicht, Teilnehmen-Knopf, Bestätigungsdialog, Belegungsbalken |
| `src/components/create-event/` | Erstellen-Assistent | drei Schritte, Feldfehler; E-8: Auswahl „Gebuchte Halle verwenden“ (`booking-choice.tsx`); F-52: Ortssuche in Schritt 2 (`place-search-fields.tsx`) |
| `src/components/venues/` (E-8) | Hallen-Bereich | Hallenseite mit „Auf einen Blick“ und Kartenausschnitt (`venue-detail-view`, `venue-location-map`, `venue-location-canvas`, `venue-location-pin`; F-39), Anfrageformular mit Richtpreis und Häkchen (`booking-request-form`), Belegungskalender, Meine Anfragen, Betreiberbereich mit Anfragen (`operator-dashboard`, `operator-requests`), Hallenformular mit Zeitfenster-Editor, Hallenliste in Entdecken, Rolle im Profil (`operator-role-section`) |
| `src/components/auth/`, `profile/`, `my-events/`, `navigation/`, `app/` | weitere Oberfläche | Anmelden/Registrieren, Profil, Meine Treffen, Tab-Leiste, App-Rahmen, Toasts, Verdrahtung der Dienste |
| `src/lib/events/` | Kernlogik (rein, ohne I/O) | Modell, Validierung, Erstellen, Suche/Filter, Teilnahmeregeln, Überschneidungsprüfung (`time-overlap`, F-53), Sportartnamen (`sport-name`, F-51), Anzeige, Listenreihenfolge, Demodaten |
| `src/lib/auth/` | Kernlogik Anmeldung | Prüfung der Anmeldedaten, Fehler- und Nutzertypen |
| `src/lib/venues/` (E-8) | Kernlogik Hallenpilot (rein, ohne I/O) | Modell und Fehlertyp, Prüfung von Halle und Anfrage, Richtpreis, Zustandsübergänge, Konfliktprüfung `[Beginn, Ende)`, 7-Tage-Belegung, Berliner Uhrzeit, Kopplung Treffen ↔ Buchung, Betreibersicht ohne Konto-Kennung, Demohallen und -buchungen (15 Module) |
| `src/lib/data/` | Datenzugriff | `EventRepository`, `AuthGateway`, seit E-8 `VenueRepository` (Schnittstellen), lokale und Supabase-Umsetzungen (`local-venue-repository`, `supabase-venue-repository`), Fehlerübersetzung, Zeilenabbildung (`venue-row-mapping`, `booking-row-mapping`), `data-services` (Wahl lokal/Supabase) |
| `src/lib/geocoding/` (F-52) | Ortssuche hinter `PlaceSearch` | Schnittstelle mit Eingabeprüfung, Drossel (1 Anfrage pro Sekunde) und Zwischenspeicher (`place-search`), Umsetzungen für Nominatim, Demo-Modus (feste Beispielliste) und „abgeschaltet“ (ADR-0014) |
| `src/lib/map/`, `src/lib/ui/` | reine Hilfslogik | Kartenfarben, Rastpunkte des Sheets (testbar ohne DOM) |
| `e2e/` | Akzeptanztests | Playwright, eine Datei je Story |
| `tests/integration/`, `tests/fixtures/` | Integrationstests | lokal und gegen echte Supabase-DB |
| `supabase/` | Datenbank | Migrationen `0001` bis `0007` (`0001_initial_schema.sql`, `0002_cost_limit.sql`, `0003_venue_booking_pilot.sql`, `0004_venue_equipment.sql`, `0005_booking_without_sport.sql`, `0006_no_overlapping_participation.sql`, `0007_custom_sport.sql`; `0003` bis `0007` **nicht** live angewendet, siehe 2.1), `seed.sql` (mit Testhallen, setzt `0004` voraus), Anleitung |
| `scripts/` | Werkzeuge | `trace.mjs` (Nachvollziehbarkeit), `stats.mjs` (Statistik) |
| `docs/`, `specs/` | Dokumentation | Vision, Backlog, Architektur, ADRs, Tests, Prozess; Spec/Protokoll je Story |
| `.claude/` | Agentenprozess | Rollen, Befehle, Schutz-Hook `hooks/guard.mjs` |

Größe (gezählt am 07.12.2026 mit `git ls-tree -r` auf Commit `7685d8a`): 429 versionierte Dateien, davon 227 unter `src/`;
13.742 Zeilen in `src/**/*.ts(x)` einschließlich der Unit- und Komponententests. Zum Vergleich am 23.11.2026 (Commit
`d5d8a62`): 251 Dateien, 140 unter `src/`, 7.614 Zeilen. Der Merge des Hallenpilots allein (`git diff --shortstat 7685d8a^1
7685d8a`) änderte 116 Dateien mit 8.046 hinzugefügten und 67 entfernten Zeilen, davon in `src/`, `supabase/`, `e2e/`,
`tests/` 88 Dateien, +6.530 / −48 Zeilen.

### 2.1 Migration `0003` (Hallenpilot E-8) – Stand

| | |
| --- | --- |
| Datei | `supabase/migrations/0003_venue_booking_pilot.sql` (646 Zeilen), Reihenfolge nach `0001` und `0002` |
| Inhalt | Spalte `profiles.is_operator`; Tabellen `venues`, `venue_opening_hours`, `booking_requests` mit RLS (`venues_select_all`, `venue_opening_hours_select_all`, `booking_requests_select_involved`); RPCs `save_venue`, `request_booking`, `decide_booking_request`, `cancel_booking_request`, `list_venue_occupancy` (auch `anon`; keine RPC zum Setzen der Betreiberrolle, F-42 AK4), neues `create_event` mit `p_booking_id`; Spalte `events.booking_id`; Erweiterung `btree_gist` und Exclusion-Constraint `booking_requests_no_double_confirmation` (ADR-0012) |
| Status | **Nicht auf der Live-Datenbank angewendet** und nicht gegen eine Datenbank ausgeführt (Kopfkommentar der Datei: „NICHT gegen eine Datenbank ausgeführt.“). **Menschliches Review offen** (Pflicht laut CLAUDE.md „Besondere Vorsicht“; alle sechs Story-Reviews verlangen es). Supabase-Integrationstests für E-8 fehlen (`docs/tech-debt.md`). |
| Reihenfolge beim Einspielen | **erst Migration, dann Code bereitstellen:** `eventRowColumns` (`src/lib/data/event-row-mapping.ts`) liest `booking_id`; ohne `0003` scheitert im Supabase-Modus schon das Laden der Treffen (Review F-50, Befund 1). Danach `0004` bis `0007` und `supabase/seed.sql` (Testhallen; der Seed braucht `0004`). |
| Folge für die Live-App | Solange `0003` fehlt, gibt es im Supabase-Modus keine Hallen; der Hallenpilot ist nur im lokalen Demo-Modus bedienbar. Testhallen im Seed haben kein Betreiberkonto; Anfragen an sie bleiben „Angefragt“, bis ein Mensch einer Testhalle ein Testkonto zuordnet (Anleitung im Seed-Kommentar). |

### 2.2 Migration `0006` (Überschneidungsregel F-53) – Stand

| | |
| --- | --- |
| Datei | `supabase/migrations/0006_no_overlapping_participation.sql`, Reihenfolge nach `0005` |
| Inhalt | Ersetzt `join_event` und `create_event`: beide sperren zuerst die Profilzeile der Person (`for no key update`), dann bei `join_event` die Zeile des Treffens, und lehnen mit `EVENT_OVERLAP` ab, wenn die Person bei einem nicht abgesagten anderen Treffen teilnimmt, das sich zeitlich überschneidet (halb offen, direkt anschließend erlaubt). Rechte, `security definer` und leerer `search_path` bleiben. |
| Status | **Nicht gegen eine Datenbank ausgeführt und nicht angewendet.** Menschliches Review offen (Sicherheitsprüfung `specs/F-53/sicherheit.md`: keine blockierenden Befunde, SEC-01 bis SEC-04 behoben). Manuelle Fälle M1 (Parallelaufruf) und M2 sowie die negativen Fälle N1–N10 sind offen. |
| Folge für die Live-App | Solange `0006` fehlt, greift die Regel nur im lokalen Demo-Modus; im Supabase-Modus kann dieselbe Person weiter zwei überschneidenden Treffen beitreten. |

### 2.3 Migration `0007` (eigene Sportart F-51) – Stand

| | |
| --- | --- |
| Datei | `supabase/migrations/0007_custom_sport.sql`, Reihenfolge nach `0006` |
| Inhalt | Ersetzt den Check `events_sport_allowed` (bisher nur die 6 festen Sportarten) durch `sport = btrim(sport) and char_length(sport) between 2 and 30`. Der Name bleibt, damit die Fehlerübersetzung unverändert gilt. Eine Sperrfrist von 5 s (`lock_timeout`) verhindert langes Blockieren von `events`. Hallen (`venues.sports`) und Hallenanfragen (`booking_requests.sport`) behalten die 6 festen Sportarten. |
| Status | **Nicht gegen eine Datenbank ausgeführt und nicht angewendet.** Menschliches Review offen (Sicherheitsprüfung `specs/F-51/sicherheit.md`: keine blockierenden Befunde, SEC-01, SEC-04 bis SEC-06 behoben). Der manuelle Fall M1 und die negativen Fälle N1–N8 sind offen. |
| Folge für die Live-App | Solange `0007` fehlt, lehnt die Datenbank eigene Sportarten ab; der Code sollte erst nach der Migration bereitgestellt werden. Im lokalen Demo-Modus funktioniert die Funktion. |

## 3. Coding-Standards mit Begründung und Durchsetzung

Die Regeln stehen kurz in `CLAUDE.md` (für Agenten) und ausführlich mit Begründung in `docs/coding-standards.md`.
Durchsetzung über vier Wege: Lint und Typprüfung (`make check`, CI) · Schutz-Hook (`.claude/hooks/guard.mjs`) ·
Review nach `docs/review-leitfaden.md` (Prüfpunkt in Klammern) · SE-Eval (Messung je Epic).

### Entwurf
| Regel | Begründung | Durchgesetzt durch |
| --- | --- | --- |
| Eine Datei, eine Aufgabe | Hohe Kohäsion: Änderungen bleiben an einer Stelle | Review (E4) |
| Kernlogik in `src/lib/`, kennt die Oberfläche nicht | Lose Kopplung: Kernlogik ist ohne Browser testbar und austauschbar | Review (E2, E5), Mutation Testing in SE-Eval |
| Abhängigkeiten nur Oberfläche → Kernlogik → Datenzugriff | Keine Zyklen, Änderungen wirken nur nach oben | Review (E2) |
| Module geben nur frei, was andere brauchen | Information Hiding: Interna können sich ändern, ohne andere zu brechen (Parnas 1972) | Review (E3) |
| Nichts doppelt | Ein Fehler wird an einer Stelle behoben | Review (E6), Duplikate in SE-Eval |
| Einfachste Lösung, Muster nur bei vorhandenem Problem | Unnötige Abstraktion kostet Verständnis | Review (E6) |

### Namen
| Regel | Begründung | Durchgesetzt durch |
| --- | --- | --- |
| Variablen und Funktionen `camelCase`, Funktionen beginnen mit Verb | Üblich in TypeScript; Verb zeigt, dass etwas getan wird | Review (C1) |
| Typen und Komponenten `PascalCase`, Substantiv | Üblich in TypeScript und React; unterscheidet Typ von Wert | Review (C1) |
| Dateien `kebab-case` | Keine Probleme zwischen Dateisystemen mit und ohne Groß-/Kleinschreibung | Review (C1) |
| Keine Abkürzungen, keine Namen wie `data`, `utils2`, `tmp` | Namen sind die häufigste Dokumentation (Martin 2008, Kap. 2) | Review (C1) |

### Dokumentation im Code
| Regel | Begründung | Durchgesetzt durch |
| --- | --- | --- |
| Jede Datei beginnt mit einem Satz zu ihrer Aufgabe | Rolle der Datei ist ohne Lesen des Codes erkennbar | Review (C2) |
| Jede öffentliche Funktion: Zweck, Eingaben, Rückgabe, Fehlerfälle, Feature-ID | Schnittstelle ist ohne Lesen des Rumpfs nutzbar; Feature-ID führt zur Spec | Review (C2) |
| Kommentare erklären das Warum, nicht das Was | Das Was steht im Code und veraltet im Kommentar | Review (C2) |

### Komplexität und Typen
| Regel | Begründung | Durchgesetzt durch |
| --- | --- | --- |
| Kognitive Komplexität je Funktion höchstens 15 | Misst, wie schwer Code zu verstehen ist (Campbell 2018); 15 ist der Standardwert von SonarSource | Review (C3), SE-Eval (sonarjs). **Nicht** im Projekt-ESLint (kein `sonarjs`-Plugin, REV-14) |
| `as unknown as` nur an der Grenze zu Supabase-Antworten, mit Kommentar | Eine Typbehauptung ohne Prüfung verschiebt Fehler in die Laufzeit (vgl. BUG-01) | Review (C7, REV-13) |
| Kein `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable` | Schaltet genau die Prüfung ab, die Fehler vor der Laufzeit findet | Lint, Review (A6), SE-Eval zählt Umgehungen |
| `strict` in `tsconfig.json` | Findet fehlende Werte und falsche Typen beim Übersetzen | Typprüfung |

### Tests und Ablauf
| Regel | Begründung | Durchgesetzt durch |
| --- | --- | --- |
| Tests zuerst, getrennter Commit | Test beschreibt die Anforderung, bevor die Lösung sie verbiegt (Beck 2002) | Rollen tester und coder, Schutz-Hook, Review (A5) |
| Wer umsetzt, ändert keine Tests | Sonst wird der Test der Umsetzung angepasst statt umgekehrt | Schutz-Hook |
| Testname nennt `F-XX AKn` | Nachvollziehbarkeit von Anforderung zu Test | `make trace`, Review (A1) |
| Commit beginnt mit Feature-ID, eine Story = ein Branch = ein Pull Request | Jede Änderung führt zu ihrer Anforderung; kleine Pull Requests sind prüfbar | Review (A5), geschützter `main` |
| Kein Commit auf `main`, kein Push oder Merge durch Agenten | Der Mensch verantwortet, was ins Projekt kommt | Schutz-Hook, Rechte in `.claude/settings.json` |
| Keine Secrets im Code, `.env` für Agenten gesperrt | Zugangsdaten gehören nicht ins Repo und nicht in Sitzungen | Schutz-Hook, Rechte |

### Projektspezifische Regeln SportMate

#### Schichten und Datenzugriff
| Regel | Begründung | Durchgesetzt durch |
| --- | --- | --- |
| `src/lib/events`, `src/lib/auth` und `src/lib/venues` importieren nichts aus `src/lib/data`, `src/components`, `src/app`, `src/hooks` | Kernlogik bleibt rein und ohne Browser testbar; Mutation Testing zielt auf `src/lib` (ADR-0003) | Review (E2, Prüfbefehl im Leitfaden); für `src/lib/venues` im Review F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50 bestätigt |
| Oberfläche nutzt Daten nur über `EventRepository`, `AuthGateway`, `data-services`; kein `@supabase/*` außerhalb `src/lib/data` | Lokaler Demo-Modus und Supabase bleiben austauschbar; Tabellen- und Fehlercodes bleiben verborgen | Review (E3) |
| Fachlogik (Datum, Plätze, Teilnahme, Filter) nur in `src/lib/events`, nicht in Komponenten | Einmal schreiben, einmal testen, mit Mutation messen (Gegenbeispiel REV-04) | Review (E1, E6) |
| Zeit wird übergeben (`now`), Kernlogik liest keine Uhr | Wiederholbare Tests mit festem Zeitpunkt, Zeitumstellung prüfbar | Review (E5), Unit-Tests mit festem `now` |
| Grenzwerte und Wertelisten einmal in `event-model.ts`/`eventLimits`; SQL-Checks nennen dieselben Werte | TS und SQL prüfen dieselben Regeln doppelt (ADR-0009); weichen sie ab, verhalten sich die Modi verschieden (BUG-04, REV-08) | Review (E6), Supabase-Integrationstests |

#### Sicherheit (immer mit menschlichem Review)
| Regel | Begründung | Durchgesetzt durch |
| --- | --- | --- |
| RLS auf jeder Tabelle; Schreiben nur über RPC-Funktionen | Der Browser spricht direkt mit Supabase (ADR-0007); nur die Datenbank ist Sicherheitsgrenze | Review (S1, S2), Integrationstest „direktes Update wirkungslos“ (TC-I-07), TC-M-10 |
| `security definer` nur mit `set search_path = ''`, voll qualifizierten Namen, Identität aus `auth.uid()`; `EXECUTE` nur für `authenticated` | Verhindert Rechteausweitung über Suchpfad oder gefälschte Parameter | Review (S2), Mensch liest jede Migration |
| Fachliche Invarianten in der DB: Zeilensperre plus Check-Constraint | Zwei gleichzeitige Beitritte auf den letzten Platz werden serialisiert (ADR-0006) | Review (S3) |
| Datenbankfehler als stabiler Code, Übersetzung nur in `supabase-error-translation.ts` | Keine internen Details an Nutzende; eine Stelle für alle Texte | Review (S4, C5), Unit-Tests der Übersetzung |

#### Texte und Oberfläche
| Regel | Begründung | Durchgesetzt durch |
| --- | --- | --- |
| Alle sichtbaren Texte und Fehlermeldungen deutsch, kurz, mit Handlungshinweis; eine Quelle je Meldung | Zielgruppe deutschsprachig; doppelte Texte laufen auseinander (REV-11) | Review (C5, U5), Akzeptanztests prüfen Texte wörtlich |
| Farben, Abstände, Radien, Schatten nur über Tokens aus `src/app/globals.css`, neue Farbe = neues Token in `docs/design.md` | Einheitliches Erscheinungsbild, Anti-Slop-Regeln (`docs/design.md`); harte Werte sind nicht änderbar (REV-07) | Review (U4) |
| Bedienelemente sind `button`/`a`/`input` mit Beschriftung; Fehler mit `aria-invalid`; Dialoge mit Fokusfalle, Escape und Fokus-Rückgabe; kein `outline: none` ohne sichtbaren Ersatz | Tastatur- und Screenreader-Bedienung; Tests finden Elemente über Rollen | Review (U2, U3), Testing-Library- und Playwright-Abfragen per Rolle |
| `prefers-reduced-motion` respektieren; kein horizontales Scrollen bei 360 px | Barrierefreiheit, NFR-3 | Review (U6), TC-A-27, TC-A-43 |

#### Tests
| Regel | Begründung | Durchgesetzt durch |
| --- | --- | --- |
| Orakel (erwarteter Text, Zahl, URL, Attribut) steht im Test, Hilfsfunktionen bedienen nur | Ein Test ist ohne Nachschlagen prüfbar und kann nicht still „immer grün“ werden | Review (A2), Rolle tester |
| Supabase-Integrationstests nur bedingt (`describe.skipIf`), nie gegen Produktivdaten ohne Aufräumen | Echte DB findet Fehler, die Mocks nicht finden (BUG-01); Testdaten dürfen nicht sichtbar bleiben (BUG-03) | Review (A6), Teststrategie |
| Testdaten ohne echte personenbezogene Daten; Passwörter in Tests zur Laufzeit erzeugt | Datenschutz, keine Secrets im Repo | Review (C6), Schutz-Hook |

Konkrete technische Durchsetzung:

- ESLint: `@typescript-eslint/no-explicit-any` und `ban-ts-comment` als Fehler, `noInlineConfig` – ein `eslint-disable`
  im Code wirkt nicht (`specs/F-00/log.md`, Schritt 10).
- TypeScript `strict` (`tsconfig.json`); `make typecheck` = `next typegen && tsc --noEmit`.
- Schutz-Hook: lehnt für Agenten Schreiben außerhalb ihrer Rolle ab, außerdem `git push`, `git pull`, `git merge`,
  Commits auf `main`, `--no-verify` und `.env`-Dateien (`docs/prozess.md`).
- Kognitive Komplexität ≤ 15 wird **nicht** von ESLint im Projekt geprüft, sondern im Review und durch SE-Eval
  (letzte Messung: Median 1, P90 3, 0 Funktionen über 15; `docs/teststrategie.md` Abschnitt 7).

Nachweis der Einhaltung (Lauf am 23.11.2026, `npx tsc --noEmit` 0 Fehler, `npx eslint src e2e tests` 0 Befunde;
`docs/testing/testbericht.md`). Ein erneuter Lauf `npm run check` am 23.11.2026 über den Arbeitsstand
(Commit `4fd94ad` plus nicht committete Änderungen) war grün: Lint ohne Befund, Typprüfung ohne Fehler,
262 Tests bestanden, 2 übersprungen.

Letzter Lauf am 08.12.2026 (Stand mit F-51 bis F-53): `make check` grün – `eslint .` ohne Befund, `next typegen && tsc --noEmit`
ohne Fehler, Vitest 72 Dateien bestanden / 1 übersprungen, **817 Tests bestanden, 2 übersprungen**. Einzelheiten im Dokument
„Testen“, Abschnitt 4.2. Zum Vergleich: Am 07.12.2026 (Commit `7685d8a`) waren es 504 bestanden, 2 übersprungen.

## 4. Dokumentation im Code

Regeln (`CLAUDE.md`, „Nachvollziehbarkeit“; `docs/coding-standards.md`, „Dokumentation im Code“):

- Jede Datei beginnt mit einem Satz zu ihrer Aufgabe und der Feature-ID.
- Jede öffentliche Funktion hat einen Kommentar mit Zweck, Eingaben, Rückgabe, Fehlerfällen und Feature-ID.
- Kommentare erklären das Warum, nicht das Was.
- Jeder Testname nennt das Akzeptanzkriterium (`F-22 AK2: …`), damit Anforderung und Test verbunden sind.

**Beispiel 1 – Kopfkommentar und Funktionskommentar** (`src/lib/events/participation.ts`):

```ts
// Fachregeln für Teilnehmen, Verlassen und Absagen eines Treffens. Liefert neue Objekte, ändert nichts an der Eingabe (F-00).

/**
 * Prüft vorab, ob eine Person beitreten kann, ohne etwas zu ändern.
 * Eingaben: Treffen aus Sicht der betrachtenden Person (`isViewerParticipant`, `participantCount`), aktueller Zeitpunkt.
 * Rückgabe: `canJoin: true` oder Grund mit deutscher Meldung. Gäste werden hier nicht abgewiesen,
 * damit die Oberfläche zur Anmeldung führen kann.
 * Feature: F-22, F-02
 */
export function checkJoinAvailability(event: SportEvent, now = new Date()): JoinAvailability {
  const reason = findJoinBlockReason(event, now);
  return reason === null ? { canJoin: true } : { canJoin: false, reason, message: blockMessages[reason] };
}
```

Sichtbar: Zeit wird als Parameter übergeben (testbar, Regel E5), der Kommentar erklärt das Warum („Gäste werden hier
nicht abgewiesen, damit die Oberfläche zur Anmeldung führen kann“).

**Beispiel 2 – Konfiguration mit Begründung** (`playwright.config.ts`, Kopf):

```ts
// Playwright: E2E-Tests in e2e/ gegen den Entwicklungsserver auf Port 3010, mobil (Pixel 7) und Desktop.
// Lokaler Modus (ohne Supabase-Variablen) und Offline-Karte, damit die Tests ohne Netz laufen.
```

**Beispiel 3 – Testname als Dokumentation** (`docs/testing/testfaelle.md`, TC-U-07):
`participation.test.ts › F-00 AK2: verhindert Doppelteilnahme und Überbelegung, ohne die Eingabe zu ändern`.

Zur Datenbank: Die Migration `supabase/migrations/0001_initial_schema.sql` kommentiert Rechte und Funktionen; ihr
Kopfkommentar „NICHT gegen eine Datenbank ausgeführt“ ist laut Review überholt (REV-09). Bei `0003_venue_booking_pilot.sql`
trifft derselbe Vermerk dagegen zu (Stand 07.12.2026); der Kopf nennt außerdem „BESONDERE VORSICHT: Schema/Rechte –
menschliches Review nötig“ und die Reihenfolge „Muss VOR dem Deployment des zugehörigen Codes laufen“.

## 5. Übereinstimmung mit der Architektur

Ergebnis des Gesamt-Reviews vom 23.11.2026 über Commit `9f79927` (`docs/testing/review-protokoll.md`):
0 blockierend, 6 wichtig, 9 Hinweise. Nachprüfung auf `004a9fa`: 10 behoben (je Befund ein Commit), 5 offen
(REV-02, REV-09, REV-10, REV-13, REV-14).

| Architekturregel | Ergebnis | Beleg |
| --- | --- | --- |
| Abhängigkeitsrichtung (ADR-0003) | eingehalten | Kernlogik importiert weder Datenzugriff noch Oberfläche (E2) |
| Information Hiding | eingehalten | kein `@supabase/*` außerhalb `src/lib/data` (E3) |
| Sicherheitsgrenze in der Datenbank (ADR-0002, ADR-0006, ADR-0007) | eingehalten | RLS auf allen Tabellen, Schreiben nur per RPC, Zeilensperre und Check-Constraint (S1–S3) |
| Kernlogik in `src/lib`, nicht in Komponenten | behoben | „Heute/Morgen“-Berechnung als `describeDayLabel` in `src/lib/events` (REV-04, `126600d`) |
| Gleiche Regeln in TS und SQL (ADR-0009) | behoben | 12-h-Regel in der Kernlogik (REV-01/BUG-04, `ded1894`); Kostenobergrenze 5000 Cent auch im Schema (REV-08, Migration `0002`) |
| Design-Tokens (`docs/design.md`) | behoben | neue Tokens, keine festen Farbwerte mehr in `src/components/**/*.css` (REV-07, `c369461`) |
| Reine Logik in `src/lib` statt in der Oberfläche (ADR-0004, ADR-0005) | nachträglich behoben | Commit `ebe3eb4`: `sheet-snap` nach `src/lib/ui`, `map-theme` nach `src/lib/map` verschoben |

Bekannte bewusste Abweichungen laut Architektur: Teilnahmeregeln doppelt in TypeScript und SQL (ADR-0003, ADR-0006),
Wertelisten doppelt (ADR-0009), Abhängigkeitsrichtung Datenzugriff → Kernlogik (ADR-0003), gespeicherter
Belegungszähler (ADR-0006).

**Hallenpilot E-8 (Story-Reviews vom 07.12.2026, `specs/F-33/review.md` … `specs/F-50/review.md`):** geprüft per
`git diff develop...HEAD` bei Commit `4b72335` auf Branch `feature/E-8-hallenpilot`, Ergebnis je Story „Freigabe
(Agenten-Review; menschliches Review offen)“, keine Verhaltensfehler. Bestätigt: Kernlogik in `src/lib/venues` ohne I/O,
Zeit als Parameter; Datenzugriff nur über `VenueRepository`; keine Komponente importiert `@supabase/*`; Meldungstexte je
einmal in `src/lib/venues`, von `supabase-error-translation.ts` wiederverwendet; Farben nur über Tokens; keine umgangenen
Regeln (`any`, `@ts-ignore`, `eslint-disable`, `skip/only`). Abweichung: `src/lib/events/failure-message.ts` importiert
`VenueError` – gegenseitige Abhängigkeit `events` ↔ `venues` innerhalb der Kernlogik (Schweregrad „sollte“, in
`docs/tech-debt.md`). Der Diff des Epics ist mit über 7.000 Zeilen weit größer als die 400-Zeilen-Grenze des Leitfadens;
der Review empfiehlt, das menschliche Review je Story-Commit zu führen.

## 6. Technische Schulden

`docs/tech-debt.md` enthält 29 Einträge (Stand 08.12.2026), alle „offen“: 3 zu F-37, 2 zu F-39, 3 zu F-43, 2 zu F-49,
2 zu F-33, 4 zu F-51, 7 zu F-52, 4 zu F-53, 1 Sammeleintrag zu den Supabase-Integrationstests des Hallenpilots und 1 zum
ungenutzten Paket `@supabase/ssr` (Aufgabe A-01). Die Tabellen unten geben die wichtigsten wieder. Die Vorschläge aus dem
Review vom 23.11.2026 (`docs/testing/review-protokoll.md`, Abschnitte „Befunde“ und „Technische Schulden“) stehen dort
nicht. Die folgende Tabelle listet deshalb alle fünf offenen Befunde mit den Angaben aus dem Review-Protokoll; behoben
sind REV-01, -03, -04, -05, -06, -07, -08, -11, -12, -15.

| Befund | Stelle | Schweregrad | Was | Empfehlung des Reviews | Stand laut Review-Protokoll |
| --- | --- | --- | --- | --- | --- |
| REV-02 | `src/lib/data/supabase-event-repository.ts`, `src/lib/data/supabase-auth-gateway.ts` | wichtig | Supabase-Datenzugriff im Standardlauf (`make check`, CI) nur teilweise abgedeckt; der Rest nur durch Integrationstests, die ohne `SUPABASE_INTEGRATION=1` übersprungen werden | Unit-Tests mit gemocktem Client für fehlende Zweige; Integrationstests vor jedem Merge mit Änderungen in `src/lib/data` oder `supabase/` von Hand laufen lassen | offen – ausgeglichen durch Integrationslauf mit echter DB (285/285, 23.11.2026); Standard-Coverage `supabase-event-repository.ts` 36,95 % Zeilen |
| REV-09 | `supabase/migrations/0001_initial_schema.sql:10-11` | Hinweis | Kopfkommentar „NICHT gegen eine Datenbank ausgeführt“ ist überholt | Zustand mit Datum aktualisieren (nur mit menschlichem Review der Migration) | offen |
| REV-10 | `supabase/migrations/0001_initial_schema.sql:245-246`, `src/lib/data/event-row-mapping.ts:32-35` | Hinweis | `events` für `anon` vollständig lesbar, inkl. `organizer_id` (Konto-Kennung) | Entscheidung als ADR festhalten oder View ohne `organizer_id` für `anon` | offen; laut Review „vor echtem Nutzertest (P6) entscheiden“ |
| REV-13 | `src/lib/data/supabase-event-repository.ts:47, 60` | Hinweis | `data as unknown as EventRow` ohne Laufzeitprüfung | generierte Typen (`supabase gen types`) und typisierten Client nutzen | offen; aufschiebbar, Risiko durch Integrationstests abgefedert |
| REV-14 | `eslint.config.mjs:9-16` | Hinweis | Regel „kognitive Komplexität ≤ 15“ wird von ESLint nicht geprüft | `eslint-plugin-sonarjs` (neue Abhängigkeit → ADR) oder klarstellen, dass Review und SE-Eval durchsetzen | offen; in `docs/coding-standards.md` klargestellt (Review und SE-Eval setzen durch) |

Ob die fünf Befunde in `docs/tech-debt.md` aufgenommen oder behoben werden, ist offen. Laut Review sollte REV-10 vor dem
Nutzertest mit echten Personen entschieden werden.

**Hallenpilot E-8** – Einträge in `docs/tech-debt.md` (alle „offen“, Datum 07.12.2026):

| Story | Was | Warum aufgeschoben | Folge, wenn es bleibt |
| --- | --- | --- | --- |
| F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50 | Supabase-Integrationstests für den Buchungspilot (RLS, RPCs, Exclusion-Constraint) fehlen; nur manuelle Testfälle | Migration `0003` noch nicht angewendet | Rechte- und Konfliktschutz in der echten DB ungeprüft |
| F-43 | `src/lib/events/failure-message.ts` importiert `VenueError` aus `src/lib/venues` (gegenseitige Modulabhängigkeit der Kernlogik) | einfachste Lösung für einheitliche Fehlermeldungen | Kopplung events ↔ venues; besser: gemeinsamer Fehlertyp in eigenem Modul |
| F-43 | Gruppen-Marker sagt „Treffen“ auch im Bereich „Hallen“; Zeitfenster gleicher Tage nicht zusammengefasst | Darstellung, kein Fehlverhalten | kleine Unschärfe in der Oberfläche |
| F-33 | Betreiberin sieht auf eigener Halle das Anfrageformular | nicht in der Spec geregelt | Selbstanfrage möglich, ohne Schaden |

**Überschneidungsregel F-53** – Einträge in `docs/tech-debt.md` (alle „offen“, Datum 08.12.2026):

| Story | Was | Warum aufgeschoben | Folge, wenn es bleibt |
| --- | --- | --- | --- |
| F-53 | Detailseite lädt angemeldet alle eigenen Treffen (zwei zusätzliche Abfragen, REV-03) | einfachste Lösung | Kosten wachsen mit der Nutzungsdauer |
| F-53 | Künftiges „Treffen bearbeiten“ oder Wiederaufnehmen abgesagter Treffen muss die Regel prüfen (SEC-06) | nicht im Umfang | Bearbeiten ohne Prüfung erzeugt wieder Überschneidungen |
| F-53 | Migration `0006` nicht angewendet; M1, M2 und N1–N10 offen | Handprüfung nur durch einen Menschen möglich | Sperre und Rechte in der echten Datenbank ungeprüft |
| F-53 | Begründung der doppelten Regel (TS und SQL) steht nur im Architekturtext; ADR-0003 und ADR-0006 nennen nur Platzregeln (REV-08) | ADR-Änderung ist ein Freigabepunkt | Entscheidungsgrundlage schwer auffindbar |

**Eigene Sportart F-51** – Einträge in `docs/tech-debt.md` (alle „offen“, Datum 08.12.2026):

| Story | Was | Warum aufgeschoben | Folge, wenn es bleibt |
| --- | --- | --- | --- |
| F-51 | Steuer-, Zero-Width- und Bidi-Zeichen werden in Freitext nicht abgelehnt, auch in Titel und Treffpunkt (SEC-02) | nicht im Umfang | täuschende Texte im eigenen Treffen, kein XSS |
| F-51 | Nur der Client bildet Schreibweisen fester Sportarten auf die feste Form ab (SEC-03) | Werteliste sonst an drei Stellen | am Client vorbei gespeicherte Schreibweisen erscheinen unter „Weitere“ |
| F-51 | Freitext ohne Moderation oder Meldefunktion (SEC-07) | nicht im Umfang | beleidigende Texte möglich |
| F-51 | Migration `0007` nicht angewendet; M1 und N1–N8 offen | Handprüfung nur durch einen Menschen möglich | Check in der echten Datenbank ungeprüft |

**Ortssuche F-52** – Einträge in `docs/tech-debt.md` (alle „offen“, Datum 08.12.2026):

| Story | Was | Warum aufgeschoben | Folge, wenn es bleibt |
| --- | --- | --- | --- |
| F-52 | PLZ, Ort, Straße und IP-Adresse gehen an die OpenStreetMap Foundation; Datenschutzerklärung (F-45) nennt den Dienst nicht (SEC-01); bis dahin Abschalten mit `NEXT_PUBLIC_PLACE_SEARCH=off` möglich | F-45 ist eine eigene, offene Story | Datenweitergabe an Dritte ohne Hinweis |
| F-52 | Grenze 1 Anfrage pro Sekunde gilt für die ganze App, die Drossel nur je Browser (SEC-08) | im Browser nicht durchsetzbar (ADR-0014) | Sperrung durch die OSMF bei mehr als Pilotnutzung möglich |
| F-52 | `NEXT_PUBLIC_PLACE_SEARCH` fehlt in `.env.example` (Eintrag durch einen Menschen) | `.env`-Dateien sind für Agenten gesperrt | Abschalten im Ernstfall schwer auffindbar |
| F-52 | Manueller Fall M1 gegen den echten Dienst offen | Handprüfung nur durch einen Menschen möglich | echtes Verhalten des Dienstes ungeprüft |
| F-52 | Keine Content-Security-Policy; bei Einführung muss `connect-src` Nominatim enthalten (SEC-07) | nicht im Umfang | spätere CSP legt die Ortssuche lahm |
| F-52 | Suchtreffer verschiebt den Punkt auch bei gewählter Halle (REV-03); Zwischenspeicher ohne Obergrenze, `place-search.ts` mit vier Aufgaben (REV-06, REV-08) | Hinweise des Reviews | Treffen mit Halle am anderen Punkt; Datei schwerer lesbar |

Weitere Hinweise aus den Story-Reviews (Schweregrad „Hinweis“, nicht in `docs/tech-debt.md`):

| Story | Stelle | Hinweis |
| --- | --- | --- |
| F-33 | `src/lib/data/supabase-venue-repository.ts:75` | `requestBooking` prüft mit `new Date()` (wie `SupabaseEventRepository`); die Datenbank prüft erneut |
| F-34 | `src/lib/venues/booking-price.ts:10` | Rundung in TS und SQL nur für negative Werte verschieden, die es nicht gibt |
| F-35 | Migration `0003` (`decide_booking_request`) | Sperrreihenfolge `venues` → `booking_requests`, kein Zyklus erkennbar – **Mensch soll das bestätigen** |
| F-35 | `supabase-venue-repository.ts` (`decideRequest`) | RPC-Rückgabe ohne Hallennamen; unsichtbar, weil die Oberfläche neu lädt |
| F-43 | `location-picker.tsx` | Ortswahl heißt „Treffpunkt auf der Karte“ auch im Hallenformular |
| F-49 | `supabase-venue-repository.ts` (`listOccupancy`) | berührende Buchungen werden geladen, im Kalender verworfen |
| F-50 | `src/lib/data/event-row-mapping.ts:34` | **sollte (Betriebsrisiko):** `eventRowColumns` liest `booking_id` – Migration vor Deployment |

## 7. Einsatz von KI bei der Programmierung

Der Code entsteht mit Claude Code in festen Agentenrollen (`docs/prozess.md`): tester schreibt aus der Spec fehlschlagende
Tests, coder macht sie grün (darf Tests nicht ändern), reviewer prüft gegen Spec, Architektur und Regeln. Der Mensch gibt
Spec, Push und Merge frei. Sichtbar im Repository: getrennte Commits „Tests für …“ vor den Umsetzungs-Commits
(z. B. `d93e8de` vor `90cf99b` für F-22) und Protokolle je Story (`specs/F-XX/log.md`) mit ausgeführten Befehlen und
Auffälligkeiten. Bei Login, Rechten und Schema markiert der Agent „Mensch muss diesen Code selbst lesen“
(z. B. `specs/F-01/log.md`).

Beim Hallenpilot E-8 (07.12.2026) lief die Arbeit erstmals auf einem eigenen Branch `feature/E-8-hallenpilot` (ein Branch
für das ganze Epic, nicht je Story) mit 18 Commits zwischen 14:07 und 14:54 Uhr, danach der Merge-Commit `7685d8a` in
`develop` (laut `git log`). Reihenfolge je Story: Spec (planner, `71bc769`) → Test-Commit (tester) → ggf. „Tests korrigiert“
(`1d4448f` F-43, `aade797` F-35, `1b20050` F-50; Orakel laut Review unverändert) → Umsetzung (coder) → Review (`37e553e`).
F-33 und F-34 haben bewusst einen gemeinsamen Test- und einen gemeinsamen Umsetzungs-Commit. Schema und Rechte sind in den
Protokollen und Reviews als „Mensch muss diesen Code selbst lesen“ markiert.
