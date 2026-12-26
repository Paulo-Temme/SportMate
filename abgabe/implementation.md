# SportMate – Implementierung

## 1. Repository, gehostete Version, Start und Installation

| | |
| --- | --- |
| Repository | <https://github.com/Paulo-Temme/SportMate>, Arbeitsbranch `develop` |
| Gehostete Version | <https://sportmate-gamma.vercel.app> (Vercel; am 26.12.2026 erreichbar, zeigt aber noch nicht den Stand von `main`: `/impressum` und `/datenschutz` liefern 404) |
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

Befehlsvertrag (`Makefile`, gleichnamige npm-Skripte): `make setup | lint | typecheck | test | coverage | check | build | e2e | trace | stats | board | diagrams | docs-check | pdf`.
Die CI (`.github/workflows/ci.yml`) führt bei jedem Pull Request und Push auf `main`/`develop` aus:
`make trace` (zeigt Lücken, blockiert nicht), `make setup`, `make lint`, `make typecheck`, `make coverage`, `make build`
auf Ubuntu mit Node 22, ohne Supabase-Variablen. Bei Pull Requests kommt `make docs-check` dazu. Die E2E-Tests laufen lokal vor dem
Merge (Begründung im Dokument „Testen“, Abschnitt 4.1).

## 2. Aufbau des Projekts

Die Ordner folgen den Bausteinen der Architektur (`docs/architecture.md`, Ordnerstruktur; ADR-0001, ADR-0003):

