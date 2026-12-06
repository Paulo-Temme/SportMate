# SportMate – Architektur und Entwurf

## 1. Überblick und Notation

SportMate ist eine mobile Web-App (Next.js) mit Supabase als verwaltetem Backend. Die Karte ist der Startbildschirm,
die Trefferliste liegt in einem Bottom Sheet darüber. Ohne Supabase-Konfiguration läuft dieselbe App im lokalen
Demo-Modus vollständig im Browser.

Die Architektur baut auf dem Entwurf aus Präsentation 3 (27.10.2026) auf und wurde bis zum 23.11.2026 weiterentwickelt.

Alle Diagramme in Mermaid, damit sie im Repo versioniert und im Pull Request geprüft werden.

| Sicht | Diagrammart | Warum diese |
| --- | --- | --- |
| Bausteine und Abhängigkeiten | Komponentendiagramm (Flowchart) | zeigt Module und die erlaubten Abhängigkeitsrichtungen auf einen Blick |
| Abläufe zwischen Bausteinen | Sequenzdiagramm | zeigt Reihenfolge der Aufrufe über Modul- und Systemgrenzen, auch Nebenläufigkeit (`par`) |
| Zustände eines Treffens | Zustandsdiagramm | ein Treffen hat gespeicherte und abgeleitete Zustände mit klaren Übergängen |
| Struktur der Kernlogik | Klassendiagramm | zeigt Typen, Schnittstelle und Umsetzungen; Module ohne Klassen als `<<module>>` |
| Daten | ER-Diagramm + Feldtabelle | Beziehungen und Kardinalitäten; Regeln stehen in der Tabelle |
| Verteilung | Flowchart mit Knoten je Laufzeitumgebung | Mermaid hat kein eigenes Verteilungsdiagramm; Subgraphen stellen Knoten dar |

## 2. Architekturtreiber und Randbedingungen

`docs/vision.md` ist noch eine Vorlage. Die Qualitätsziele unten sind daher **Annahmen des architect**
auf Basis von `docs/design.md`, den Vorgaben des Teams und der P3-Vorarbeit. Mit der Vision abgleichen (offen).

| Qualitätsmerkmal | Konkrete Anforderung | Folge für die Architektur |
| --- | --- | --- |
| 1. Bedienbarkeit (mobil) | Treffen in der Nähe in wenigen Sekunden finden; App wirkt wie eine native Mobile-App; Karte nicht fremd (Prototyp-Kritik, design.md) | Mobile-first, Karte als Startbildschirm, Bottom Sheet (ADR-0005); Vektorkarte mit Tokens (ADR-0004); Karte und Liste aus einer Trefferquelle |
| 2. Korrektheit/Zuverlässigkeit der Teilnahme | Ein Treffen wird nie überbucht, auch wenn zwei Personen gleichzeitig den letzten Platz nehmen | Atomare Postgres-Funktionen mit Zeilensperre + Check-Constraint (ADR-0006) |
| 3. Sicherheit und Datenschutz | Nur eigene Teilnahmen lesbar; Fremde sehen Belegung, nicht Namen; keine E-Mail öffentlich; keine Demo-Identitäten auf dem Server | RLS je Tabelle, Schreiben nur per RPC mit `auth.uid()` (ADR-0002, ADR-0007); Profile nur mit Anzeigename |
| 4. Wartbarkeit/Testbarkeit | Kernlogik per Mutation Testing prüfbar; Tests ohne Server und Netz; Agenten arbeiten parallel | Reine Kernlogik in `src/lib/events` ohne I/O; Repository-Schnittstelle mit lokaler Umsetzung (ADR-0003); kleine Dateien mit einer Aufgabe |
| 5. Verfügbarkeit in der Demo | Präsentation funktioniert ohne Netz und ohne Supabase | Lokaler Demo-Modus, Karten-Fallback "Karte offline" |

Quelle für Qualitätsmerkmale als Architekturtreiber: Len Bass, Paul Clements, Rick Kazman,
"Software Architecture in Practice", 3. Auflage, 2012.

### Randbedingungen
- Technik: Next.js (App Router) + TypeScript, Vitest, Playwright; SE-Eval misst ohne Umbau (CLAUDE.md).
- Backend Supabase (Auth, Postgres, RLS), Hosting Vercel, Karte MapLibre GL + OpenFreeMap, Animation `motion`.
- Budget: kostenlose Tarife; kein kostenpflichtiger Kartendienst, kein API-Key für die Karte.
- Zeit: Semesterprojekt, kleines Team; Agentenprozess mit Freigabepunkten (`docs/prozess.md`).
- Recht: DSGVO – Datensparsamkeit, keine Standortspeicherung, Hinweis auf externe Kartenkacheln (offen).
- Keine Secrets im Code, kein `service_role`-Schlüssel in der App.
- Alle Texte deutsch; Gestaltung verbindlich nach `docs/design.md`.

## 3. Architekturstil, Begründung und verworfene Alternativen

**Modularer Monolith** (eine Next.js-Anwendung) mit **Schichten innerhalb des Browsers** und einem
verwalteten Backend (Supabase) als zweitem Laufzeitknoten. Innerhalb der App: Oberfläche → Kernlogik,
Oberfläche → Datenzugriff (Schnittstelle), Datenzugriff → Kernlogik; die Kernlogik hängt von nichts ab
(Präzisierung der CLAUDE.md-Regel, Freigabe nötig: ADR-0003).

Verworfene Alternativen: getrenntes REST-Backend oder Microservices (zu viel Betrieb für eng gekoppelte
Abläufe, ADR-0001); eigene Route-Handler-Schicht zwischen Browser und Supabase (kein Sicherheitsgewinn
gegenüber RLS, ADR-0007). Quellen: Martin Fowler, "MonolithFirst" (2015); Repository-Muster nach
Martin Fowler, "Patterns of Enterprise Application Architecture" (2002).

## 4. Bausteine und Schnittstellen (Komponentensicht)

### 4.1 Bausteine

```mermaid
flowchart TD
  subgraph UI["Oberfläche (src/app, src/components, src/hooks)"]
    Pages["Seiten / Routen<br/>Entdecken, Treffen-Detail, Meine Treffen, Erstellen, Profil, Anmelden"]
    MapStage["Kartenbühne<br/>components/map (MapLibre, Offline-Karte, Marker-/Gruppen-Pillen)"]
    Sheet["Bottom Sheet + Trefferliste + Detail<br/>components/sheet, discover, event"]
    Form["Erstellen-Assistent<br/>components/create-event"]
    Nav["Tab-Leiste / Seitenleiste<br/>components/navigation"]
    Hooks["Hooks<br/>use-event-list, use-event-detail, use-participation, use-dialog-focus"]
    Services["app-services<br/>stellt DataServices bereit"]
  end
  subgraph CORE["Kernlogik (src/lib/events, src/lib/auth, src/lib/map, src/lib/ui) – rein, ohne I/O"]
    Model["event-model, stored-event<br/>Typen, Wertelisten"]
    Validation["event-validation<br/>inkl. Höchstdauer 12 h"]
    Search["event-search<br/>Filter, Kalenderfenster"]
    Participation["participation<br/>Teilnahmeregeln"]
    Presentation["event-presentation<br/>Plätze, Zustand, Termin mit Dauer, Heute/Morgen"]
    AuthCore["auth<br/>credential-validation, AuthError"]
    MapLogic["map<br/>map-theme, marker-grouping"]
    UiLogic["ui<br/>sheet-snap, focus-trap"]
  end
  subgraph DATA["Datenzugriff (src/lib/data)"]
    Port["EventRepository<br/>(Schnittstelle)"]
    AuthPort["AuthGateway<br/>(Schnittstelle)"]
    Factory["data-services<br/>Wahl lokal/Supabase"]
    Local["LocalEventRepository + LocalAuthGateway<br/>Treffen im Arbeitsspeicher, Konten/Sitzung in localStorage (ADR-0010)"]
    Remote["SupabaseEventRepository + SupabaseAuthGateway<br/>supabase-js, Fehlerübersetzung"]
  end
  Supa[("Supabase<br/>Auth + Postgres/RLS + RPC")]
  Tiles["OpenFreeMap<br/>Vektorkacheln + Stil"]

  Pages --> Sheet & MapStage & Form & Nav & Hooks
  Hooks -->|K1 Methodenaufruf| Services
  Services --> Factory
  Sheet --> Presentation & UiLogic
  Form --> Validation
  MapStage --> MapLogic
  Factory --> Local & Remote
  Local -.implementiert.-> Port & AuthPort
  Remote -.implementiert.-> Port & AuthPort
  Local --> Participation & Search & Validation
  Remote --> Search & Validation & AuthCore
  Remote -->|K2 HTTPS REST/RPC, JWT| Supa
  Remote -->|K3 HTTPS Auth| Supa
  MapStage -->|K4 HTTPS Kacheln| Tiles
  Validation & Search & Participation & Presentation --> Model
```

Konnektoren: **K1** TypeScript-Aufruf über die Schnittstelle (asynchron, Promise); **K2** HTTPS zur
Supabase Data API (PostgREST: Tabellenlesen, `rpc()`), Nutzer-JWT im Header; **K3** HTTPS zu Supabase Auth
(E-Mail/Passwort, Sitzung im Browser); **K4** HTTPS zu OpenFreeMap (Stil-JSON, Vektorkacheln, Schriften).

| Baustein | Aufgabe | Darf abhängen von | Verbirgt (Information Hiding) |
| --- | --- | --- | --- |
| Seiten (`src/app`) | Routen, Seitenzustand, Verdrahtung der Komponenten | Komponenten, Hooks, Kernlogik | – |
| Hooks (`src/hooks`) | Laden der Treffer/Details, Teilnahme-Aktionen mit Rückmeldung, Dialog-Fokus, Medienabfrage | `DataServices` (über `app-services`), Kernlogik | Ladezustand, Fehlerbehandlung |
| Kartenbühne (`components/map`) | MapLibre initialisieren, Tokens anwenden, Marker und Gruppen mit Anzahl, Auffächern, Flug zum Treffen, Offline-Karte | `src/lib/map`, Kernlogik-Typen | MapLibre-API, Stil-Layer-Namen |
| Bottom Sheet / Liste / Detail | Rastpunkte, Gesten, Trefferliste, Detailansicht, Teilnehmen-Knopf, Bestätigungsdialog | Kernlogik (Presentation, Participation-Vorabprüfung, `src/lib/ui`) | Gestenberechnung, Animation (`motion`) |
| Erstellen-Assistent | Drei Schritte, Feldvalidierung, Ortswahl per Karte | `event-validation`, `EventRepository` | Schrittzustand |
| `src/lib/events` | Fachregeln: Validierung, Suche/Filter, Teilnahmeregeln, abgeleitete Zustände, Anzeigetexte, Demodaten | nichts (nur Standard-JS, `Intl`) | Regeldetails hinter wenigen exportierten Funktionen |
| `src/lib/auth` | Prüfung der Registrierungseingaben, `AuthError`, Typ `AuthUser` | nichts | Regeln für E-Mail/Passwort |
| `src/lib/map` | reine Kartenlogik: Kartenfarben aus Tokens (`buildMapTheme`), Marker-Gruppen ohne Überlappung (`groupOverlappingMarkers`, `canSpreadGroup`, `findMarkerBounds`), Offline-Projektion (`placeOnOfflinePlane`) | Kernlogik-Typen | Gruppierungsverfahren |
| `src/lib/ui` | reine Bedienlogik: Rastpunkte des Bottom Sheets (`sheet-snap`), Fokusfalle (`findTrapTarget`) | nichts | Berechnung |
| `EventRepository` / `AuthGateway` | Verträge für Treffen bzw. Anmeldung | Kernlogik-Typen | Speicherort |
| `LocalEventRepository`, `LocalAuthGateway`, `LocalSession` | Demo-Modus: Treffen nur im Arbeitsspeicher (Neuladen = Ausgangszustand, ADR-0010), Demo-Konten und Sitzung in `localStorage`, Demopersonen | Kernlogik | Speicherschlüssel, JSON-Format |
| `SupabaseEventRepository`, `SupabaseAuthGateway` | Supabase-Modus: Abfragen, RPC-Aufrufe, Abbildung Zeile ↔ `SportEvent` (`event-row-mapping`), Fehlercode → deutsche Meldung (`supabase-error-translation`) | Kernlogik, `@supabase/supabase-js` | Tabellen-/Spaltennamen, SQL-Fehlercodes |
| `data-services` | Wahl lokal/Supabase anhand der Umgebungsvariablen; eine Instanz je Browser | beide Umsetzungen | Konfiguration |
| Supabase (extern) | Konten, Sitzungen, Daten, RLS, atomare Fachoperationen | – | Passwörter, Sperren, Rechte |

### 4.2 Schnittstellen

Was ein Baustein anderen anbietet. Alles andere ist intern.

#### EventRepository (`src/lib/data/event-repository.ts`)
Stand: so vom Datenzugriffs-Agenten am 23.11.2026 angelegt; Vor-/Nachbedingungen hier verbindlich ergänzt.
Alle Methoden asynchron. Fachfehler: `EventError` mit deutscher Meldung (optional `field`);
technische Fehler (Netz, unerwartet): `Error`.

| Funktion (Signatur) | Vorbedingung | Nachbedingung | Fehlerfälle (SQL-Code → Meldung) |
| --- | --- | --- | --- |
| `getCurrentUserId(): Promise<string \| null>` | – | Kennung der angemeldeten Person oder `null` (Gast) | Netzfehler → `Error` |
| `listEvents(filters?: EventFilters): Promise<SportEvent[]>` | – | Treffer nach `searchEvents` (ADR-0009), aufsteigend nach Beginn; ohne `mine`: nur veröffentlichte, noch nicht begonnene | Netzfehler → `Error` |
| `getEvent(eventId: string): Promise<SportEvent \| null>` | – | Treffen oder `null`, wenn unbekannt; auch abgesagte | Netzfehler → `Error` |
| `createEvent(input: EventInput): Promise<SportEvent>` | angemeldet; `input` erfüllt `validateEventInput` | neues Treffen `published`, Organisator = aktuelle Person, Belegung 1 | `AUTH_REQUIRED` → "Bitte zuerst anmelden."; `PROFILE_MISSING` → "Profil fehlt. Bitte neu anmelden."; `START_IN_PAST` → "Der Termin muss in der Zukunft liegen." (field `startsAt`); `INVALID_INPUT` (detail = Constraint) → Feldmeldung aus `event-validation` |
| `joinEvent(eventId: string): Promise<SportEvent>` | angemeldet | Person ist Teilnehmende; bereits dabei → unverändert (idempotent); Belegung ≤ Kapazität | `AUTH_REQUIRED`; `EVENT_NOT_FOUND` → "Dieses Treffen gibt es nicht."; `EVENT_CANCELLED` → "Das Treffen ist abgesagt."; `EVENT_STARTED` → "Das Treffen hat bereits begonnen."; `EVENT_FULL` → "Ausgebucht" |
| `leaveEvent(eventId: string): Promise<SportEvent>` | angemeldet, nicht Organisator | Person ist nicht mehr Teilnehmende; war nicht dabei → unverändert | `AUTH_REQUIRED`; `EVENT_NOT_FOUND`; `ORGANIZER_CANNOT_LEAVE` → "Als organisierende Person kannst du das gesamte Treffen absagen."; `EVENT_CANCELLED`; `EVENT_STARTED` |
| `cancelEvent(eventId: string): Promise<SportEvent>` | angemeldet, Organisator | Status `cancelled` (endgültig); bereits abgesagt → unverändert | `AUTH_REQUIRED`; `EVENT_NOT_FOUND`; `NOT_ORGANIZER` → "Nur die organisierende Person darf das Treffen absagen."; `EVENT_STARTED` |

`listParticipants(eventId): Promise<ParticipantEntry[]>` (umgesetzt in beiden Repositories): Namen nur für Mitglieder, sonst
leere Liste (Supabase: RPC `list_event_participants`, `NOT_PARTICIPANT` → leere Liste). Die Wahl einer Demoperson liegt beim
`AuthGateway` (`listDemoAccounts`, `signInAsDemo`; im Supabase-Modus ohne Demo-Konten). Die Meldung zu `EVENT_FULL` lautet
„Leider gerade ausgebucht.“; `INVALID_INPUT` mit `events_max_duration` ergibt die Meldung zur Höchstdauer (BUG-04).

#### Kernlogik (`src/lib/events`, Auswahl)
| Modul | Funktion | Zweck | Fehlerfälle |
| --- | --- | --- | --- |
| event-validation | `findEventInputError(input, now): EventError \| null`, `validateEventInput(input, now): void`, `describeFieldRule(field)` | erstes ungültiges Feld in Formularreihenfolge; Dauer höchstens 12 h | wirft `EventError` (nur `validate…`) |
| event-search | `searchEvents(events, filters, now): SportEvent[]`, `toBerlinDay(moment)`, `buildCalendarWindow(now)` | Filtern/Sortieren, Kalendertag Berlin | `RangeError` bei ungültigem Datum |
| participation | `checkJoinAvailability(event, now)`, `addParticipant`, `removeParticipant`, `cancelEvent` | Vorabprüfung für Knopf; Regeln im Demo-Modus | `EventError` |
| event-creation | `createEvent(input, organizer, eventId, now): StoredEvent` | neues Treffen, Organisator nimmt teil | `EventError` |
| event-presentation | `summarizePlaces`, `describeAgeGroup`, `describeEventStatus`, `describeCost`, `describeBringAlong`, `formatEventSchedule`, `describeDayLabel`, `countMissingParticipants` | Anzeigetexte („5 von 10 Plätzen frei“, „Alter: offen für alle“, „… 17:00–19:00 Uhr · 2 Std.“, „Heute“) | `RangeError` bei ungültigem Datum (Termin, Tagesangabe) |
| viewer-events, list-order, failure-message | `splitViewerEvents`, `orderEventCards`, `describeActionFailure` | Meine Treffen/Profilzähler, „Ausgebuchte zuletzt“, Fehlertexte nie roh | wirft nicht |

#### Supabase-RPC (Postgres-Funktionen, `supabase/migrations/0001_initial_schema.sql`)
Alle `security definer`, `set search_path = ''`, nur `authenticated` darf ausführen, Identität aus `auth.uid()`.

| Funktion | Rückgabe | Fehlercodes |
| --- | --- | --- |
| `create_event(p_sport text, p_title text, p_meeting_point text, p_latitude float8, p_longitude float8, p_starts_at timestamptz, p_ends_at timestamptz, p_capacity int, p_min_participants int = 2, p_level text = 'Alle Niveaus', p_age_group text = '', p_description text = '', p_location_name text = '', p_cost_cents int = 0, p_bring_along text = '')` | `events`-Zeile | `AUTH_REQUIRED`, `PROFILE_MISSING`, `START_IN_PAST`, `INVALID_INPUT` (detail: Constraint-Name) |
| `join_event(p_event_id uuid)` | `events`-Zeile | `AUTH_REQUIRED`, `PROFILE_MISSING`, `EVENT_NOT_FOUND`, `EVENT_CANCELLED`, `EVENT_STARTED`, `EVENT_FULL` |
| `leave_event(p_event_id uuid)` | `events`-Zeile | `AUTH_REQUIRED`, `PROFILE_MISSING`, `EVENT_NOT_FOUND`, `ORGANIZER_CANNOT_LEAVE`, `EVENT_CANCELLED`, `EVENT_STARTED` |
| `cancel_event(p_event_id uuid)` | `events`-Zeile | `AUTH_REQUIRED`, `PROFILE_MISSING`, `EVENT_NOT_FOUND`, `NOT_ORGANIZER`, `EVENT_STARTED` |
| `list_event_participants(p_event_id uuid)` | `table(user_id uuid, display_name text, is_organizer boolean)` | `AUTH_REQUIRED`, `PROFILE_MISSING`, `EVENT_NOT_FOUND`, `NOT_PARTICIPANT` |

Fehlerformat: supabase-js liefert `error.message === '<CODE>'` (SQLSTATE `P0001`), bei `INVALID_INPUT`
zusätzlich `error.details`. Unbekannte Codes → allgemeine Meldung "Das hat nicht geklappt. Bitte später
erneut versuchen." Die Abbildung Code → Meldung steht genau einmal in `SupabaseEventRepository`.

### 4.3 Ordnerstruktur

```
src/
  app/                      Routen (App Router): (entdecken)/page.tsx = Entdecken, (entdecken)/treffen/[id]/ = Detail,
                            meine-treffen/, erstellen/, profil/, anmelden/
  components/
    app/                    App-Rahmen, Seitenrahmen, Toasts, app-services (DataServices für die Oberfläche)
    auth/                   Anmelde-/Registrierformular, Rücksprungziel
    create-event/           Erstellen-Assistent (3 Schritte), Entwurf → EventInput
    discover/               Entdecken: Suchleiste, Sportarten-Chips, Filterdialog, Trefferliste, Erstbesuch-Hinweis
    event/                  Trefferkarte, Detailansicht, Teilnehmen-Knopf, Bestätigungsdialog, Belegungsbalken
    map/                    Kartenbühne (MapLibre, Offline-Karte, Marker- und Gruppen-Pillen, Ortswahl), nur Client
    my-events/              Meine Treffen
    navigation/             Tab-Leiste (mobil), Seitenleiste (Desktop)
    profile/                Profil mit Zählern „dabei“ / „organisiert“
    sheet/                  Bottom Sheet mit Rastpunkten
  hooks/                    use-event-list, use-event-detail, use-participation, use-dialog-focus, use-media-query, use-stored-flag
  lib/
    events/                 Kernlogik Treffen (rein): event-model, stored-event, event-validation, event-search,
                            participation, event-creation, event-presentation, list-order, viewer-events,
                            failure-message, event-error, acting-user, demo-events, demo-people
    auth/                   credential-validation, auth-error, auth-user
    map/                    map-theme (Kartenfarben aus Tokens), marker-grouping (Gruppen, Auffächern, Offline-Projektion)
    ui/                     sheet-snap (Rastpunkte), focus-trap (Fokusfalle der Dialoge)
    data/                   Datenzugriff: event-repository und auth-gateway (Schnittstellen), local-event-repository,
                            local-auth-gateway, local-session, key-value-storage, supabase-event-repository,
                            supabase-auth-gateway, supabase-client, event-row-mapping, supabase-error-translation, data-services
e2e/                        Playwright-Akzeptanztests (lokaler Modus, Offline-Karte), 59 Tests × 2 Projekte
tests/integration/          Vitest-Integrationstests (lokal; Supabase nur mit SUPABASE_INTEGRATION=1)
supabase/
  migrations/0001_initial_schema.sql, 0002_cost_limit.sql
  seed.sql
  README.md
docs/decisions/             ADRs 0001–0010
```
Mutation Testing (SE-Eval/Stryker) zielt auf `src/lib/`. `demo-events.ts`/`demo-people.ts` sind Daten
und können dort ausgenommen werden (Vorschlag).

## 5. Verhalten (Sequenz- und Zustandsdiagramme)