| Ordner | Baustein | Inhalt |
| --- | --- | --- |
| `src/app/` | Seiten/Routen | Startseite (`page.tsx`), Entdecken (`(entdecken)/entdecken`), Detail (`(entdecken)/treffen/[id]`), `erstellen`, `meine-treffen`, `anmelden`, `profil` (eigenes, `[id]`, `bearbeiten`), `hallen/[id]`, `meine-anfragen`, `betreiber`, `betreiber/halle`, `zahlung/rueckkehr`, `impressum`, `datenschutz`; `globals.css` mit Design-Tokens |
| `src/app/api/stripe/` | Server-Routen (ADR-0015) | `status`, `checkout`, `session`: einziger eigener Servercode, nur für Stripe im Testmodus |
| `src/components/map/` | Kartenbühne | MapLibre-Karte, Marker, Ortswahl, Offline-Karte |
| `src/components/sheet/` | Bottom Sheet | Rastpunkte, Gesten, Tastatur |
| `src/components/discover/` | Entdecken | Suchleiste, Sportarten-Chips, Filterdialog, Trefferliste, Erstbesuch-Hinweis |
| `src/components/event/` | Treffen | Trefferkarte, Detailansicht, Teilnehmen-Knopf, Bestätigungsdialog, Belegungsbalken |
| `src/components/create-event/` | Erstellen-Assistent | drei Schritte, Feldfehler; E-8: Auswahl „Gebuchte Halle verwenden“ (`booking-choice.tsx`); F-52: Ortssuche in Schritt 2 (`place-search-fields.tsx`) |
| `src/components/venues/` (E-8) | Hallen-Bereich | Hallenseite mit „Auf einen Blick“ und Bildergalerie (`venue-detail-view`, `venue-gallery`; F-39, F-61), Anfrageformular mit Richtpreis und Häkchen (`booking-request-form`), Belegungskalender, Meine Anfragen, Betreiberbereich mit Anfragen (`operator-dashboard`, `operator-requests`), Hallenformular mit Zeitfenster-Editor, Hallenliste in Entdecken, Rolle im Profil (`operator-role-section`) |
| `src/components/payments/` | Bezahlen | Zahlungsart wählen, Betrag aufteilen, Anteile und Einladungen, Rückkehr von Stripe (nur Demo-Modus) |
| `src/components/profile/`, `moderation/`, `settings/` | Profil | eigenes und öffentliches Profil, Bearbeiten, Melden und Blockieren, Einstellungsgruppen |
| `src/components/landing/`, `legal/` | Einstieg und Recht | Startseite; Impressum, Datenschutzerklärung und Fußzeile |
| `src/components/auth/`, `my-events/`, `card/`, `navigation/`, `app/` | weitere Oberfläche | Anmelden/Registrieren, Meine Treffen, gemeinsame Kartenteile, Tab-Leiste, App-Rahmen, Toasts, Verdrahtung der Dienste |
| `src/hooks/` | Zustand der Oberfläche | Laden von Listen und Details, Teilnahme, Profil, Blockierliste, Fokus im Dialog |
| `src/lib/events/` | Kernlogik (rein, ohne I/O) | Modell, Validierung, Erstellen, Suche/Filter, Teilnahmeregeln, Überschneidungsprüfung (`time-overlap`, F-53), Sportartnamen (`sport-name`, F-51), Anzeige, Listenreihenfolge, Demodaten |
| `src/lib/auth/` | Kernlogik Anmeldung | Prüfung der Anmeldedaten, Fehler- und Nutzertypen |
| `src/lib/venues/` (E-8) | Kernlogik Hallenpilot (rein, ohne I/O) | Modell und Fehlertyp, Prüfung von Halle und Anfrage, Richtpreis, Zustandsübergänge, Konfliktprüfung `[Beginn, Ende)`, 7-Tage-Belegung, Berliner Uhrzeit, Kopplung Treffen ↔ Buchung, Betreibersicht ohne Konto-Kennung, Übersicht für Betreiber, Bilderregeln, Demohallen (24 Module) |
| `src/lib/profile/`, `src/lib/moderation/` | Kernlogik Profil und Melden | Modelle, Prüfung der Eingaben, Fehlertypen (F-03, F-63) |
| `src/lib/payments/` | Kernlogik Bezahlen (rein, ohne I/O) | Endpreis, Anzahlung, Aufteilung, Anteile, Zahlungsstand (F-64 bis F-83) |
| `src/lib/legal/` | Angaben für Impressum und Datenschutz | `contact.ts` (F-44, F-45) |
| `src/lib/data/` | Datenzugriff | Schnittstellen `EventRepository`, `VenueRepository`, `VenueImageRepository`, `ProfileRepository`, `ModerationRepository`, `PaymentRepository`, `AuthGateway`, `CheckoutGateway`, `CheckoutClient`; lokale und Supabase-Umsetzungen (Bezahlen nur lokal), Fehlerübersetzung, Zeilenabbildung, `data-services` (Wahl lokal/Supabase) |
| `src/lib/geocoding/` (F-52) | Ortssuche hinter `PlaceSearch` | Schnittstelle mit Eingabeprüfung, Drossel (1 Anfrage pro Sekunde) und Zwischenspeicher (`place-search`), Umsetzungen für Nominatim, Demo-Modus (feste Beispielliste) und „abgeschaltet“ (ADR-0014) |
| `src/lib/map/`, `src/lib/ui/` | reine Hilfslogik | Kartenfarben, Rastpunkte des Sheets (testbar ohne DOM) |
| `e2e/` | Akzeptanztests | Playwright, eine Datei je Story |
| `tests/integration/`, `tests/fixtures/` | Integrationstests | lokal und gegen echte Supabase-DB |
| `supabase/` | Datenbank | Migrationen `0001` bis `0010` (alle live angewendet, siehe 2.1), `seed.sql` mit Treffen und Testhallen, Anleitung |
| `stripe/` | Anleitung | Einrichten des Stripe-Testmodus (`ZUGAENGE.md`) |
| `scripts/` | Werkzeuge | `trace.mjs` (Nachvollziehbarkeit), `stats.mjs` und `board.mjs` (Statistik), `docs-check.mjs` (Doku gegen Code), `diagrams.mjs`, `git-hooks.mjs` |
| `docs/`, `specs/` | Dokumentation | Vision, Backlog, Architektur, ADRs, Tests, Prozess; Spec/Protokoll je Story |
| `.claude/` | Agentenprozess | Rollen, Befehle, Schutz-Hook `hooks/guard.mjs` |