Zu jedem Use Case aus den Anforderungen (requirements, Kapitel 6) gibt es hier ein Diagramm. Umgesetzte Use Cases zeigen
ein **Sequenzdiagramm** mit den echten Bausteinen aus dem Code: Oberfläche (Komponenten und Hooks), Kernlogik
(`src/lib/events`), Datenzugriff (`EventRepository`, `AuthGateway`) und Supabase. `alt`-Blöcke zeigen Fehler- und
Sonderfälle, `opt` Optionales, `par` Gleichzeitiges. Geplante Use Cases zeigen ein **Systemsequenzdiagramm**: SportMate
erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der jeweiligen Story festgelegt werden. Alle
Diagramme stehen im Diagrammkatalog `docs/diagramme/` und sind hier unverändert übernommen.

Tabelle: Diagramme je Use Case

| Use Case | Diagramm | Art | Stand |
| --- | --- | --- | --- |
| 1.1, 1.2 | Registrieren, Anmelden und zurück zum Treffen (Use Case 1.1 und 1.2) | Sequenz | umgesetzt |
| 1.3 | Passwort zurücksetzen (Use Case 1.3, geplant) | Systemsequenz (geplant) | geplant |
| 1.4 | Profil pflegen (Use Case 1.4, geplant) | Systemsequenz (geplant) | geplant |
| 1.5 | Konto löschen (Use Case 1.5, geplant) | Systemsequenz (geplant) | geplant |
| 2.1 | Treffen in der Liste finden und filtern (Use Case 2.1) | Sequenz | umgesetzt |
| 2.2 | Treffen auf der Karte finden (Use Case 2.2) | Sequenz | umgesetzt |
| 2.3 | Treffen in der Nähe eines Ortes suchen (Use Case 2.3, geplant) | Systemsequenz (geplant) | geplant |
| 3.1, 3.2 | Treffendetails ansehen und Link öffnen (Use Case 3.1, 3.2, 4.4) | Sequenz | umgesetzt |
| 4.1 | Treffen erstellen (Use Case 4.1) | Sequenz | umgesetzt |
| 4.2 | Treffen bearbeiten (Use Case 4.2, geplant) | Systemsequenz (geplant) | geplant |
| 4.3 | Treffen absagen (Use Case 4.3) | Sequenz | umgesetzt |
| 4.4 | Teilnehmende aus eigenem Treffen entfernen (Use Case 4.4, geplant) | Systemsequenz (geplant) | geplant |
| 5.1 | Einem Treffen beitreten inkl. letzter Platz (Use Case 5.1) | Sequenz | umgesetzt |
| 5.2 | Teilnahme zurückziehen (Use Case 5.2) | Sequenz | umgesetzt |
| 5.3 | Eigene Treffen überblicken (Use Case 5.3) | Sequenz | umgesetzt |
| 6.1 | Über Änderung oder Absage informiert werden (Use Case 6.1, geplant) | Systemsequenz (geplant) | geplant |
| 6.2 | Organisator über Zusagen, Absagen und fehlende Mindestzahl informieren (Use Case 6.2, geplant) | Systemsequenz (geplant) | geplant |
| 7.1 | Passende Halle finden (Use Case 7.1, geplant) | Systemsequenz (geplant) | geplant |
| 7.2 | Halle anfragen (Use Case 7.2, geplant) | Systemsequenz (geplant) | geplant |
| 7.3 | Anfrage verfolgen und zurückziehen (Use Case 7.3, geplant) | Systemsequenz (geplant) | geplant |
| 8.1 | Halle pflegen (Use Case 8.1, geplant) | Systemsequenz (geplant) | geplant |
| 8.2 | Anfrage entscheiden (Use Case 8.2, geplant) | Systemsequenz (geplant) | geplant |
| 9.1 | SportMate kennenlernen und Demo-Modus (Use Case 9.1) | Sequenz | umgesetzt |
| 9.2 | Mit Fehlern und Wartezeiten umgehen (Use Case 9.2, geplant) | Systemsequenz (geplant) | geplant |

### Epic 1: Konto und Profil

#### Registrieren, Anmelden und zurück zum Treffen (Use Case 1.1 und 1.2)

```mermaid
sequenceDiagram
  autonumber
  actor G as Gast
  participant A as DetailAction
  participant U as useParticipation
  participant F as AuthForm
  participant V as credential-validation
  participant W as AuthGateway
  participant SA as Supabase Auth
  participant DB as Postgres
  participant C as AppServicesProvider
  G->>A: „Jetzt teilnehmen“
  A->>U: join(event)
  U->>U: user ist null
  U->>F: router.push(/anmelden?weiter=/treffen/id)
  F->>F: resolveReturnPath(weiter) – nur interne Pfade
  F-->>G: „Melde dich an, um mitzumachen …“
  alt Registrieren
    G->>F: Anzeigename, E-Mail, Passwort
    F->>W: signUp(input)
    W->>V: validateSignUp(input)
    alt Eingabe ungültig
      V-->>F: AuthError(field), z. B. „Mindestens 8 Zeichen.“
      F-->>G: Fehler direkt am Feld, kein Konto
    else gültig
      W->>SA: auth.signUp(email, password, display_name)
      SA->>DB: insert auth.users
      DB->>DB: Trigger on_auth_user_created: insert profiles
      alt E-Mail schon vergeben
        SA-->>W: user ohne identities
        W-->>F: AuthError „Diese E-Mail wird bereits verwendet.“
      else neu
        SA-->>W: Sitzung mit JWT
      end
    end
  else Anmelden
    G->>F: E-Mail, Passwort
    F->>W: signIn(input)
    W->>SA: auth.signInWithPassword
    alt falsch
      SA-->>W: Fehler
      W-->>F: AuthError „E-Mail oder Passwort falsch.“
    else richtig
      SA-->>W: Sitzung mit JWT
    end
  else Demo-Modus
    G->>F: Demo-Person wählen
    F->>W: signInAsDemo(id) (nur LocalAuthGateway)
  end
  W->>DB: select display_name from profiles
  W-->>F: AuthUser
  SA-->>C: onAuthChange(user)
  C->>C: setUser(user), dataVersion + 1 (Listen laden neu)
  F->>F: Toast „Angemeldet als Lea“
  F->>A: router.replace(/treffen/id)
  Note over F,A: F-02 AK3: zurück zu den Details, die Teilnahme wird nicht automatisch ausgelöst
  opt später abmelden
    G->>W: signOut() über ProfileView
    W-->>G: Toast „Abgemeldet“, Person ist wieder Gast
  end
```

Abbildung: Sequenz Registrieren, Anmelden und zurück zum Treffen (Use Case 1.1 und 1.2)

Ein Gast kann ohne Konto stöbern; erst beim Mitmachen fragt SportMate nach der Anmeldung.
Das Rücksprungziel steht in der Adresse und wird geprüft, damit niemand auf fremde Seiten umgeleitet wird. Passwörter
verwaltet Supabase Auth, das Profil mit Anzeigenamen legt ein Datenbank-Trigger an.

#### Passwort zurücksetzen (Use Case 1.3, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor G as Gast
  participant S as SportMate (geplant)
  participant M as E-Mail-Versand (Dienst offen)
  G->>S: „Passwort vergessen“, E-Mail eingeben
  alt Demo-Modus
    S-->>G: „Im Demo-Modus nicht verfügbar“
  else Konto existiert
    S->>M: Link (60 Minuten gültig, einmal nutzbar)
    S-->>G: „Wenn ein Konto zu dieser E-Mail existiert, haben wir dir einen Link geschickt“
  else kein Konto
    S-->>G: dieselbe Meldung, keine E-Mail
  end
  G->>S: Link aus der E-Mail öffnen
  alt älter als 60 Minuten oder schon benutzt
    S-->>G: „Der Link ist abgelaufen – fordere einen neuen an“
  else gültig
    G->>S: neues Passwort
    alt kürzer als 8 Zeichen
      S-->>G: „Mindestens 8 Zeichen“
    else
      S->>S: Passwort speichern, altes ungültig
      S-->>G: Anmeldung mit neuem Passwort möglich
    end
  end
```

Abbildung: Systemsequenz Passwort zurücksetzen (Use Case 1.3, geplant)

Die Meldung nach dem Absenden ist immer gleich, damit niemand fremde E-Mail-Adressen ausprobieren kann. Welcher E-Mail-Dienst den Link verschickt, ist noch offen. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

#### Profil pflegen (Use Case 1.4, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant S as SportMate (geplant)
  actor A as andere Personen
  P->>S: „Profil“ öffnen
  P->>S: Anzeigename, Sportarten mit Niveau, Altersgruppe
  alt Anzeigename kürzer als 2 oder länger als 40 Zeichen
    S-->>P: „2–40 Zeichen“, nichts gespeichert
  else gültig
    S->>S: Profil speichern
    S-->>P: gespeichert
  end
  A->>S: Profil von P ansehen
  S-->>A: Anzeigename, Sportarten mit Niveau, Altersgruppe
  Note over S,A: keine E-Mail, kein Geburtsdatum (C-1)
```

Abbildung: Systemsequenz Profil pflegen (Use Case 1.4, geplant)

Das Profil ist freiwillig; ein leeres Profil hindert niemanden am Beitreten. Andere sehen nur die öffentlichen Angaben. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

#### Konto löschen (Use Case 1.5, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant S as SportMate (geplant)
  P->>S: „Konto löschen“
  S-->>P: Bestätigung abfragen
  P->>S: bestätigen
  alt organisiert noch ein kommendes Treffen
    S-->>P: „Sage zuerst deine Treffen ab“, nichts gelöscht
  else
    S->>S: Konto und Teilnahmen entfernen, Plätze werden frei
    S-->>P: abgemeldet
    P->>S: Anmeldung mit alten Zugangsdaten
    S-->>P: „E-Mail oder Passwort falsch.“
  end
```

Abbildung: Systemsequenz Konto löschen (Use Case 1.5, geplant)

Wer noch ein kommendes Treffen organisiert, muss es zuerst absagen. Danach entfernt SportMate Konto und Teilnahmen vollständig (C-1 DSGVO). Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

### Epic 2: Treffen entdecken

#### Treffen in der Liste finden und filtern (Use Case 2.1)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant D as DiscoverScreen
  participant F as SearchBar / SportChips / FilterPanel
  participant H as useEventList
  participant R as EventRepository
  participant S as event-search
  participant DB as Supabase (Postgres)
  participant L as ResultList
  P->>D: /entdecken öffnen
  D->>H: useEventList(filters)
  H->>R: listEvents(filters)
  alt Supabase-Modus
    R->>DB: select participations (nur eigene, falls angemeldet)
    DB-->>R: eigene Teilnahmen (RLS)
    R->>DB: select events where status = published and starts_at > jetzt
    DB-->>R: Zeilen, nach Beginn sortiert
    R->>R: mapEventRow(row, viewer)
  else Demo-Modus
    R->>R: Treffen aus dem Speicher, Demotreffen je Tag neu erzeugt
  end
  R->>S: searchEvents(events, filters, now)
  S-->>R: passende Treffen (Sportarten ODER, Gruppen UND)
  R-->>H: SportEvent[]
  H->>H: orderEventCards(list, available-first)
  Note right of H: F-05 AK4: Ausgebuchte zuletzt
  H-->>D: status ready, events
  D->>L: ResultList(state)
  L-->>P: Karten mit „5 von 10 Plätzen frei“
  P->>F: Sportart, Zeitraum, Niveau, Alter oder Suchwort wählen
  F->>D: onChange(filters)
  D->>H: useEventList(neue filters)
  Note over H,S: Schritte 3 bis 13 laufen erneut
  alt keine Treffer
    L-->>P: „Keine Treffen gefunden“, „Filter zurücksetzen“, „Selbst ein Treffen erstellen“
    opt Filter zurücksetzen
      P->>L: „Filter zurücksetzen“
      L->>D: onResetFilters()
      D->>H: useEventList(emptyFilters)
    end
  else Ladefehler und noch keine Liste
    R-->>H: Error
    H-->>L: status error
    L-->>P: „Treffen konnten nicht geladen werden …“
  end
```

Abbildung: Sequenz Treffen in der Liste finden und filtern (Use Case 2.1)

Die Oberfläche fragt nie selbst die Datenbank, sondern immer über die Schnittstelle
`EventRepository`. Im Supabase-Modus liest sie Tabellen, im Demo-Modus den Browserspeicher; gefiltert wird in beiden
Fällen von derselben Kernlogik `searchEvents`. Jede Filteränderung löst denselben Ablauf erneut aus.

#### Treffen auf der Karte finden (Use Case 2.2)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant D as DiscoverScreen
  participant E as EventMap
  participant M as MaplibreMap
  participant G as marker-grouping
  participant T as OpenFreeMap (Kacheln)
  participant O as OfflineMap
  D->>D: toMarker(event) für dieselbe Trefferliste wie die Liste
  D->>E: EventMap(markers, cameraRequest)
  E->>E: useCanRenderMap()
  alt WebGL und Netz vorhanden
    E->>M: MaplibreMap(markers)
    M->>T: Vektorkacheln laden (HTTPS)
    T-->>M: Kacheln
    M->>G: buildDisplayItems → groupOverlappingMarkers()
    G-->>M: einzelne Markierungen und Gruppen mit Anzahl
    D->>M: cameraRequest fit (alle Treffer über dem Sheet)
    M-->>P: Karte mit Markierungen
    alt Person wählt eine Gruppe
      P->>M: Gruppe antippen
      M->>G: canSpreadGroup(members)
      G-->>M: true
      M->>M: zoomToCluster(), Treffen erscheinen einzeln
    else Person wählt eine Markierung
      P->>M: Markierung antippen
      M->>D: onSelectMarker(id)
      D->>D: router.push(/treffen/id)
      Note over D: Details öffnen sich im Sheet (design-16), Karte fliegt zum Treffpunkt
    end
  else Kacheln laden nicht oder kein WebGL
    M-->>E: onUnavailable()
    E->>O: OfflineMap(markers)
    O-->>P: „Karte nicht verfügbar, die Liste zeigt alle Treffer.“
    Note over O: F-08 AK3: Liste bleibt vollständig bedienbar
    opt Gruppe in der Offline-Karte aufgefächert
      P->>O: „Alle Treffen auf der Karte zeigen“
      O->>O: Gesamtansicht wiederherstellen
    end
  end
```

Abbildung: Sequenz Treffen auf der Karte finden (Use Case 2.2)

Karte und Liste bekommen dieselben Treffer, deshalb zeigen sie immer dasselbe (F-08 AK1).
Überlappende Markierungen fasst die Kernlogik `marker-grouping` zu Gruppen zusammen. Fällt der Kartendienst aus,
übernimmt eine einfache Offline-Karte ohne Kacheln.

#### Treffen in der Nähe eines Ortes suchen (Use Case 2.3, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant S as SportMate (geplant)
  participant B as Browser (Standortfreigabe)
  alt Ort eingeben
    P->>S: Stadtteil, z. B. „Weiche“
  else „Meinen Standort verwenden“
    S->>B: Standort anfragen
    alt verweigert
      B-->>S: abgelehnt
      S-->>P: „Standort nicht freigegeben – gib einen Ort ein“
    else freigegeben
      B-->>S: Koordinaten
    end
  end
  P->>S: Umkreis 2, 5, 10 oder 20 km (vorausgewählt 5 km)
  S->>S: Treffen im Umkreis filtern
  S-->>P: Karte auf den Ort zentriert, nur Treffen im Umkreis
  Note over S: Suchort wird weder im Konto noch in der Datenbank gespeichert (SM-R22)
```

Abbildung: Systemsequenz Treffen in der Nähe eines Ortes suchen (Use Case 2.3, geplant)

Die Suche funktioniert auch ohne Standortfreigabe über einen eingegebenen Ort. Der Suchort gilt nur für die aktuelle Suche. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

### Epic 3: Treffen-Details

#### Treffendetails ansehen und Link öffnen (Use Case 3.1, 3.2, 4.4)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant D as DiscoverScreen
  participant E as EventDetail
  participant H as useEventDetail
  participant R as EventRepository
  participant DB as Supabase (Postgres)
  participant X as event-presentation
  P->>D: /treffen/id öffnen (aus Liste, Karte oder geteiltem Link)
  D->>E: EventDetail(eventId)
  E->>H: useEventDetail(eventId)
  par Treffen laden
    H->>R: getEvent(eventId)
    R->>DB: select events where id = eventId
    DB-->>R: Zeile oder keine
  and Teilnehmende laden
    H->>R: listParticipants(eventId)
    alt Gast
      R-->>H: leere Liste
    else angemeldet
      R->>DB: rpc list_event_participants(id)
      alt Person ist dabei oder organisiert
        DB-->>R: Anzeigenamen, Organisator zuerst
      else nicht dabei
        DB-->>R: NOT_PARTICIPANT
        R-->>H: leere Liste
      end
    end
  end
  alt Treffen unbekannt
    H-->>E: status missing
    E-->>P: „Treffen nicht gefunden“, Link „Zur Übersicht“
    Note over E: F-15 AK3
  else Netzfehler
    H-->>E: status error
    E-->>P: „Treffen konnte nicht geladen werden“
  else gefunden
    H-->>E: status ready, event, participants
    E->>X: summarizePlaces, describeEventStatus, formatEventSchedule
    E->>X: describeAgeGroup, describeCost, describeBringAlong
    X-->>E: Anzeigetexte, z. B. „Alter: offen für alle“, „Kostenlos“
    E->>E: resolveJoinAction(event, now)
    E-->>P: Details mit Treffpunkt, Niveau, Kosten, „Organisiert von Lea“
    alt Teilnehmende oder Organisator
      E-->>P: Liste der Anzeigenamen ohne E-Mail
    else alle anderen
      E-->>P: „7 Teilnehmende · Namen sehen nur Teilnehmende“
    end
  end
```

Abbildung: Sequenz Treffendetails ansehen und Link öffnen (Use Case 3.1, 3.2, 4.4)

Treffen und Teilnehmerliste werden gleichzeitig geladen. Ob jemand Namen sieht, entscheidet die
Datenbank in der Funktion `list_event_participants`, nicht die Oberfläche. Alle Anzeigetexte entstehen in der
Kernlogik `event-presentation`, damit Liste und Details gleich formulieren.

### Epic 4: Treffen organisieren

#### Treffen erstellen (Use Case 4.1)

```mermaid
sequenceDiagram
  autonumber
  actor O as Organisator
  participant W as CreateWizard
  participant Dr as event-draft
  participant V as event-validation
  participant R as EventRepository
  participant DB as Postgres create_event
  O->>W: /erstellen öffnen
  alt nicht angemeldet
    W->>W: router.replace(/anmelden?weiter=/erstellen)
    Note over W: weiter mit design-07
  end
  loop Schritt 1 bis 3 (Was, Wo und wann, Details)
    O->>W: Felder ausfüllen, „Weiter“
    W->>Dr: findStepErrors(draft, step)
    Dr->>V: findEventInputError(input, now)
    alt Regel verletzt
      V-->>W: EventError(field), z. B. „Die maximale Teilnehmerzahl muss zwischen 2 und 50 liegen.“
      W-->>O: Fehler direkt am Feld, Schritt bleibt
    else gültig
      V-->>W: null, nächster Schritt
    end
  end
  O->>W: „Veröffentlichen“
  W->>R: createEvent(buildEventInput(draft))
  alt Supabase-Modus
    R->>V: validateEventInput(input)
    R->>DB: rpc create_event(...)
    DB->>DB: require_profile() aus auth.uid()
    alt Beginn in der Vergangenheit
      DB-->>R: START_IN_PAST
      R-->>W: EventError „Der Termin muss in der Zukunft liegen.“ (field startsAt)
      W->>W: stepOfField(field), zurück zum Schritt
    else Constraint verletzt
      DB-->>R: INVALID_INPUT mit Constraint-Name
      R-->>W: EventError mit Feldmeldung
    else gültig
      DB->>DB: insert events, insert participations (Organisator)
      DB->>DB: Trigger: participant_count = 1
      DB-->>R: id
      R->>DB: select events where id
      R-->>W: SportEvent
    end
  else Demo-Modus
    R->>R: createEvent() aus event-creation, im Speicher ablegen
    R-->>W: SportEvent
  end
  W-->>O: „Treffen veröffentlicht“
  W->>W: notifyDataChanged(), router.push(/treffen/id)
  Note over W,DB: Organisator zählt als erster Teilnehmender (F-17 AK1)
```

Abbildung: Sequenz Treffen erstellen (Use Case 4.1)

Die Regeln für ein gültiges Treffen stehen einmal in `event-validation` und werden schon im
Formular je Schritt geprüft. Die Datenbank prüft trotzdem selbst (Constraints und Funktion `create_event`), weil sie
die Sicherheitsgrenze ist. Fehler aus der Datenbank führen zurück zum Schritt mit dem betroffenen Feld.

#### Treffen bearbeiten (Use Case 4.2, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor O as Organisator
  participant S as SportMate (geplant)
  actor T as Teilnehmende
  O->>S: eigenes Treffen öffnen, „Bearbeiten“
  alt Treffen hat begonnen
    S-->>O: „Bearbeiten“ nicht verfügbar
  else
    O->>S: Zeit, Ort oder Plätze ändern, speichern
    alt Kapazität kleiner als Angemeldete
      S-->>O: „Mindestens n – so viele sind schon angemeldet“
    else andere Person versucht zu ändern
      S-->>O: abgelehnt (Rechte in der Datenbank)
    else gültig
      S->>S: Änderung speichern
      S-->>O: neue Angaben
      S-->>T: Hinweis zur Änderung (design-26)
    end
  end
```

Abbildung: Systemsequenz Treffen bearbeiten (Use Case 4.2, geplant)

Nur die organisierende Person darf ändern, und nur vor Beginn. Die Kapazität darf nicht unter die Zahl der Angemeldeten fallen. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

#### Treffen absagen (Use Case 4.3)

```mermaid
sequenceDiagram
  autonumber
  actor O as Organisator
  participant A as DetailAction / MyEventRow
  participant C as ConfirmDialog
  participant U as useParticipation
  participant R as EventRepository
  participant DB as Postgres cancel_event
  O->>A: „Treffen absagen“
  A->>C: öffnen „Treffen absagen?“
  C-->>O: „Das lässt sich nicht rückgängig machen.“
  O->>C: „Treffen absagen“
  C->>U: cancel(event)
  U->>R: cancelEvent(id)
  alt Supabase-Modus
    R->>DB: rpc cancel_event(id)
    DB->>DB: select events for update
    alt Person organisiert nicht
      DB-->>R: NOT_ORGANIZER
      R-->>U: EventError „Nur die organisierende Person darf das Treffen absagen.“
    else schon abgesagt
      DB-->>R: events-Zeile unverändert (idempotent)
    else Treffen hat begonnen
      DB-->>R: EVENT_STARTED
    else erlaubt
      DB->>DB: update events set status = cancelled
      DB-->>R: events-Zeile
    end
  else Demo-Modus
    R->>R: cancelEvent() aus participation
  end
  R-->>U: SportEvent mit status cancelled
  U-->>O: Toast „Treffen abgesagt“
  U->>U: notifyDataChanged()
  Note over U,DB: Liste und Karte zeigen das Treffen nicht mehr (nur published), „Meine Treffen“ zeigt „Abgesagt“
  Note over O,DB: Hinweis an Teilnehmende: geplant, F-26 offen (design-26)
```