Größe am 26.12.2026: 959 versionierte Dateien, davon 474 unter `src/`; 33.449 Zeilen in `src/**/*.ts(x)` einschließlich der Unit- und
Komponententests. Zum Vergleich: 13.742 Zeilen am 07.12.2026 (`7685d8a`), 7.614 am 23.11.2026 (`d5d8a62`).

### 2.1 Migrationen – Stand

Alle zehn Migrationen sind auf der Live-Datenbank angewendet (Prüfabfrage vom 26.12.2026). Am selben Tag liefen sie in einer lokalen
Testdatenbank durch; Regeln und Rechte sind dort geprüft (`docs/testing/supabase-pruefung.md`). Offen ist, dass ein Mensch sie liest.
Automatische Integrationstests ab `0003` fehlen.

Tabelle: Migrationen und ihr Inhalt

| Migration | Inhalt |
| --- | --- |
| `0001_initial_schema.sql` | Profile, Treffen, Teilnahmen; Rechte (RLS), Funktionen zum Erstellen, Beitreten, Verlassen und Absagen |
| `0002_cost_limit.sql` | Kostenobergrenze von Treffen wie in der App (REV-08) |
| `0003_venue_booking_pilot.sql` | Hallen, Zeitfenster, Anfragen, Betreiberrolle; Schutz vor doppelter Bestätigung (ADR-0012); `events.booking_id` |
| `0004_venue_equipment.sql` | Ausstattung der Halle (F-43) |
| `0005_booking_without_sport.sql` | Anfrage ohne Pflicht-Sportart, Name und Kontakt aus dem Konto (F-33) |
| `0006_no_overlapping_participation.sql` | keine Teilnahme an überschneidenden Treffen, Fehlercode `EVENT_OVERLAP` (F-53) |
| `0007_custom_sport.sql` | eigene Sportart mit 2 bis 30 Zeichen (F-51) |
| `0008_venue_images.sql` | Hallenbilder: Tabelle, Speicher-Bucket und Regeln (F-61); BUG-11 behoben |
| `0009_profile_details.sql` | Profil mit Kurztext, Gegend, Altersgruppe und Sportarten (F-03) |
| `0010_block_and_report.sql` | Blockieren, Melden, Sperre ab 3 Meldenden (F-63) |

Beim Einspielen gilt: erst die Datenbank, dann der Code. Der Code liest zum Beispiel `events.booking_id`; ohne `0003` scheitert schon das
Laden der Treffen. In der Live-Datenbank gibt es noch kein Betreiberkonto. Anfragen an die Testhallen bleiben dort „Angefragt“, bis das
Team einer Testhalle ein Konto zuordnet.

## 3. Coding-Standards mit Begründung und Durchsetzung

Die Regeln stehen kurz in `CLAUDE.md` (für Agenten) und ausführlich mit Begründung in `docs/coding-standards.md`.
Durchsetzung über fünf Wege: Lint und Typprüfung (`make check`, CI) · Git-Hooks (`.githooks/`) · Schutz-Hook (`.claude/hooks/guard.mjs`) ·
Review nach `docs/review-leitfaden.md` (Prüfpunkt in Klammern) · SE-Eval (Messung je Epic).