Abbildung: Sequenz Treffen absagen (Use Case 4.3)

Nur die organisierende Person darf absagen; das prüft die Datenbank selbst, auch wenn die
Oberfläche die Schaltfläche ohnehin nur ihr zeigt. Eine Absage ist endgültig. Die Hinweise an die Teilnehmenden
sind noch nicht gebaut und deshalb nur als Notiz eingetragen.

#### Teilnehmende aus eigenem Treffen entfernen (Use Case 4.4, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor O as Organisator
  participant S as SportMate (geplant)
  actor T as Tom
  O->>S: Teilnehmerliste öffnen (umgesetzt, design-16)
  O->>S: bei Tom „Entfernen“, bestätigen
  alt Organisator wählt sich selbst
    S-->>O: „Sage das Treffen stattdessen ab“
  else
    S->>S: Teilnahme von Tom entfernen
    S-->>O: „1 von 8 Plätzen frei“
    T->>S: „Meine Treffen“
    S-->>T: Treffen fehlt in der Liste
  end
```

Abbildung: Systemsequenz Teilnehmende aus eigenem Treffen entfernen (Use Case 4.4, geplant)

Die Teilnehmerliste gibt es schon; das Entfernen ist geplant. Der Organisator kann sich nicht selbst entfernen, sondern sagt das Treffen ab. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

### Epic 5: Teilnahme

#### Einem Treffen beitreten inkl. letzter Platz (Use Case 5.1)

```mermaid
sequenceDiagram
  autonumber
  actor A as Lea
  actor B as Tom
  participant UA as useParticipation (Browser Lea)
  participant UB as useParticipation (Browser Tom)
  participant R as SupabaseEventRepository
  participant DB as Postgres join_event
  Note over A,B: Treffen 7 von 8 belegt, beide sehen „Jetzt teilnehmen“
  par gleichzeitig
    A->>UA: „Jetzt teilnehmen“
    UA->>R: joinEvent(id)
    R->>DB: rpc join_event(id) mit JWT Lea
  and
    B->>UB: „Jetzt teilnehmen“
    UB->>R: joinEvent(id)
    R->>DB: rpc join_event(id) mit JWT Tom
  end
  DB->>DB: Lea: select events for update (Sperre erhalten)
  DB->>DB: Tom: select events for update (wartet)
  DB->>DB: Lea: nicht abgesagt, nicht begonnen, noch nicht dabei, 7 von 8
  DB->>DB: Lea: insert participations, Trigger participant_count = 8
  DB-->>R: ok, Sperre frei
  R->>DB: select events where id (neu lesen)
  R-->>UA: SportEvent 8 von 8
  UA-->>A: Toast „Du bist dabei“, notifyDataChanged()
  DB->>DB: Tom: liest 8 von 8
  DB-->>R: EVENT_FULL
  R-->>UB: EventError „Leider gerade ausgebucht.“
  UB->>UB: describeActionFailure(error)
  UB-->>B: Toast „Leider gerade ausgebucht.“, Liste lädt neu
  opt Doppelklick oder Wiederholung nach Netzfehler
    UA->>R: joinEvent(id) erneut
    R->>DB: rpc join_event(id)
    DB-->>R: schon dabei, unverändert zurück
    Note over DB: F-22 AK5: Teilnehmerzahl bleibt gleich (idempotent)
  end
  Note over DB: Zweites Netz: Check events_not_overbooked verhindert Überbuchung auch bei Codefehlern
  Note over UA,R: Demo-Modus: addParticipant() aus participation prüft dieselben Regeln im Speicher
```

Abbildung: Sequenz Einem Treffen beitreten inkl. letzter Platz (Use Case 5.1)

Beide Anfragen kommen fast gleichzeitig an. Die Datenbank sperrt das Treffen für die Dauer
einer Anfrage, deshalb sieht die zweite Anfrage schon den neuen Stand und wird abgelehnt. Fehlercodes der Datenbank
werden an einer Stelle in deutsche Meldungen übersetzt; technische Rohtexte sieht niemand.

#### Teilnahme zurückziehen (Use Case 5.2)

```mermaid
sequenceDiagram
  autonumber
  actor T as Teilnehmende
  participant A as DetailAction
  participant C as ConfirmDialog
  participant U as useParticipation
  participant R as EventRepository
  participant DB as Postgres leave_event
  T->>A: „Teilnahme zurückziehen“
  A->>C: öffnen „Teilnahme zurückziehen?“
  alt Abbrechen oder Escape
    C-->>T: Dialog schließt, nichts ändert sich
  else „Zurückziehen“
    C->>U: leave(event)
    U->>R: leaveEvent(id)
    alt Supabase-Modus
      R->>DB: rpc leave_event(id)
      DB->>DB: select events for update
      alt Person organisiert das Treffen
        DB-->>R: ORGANIZER_CANNOT_LEAVE
      else Treffen hat begonnen
        DB-->>R: EVENT_STARTED
      else erlaubt
        DB->>DB: delete participations (nur diese Person)
        DB->>DB: Trigger: participant_count - 1
        DB-->>R: events-Zeile
      end
    else Demo-Modus
      R->>R: removeParticipant() aus participation
    end
    alt Erfolg
      R-->>U: SportEvent
      U-->>T: Toast „Du bist nicht mehr dabei“
    else Fehler
      R-->>U: EventError, z. B. „Das Treffen hat bereits begonnen.“
      U-->>T: Toast mit Meldung
    end
    U->>U: notifyDataChanged(), Listen und Details laden neu
  end
```

Abbildung: Sequenz Teilnahme zurückziehen (Use Case 5.2)

Vor dem Zurückziehen fragt ein Dialog nach. Die Datenbank prüft, ob die Person überhaupt
zurückziehen darf: Organisatoren sagen stattdessen das ganze Treffen ab (design-17). Danach ist der Platz frei und das
Treffen fehlt unter „Meine Treffen“.

#### Eigene Treffen überblicken (Use Case 5.3)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant V as MyEventsView
  participant H as useEventList
  participant R as EventRepository
  participant DB as Supabase (Postgres)
  participant S as viewer-events
  P->>V: /meine-treffen öffnen
  alt Gast
    V-->>P: „Melde dich an, um deine Treffen zu sehen.“
  else angemeldet
    V->>H: useEventList({ mine: true }, chronological)
    H->>R: listEvents({ mine: true })
    R->>DB: select participations where user_id = ich
    DB-->>R: eigene Teilnahmen (RLS)
    alt keine Teilnahmen
      R-->>H: leere Liste
    else
      R->>DB: select events where id in (Teilnahmen), auch abgesagte
      DB-->>R: Zeilen
      R-->>H: SportEvent[]
    end
    H-->>V: status ready
    V->>S: splitViewerEvents(events)
    S-->>V: participating, organizing
    alt Reiter leer
      V-->>P: „Noch keine Treffen“ mit Link „Zur Übersicht“ oder „Treffen erstellen“
    else
      V-->>P: Zeilen mit „Dabei“, „Organisiert von dir“ oder „Abgesagt“
    end
  end
  opt Profil öffnen
    P->>V: /profil (ProfileSummary)
    Note over V,S: gleicher Ablauf, angezeigt als Zähler „Treffen dabei“ und „organisiert“
  end
```

Abbildung: Sequenz Eigene Treffen überblicken (Use Case 5.3)

„Meine Treffen“ nutzt dieselbe Schnittstelle wie die Trefferliste, nur mit dem Filter
`mine`. Die Datenbank liefert nur die eigenen Teilnahmen; daraus ergeben sich die Treffen. Die Kernlogik teilt sie
in die beiden Reiter; das Profil zählt dieselben Listen.

### Epic 6: Benachrichtigungen

#### Über Änderung oder Absage informiert werden (Use Case 6.1, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor O as Organisator
  participant S as SportMate (geplant)
  participant M as E-Mail-Versand (Dienst offen)
  actor T as Teilnehmende
  O->>S: Zeit oder Ort ändern oder Treffen absagen (design-25, design-17)
  loop für jede teilnehmende Person
    S->>S: Hinweis anlegen, z. B. „Treffen A: Beginn jetzt 19:00 Uhr“
  end
  opt Absage weniger als 24 Stunden vor Beginn
    S->>M: genau eine E-Mail „Abgesagt: Titel“ je Person
    M-->>T: E-Mail
  end
  T->>S: App öffnen
  S-->>T: Glockensymbol mit Zahl neuer Hinweise
  T->>S: Hinweis öffnen
  S-->>T: Treffen, Hinweis ohne Neu-Markierung
  Note over S: Personen ohne Teilnahme erhalten nichts
```

Abbildung: Systemsequenz Über Änderung oder Absage informiert werden (Use Case 6.1, geplant)

Hinweise entstehen automatisch für alle Teilnehmenden. Eine E-Mail gibt es nur bei kurzfristiger Absage; der E-Mail-Dienst ist noch offen. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

#### Organisator über Zusagen, Absagen und fehlende Mindestzahl informieren (Use Case 6.2, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor T as Teilnehmende
  participant S as SportMate (geplant)
  actor Z as Zeitsteuerung
  actor O as Organisator
  T->>S: beitreten oder Teilnahme zurückziehen
  S->>S: Hinweis an Organisator anlegen
  S-->>O: „Tom ist dabei – 4 von 8“ oder „Tom hat abgesagt – 3 von 8“
  Z->>S: 2 Stunden vor Beginn prüfen
  alt Mindestzahl erreicht
    S->>S: kein Hinweis
  else Mindestzahl fehlt
    S-->>O: „Mindestzahl noch nicht erreicht (3 von 4)“
  end
```

Abbildung: Systemsequenz Organisator über Zusagen, Absagen und fehlende Mindestzahl informieren (Use Case 6.2, geplant)

Jede Zu- und Absage erreicht den Organisator. Zwei Stunden vor Beginn prüft eine Zeitsteuerung die Mindestzahl, damit er rechtzeitig absagen oder weiter werben kann. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

### Epic 7: Hallen finden und anfragen

#### Passende Halle finden (Use Case 7.1, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor P as Gruppenverantwortliche
  participant S as SportMate (geplant)
  P->>S: „Hallen“ öffnen
  alt keine Halle eingetragen
    S-->>P: „Noch keine Hallen eingetragen“
  else
    S-->>P: Karte und Liste mit Stadtteil, Sportarten, Richtpreis
  end
  P->>S: Sportart, Datum, Uhrzeit wählen
  S->>S: Hallen filtern: Sportart, Öffnungszeit, keine bestätigte Anfrage zur Zeit
  alt keine passt
    S-->>P: „Keine passende Halle gefunden“, „Filter zurücksetzen“
  else
    S-->>P: passende Hallen, „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“
  end
  P->>S: Halle wählen
  S-->>P: Adresse, Sportarten, Öffnungszeiten, Ausstattung, Richtpreis, Mindestbuchung
  Note over S,P: ohne Preis „Preis auf Anfrage“, Anfrage bleibt möglich
  Note over S: im Pilot nur gekennzeichnete Testdaten („Testdaten – keine echte Halle“)
```

Abbildung: Systemsequenz Passende Halle finden (Use Case 7.1, geplant)

Stöbern geht ohne Konto. SportMate zeigt nur Hallen, die zur gewählten Zeit offen sind und keine bestätigte Anfrage haben, garantiert die Verfügbarkeit aber nicht. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

#### Halle anfragen (Use Case 7.2, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor P as Gruppenverantwortliche
  participant S as SportMate (geplant)
  actor B as Hallenbetreiber
  P->>S: „Anfrage stellen“
  opt nicht angemeldet
    S-->>P: Anmeldung, danach zurück zum Formular (design-07)
  end
  P->>S: Datum, Beginn, Ende, Sportart, Gruppengröße, Name und Kontakt
  alt Ende vor Beginn
    S-->>P: „Das Ende muss nach dem Beginn liegen“
  else
    S-->>P: „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“, Stornobedingungen
    P->>S: „Hallenregeln und Stornobedingungen gelesen“, absenden
    alt Häkchen fehlt
      S-->>P: wird nicht gesendet
    else
      S->>S: Anfrage speichern mit Preis zum Zeitpunkt des Absendens
      S-->>P: „Angefragt – noch keine verbindliche Buchung“
      S-->>B: offene Anfrage in „Mein Betrieb“ (design-33)
      Note over S,B: nur Name und Kontakt der verantwortlichen Person, Sportart, Gruppengröße, Zeit (NFR-7)
    end
  end
```

Abbildung: Systemsequenz Halle anfragen (Use Case 7.2, geplant)

Eine Anfrage ist nie eine Buchung. Die Gruppe sieht den Richtpreis und die Stornobedingungen vor dem Absenden; der Betreiber erhält nur die nötigsten Daten. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

#### Anfrage verfolgen und zurückziehen (Use Case 7.3, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor P as Gruppenverantwortliche
  participant S as SportMate (geplant)
  actor B as Hallenbetreiber
  P->>S: „Meine Anfragen“
  alt keine Anfragen
    S-->>P: „Noch keine Anfragen“, Link zu „Hallen“
  else
    S-->>P: Status „Angefragt“, „Bestätigt“, „Abgelehnt“ mit Grund oder „Zurückgezogen“
  end
  B->>S: Anfrage entscheiden (design-33)
  S-->>P: Hinweis, z. B. „Halle Demo Nord: Anfrage für Fr, 12.12., 18:00–20:00 bestätigt“
  P->>S: „Anfrage zurückziehen“, bestätigen
  alt schon bestätigt
    S-->>P: Stornobedingungen, „Zum Stornieren wende dich an den Betreiber“
  else offen
    S->>S: Status „Zurückgezogen“
    S-->>B: Anfrage nicht mehr offen
  end
```

Abbildung: Systemsequenz Anfrage verfolgen und zurückziehen (Use Case 7.3, geplant)

Die Gruppe sieht jederzeit den Stand ihrer Anfragen. Offene Anfragen kann sie selbst zurückziehen; bestätigte nur über den Betreiber stornieren. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

### Epic 8: Bereich für Hallenbetreiber

#### Halle pflegen (Use Case 8.1, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor B as Hallenbetreiber
  participant S as SportMate (geplant)
  B->>S: „Mein Betrieb“ öffnen
  alt Konto ohne Betreiberrolle
    S-->>B: „Kein Zugriff“
  else Betreiberrolle (vergibt nur das Team)
    S-->>B: eigene Hallen
    B->>S: Adresse, Sportarten, Ausstattung, Richtpreis, Mindestdauer, Storno, Öffnungszeiten speichern
    alt Name oder Adresse fehlt
      S-->>B: Feld als „Pflichtfeld“ markiert
    else Preis unter 0 €
      S-->>B: „Der Preis muss 0 € oder mehr betragen“
    else Ende der Öffnungszeit vor Beginn
      S-->>B: „Das Ende muss nach dem Beginn liegen“
    else gültig
      S->>S: speichern, offene Anfragen behalten ihren Preis
      S-->>B: neue Angaben in den Hallendetails
    end
  end
  Note over S: Betreiber anderer Hallen können nichts ändern (Rechte in der Datenbank)
```

Abbildung: Systemsequenz Halle pflegen (Use Case 8.1, geplant)

Nur Konten mit Betreiberrolle kommen in den Betreiberbereich, und nur für eigene Hallen. Preisänderungen gelten nicht rückwirkend für offene Anfragen. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

#### Anfrage entscheiden (Use Case 8.2, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor B as Hallenbetreiber
  participant S as SportMate (geplant)
  actor P as Gruppenverantwortliche
  B->>S: „Mein Betrieb“
  S-->>B: offene Anfragen mit Zeit, Sportart, Gruppengröße, Name und Kontakt
  B->>S: Anfrage öffnen
  alt inzwischen zurückgezogen
    S-->>B: „Anfrage wurde zurückgezogen“, keine Schaltflächen
  else
    alt „Ablehnen“ ohne Grund
      B->>S: „Ablehnen“
      S-->>B: „Bitte gib einen kurzen Grund an“, Status bleibt „Angefragt“
    else Überschneidung mit bestätigter Anfrage
      S-->>B: „Bestätigen“ gesperrt, „Überschneidet sich mit einer bestätigten Anfrage“
    else „Bestätigen“ oder „Ablehnen“ mit Grund
      B->>S: Entscheidung
      S->>S: Status speichern, zwei gleichzeitige Bestätigungen: genau eine gewinnt
      S-->>B: „Bestätigt“ oder „Abgelehnt“
      S-->>P: Hinweis zur Entscheidung (design-31)
    end
  end
  Note over S: NFR-6: eine Hallenzeit hat nie zweimal den Status „Bestätigt“
```

Abbildung: Systemsequenz Anfrage entscheiden (Use Case 8.2, geplant)

Verbindlich wird eine Anfrage erst durch den Betreiber. Überschneidende Zeiten lassen sich nicht doppelt bestätigen, auch nicht gleichzeitig. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

### Epic 9: Vertrauen, Recht und Bedienbarkeit

#### SportMate kennenlernen und Demo-Modus (Use Case 9.1)

```mermaid
sequenceDiagram
  autonumber
  actor G as Gast
  participant C as AppServicesProvider
  participant DS as data-services
  participant L as LandingPage
  participant H as useEventList
  participant PM as PreviewMap
  participant D as DiscoverScreen
  G->>C: / öffnen
  C->>DS: createDataServices()
  DS->>DS: readSupabaseEnvironment(), toSupabaseConfig()
  alt URL und Schlüssel gesetzt
    DS-->>C: SupabaseEventRepository, SupabaseAuthGateway, mode supabase
  else keine Konfiguration
    DS-->>C: LocalEventRepository mit Demotreffen, LocalAuthGateway, mode local
    C-->>G: Banner „Demo-Modus – Beispieldaten, Änderungen gehen beim Neuladen verloren“
  end
  C->>C: auth.getCurrentUser(), onAuthChange()
  L->>H: useEventList(emptyFilters, chronological)
  H-->>L: kommende Treffen
  L->>PM: PreviewMap(state)
  alt Treffen vorhanden und Karte möglich
    PM->>PM: pickPreviewEvents(), Kamerafahrt zu bis zu vier Treffen
  else keine Treffen oder Ladefehler
    PM-->>G: erklärender Text statt Markierungen
  end
  L-->>G: „Die Stadt ist das Spielfeld.“, drei Schritte, Sportarten, „Treffen entdecken“ und „Treffen erstellen“
  alt Sportart wählen
    G->>L: z. B. „Volleyball“
    L->>D: buildDiscoverHref(sport) → /entdecken?sport=Volleyball
    D->>D: readSportParam() → Filter mit Volleyball vorgewählt
  else „Treffen erstellen“ als Gast
    G->>L: „Treffen erstellen“
    L->>D: /erstellen → Weiterleitung zur Anmeldung (design-07)
  end
```

Abbildung: Sequenz SportMate kennenlernen und Demo-Modus (Use Case 9.1)

Beim Start entscheidet `data-services` einmal, woher die Daten kommen. Ohne Server läuft
dieselbe Oberfläche mit Beispieldaten im Browser und zeigt das dauerhaft an. Die Startseite zeigt echte kommende
Treffen als Vorschau und führt mit einer gewählten Sportart direkt in die gefilterte Übersicht.

#### Mit Fehlern und Wartezeiten umgehen (Use Case 9.2, geplant)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant S as SportMate (geplant)
  P->>S: Seite mit Liste öffnen (Entdecken, Meine Treffen, Hallen, Meine Anfragen)
  S-->>P: einheitliche Ladeanzeige, vom Screenreader angesagt
  alt Daten kommen nicht
    S-->>P: „Das hat nicht geklappt“, „Erneut versuchen“
    P->>S: „Erneut versuchen“
  else keine Einträge
    S-->>P: Leerzustand mit Text und nächstem Schritt
  else Daten da
    S-->>P: Liste
  end
  P->>S: falschen Link öffnen
  alt Seite unbekannt
    S-->>P: „Seite nicht gefunden“, „Zur Startseite“, „Treffen entdecken“
  else unerwarteter Fehler
    S-->>P: „Etwas ist schiefgelaufen“, „Erneut versuchen“, keine technische Meldung
  end
  Note over P,S: alle Schritte auch nur mit Tastatur und sichtbarem Fokus (F-48)
```

Abbildung: Systemsequenz Mit Fehlern und Wartezeiten umgehen (Use Case 9.2, geplant)

Diese Zustände gelten für alle Seiten gleich. Einzelne Seiten haben heute schon eigene Lade- und Fehlertexte; F-47 vereinheitlicht sie. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

### Zustände eines Treffens
Gespeichert sind nur `published` und `cancelled`. Alle anderen Zustände leitet `event-presentation`
aus Zeit, Belegung und Mindestzahl ab (keine doppelte Speicherung, P3 ADR-07).

```mermaid
stateDiagram-v2
  [*] --> Veroeffentlicht: create_event (Organisator nimmt teil)
  state Veroeffentlicht {
    [*] --> SuchtMitspieler
    SuchtMitspieler --> FindetStatt: Belegung erreicht Mindestzahl
    FindetStatt --> SuchtMitspieler: Abmeldung, Belegung unter Mindestzahl
    FindetStatt --> Ausgebucht: Belegung = Kapazität
    Ausgebucht --> FindetStatt: Abmeldung
  }
  Veroeffentlicht --> Abgesagt: cancel_event vor Beginn (nur Organisator)
  Veroeffentlicht --> Laeuft: Beginn erreicht
  Laeuft --> Beendet: Ende erreicht
  Abgesagt --> [*]
  Beendet --> [*]
  note right of Veroeffentlicht
    Teilnehmen und Abmelden nur hier
    Suche zeigt nur noch nicht begonnene Treffen
  end note
```

## 6. Detailentwurf (Klassendiagramm)

Typen und Dienste der Kernlogik und des Datenzugriffs. `<<module>>` = Datei mit exportierten Funktionen,
keine Klasse.