### Entwurf
| Regel | Begründung | Durchgesetzt durch |
| --- | --- | --- |
| Eine Datei, eine Aufgabe | Hohe Kohäsion: Änderungen bleiben an einer Stelle | Review (E4) |
| Kernlogik in `src/lib/`, kennt die Oberfläche nicht | Lose Kopplung: Kernlogik ist ohne Browser testbar und austauschbar | Review (E2, E5), Mutation Testing in SE-Eval |
| Abhängigkeiten nur Oberfläche → Kernlogik und Oberfläche → Datenzugriff → Kernlogik (ADR-0003) | Kernlogik weiß nichts von Speicherorten; Änderungen wirken nur nach oben | Review (E2) |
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
| Commit beginnt mit Feature-ID, eine Story = ein Branch = ein Pull Request | Jede Änderung führt zu ihrer Anforderung; kleine Pull Requests sind prüfbar | Git-Hook `commit-msg` (ID im Betreff), Review (A5) |
| Kein Commit auf `main`, kein Push oder Merge durch Agenten | Der Mensch verantwortet, was ins Projekt kommt | Schutz-Hook, Rechte in `.claude/settings.json`; Git-Hooks lehnen Commit und Push auf `main` für alle ab |
| Keine Secrets im Code, `.env` für Agenten gesperrt | Zugangsdaten gehören nicht ins Repo und nicht in Sitzungen | Schutz-Hook, Rechte, Git-Hook `pre-commit` |

### Projektspezifische Regeln SportMate

#### Schichten und Datenzugriff
| Regel | Begründung | Durchgesetzt durch |
| --- | --- | --- |
| `src/lib/events`, `src/lib/auth` und `src/lib/venues` importieren nichts aus `src/lib/data`, `src/components`, `src/app`, `src/hooks` | Kernlogik bleibt rein und ohne Browser testbar; Mutation Testing zielt auf `src/lib` (ADR-0003) | Review (E2, Prüfbefehl im Leitfaden) |
| Oberfläche nutzt Daten nur über `EventRepository`, `AuthGateway`, `data-services`; kein `@supabase/*` außerhalb `src/lib/data` | Lokaler Demo-Modus und Supabase bleiben austauschbar; Tabellen- und Fehlercodes bleiben verborgen | Review (E3) |
| Fachlogik (Datum, Plätze, Teilnahme, Filter) nur in `src/lib/events`, nicht in Komponenten | Einmal schreiben, einmal testen, mit Mutation messen (Gegenbeispiel REV-04) | Review (E1, E6) |
| Zeit wird übergeben (`now`), Kernlogik liest keine Uhr | Wiederholbare Tests mit festem Zeitpunkt, Zeitumstellung prüfbar | Review (E5), Unit-Tests mit festem `now` |
| Grenzwerte und Wertelisten einmal in `event-model.ts`/`eventLimits`; SQL-Checks nennen dieselben Werte | TS und SQL prüfen dieselben Regeln doppelt (ADR-0009); weichen sie ab, verhalten sich die Modi verschieden (BUG-04, REV-08) | Review (E6), Supabase-Integrationstests |

#### Sicherheit (immer mit menschlichem Review)
| Regel | Begründung | Durchgesetzt durch |
| --- | --- | --- |
| RLS auf jeder Tabelle; Schreiben über RPC-Funktionen, Ausnahmen per RLS und Spaltenrecht nur für das eigene Profil und Bilder der eigenen Halle | Der Browser spricht direkt mit Supabase (ADR-0007); nur die Datenbank ist Sicherheitsgrenze | Review (S1, S2), Integrationstest „direktes Update wirkungslos“ (TC-I-07), TC-M-10 |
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
- Git-Hooks für alle: kein Commit auf `main`, keine `.env`, Betreff mit ID, Lint und Typprüfung vor dem Commit, `make check` vor dem
  Push. Auf GitHub selbst ist `main` nicht geschützt.
- Kognitive Komplexität ≤ 15 wird **nicht** von ESLint im Projekt geprüft, sondern im Review und durch SE-Eval
  (letzte Messung: Median 1, P90 3, 0 Funktionen über 15; `docs/teststrategie.md` Abschnitt 7).

Letzter Lauf am 26.12.2026 (Commit `a99f8ad` mit den Tests des Abgleichs): Vitest **1.666 Tests bestanden, 2 übersprungen**. Frühere Läufe stehen im Dokument
„Testen“, Abschnitt 4.2.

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
 * Eingaben: Treffen aus Sicht der betrachtenden Person (`isViewerParticipant`, `participantCount`), aktueller Zeitpunkt,
 * optional die eigenen Treffen für die Überschneidungsprüfung (F-53); die bisherigen Gründe haben Vorrang.
 * Rückgabe: `canJoin: true` oder Grund mit deutscher Meldung. Gäste werden hier nicht abgewiesen,
 * damit die Oberfläche zur Anmeldung führen kann.
 * Feature: F-22, F-02, F-53
 */