```mermaid
classDiagram
  class SportEvent {
    <<type>>
    +id: string
    +organizerId: string
    +organizerName: string
    +status: EventStatus
    +participantCount: number
    +isViewerParticipant: boolean
    +isViewerOrganizer: boolean
    +isDemo: boolean
  }
  class EventInput {
    <<type>>
    +title, sport, locationName, meetingPoint
    +latitude, longitude, startsAt, endsAt
    +capacity, minParticipants, level, ageGroup
    +costCents, bringAlong, description
  }
  class StoredEvent {
    <<type>>
    +members: EventMember[]
  }
  class EventFilters {
    +query: string
    +sports: Sport[]
    +level: string
    +ageGroup: string
    +period: PeriodFilter
    +date: string
    +mine: boolean
  }
  class EventError {
    +message: string
    +field: keyof EventInput
  }
  class EventRepository {
    <<interface>>
    +getCurrentUserId() Promise~string or null~
    +listEvents(filters) Promise~SportEvent[]~
    +getEvent(eventId) Promise~SportEvent or null~
    +createEvent(input) Promise~SportEvent~
    +joinEvent(eventId) Promise~SportEvent~
    +leaveEvent(eventId) Promise~SportEvent~
    +cancelEvent(eventId) Promise~SportEvent~
    +listParticipants(eventId) Promise~ParticipantEntry[]~
  }
  class AuthGateway {
    <<interface>>
    +getCurrentUser() Promise~AuthUser or null~
    +signUp(input) Promise~AuthUser~
    +signIn(input) Promise~AuthUser~
    +signOut() Promise~void~
    +onAuthChange(listener) Unsubscribe
    +listDemoAccounts() AuthUser[]
    +signInAsDemo(userId) Promise~AuthUser~
  }
  class LocalEventRepository {
    -storage: KeyValueStorage im Arbeitsspeicher
    -session: LocalSession
    -now: Clock
  }
  class LocalAuthGateway {
    -storage: KeyValueStorage in localStorage
    -session: LocalSession
  }
  class LocalSession {
    +getUser() AuthUser or null
    +setUser(user)
    +subscribe(listener)
  }
  class SupabaseEventRepository {
    -client: SupabaseClient
  }
  class SupabaseAuthGateway {
    -client: SupabaseClient
  }
  class DataServices {
    <<module data-services>>
    +createDataServices() DataServices
    +buildDataServices(environment, persistent) DataServices
  }
  class EventRowMapping {
    <<module>>
    +mapEventRow(row, viewer) SportEvent
  }
  class ErrorTranslation {
    <<module supabase-error-translation>>
    +translateEventError(error) EventError
  }
  class EventValidation {
    <<module>>
    +findEventInputError(input, now) EventError or null
    +validateEventInput(input, now) void
  }
  class EventSearch {
    <<module>>
    +searchEvents(events, filters, now) SportEvent[]
    +buildCalendarWindow(now) CalendarWindow
  }
  class Participation {
    <<module>>
    +checkJoinAvailability(event, now) JoinAvailability
    +addParticipant(event, member, now) StoredEvent
    +removeParticipant(event, userId, now) StoredEvent
    +cancelEvent(event, userId, now) StoredEvent
  }
  class EventPresentation {
    <<module>>
    +summarizePlaces(event) PlaceSummary
    +formatEventSchedule(startsAt, endsAt) string
    +describeDayLabel(iso, now) string
  }
  class MarkerGrouping {
    <<module src/lib/map>>
    +groupOverlappingMarkers(markers, box) MarkerGroup[]
    +canSpreadGroup(members) boolean
    +placeOnOfflinePlane(points, size) ScreenPosition[]
  }
  SportEvent --|> EventInput
  StoredEvent --|> EventInput
  EventRepository <|.. LocalEventRepository
  EventRepository <|.. SupabaseEventRepository
  AuthGateway <|.. LocalAuthGateway
  AuthGateway <|.. SupabaseAuthGateway
  LocalEventRepository --> LocalSession
  LocalAuthGateway --> LocalSession
  DataServices ..> LocalEventRepository : erzeugt
  DataServices ..> SupabaseEventRepository : erzeugt
  LocalEventRepository ..> Participation
  LocalEventRepository ..> EventSearch
  SupabaseEventRepository ..> EventSearch
  SupabaseEventRepository ..> EventRowMapping
  SupabaseEventRepository ..> ErrorTranslation
  ErrorTranslation ..> EventValidation
  EventRepository ..> SportEvent
  EventRepository ..> EventFilters
  Participation ..> EventError
  EventValidation ..> EventError
  EventPresentation ..> SportEvent
  EventPresentation ..> EventSearch
```

Die früher als „nötige Erweiterung“ genannten Felder (`participantCount`, `isViewerParticipant`, `locationName`, `costCents`,
`bringAlong`, `organizerName`, `isDemo`) sind umgesetzt. Teilnehmende stehen nur in `StoredEvent` (lokaler Modus), nie in
`SportEvent`; Namen liefert `listParticipants`.

## 7. Datenmodell (ER-Diagramm) und Sicherheitskonzept

### 7.1 Datenmodell

Quelle: `supabase/migrations/0001_initial_schema.sql`. Konten selbst liegen in `auth.users` (Supabase).

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "hat"
  PROFILES ||--o{ EVENTS : "organisiert (organizer_id, optional bei Demo)"
  PROFILES ||--o{ PARTICIPATIONS : "nimmt teil"
  EVENTS ||--o{ PARTICIPATIONS : "hat"
  AUTH_USERS {
    uuid id PK
    text email
  }
  PROFILES {
    uuid id PK "FK auth.users"
    text display_name
    timestamptz created_at
  }
  EVENTS {
    uuid id PK
    uuid organizer_id FK "null nur bei is_demo"
    text organizer_name "nur Demo"
    boolean is_demo
    text sport
    text title
    text description
    text meeting_point
    text location_name
    float8 latitude
    float8 longitude
    timestamptz starts_at
    timestamptz ends_at
    smallint capacity
    smallint min_participants
    text level
    text age_group
    int cost_cents
    text bring_along
    smallint participant_count "nur Trigger"
    smallint external_participants "nur Demo"
    text status
    timestamptz cancelled_at
    timestamptz created_at
    timestamptz updated_at
  }
  PARTICIPATIONS {
    uuid event_id PK "FK events"
    uuid user_id PK "FK profiles"
    timestamptz joined_at
  }
```

| Entität | Feld | Typ | Regel |
| --- | --- | --- | --- |
| profiles | id | uuid | PK, FK `auth.users`, `on delete cascade` |
| profiles | display_name | text | 2–40 Zeichen (getrimmt); Trigger setzt ihn bei Registrierung |
| events | organizer_id | uuid | FK `profiles`, `on delete cascade`; NULL nur wenn `is_demo` und `organizer_name` gesetzt |
| events | sport | text | `Fußball`, `Volleyball`, `Badminton`, `Basketball`, `Laufen`, `Tischtennis` (wie `event-model.ts`) |
| events | title | text | 3–80 Zeichen |
| events | description | text | ≤ 300 Zeichen, Standard leer |
| events | meeting_point | text | 5–200 Zeichen (Treffpunktbeschreibung) |
| events | location_name | text | ≤ 80 Zeichen, Standard leer (Ortsname für Liste/Marker) |
| events | latitude / longitude | float8 | −90…90 / −180…180 |
| events | starts_at / ends_at | timestamptz | `ends_at > starts_at`, Dauer ≤ 12 h; Start in Zukunft (in `create_event`) |
| events | capacity | smallint | 2–50, inkl. Organisator |
| events | min_participants | smallint | 2…capacity, Standard 2 |
| events | level | text | `Alle Niveaus`, `Anfänger`, `Fortgeschritten`, `Erfahren` |
| events | age_group | text | leer (= alle), `unter 20`, `20–25`, `26–30`, `31–40`, `über 40` |
| events | cost_cents | int | 0–5000, 0 = kostenlos (Migration `0002_cost_limit.sql`, REV-08) |
| events | bring_along | text | ≤ 200 Zeichen |
| events | participant_count | smallint | ≥ 0, nur Trigger schreibt |
| events | external_participants | smallint | ≥ 0, nur Seed (ADR-0008) |
| events | (Tabelle) | – | `participant_count + external_participants <= capacity` |
| events | status / cancelled_at | text / timestamptz | `published`/`cancelled`; `cancelled_at` genau bei `cancelled` gesetzt |
| participations | (event_id, user_id) | uuid, uuid | PK (keine Doppelteilnahme); beide `on delete cascade` |

Indizes: `events(starts_at) where status='published'` (Suche), `events(organizer_id)`,
`participations(user_id)` (Meine Treffen).

### 7.2 Sicherheitskonzept

Grundsatz: Der Browser ist nicht vertrauenswürdig. Schutz entsteht ausschließlich in Supabase durch
Grants, RLS und geprüfte Funktionen (ADR-0007). Kernlogik im Browser ist nur Bedienhilfe.

| Tabelle | anon | authenticated | Policy / Begründung |
| --- | --- | --- | --- |
| profiles | SELECT | SELECT; UPDATE nur Spalte `display_name` der eigenen Zeile | `profiles_select_all` (Organisatorname öffentlich, keine E-Mail); `profiles_update_own`: `id = auth.uid()` |
| events | SELECT | SELECT | `events_select_all`: Karte ohne Anmeldung. Kein INSERT/UPDATE/DELETE-Recht; nur per RPC |
| participations | – | SELECT eigene Zeilen | `participations_select_own`: `user_id = auth.uid()`. Teilnehmerliste fremder Personen nur per `list_event_participants` (nur Mitglieder) |

Weitere Regeln:
- Tabellenrechte werden in der Migration ausdrücklich entzogen (`revoke all … from anon, authenticated`) und
  nur das Nötige gewährt; Supabase-Standardrechte gelten nicht.
- RPCs: `security definer`, `set search_path = ''`, alle Objekte schemaqualifiziert, Identität nur aus
  `auth.uid()` (nie als Parameter), `EXECUTE` nur für `authenticated`. Hilfs- und Triggerfunktionen im
  Schema `private`, das die Data API nicht freigibt.
- **Demo-Identitäten nie serverseitig:** Demopersonen (`demo-people.ts`) existieren nur im lokalen Modus
  im localStorage. Der Supabase-Modus kennt keine Demopersonen; Seed-Treffen haben kein Konto
  (`organizer_id` NULL, ADR-0008) und sind daher nicht steuerbar. Es gibt keine Demo-Passwörter.
- Kein `service_role`-Schlüssel in der App oder in `NEXT_PUBLIC_*`. Der anon key ist öffentlich (beabsichtigt).
- Passwörter verwaltet Supabase Auth. Mindestlänge in Supabase und Oberfläche gleich (8 oder 12, offen).
- E-Mail-Bestätigung für die Demo aus (`supabase/README.md`), vor echtem Betrieb ein (offen).
- Datenschutz: kein Gerätestandort gespeichert; Kartenkacheln von OpenFreeMap übertragen IP und Ausschnitt
  (Hinweis in der App, offen). Konto löschen kaskadiert auf Profil, eigene Treffen und Teilnahmen.
- Eingaben werden als Text gerendert (React escaped); keine HTML-Einbettung von Nutzertexten.

## 8. Verteilungssicht

```mermaid
flowchart LR
  subgraph Device["Gerät der Nutzerin (Smartphone/Desktop)"]
    Browser["Browser<br/>Next.js-Client-Bundle, MapLibre GL (WebGL)<br/>localStorage: Demo-Modus, Supabase-Sitzung"]
  end
  subgraph Vercel["Vercel"]
    Next["Next.js-Auslieferung<br/>statische Seiten + JS-Bundles<br/>Umgebungsvariablen NEXT_PUBLIC_SUPABASE_*"]
  end
  subgraph Supabase["Supabase (Region EU, Projekt des Teams)"]
    SAuth["Supabase Auth"]
    API["Data API (PostgREST)"]
    PG[("PostgreSQL<br/>Tabellen, RLS, RPC, Trigger")]
  end
  OFM["OpenFreeMap<br/>Stil Positron, Vektorkacheln, Schriften"]
  Browser -->|HTTPS: HTML, JS, CSS| Next
  Browser -->|HTTPS: Anmelden, Token| SAuth
  Browser -->|HTTPS: REST + rpc, JWT| API
  API --> PG
  SAuth --> PG
  Browser -->|HTTPS: Kacheln| OFM
```

Im lokalen Demo-Modus entfallen die Verbindungen zu Supabase; ohne Netz zusätzlich OpenFreeMap
(Fallback "Karte offline"). Vercel führt keine eigene Fachlogik aus.

## 9. Entwurfsprinzipien und wo sie im Code sichtbar sind

- **Modularisierung / hohe Kohäsion:** Eine Datei, eine Aufgabe (Validierung, Suche, Teilnahme, Anzeige
  getrennt). UI-Bausteine nach Bildschirmbereich (Karte, Sheet, Erstellen).
- **Information Hiding** (David L. Parnas, "On the Criteria To Be Used in Decomposing Systems into
  Modules", 1972): Speicherort, Tabellen- und Fehlercodes verbirgt das Repository; MapLibre-Details
  verbirgt die Kartenbühne; Sperren und Rechte verbirgt die Datenbank.
- **Lose Kopplung:** Oberfläche kennt nur `EventRepository`; Umschaltung an genau einer Stelle (Factory).
  Kernlogik ohne Abhängigkeiten.
- **Bewusste Abweichungen:** (1) Fachregeln für Teilnahme doppelt in TS und SQL (ADR-0003, ADR-0006),
  abgesichert durch gleiche Fehlerfälle in Vertragstests. (2) Wertelisten doppelt in TS und SQL-Check
  (ADR-0009). (3) Abhängigkeitsrichtung Datenzugriff → Kernlogik (ADR-0003, Freigabe nötig).
  (4) Belegungszähler als gespeicherte Ableitung (ADR-0006).

Belege aus dem Review vom 23.11.2026 (`docs/testing/review-protokoll.md`, „Positive Feststellungen“):

| Prinzip | Prüfpunkt | Beleg im Code |
| --- | --- | --- |
| Abhängigkeitsrichtung | E2 | `src/lib/events` und `src/lib/auth` importieren nichts aus `src/lib/data`, `src/components`, `src/app`, `src/hooks` (Suche ohne Treffer) |
| Information Hiding | E3 | keine Komponente, Seite oder Hook importiert `@supabase/*`; die Oberfläche kennt nur `EventRepository`, `AuthGateway`, `data-services` (`src/components/app/app-services.tsx`) |
| Nichts doppelt | E6 | Teilnahme-Button-Logik einmal in `resolveJoinAction`, von Liste und Detail genutzt; Fehlertexte der Datenbankcodes an einer Stelle (`supabase-error-translation.ts`) |
| Sicherheitsgrenze in der Datenbank | S1–S3 | RLS auf allen Tabellen; Schreiben nur per RPC mit `security definer`, `search_path = ''`, `auth.uid()`; Zeilensperre `select … for update` plus Check-Constraint `events_not_overbooked` |

Im selben Review gefundene Verstöße, inzwischen behoben: doppelte „Heute/Morgen“-Logik in der Oberfläche (REV-04, jetzt
`describeDayLabel` in `src/lib/events/event-presentation.ts`, `126600d`), harte Farbwerte statt Design-Tokens (REV-07, `c369461`),
12-Stunden-Regel nur in SQL (REV-01/BUG-04, jetzt auch in `event-validation.ts`, `ded1894`), Kostenobergrenze TS 5000 Cent vs.
SQL 10000 Cent (REV-08, Migration `0002_cost_limit.sql`). Offen: REV-10 (öffentliche `organizer_id`), REV-13 (Zeilentypen).

## 10. Entscheidungen (ADR 0001–0010)

Format nach Michael Nygard, „Documenting Architecture Decisions“ (2011). Alle Notizen vom 23.11.2026 (0001–0009 Rolle
architect, 0010 Rolle coder im Auftrag des Orchestrators), Status „vorgeschlagen“, Freigabe durch das Team offen
(`docs/decisions/README.md`).

| Nr. | Entscheidung | Wichtigste verworfene Alternativen | Begründung (Kurzfassung) | Quelle/Literatur |
| --- | --- | --- | --- | --- |
| 0001 | Modularer Monolith mit Next.js (App Router), Module mit festen Abhängigkeitsrichtungen | React-SPA + eigenes REST-Backend; Microservices; statische Seite | eng gekoppelte Abläufe, kleines Team, SE-Eval-Stack; Modulgrenzen über Regeln, Review und Lint | Fowler, „MonolithFirst“ (2015) |
| 0002 | Supabase (Auth, PostgreSQL, RLS, RPC) statt eigenem Backend | eigene Route Handler + ORM + Auth; Firebase; selbst betriebenes PostgreSQL | keine eigene Passwortverwaltung, kein Serverbetrieb, SQL-Constraints für Kapazität und Eindeutigkeit, kostenloser Tarif | – |
| 0003 | Schnittstelle `EventRepository` mit lokaler und Supabase-Umsetzung; Demo-Modus | nur Supabase mit Demo-Projekt; Supabase lokal per Docker; Mock Service Worker | Präsentation und Tests ohne Netz; Oberfläche kennt den Speicherort nicht; bewusste Präzisierung der Abhängigkeitsrichtung (Datenzugriff → Kernlogik) | Fowler, „Patterns of Enterprise Application Architecture“ (2002) |
| 0004 | MapLibre GL + OpenFreeMap Positron statt Leaflet-Rasterkarte | Leaflet + OSM-Raster (P3); Leaflet + Vektor-Plugin; Mapbox/Google; eigener Tile-Server | Vektorkarte in App-Farben umfärbbar, kein API-Key, OSM-Standardkacheln nicht für Produktivbetrieb gedacht; Fallback „Karte offline“ Pflicht | Tile-Nutzungsrichtlinie der OSMF (genannt, nicht zitiert) |
| 0005 | Mobile-first: Karte als Startbildschirm, Bottom Sheet mit drei Rastpunkten | Liste als Startseite; Desktop-first; getrennte Seiten ohne Sheet | Zielgerät Smartphone (Annahme), Designentscheidung `docs/design.md`; eine Trefferquelle für Karte und Liste | `docs/design.md` |
| 0006 | Atomare Teilnahme per Postgres-Funktion mit Zeilensperre, Zähler per Trigger, Check-Constraint | Button deaktivieren; zählen und einfügen aus dem Client; nur Constraint; SERIALIZABLE | Überbuchung auch bei gleichzeitigen Klicks und direkten API-Aufrufen ausgeschlossen; stabile Fehlercodes; Idempotenz | PostgreSQL-Dokumentation, „Explicit Locking“ |
| 0007 | Datenzugriff direkt aus dem Browser mit supabase-js und RLS | Route Handler/Server Actions als Zwischenschicht (P3); Server-Komponenten mit `@supabase/ssr` | Zwischenschicht ohne Sicherheitsgewinn, da RLS und Funktionen schützen; Demo-Modus läuft ohnehin im Browser | – |
| 0008 | Seed-Treffen ohne Konto (`organizer_id` NULL nur bei `is_demo`, `external_participants`) | fiktive Konten in `auth.users`; Seed-Konten per Admin-API; keine Seed-Daten | keine leere Karte in der Demo, keine Demo-Identitäten auf dem Server, kein `service_role`-Schlüssel | – |
| 0009 | Suche und Filter in der Kernlogik (`searchEvents`) statt in der Datenbank | Filtern per SQL/PostgREST; PostGIS-Umkreissuche; technische Schlüssel + Mapping | beide Modi filtern identisch, Karte und Liste zeigen dasselbe; kleine Datenmenge | – |
| 0010 | Demo-Modus hält Treffen nur im Arbeitsspeicher; Konten und Sitzung im `localStorage`; Produktion nutzt ausschließlich Supabase | Treffen in `localStorage` (ursprünglich ADR-0003); `sessionStorage`; Demo gegen eigenes Supabase-Projekt | jede Vorführung und jeder E2E-Test startet mit demselben Stand; Banner „Änderungen gehen beim Neuladen verloren“; präzisiert ADR-0003 | – |

Abweichungen gegenüber der Architektur aus Präsentation 3: MapLibre statt Leaflet (ADR-0004), Datenzugriff aus dem
Browser statt Route Handler (ADR-0007), gespeicherter Belegungszähler statt reiner Ableitung (ADR-0006), Repository und
Demo-Modus (ADR-0003). Zurückgestellt: Hinweise/Benachrichtigungen, Treffen bearbeiten, Buchungspilot, Profile mit Sportarten.

## 11. Nachvollziehbarkeit Anforderung → Realisierung

Story-IDs aus `docs/backlog.md`, Status nach dem Endlauf vom 23.11.2026.

| Story | Bausteine | Schnittstellen | Daten |
| --- | --- | --- | --- |
| F-05 Liste, F-08 Karte (Marker-Gruppen) | Entdecken, Kartenbühne, Bottom Sheet, `src/lib/map` | `listEvents`, `searchEvents`, `summarizePlaces`, `groupOverlappingMarkers` | events (SELECT anon) |
| F-06/F-07/F-09 Filtern und Suche | Suchleiste, Chips, Filterdialog, event-search | `listEvents(filters)` | events |
| F-12/F-13/F-14 Details | Detail, event-presentation | `getEvent`, `formatEventSchedule`, `describeCost` | events, profiles (Organisatorname) |
| F-17 Treffen erstellen | Erstellen-Assistent, event-validation | `createEvent` → `create_event` | events, participations |
| F-22 Teilnehmen (inkl. letzter Platz) | Teilnehmen-Knopf, `use-participation`, participation | `joinEvent` → `join_event` | participations, events.participant_count |
| F-23 Teilnahme zurückziehen | Detail, Bestätigungsdialog | `leaveEvent` → `leave_event` | participations |
| F-18 Treffen absagen | Detail, Bestätigungsdialog | `cancelEvent` → `cancel_event` | events.status |
| F-01/F-02 Registrieren, anmelden, Gast | Seite Anmelden, `AuthGateway` | `signUp`, `signIn`, `signOut`, `onAuthChange` | auth.users, profiles (Trigger) |
| F-24 Meine Treffen, Profilzähler | Meine Treffen, Profil, viewer-events | `listEvents({ mine: true })`, `splitViewerEvents` | participations (eigene) |
| F-32 Demo-Modus ohne Server | data-services, LocalEventRepository, LocalAuthGateway | `createDataServices`, `signInAsDemo` | Arbeitsspeicher (Treffen), localStorage (Konten, Sitzung) |
| F-20 Teilnehmerliste | Detail | `listParticipants` → `list_event_participants` | participations, profiles |

## 12. Risiken und offene Punkte

- **Freigaben des Menschen:** Abhängigkeitsrichtung (ADR-0003); Migration und Seed (Rechte/Schema) lesen.
- **SQL angewendet und getestet:** Migrationen `0001` und `0002` laufen auf der Supabase-DB; Integrationslauf mit echter DB
  285/285 (23.11.2026). Menschliches Review der Migrationen steht weiter aus. Kopfkommentar in `0001` nennt noch „nicht
  ausgeführt“ (REV-09).
- **Paralleltest fehlt:** Überbuchungsschutz ist durch Entwurf, Review und sequenziellen Vollstand (Integrationstest) belegt, nicht durch einen automatischen Paralleltest.
- **Ungeprüfte Zeilentypen:** `data as unknown as EventRow` ohne Laufzeitprüfung (REV-13); `organizer_id` für `anon` lesbar (REV-10, Entscheidung offen).
- **Doppelte Regeln TS/SQL:** Abweichungen möglich; Kostenobergrenze angeglichen (Migration `0002`, REV-08), Höchstdauer 12 h jetzt auch in der Kernlogik (BUG-04).
- **Koordinaten der Demotreffen** nicht nachgemessen; vor Demo prüfen (lokal und Seed gleich halten).
- **OpenFreeMap** ohne Verfügbarkeitszusage; Fallback ist Pflicht. Datenschutzhinweis zu Kacheln offen.
- **Supabase kostenloser Tarif:** Pausieren inaktiver Projekte möglich (Grenzen bei Einrichtung prüfen).
- **Passwortlänge** (8 vs. 12) und E-Mail-Bestätigung für echten Betrieb offen.
- **Vision und Qualitätsziele** noch Vorlage; Treiber oben sind Annahmen.
- Zurückgestellt (Stories offen): Treffen bearbeiten, Hinweise/Benachrichtigungen, Umkreissuche/GPS,
  Profile mit Sportarten, Buchungspilot, Bewertungen.