export function checkJoinAvailability(
  event: SportEvent,
  now = new Date(),
  ownEvents?: readonly SportEvent[],
): JoinAvailability {
  const reason = findJoinBlockReason(event, now);
  if (reason !== null) return { canJoin: false, reason, message: blockMessages[reason] };
  const clash = ownEvents ? findOverlappingEvent(event, ownEvents) : null;
  return clash ? { canJoin: false, reason: 'overlap', message: describeOverlap(clash) } : { canJoin: true };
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

Zur Datenbank: Jede Migration beginnt mit einem Kopfkommentar zu Zweck, Reihenfolge und Vorsicht. Bei sechs Dateien steht dort noch
„NICHT gegen eine Datenbank ausgeführt“, obwohl sie angewendet sind (REV-09). Wir ändern Migrationen nur mit menschlichem Review und
führen den Punkt als technische Schuld. Den gültigen Stand nennt `supabase/README.md`.

## 5. Übereinstimmung mit der Architektur

Ergebnis des Gesamt-Reviews vom 23.11.2026 über Commit `9f79927` (`docs/testing/review-protokoll.md`):
0 blockierend, 6 wichtig, 9 Hinweise. Nachprüfung auf `004a9fa`: 10 behoben (je Befund ein Commit), 5 offen
(REV-02, REV-09, REV-10, REV-13, REV-14). Alle fünf stehen als technische Schuld in Abschnitt 6.

| Architekturregel | Ergebnis | Beleg |
| --- | --- | --- |
| Abhängigkeitsrichtung (ADR-0003) | eingehalten | Kernlogik importiert weder Datenzugriff noch Oberfläche (E2) |
| Information Hiding | eingehalten | kein `@supabase/*` außerhalb `src/lib/data` (E3) |
| Sicherheitsgrenze in der Datenbank (ADR-0002, ADR-0006, ADR-0007) | eingehalten | RLS auf allen Tabellen, Schreiben per RPC (Stand des Reviews), Zeilensperre und Check-Constraint (S1–S3) |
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

`docs/tech-debt.md` enthält 35 Einträge (Stand 26.12.2026): 29 sind offen, 6 teilweise erledigt. Die Tabellen geben die wichtigsten
wieder. Alle fünf offenen Befunde aus dem Gesamt-Review vom 23.11.2026 stehen seit dem 26.12.2026 dort; behoben sind REV-01, -03 bis
-08, -11, -12 und -15.

Tabelle: Einträge je Story oder Aufgabe

| Story oder Aufgabe | Einträge |
| --- | ---: |
| F-52 Ortssuche | 7 |
| F-51 Eigene Sportart, F-53 Überschneidung | je 4 |
| F-00 projektweit (REV-09, REV-10, REV-13, REV-14) | 4 |
| F-37 Hallenliste, F-43 Halle pflegen | je 3 |
| F-33 Hallenanfrage, F-49 Belegungskalender | je 2 |
| Hallenpilot (Integrationstests), F-22 (REV-02), F-39, F-63, A-01, A-08 | je 1 |

Tabelle: Offene Befunde aus dem Gesamt-Review

| Befund | Schweregrad | Was | Warum aufgeschoben | Folge, wenn es bleibt |
| --- | --- | --- | --- | --- |
| REV-02 | wichtig | Der Supabase-Datenzugriff läuft in `make check` und CI nur mit nachgebautem Client | CI hat keinen Zugang zu einer Testdatenbank | Fehler in Abfragen fallen erst im Supabase-Modus auf |
| REV-09 | Hinweis | Kopfkommentare in sechs Migrationen sind überholt | Änderung nur mit menschlichem Review | wer nur die Datei liest, hält sie für ungeprüft |
| REV-10 | Hinweis | Gäste können `organizer_id` lesen (Konto-Kennung, keine E-Mail) | eigene Migration nötig | Kennungen lassen sich verknüpfen |
| REV-13 | Hinweis | Zeilen aus der Datenbank werden ohne Laufzeitprüfung übernommen | generierte Typen brauchen die Live-Datenbank | abweichendes Schema zeigt sich erst zur Laufzeit |
| REV-14 | Hinweis | ESLint prüft die kognitive Komplexität nicht | neue Abhängigkeit bräuchte eine Entscheidungsnotiz | Überschreitungen fallen später auf |

Tabelle: Weitere wichtige Schulden

| Story | Was | Folge, wenn es bleibt | Stand |
| --- | --- | --- | --- |
| Hallenpilot | Automatische Integrationstests für Rechte, Funktionen und Doppelbuchungsschutz fehlen | Fehler fallen erst bei einer Prüfung von Hand auf | teilweise: lokal von Hand geprüft |
| A-08 | E2E-Tests laufen nicht in der CI | Fehler im Browser fallen erst beim lokalen Lauf auf | offen |
| F-43 | Kernlogik von Treffen und Hallen hängt gegenseitig voneinander ab (`failure-message.ts`) | höhere Kopplung | offen |
| F-53 | Die Detailseite lädt alle eigenen Treffen, auch vergangene | Kosten wachsen mit der Nutzungsdauer | offen |
| F-53, F-51 | Negative Datenbankfälle (N1–N10, N1–N8) nicht durchgespielt, Migrationen von keinem Menschen gelesen | Lücken in den Regeln bleiben unentdeckt | teilweise: Hauptfälle lokal bestanden |
| F-51 | Unsichtbare Steuerzeichen in Freitext erlaubt | täuschende Texte im eigenen Treffen, kein XSS | offen |
| F-51 | Treffen und Texte lassen sich nicht melden | beleidigende Texte möglich | teilweise: Personen lassen sich melden (F-63) |
| F-52 | Höchstens 1 Suchanfrage pro Sekunde gilt für die ganze App, die Drossel nur je Browser | Sperrung durch den Dienst bei viel Nutzung möglich | offen |
| F-52 | Keine Content-Security-Policy | kein zusätzlicher Schutz vor eingeschleusten Skripten; eine spätere Regel muss die Ortssuche erlauben | offen |
| F-63 | Eine Sperre ist über die Datenbank-Schnittstelle für alle lesbar | Außenstehende sehen, dass ein Konto gesperrt ist | offen |

Weitere Hinweise aus den Story-Reviews (Schweregrad „Hinweis“, nicht in `docs/tech-debt.md`):

| Story | Stelle | Hinweis |
| --- | --- | --- |
| F-33 | `src/lib/data/supabase-venue-repository.ts:75` | `requestBooking` prüft mit `new Date()` (wie `SupabaseEventRepository`); die Datenbank prüft erneut |
| F-34 | `src/lib/venues/booking-price.ts:10` | Rundung in TS und SQL nur für negative Werte verschieden, die es nicht gibt |
| F-35 | Migration `0003` (`decide_booking_request`) | Sperrreihenfolge `venues` → `booking_requests`, kein Zyklus erkennbar – **Mensch soll das bestätigen** |
| F-35 | `supabase-venue-repository.ts` (`decideRequest`) | RPC-Rückgabe ohne Hallennamen; unsichtbar, weil die Oberfläche neu lädt |
| F-43 | `location-picker.tsx` | Ortswahl heißt „Treffpunkt auf der Karte“ auch im Hallenformular |
| F-49 | `supabase-venue-repository.ts` (`listOccupancy`) | berührende Buchungen werden geladen, im Kalender verworfen |
| F-50 | `src/lib/data/event-row-mapping.ts:34` | `eventRowColumns` liest `booking_id`; Migration `0003` ist seit 26.12.2026 live angewendet |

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
