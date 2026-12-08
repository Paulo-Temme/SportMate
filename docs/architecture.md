# Architektur

Wird vom architect erstellt und bei jedem Epic geprüft. Vom Menschen freigegeben.
Status: Entwurf vom 23.11.2026 (architect), Erweiterung E-8 vom 07.12.2026 · Freigabe offen

> **Besondere Vorsicht:** Abschnitte "Datenmodell", "Sicherheitskonzept" und die Dateien
> `supabase/migrations/0001_initial_schema.sql`, `0003_venue_booking_pilot.sql`, `0004_venue_equipment.sql`, `0005_booking_without_sport.sql`, `0006_no_overlapping_participation.sql`, `0007_custom_sport.sql` und `supabase/seed.sql` betreffen Rechte und Schema.
> Ein Mensch liest sie vor der Freigabe selbst.

## Änderungen
| Datum | Epic | Was hat sich geändert |
| --- | --- | --- |
| 2026-12-08 | Abgleich mit dem Code (A-01: KON-02, KON-07, KON-22) | Ordnerstruktur an den Baum angeglichen (Hallen, Landing, Betreiberrouten, e2e: 141 Tests × 2 Projekte). Abhängigkeitsrichtung `events` → `venues` an genau einer Stelle (`failure-message.ts`, `VenueError`) benannt. Abhängigkeit `lucide-react` genannt, `@supabase/ssr` als ungenutzt vermerkt. Keine neue Entscheidung. |
| 2026-12-08 | F-52 Ortssuche (Abgleich `sync`, ADR-0014) | Neuer Baustein `src/lib/geocoding` im Datenzugriff: Schnittstelle `PlaceSearch` mit Umsetzungen `NominatimPlaceSearch` (Betrieb), `DemoPlaceSearch` (Demo-Modus, Tests) und `PlaceSearchUnavailable`-Umsetzung (abgeschaltet); Drossel und Zwischenspeicher in `createThrottledPlaceSearch`. `DataServices` trägt `placeSearch`; neuer externer Dienst Nominatim (OpenStreetMap Foundation, Konnektor K5) in Bausteinsicht und Verteilungssicht. Kein Datenbankschema, keine Migration. Reine Nachdokumentation von bereits freigegebenem Code (ADR-0014 angenommen am 07.12.2026), Architekturstil unverändert. |
| 2026-12-08 | F-51 Eigene Sportart (Abgleich `sync`) | Neuer Baustein `sport-name` in `src/lib/events` (`normalizeSport`, `isFixedSport`); Typ `EventSport`, Konstanten `customSportLimits` und Filterwert `otherSportsFilter` („Weitere“) im Modell; `events.sport` ist freier Text mit 2–30 Zeichen, Migration `0007` ersetzt den Check `events_sport_allowed` (nicht angewendet). Hallen und Hallenanfragen behalten die 6 festen Sportarten. Reine Nachdokumentation, Architekturstil unverändert. |
| 2026-12-08 | F-53 Keine Teilnahme an überschneidenden Treffen (Abgleich `sync`) | Neuer Baustein `time-overlap` in `src/lib/events`; `checkJoinAvailability` mit `ownEvents` und Grund `overlap`; Fehlercode `EVENT_OVERLAP`; Migration `0006` ersetzt `join_event` und `create_event` (Profilsperre vor Eventsperre, nicht angewendet). Reine Nachdokumentation, Architekturstil unverändert. |
| 2026-12-07 | E-8 Sportstätten-Buchungspilot (architect, Teamentscheidung 07.12.2026, ADR-0011/0012) | Neue Kernlogik `src/lib/venues`, Schnittstelle `VenueRepository` (lokal + Supabase), Betreiberrolle `profiles.is_operator`, Tabellen `venues`, `venue_opening_hours`, `booking_requests`, `events.booking_id`, Exclusion-Constraint gegen Doppelbestätigung, Migration `0003`. Abschnitt „Erweiterung E-8“ mit Sequenz-, Zustands-, Klassen- und ER-Diagramm. Architekturstil unverändert. |
| 2026-11-23 | Endstand P5 (reporter, Abgleich mit Commit `004a9fa`) | Bausteine, Klassendiagramm, Ordnerstruktur und Anforderungstabelle an den Code angepasst: `src/lib/map` (Kartenfarben, Marker-Gruppen) und `src/lib/ui` (Bottom-Sheet-Rastpunkte, Fokusfalle) existieren; `src/lib/auth` und `AuthGateway` umgesetzt; `data-services` statt `repository-factory`; Demo-Modus hält Treffen im Arbeitsspeicher (ADR-0010); Hooks unter `src/hooks`; 12-h-Regel in der Kernlogik (BUG-04); Migration `0002_cost_limit.sql`. |
| 2026-11-23 | Projektstart | Erster Entwurf. Übernommen aus P3 (27.10.2026): Monolith, Supabase, atomare Teilnahme, abgeleitete Zustände, Organisator nimmt automatisch teil. Geändert: MapLibre statt Leaflet (ADR-0004), Datenzugriff aus dem Browser statt Route Handler (ADR-0007), Belegungszähler (ADR-0006), Repository + Demo-Modus (ADR-0003). Zurückgestellt: Hinweise/Benachrichtigungen, Treffen bearbeiten, Buchungspilot, Profile mit Sportarten. |

## Notation
Alle Diagramme in Mermaid, damit sie im Repo versioniert und im Pull Request geprüft werden.

| Sicht | Diagrammart | Warum diese |
| --- | --- | --- |
| Bausteine und Abhängigkeiten | Komponentendiagramm (Flowchart) | zeigt Module und die erlaubten Abhängigkeitsrichtungen auf einen Blick |
| Abläufe zwischen Bausteinen | Sequenzdiagramm | zeigt Reihenfolge der Aufrufe über Modul- und Systemgrenzen, auch Nebenläufigkeit (`par`) |
| Zustände eines Treffens | Zustandsdiagramm | ein Treffen hat gespeicherte und abgeleitete Zustände mit klaren Übergängen |
| Struktur der Kernlogik | Klassendiagramm | zeigt Typen, Schnittstelle und Umsetzungen; Module ohne Klassen als `<<module>>` |
| Daten | ER-Diagramm + Feldtabelle | Beziehungen und Kardinalitäten; Regeln stehen in der Tabelle |
| Verteilung | Flowchart mit Knoten je Laufzeitumgebung | Mermaid hat kein eigenes Verteilungsdiagramm; Subgraphen stellen Knoten dar |

## Architekturtreiber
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
- Backend Supabase (Auth, Postgres, RLS), Hosting Vercel, Karte MapLibre GL + OpenFreeMap, Animation `motion`, Symbole `lucide-react`. `@supabase/ssr` steht in `package.json`, wird aber nicht verwendet (Datenzugriff aus dem Browser, ADR-0007); es ist als technische Schuld zu führen.
- Budget: kostenlose Tarife; kein kostenpflichtiger Kartendienst, kein API-Key für die Karte.
- Zeit: Semesterprojekt, kleines Team; Agentenprozess mit Freigabepunkten (`docs/prozess.md`).
- Recht: DSGVO – Datensparsamkeit, keine Standortspeicherung, Hinweis auf externe Kartenkacheln (offen).
- Keine Secrets im Code, kein `service_role`-Schlüssel in der App.
- Alle Texte deutsch; Gestaltung verbindlich nach `docs/design.md`.

## Stil
**Modularer Monolith** (eine Next.js-Anwendung) mit **Schichten innerhalb des Browsers** und einem
verwalteten Backend (Supabase) als zweitem Laufzeitknoten. Innerhalb der App: Oberfläche → Kernlogik,
Oberfläche → Datenzugriff (Schnittstelle), Datenzugriff → Kernlogik; die Kernlogik hängt von nichts ab
(Präzisierung der CLAUDE.md-Regel, Freigabe nötig: ADR-0003).

Verworfene Alternativen: getrenntes REST-Backend oder Microservices (zu viel Betrieb für eng gekoppelte
Abläufe, ADR-0001); eigene Route-Handler-Schicht zwischen Browser und Supabase (kein Sicherheitsgewinn
gegenüber RLS, ADR-0007). Quellen: Martin Fowler, "MonolithFirst" (2015); Repository-Muster nach
Martin Fowler, "Patterns of Enterprise Application Architecture" (2002).

## Bausteine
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
    PlacePort["PlaceSearch<br/>(Schnittstelle, src/lib/geocoding)"]
    PlaceImpl["NominatimPlaceSearch + DemoPlaceSearch + abgeschaltete Suche<br/>Drossel 1/s, Zwischenspeicher, Zeitgrenze 8 s (F-52, ADR-0014)"]
  end
  Supa[("Supabase<br/>Auth + Postgres/RLS + RPC")]
  Tiles["OpenFreeMap<br/>Vektorkacheln + Stil"]
  Nominatim["Nominatim (OpenStreetMap Foundation)<br/>Ortssuche PLZ, Ort, Straße"]

  Pages --> Sheet & MapStage & Form & Nav & Hooks
  Hooks -->|K1 Methodenaufruf| Services
  Form -->|K1 Methodenaufruf| Services
  Services --> Factory
  Sheet --> Presentation & UiLogic
  Form --> Validation
  MapStage --> MapLogic
  Factory --> Local & Remote & PlaceImpl
  Local -.implementiert.-> Port & AuthPort
  Remote -.implementiert.-> Port & AuthPort
  Local --> Participation & Search & Validation
  Remote --> Search & Validation & AuthCore
  Remote -->|K2 HTTPS REST/RPC, JWT| Supa
  Remote -->|K3 HTTPS Auth| Supa
  PlaceImpl -.implementiert.-> PlacePort
  PlaceImpl -->|K5 HTTPS Ortssuche, nur auf Knopfdruck| Nominatim
  MapStage -->|K4 HTTPS Kacheln| Tiles
  Validation & Search & Participation & Presentation --> Model
```

Konnektoren: **K1** TypeScript-Aufruf über die Schnittstelle (asynchron, Promise); **K2** HTTPS zur
Supabase Data API (PostgREST: Tabellenlesen, `rpc()`), Nutzer-JWT im Header; **K3** HTTPS zu Supabase Auth
(E-Mail/Passwort, Sitzung im Browser); **K4** HTTPS zu OpenFreeMap (Stil-JSON, Vektorkacheln, Schriften); **K5** HTTPS zum öffentlichen
Nominatim-Dienst der OpenStreetMap Foundation (GET `/search`, JSON; nur PLZ, Ort, Straße; höchstens 1 Anfrage pro Sekunde je Browser,
nur auf Knopfdruck, ADR-0014).

| Baustein | Aufgabe | Darf abhängen von | Verbirgt (Information Hiding) |
| --- | --- | --- | --- |
| Seiten (`src/app`) | Routen, Seitenzustand, Verdrahtung der Komponenten | Komponenten, Hooks, Kernlogik | – |
| Hooks (`src/hooks`) | Laden der Treffer/Details, Teilnahme-Aktionen mit Rückmeldung, Dialog-Fokus, Medienabfrage | `DataServices` (über `app-services`), Kernlogik | Ladezustand, Fehlerbehandlung |
| Kartenbühne (`components/map`) | MapLibre initialisieren, Tokens anwenden, Marker und Gruppen mit Anzahl, Auffächern, Flug zum Treffen, Offline-Karte | `src/lib/map`, Kernlogik-Typen | MapLibre-API, Stil-Layer-Namen |
| Bottom Sheet / Liste / Detail | Rastpunkte, Gesten, Trefferliste, Detailansicht, Teilnehmen-Knopf, Bestätigungsdialog | Kernlogik (Presentation, Participation-Vorabprüfung, `src/lib/ui`) | Gestenberechnung, Animation (`motion`) |
| Erstellen-Assistent | Drei Schritte, Feldvalidierung, Ortswahl per Karte; in Schritt 2 Ortssuche über PLZ und Ort, Straße optional (`place-search-fields`, F-52) | `event-validation`, `EventRepository`, `PlaceSearch` (über `app-services`) | Schrittzustand |
| `src/lib/events` | Fachregeln: Validierung, Suche/Filter, Teilnahmeregeln, abgeleitete Zustände, Anzeigetexte, Demodaten | nichts (nur Standard-JS, `Intl`) | Regeldetails hinter wenigen exportierten Funktionen |
| `src/lib/auth` | Prüfung der Registrierungseingaben, `AuthError`, Typ `AuthUser` | nichts | Regeln für E-Mail/Passwort |
| `src/lib/map` | reine Kartenlogik: Kartenfarben aus Tokens (`buildMapTheme`), Marker-Gruppen ohne Überlappung (`groupOverlappingMarkers`, `canSpreadGroup`, `findMarkerBounds`), Offline-Projektion (`placeOnOfflinePlane`) | Kernlogik-Typen | Gruppierungsverfahren |
| `src/lib/ui` | reine Bedienlogik: Rastpunkte des Bottom Sheets (`sheet-snap`), Fokusfalle (`findTrapTarget`) | nichts | Berechnung |
| `EventRepository` / `AuthGateway` | Verträge für Treffen bzw. Anmeldung | Kernlogik-Typen | Speicherort |
| `LocalEventRepository`, `LocalAuthGateway`, `LocalSession` | Demo-Modus: Treffen nur im Arbeitsspeicher (Neuladen = Ausgangszustand, ADR-0010), Demo-Konten und Sitzung in `localStorage`, Demopersonen | Kernlogik | Speicherschlüssel, JSON-Format |
| `SupabaseEventRepository`, `SupabaseAuthGateway` | Supabase-Modus: Abfragen, RPC-Aufrufe, Abbildung Zeile ↔ `SportEvent` (`event-row-mapping`), Fehlercode → deutsche Meldung (`supabase-error-translation`) | Kernlogik, `@supabase/supabase-js` | Tabellen-/Spaltennamen, SQL-Fehlercodes |
| `PlaceSearch` (`src/lib/geocoding`) | Vertrag der Ortssuche: PLZ, Ort, Straße (optional) → Kartenpunkt oder „nicht gefunden“; Eingabeprüfung (`validatePlaceQuery`), Drossel mit Zwischenspeicher (`createThrottledPlaceSearch`), Meldungstexte, Quellenangabe (F-52) | Kernlogik-Typen (`GeoPoint`) | Dienst (Nominatim), URL-Bau, Antwortformat, Zeitgrenze |
| `NominatimPlaceSearch`, `DemoPlaceSearch`, `PlaceSearchUnavailable` | Echter Betrieb: `fetch` an Nominatim (`countrycodes=de`, `limit=1`, `accept-language=de`, 8 s, `credentials: 'omit'`); Demo-Modus und Tests: feste Beispielliste ohne Netz; abgeschaltet: meldet immer „nicht erreichbar“ | `PlaceSearch` | Nominatim-Parameter, Antwortprüfung (`lat`/`lon` als Text, endlich, ±90/±180) |
| `data-services` | Wahl lokal/Supabase anhand der Umgebungsvariablen; eine Instanz je Browser; wählt auch die Ortssuche (`NEXT_PUBLIC_PLACE_SEARCH=off` schaltet sie ab) | beide Umsetzungen, `PlaceSearch` | Konfiguration |
| Supabase (extern) | Konten, Sitzungen, Daten, RLS, atomare Fachoperationen | – | Passwörter, Sperren, Rechte |
| Nominatim (extern, OpenStreetMap Foundation) | Geocoding für die Ortssuche (F-52); öffentlicher Dienst ohne Verfügbarkeitszusage, Nutzungsregeln in ADR-0014 | – | Kartendatenbank |

## Schnittstellen
Was ein Baustein anderen anbietet. Alles andere ist intern.

### EventRepository (`src/lib/data/event-repository.ts`)
Stand: so vom Datenzugriffs-Agenten am 23.11.2026 angelegt; Vor-/Nachbedingungen hier verbindlich ergänzt.
Alle Methoden asynchron. Fachfehler: `EventError` mit deutscher Meldung (optional `field`);
technische Fehler (Netz, unerwartet): `Error`.

| Funktion (Signatur) | Vorbedingung | Nachbedingung | Fehlerfälle (SQL-Code → Meldung) |
| --- | --- | --- | --- |
| `getCurrentUserId(): Promise<string \| null>` | – | Kennung der angemeldeten Person oder `null` (Gast) | Netzfehler → `Error` |
| `listEvents(filters?: EventFilters): Promise<SportEvent[]>` | – | Treffer nach `searchEvents` (ADR-0009), aufsteigend nach Beginn; ohne `mine`: nur veröffentlichte, noch nicht begonnene | Netzfehler → `Error` |
| `getEvent(eventId: string): Promise<SportEvent \| null>` | – | Treffen oder `null`, wenn unbekannt; auch abgesagte | Netzfehler → `Error` |
| `createEvent(input: EventInput): Promise<SportEvent>` | angemeldet; `input` erfüllt `validateEventInput` | neues Treffen `published`, Organisator = aktuelle Person, Belegung 1 | `AUTH_REQUIRED` → "Bitte zuerst anmelden."; `PROFILE_MISSING` → "Profil fehlt. Bitte neu anmelden."; `START_IN_PAST` → "Der Termin muss in der Zukunft liegen." (field `startsAt`); `INVALID_INPUT` (detail = Constraint) → Feldmeldung aus `event-validation`; `EVENT_OVERLAP` → Meldung zur Überschneidung (F-53) |
| `joinEvent(eventId: string): Promise<SportEvent>` | angemeldet | Person ist Teilnehmende; bereits dabei → unverändert (idempotent); Belegung ≤ Kapazität | `AUTH_REQUIRED`; `EVENT_NOT_FOUND` → "Dieses Treffen gibt es nicht."; `EVENT_CANCELLED` → "Das Treffen ist abgesagt."; `EVENT_STARTED` → "Das Treffen hat bereits begonnen."; `EVENT_FULL` → "Ausgebucht"; `EVENT_OVERLAP` → "Zur selben Zeit bist du schon bei einem anderen Treffen dabei." (F-53; im lokalen Modus mit dem Titel des anderen Treffens) |
| `leaveEvent(eventId: string): Promise<SportEvent>` | angemeldet, nicht Organisator | Person ist nicht mehr Teilnehmende; war nicht dabei → unverändert | `AUTH_REQUIRED`; `EVENT_NOT_FOUND`; `ORGANIZER_CANNOT_LEAVE` → "Als organisierende Person kannst du das gesamte Treffen absagen."; `EVENT_CANCELLED`; `EVENT_STARTED` |
| `cancelEvent(eventId: string): Promise<SportEvent>` | angemeldet, Organisator | Status `cancelled` (endgültig); bereits abgesagt → unverändert | `AUTH_REQUIRED`; `EVENT_NOT_FOUND`; `NOT_ORGANIZER` → "Nur die organisierende Person darf das Treffen absagen."; `EVENT_STARTED` |

`listParticipants(eventId): Promise<ParticipantEntry[]>` (umgesetzt in beiden Repositories): Namen nur für Mitglieder, sonst
leere Liste (Supabase: RPC `list_event_participants`, `NOT_PARTICIPANT` → leere Liste). Die Wahl einer Demoperson liegt beim
`AuthGateway` (`listDemoAccounts`, `signInAsDemo`; im Supabase-Modus ohne Demo-Konten). Die Meldung zu `EVENT_FULL` lautet
„Leider gerade ausgebucht.“; `INVALID_INPUT` mit `events_max_duration` ergibt die Meldung zur Höchstdauer (BUG-04).

### PlaceSearch (`src/lib/geocoding/place-search.ts`, F-52, ADR-0014)
Asynchron. Eingabe `PlaceQuery` (`postalCode`, `city`, `street`; alle Textfelder, `street` optional und nie gespeichert).

| Funktion (Signatur) | Vorbedingung | Nachbedingung | Fehlerfälle |
| --- | --- | --- | --- |
| `findPlace(query: PlaceQuery): Promise<GeoPoint \| null>` | Anfrage hat `validatePlaceQuery(query) === null` | Punkt des ersten Treffers (`GeoPoint`) oder `null`, wenn nichts gefunden wurde; gleiche Anfrage kommt aus dem Zwischenspeicher | `PlaceSearchUnavailable` bei Netzfehler, Zeitüberschreitung (8 s), ungültiger Antwort oder abgeschalteter Suche → „Suche gerade nicht möglich – verschiebe die Karte selbst.“ |
| `validatePlaceQuery(query): PlaceQueryError \| null` | – | `null`, wenn PLZ (5 Ziffern) oder Ort angegeben ist; sonst „Bitte PLZ (5 Ziffern) oder Ort angeben.“ | wirft nicht |
| `createThrottledPlaceSearch(inner, options?): PlaceSearch` | – | höchstens 1 Anfrage pro Sekunde an `inner`; Treffer und „nicht gefunden“ werden im Arbeitsspeicher zwischengespeichert, Fehler nicht | gibt Fehler von `inner` weiter |

Umsetzungen: `createNominatimPlaceSearch` (Betrieb), `createDemoPlaceSearch` (feste Beispielliste, Demo-Modus und Tests),
`createUnavailablePlaceSearch` (abgeschaltet). Die Meldung „Ort nicht gefunden – prüfe PLZ und Ort.“ und die Quellenangabe
„Suche: © OpenStreetMap-Mitwirkende“ liegen als Konstanten im Modul. `data-services` bietet `placeSearch` an.

### Kernlogik (`src/lib/events`, Auswahl)
| Modul | Funktion | Zweck | Fehlerfälle |
| --- | --- | --- | --- |
| event-validation | `findEventInputError(input, now): EventError \| null`, `validateEventInput(input, now): void`, `describeFieldRule(field)` | erstes ungültiges Feld in Formularreihenfolge; Dauer höchstens 12 h | wirft `EventError` (nur `validate…`) |
| event-search | `searchEvents(events, filters, now): SportEvent[]`, `toBerlinDay(moment)`, `buildCalendarWindow(now)` | Filtern/Sortieren, Kalendertag Berlin; Filterwert „Weitere“ passt auf jede Sportart außerhalb der 6 festen (F-51) | `RangeError` bei ungültigem Datum |
| sport-name | `normalizeSport(value): string`, `isFixedSport(value): value is Sport` | entfernt Leerzeichen am Rand und bildet Schreibweisen der festen Sportarten (Groß-/Kleinschreibung egal, „ss“ gleich „ß“) auf die feste Form ab; erkennt feste Sportarten (F-51) | wirft nicht |
| participation | `checkJoinAvailability(event, now, ownEvents?)`, `addParticipant`, `removeParticipant`, `cancelEvent` | Vorabprüfung für Knopf (mit `ownEvents` auch Grund `overlap`, F-53); Regeln im Demo-Modus | `EventError` |
| time-overlap | `findOverlappingEvent(target, ownEvents): Treffen \| null`, `describeOverlap(event): string` | erstes eigenes, nicht abgesagtes Treffen, dessen Zeitraum [Beginn, Ende) sich mit dem Ziel überschneidet; Meldung „Zur selben Zeit bist du schon bei „<Titel>“ dabei.“ (F-53) | wirft nicht |
| event-creation | `createEvent(input, organizer, eventId, now): StoredEvent` | neues Treffen, Organisator nimmt teil | `EventError` |
| event-presentation | `summarizePlaces`, `describeAgeGroup`, `describeEventStatus`, `describeCost`, `describeBringAlong`, `formatEventSchedule`, `describeDayLabel`, `countMissingParticipants` | Anzeigetexte („5 von 10 Plätzen frei“, „Alter: offen für alle“, „… 17:00–19:00 Uhr · 2 Std.“, „Heute“) | `RangeError` bei ungültigem Datum (Termin, Tagesangabe) |
| viewer-events, list-order, failure-message | `splitViewerEvents`, `orderEventCards`, `describeActionFailure` | Meine Treffen/Profilzähler, „Ausgebuchte zuletzt“, Fehlertexte nie roh | wirft nicht |
| event-card-details, my-events-overview | `formatCardSchedule`, `describeLevelAndDuration`, `buildPlaceDots`, `describeCardPrice`, `describeMyEventBadges`, `findNextEvent`, `describeCountdown`, `pickSuggestedEvents`, `isPastEvent`, `selectTabEvents` (Reiter „Vergangen“, F-56); `formatTimeRange` (event-presentation, F-55) | Karten unter „Meine Treffen“: „Do, 10.12. \| 18:00 Uhr“, „Anfänger · 90 min“, Platzkreise „3/8“, „Kostenlos“/„5 €“, Schilder, nächstes Treffen mit Countdown, Vorschläge im Leerzustand (F-54) | `RangeError` bei ungültigem Datum (`formatCardSchedule`) |

### Supabase-RPC (Postgres-Funktionen, `supabase/migrations/0001_initial_schema.sql`; `join_event` und `create_event` ersetzt durch `0006_no_overlapping_participation.sql`)
Alle `security definer`, `set search_path = ''`, nur `authenticated` darf ausführen, Identität aus `auth.uid()`.

| Funktion | Rückgabe | Fehlercodes |
| --- | --- | --- |
| `create_event(p_sport text, p_title text, p_meeting_point text, p_latitude float8, p_longitude float8, p_starts_at timestamptz, p_ends_at timestamptz, p_capacity int, p_min_participants int = 2, p_level text = 'Alle Niveaus', p_age_group text = '', p_description text = '', p_location_name text = '', p_cost_cents int = 0, p_bring_along text = '')` | `events`-Zeile | `AUTH_REQUIRED`, `PROFILE_MISSING`, `START_IN_PAST`, `INVALID_INPUT` (detail: Constraint-Name); seit 0006 zusätzlich `EVENT_OVERLAP` (sperrt zuerst die Profilzeile `for no key update`, prüft bei gültigem Zeitraum gegen eigene nicht abgesagte Treffen) |
| `join_event(p_event_id uuid)` | `events`-Zeile | `AUTH_REQUIRED`, `PROFILE_MISSING`, `EVENT_NOT_FOUND`, `EVENT_CANCELLED`, `EVENT_STARTED`, `EVENT_FULL`; seit 0006 zusätzlich `EVENT_OVERLAP` (sperrt zuerst die Profilzeile `for no key update`, dann die `events`-Zeile; erst nach den bisherigen Prüfungen) |
| `leave_event(p_event_id uuid)` | `events`-Zeile | `AUTH_REQUIRED`, `PROFILE_MISSING`, `EVENT_NOT_FOUND`, `ORGANIZER_CANNOT_LEAVE`, `EVENT_CANCELLED`, `EVENT_STARTED` |
| `cancel_event(p_event_id uuid)` | `events`-Zeile | `AUTH_REQUIRED`, `PROFILE_MISSING`, `EVENT_NOT_FOUND`, `NOT_ORGANIZER`, `EVENT_STARTED` |
| `list_event_participants(p_event_id uuid)` | `table(user_id uuid, display_name text, is_organizer boolean)` | `AUTH_REQUIRED`, `PROFILE_MISSING`, `EVENT_NOT_FOUND`, `NOT_PARTICIPANT` |

Fehlerformat: supabase-js liefert `error.message === '<CODE>'` (SQLSTATE `P0001`), bei `INVALID_INPUT`
zusätzlich `error.details`. Unbekannte Codes → allgemeine Meldung "Das hat nicht geklappt. Bitte später
erneut versuchen." Die Abbildung Code → Meldung steht genau einmal in `SupabaseEventRepository`.

## Verhalten

Die Sequenzdiagramme stehen im Diagrammkatalog, je Use Case eines (Stand 06.12.2026). Umgesetzte Use Cases: Sequenzdiagramm
mit den echten Bausteinen; geplante: Systemsequenzdiagramm, das nach der Umsetzung ersetzt wird.

| Use Case | Diagramm |
| --- | --- |
| 1.1, 1.2 | [Sequenz Registrieren, Anmelden und zurück zum Treffen (Use Case 1.1 und 1.2)](diagramme/design-07-anmelden.md) |
| 1.3 | [Systemsequenz Passwort zurücksetzen (Use Case 1.3, geplant)](diagramme/design-21-passwort-zuruecksetzen.md) |
| 1.4 | [Systemsequenz Profil pflegen (Use Case 1.4, geplant)](diagramme/design-22-profil-pflegen.md) |
| 1.5 | [Systemsequenz Konto löschen (Use Case 1.5, geplant)](diagramme/design-23-konto-loeschen.md) |
| 2.1 | [Sequenz Treffen in der Liste finden und filtern (Use Case 2.1)](diagramme/design-04-treffen-suchen.md) |
| 2.2 | [Sequenz Treffen auf der Karte finden (Use Case 2.2)](diagramme/design-20-karte.md) |
| 2.3 | [Systemsequenz Treffen in der Nähe eines Ortes suchen (Use Case 2.3, geplant)](diagramme/design-24-umkreissuche.md) |
| 3.1, 3.2 | [Sequenz Treffendetails ansehen und Link öffnen (Use Case 3.1, 3.2, 4.4)](diagramme/design-16-treffendetails.md) |
| 4.1 | [Sequenz Treffen erstellen (Use Case 4.1)](diagramme/design-05-treffen-erstellen.md) |
| 4.2 | [Systemsequenz Treffen bearbeiten (Use Case 4.2, geplant)](diagramme/design-25-treffen-bearbeiten.md) |
| 4.3 | [Sequenz Treffen absagen (Use Case 4.3)](diagramme/design-17-treffen-absagen.md) |
| 4.4 | [Systemsequenz Teilnehmende aus eigenem Treffen entfernen (Use Case 4.4, geplant)](diagramme/design-28-teilnehmende-entfernen.md) |
| 5.1 | [Sequenz Einem Treffen beitreten inkl. letzter Platz (Use Case 5.1)](diagramme/design-06-teilnehmen.md) |
| 5.2 | [Sequenz Teilnahme zurückziehen (Use Case 5.2)](diagramme/design-08-zurueckziehen.md) |
| 5.3 | [Sequenz Eigene Treffen überblicken (Use Case 5.3)](diagramme/design-18-meine-treffen.md) |
| 6.1 | [Systemsequenz Über Änderung oder Absage informiert werden (Use Case 6.1, geplant)](diagramme/design-26-hinweis-aenderung-absage.md) |
| 6.2 | [Systemsequenz Organisator über Zusagen, Absagen und fehlende Mindestzahl informieren (Use Case 6.2, geplant)](diagramme/design-27-hinweis-organisator.md) |
| 7.1 | [Systemsequenz Passende Halle finden (Use Case 7.1, geplant)](diagramme/design-29-halle-finden.md) |
| 7.2 | [Systemsequenz Halle anfragen (Use Case 7.2, geplant)](diagramme/design-30-halle-anfragen.md) |
| 7.3 | [Systemsequenz Anfrage verfolgen und zurückziehen (Use Case 7.3, geplant)](diagramme/design-31-anfrage-verfolgen.md) |
| 8.1 | [Systemsequenz Halle pflegen (Use Case 8.1, geplant)](diagramme/design-32-halle-pflegen.md) |
| 8.2 | [Systemsequenz Anfrage entscheiden (Use Case 8.2, geplant)](diagramme/design-33-anfrage-entscheiden.md) |
| 9.1 | [Sequenz SportMate kennenlernen und Demo-Modus (Use Case 9.1)](diagramme/design-19-start-demo.md) |
| 9.2 | [Systemsequenz Mit Fehlern und Wartezeiten umgehen (Use Case 9.2, geplant)](diagramme/design-34-fehler-und-laden.md) |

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

## Detailentwurf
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
    +checkJoinAvailability(event, now, ownEvents) JoinAvailability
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

## Datenmodell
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
| events | sport | text | seit 0007 freier Name: getrimmt (`sport = btrim(sport)`) und 2–30 Zeichen (`char_length`); die 6 Sportarten aus `event-model.ts` (`Fußball`, `Volleyball`, `Badminton`, `Basketball`, `Laufen`, `Tischtennis`) sind nur noch die festen Auswahlwerte der Oberfläche; Constraint `events_sport_allowed` |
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

## Sicherheitskonzept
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
- **Ortssuche (F-52):** PLZ, Ort und optional Straße gehen zusammen mit der IP-Adresse an die OpenStreetMap Foundation
  (Nominatim); das Gerät sendet keine Konto- oder Treffendaten dorthin, die Straße wird nicht gespeichert. Eine
  Datenschutzerklärung (F-45) gibt es noch nicht, die Nennung der OSMF ist offen (`docs/tech-debt.md`). Bis dahin lässt sich
  die Suche mit `NEXT_PUBLIC_PLACE_SEARCH=off` abschalten. Anfragen laufen nur auf Knopfdruck, ohne Cookies
  (`credentials: 'omit'`) und mit festem Referrer-Verhalten (`strict-origin-when-cross-origin`).
- Eingaben werden als Text gerendert (React escaped); keine HTML-Einbettung von Nutzertexten.

## Verteilungssicht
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
  NOM["Nominatim (OpenStreetMap Foundation)<br/>Ortssuche, öffentlicher Dienst"]
  Browser -->|HTTPS: HTML, JS, CSS| Next
  Browser -->|HTTPS: Anmelden, Token| SAuth
  Browser -->|HTTPS: REST + rpc, JWT| API
  API --> PG
  SAuth --> PG
  Browser -->|HTTPS: Kacheln| OFM
  Browser -->|HTTPS: Ortssuche auf Knopfdruck| NOM
```

Im lokalen Demo-Modus entfallen die Verbindungen zu Supabase und zu Nominatim (feste Beispielliste, ADR-0014); ohne Netz
zusätzlich OpenFreeMap (Fallback "Karte offline"). Vercel führt keine eigene Fachlogik aus. Die Ortssuche (F-52) geht
direkt vom Browser an Nominatim, nicht über Vercel oder Supabase; Entscheidung und Nutzungsregeln: ADR-0014
(`docs/decisions/0014-ortssuche-ueber-nominatim.md`).

## Ordnerstruktur
```
src/
  app/                      Routen (App Router): page.tsx = Landing (F-31, `components/landing`), (entdecken)/entdecken/page.tsx = Entdecken, (entdecken)/treffen/[id]/ = Detail,
                            meine-treffen/, erstellen/, profil/, anmelden/,
                            hallen/[id]/ (Halle), betreiber/ und betreiber/halle/ (Betreiberbereich), meine-anfragen/
  components/
    app/                    App-Rahmen, Seitenrahmen, Toasts, app-services (DataServices für die Oberfläche)
    auth/                   Anmelde-/Registrierformular, Rücksprungziel
    create-event/           Erstellen-Assistent (3 Schritte; Schritt 1 mit „Andere Sportart“, F-51; Schritt 2 mit Ortssuche `place-search-fields`, F-52), Entwurf → EventInput, Vorlage aus früherem Treffen `?vorlage=` (F-56)
    discover/               Entdecken: Suchleiste, Sportarten-Chips (mit „Weitere“), Filterdialog, Trefferliste, Erstbesuch-Hinweis
    event/                  Trefferkarte, Detailansicht, Teilnehmen-Knopf, Bestätigungsdialog, Belegungsbalken, Sport-Symbol (neutrales Symbol für eigene Sportarten, F-51)
    map/                    Kartenbühne (MapLibre, Offline-Karte, Marker- und Gruppen-Pillen, Ortswahl), nur Client
    card/                   Kartenrahmen, Schilder, Platzkreise (F-54, auch Betreiberbereich F-55)
    my-events/              Meine Treffen: Karten, Kachel „Nächstes Treffen“, Vorschläge im Leerzustand (F-54), Reiter „Vergangen“ mit „Nochmal organisieren“ (F-56)
    navigation/             Tab-Leiste (mobil), Seitenleiste (Desktop)
    profile/                Profil mit Zählern „dabei“ / „organisiert“
    sheet/                  Bottom Sheet mit Rastpunkten
    venues/                 Hallen (E-8): Trefferliste, Detail, Anfrageformular, Betreiberbereich (Kacheln, Hallen- und Anfragekarten, F-55), Halle pflegen, Belegungskalender, Meine Anfragen, Entwürfe
    landing/                Landing (F-31): Kopf, Schritte, Sportarten, Vorschaukarte
    test-support/           Hilfsdaten für Komponententests (kein Produktivcode)
  hooks/                    use-event-list, use-event-detail, use-participation, use-dialog-focus, use-media-query, use-venue-query
  lib/
    events/                 Kernlogik Treffen (rein): event-model, stored-event, event-validation, event-search,
                            participation, time-overlap (F-53), sport-name (F-51), event-creation, event-presentation, event-card-details, my-events-overview (F-54), list-order, viewer-events,
                            failure-message, event-error, acting-user, discover-link, demo-events, demo-people
    auth/                   credential-validation, auth-error, auth-user
    map/                    map-theme (Kartenfarben aus Tokens), marker-grouping (Gruppen, Auffächern, Offline-Projektion), preview-frame (Vorschaukarte der Landing)
    ui/                     sheet-snap (Rastpunkte), focus-trap (Fokusfalle der Dialoge)
    geocoding/              Ortssuche (F-52): place-search (Schnittstelle, Prüfung, Drossel), nominatim-place-search,
                            demo-place-search, unavailable-place-search
    venues/                 Kernlogik Hallen und Anfragen (E-8, rein): venue-model, venue-error, venue-validation,
                            booking-validation, booking-price, booking-status, booking-conflict, occupancy-calendar, occupancy-grid (F-49 Raster),
                            berlin-clock, booking-link, booking-creation, operator-view, operator-overview (F-55), responsible-person, venue-presentation,
                            demo-venues, demo-bookings, venue-list-expansion (F-37)
    data/                   Datenzugriff: event-repository und auth-gateway (Schnittstellen), local-event-repository,
                            local-auth-gateway, local-session, key-value-storage, supabase-event-repository,
                            supabase-auth-gateway, supabase-client, event-row-mapping, supabase-error-translation, data-services;
                            Hallen: venue-repository (Schnittstelle), local-venue-repository, supabase-venue-repository,
                            venue-row-mapping, booking-row-mapping
e2e/                        Playwright-Akzeptanztests (lokaler Modus, Offline-Karte), 141 Tests × 2 Projekte (Stand 08.12.2026)
tests/integration/          Vitest-Integrationstests (lokal; Supabase nur mit SUPABASE_INTEGRATION=1)
supabase/
  migrations/0001_initial_schema.sql, 0002_cost_limit.sql, 0003_venue_booking_pilot.sql (E-8), 0004_venue_equipment.sql (F-43 Ausstattung), 0005_booking_without_sport.sql (F-33 Fassung 2), 0006_no_overlapping_participation.sql (F-53 Überschneidungsregel; ersetzt join_event und create_event; nicht angewendet), 0007_custom_sport.sql (F-51 eigene Sportart; ersetzt den Check events_sport_allowed; nicht angewendet)
  seed.sql
  README.md
docs/decisions/             ADRs 0001–0014
```
Mutation Testing (SE-Eval/Stryker) zielt auf `src/lib/`. `demo-events.ts`/`demo-people.ts` sind Daten
und können dort ausgenommen werden (Vorschlag).

## Entwurfsprinzipien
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
  (4) Belegungszähler als gespeicherte Ableitung (ADR-0006). (5) Die Überschneidungsregel (F-53) steht ebenfalls in TS
  (`time-overlap`) und SQL (Migration 0006), nach demselben Muster wie die Platzregel (ADR-0003, ADR-0006); gleiche
  Fehlerfälle, Zeiträume halb offen. Eine eigene ADR gibt es dazu nicht (siehe `docs/tech-debt.md`).

## Anforderung → Realisierung
Story-IDs aus `docs/backlog.md`, Status nach dem Endlauf vom 23.11.2026.

| Story | Bausteine | Schnittstellen | Daten |
| --- | --- | --- | --- |
| F-05 Liste, F-08 Karte (Marker-Gruppen) | Entdecken, Kartenbühne, Bottom Sheet, `src/lib/map` | `listEvents`, `searchEvents`, `summarizePlaces`, `groupOverlappingMarkers` | events (SELECT anon) |
| F-06/F-07/F-09 Filtern und Suche | Suchleiste, Chips, Filterdialog, event-search | `listEvents(filters)` | events |
| F-12/F-13/F-14 Details | Detail, event-presentation | `getEvent`, `formatEventSchedule`, `describeCost` | events, profiles (Organisatorname) |
| F-17 Treffen erstellen | Erstellen-Assistent, event-validation | `createEvent` → `create_event` | events, participations |
| F-52 Ortssuche für den Treffpunkt | Erstellen-Assistent (`place-search-fields`), Kartenbühne (`location-picker-map`), `src/lib/geocoding`, data-services | `PlaceSearch.findPlace`, `validatePlaceQuery` | – (nur Kartenpunkt, Straße nicht gespeichert) |
| F-22 Teilnehmen (inkl. letzter Platz) | Teilnehmen-Knopf, `use-participation`, participation | `joinEvent` → `join_event` | participations, events.participant_count |
| F-23 Teilnahme zurückziehen | Detail, Bestätigungsdialog | `leaveEvent` → `leave_event` | participations |
| F-18 Treffen absagen | Detail, Bestätigungsdialog | `cancelEvent` → `cancel_event` | events.status |
| F-01/F-02 Registrieren, anmelden, Gast | Seite Anmelden, `AuthGateway` | `signUp`, `signIn`, `signOut`, `onAuthChange` | auth.users, profiles (Trigger) |
| F-24 Meine Treffen, Profilzähler | Meine Treffen, Profil, viewer-events | `listEvents({ mine: true })`, `splitViewerEvents` | participations (eigene) |
| F-32 Demo-Modus ohne Server | data-services, LocalEventRepository, LocalAuthGateway | `createDataServices`, `signInAsDemo` | Arbeitsspeicher (Treffen), localStorage (Konten, Sitzung) |
| F-20 Teilnehmerliste | Detail | `listParticipants` → `list_event_participants` | participations, profiles |
| F-33 bis F-35, F-37, F-39, F-40, F-42, F-43, F-49, F-50 Buchungspilot | siehe Abschnitt „Erweiterung E-8“ | `VenueRepository` | venues, venue_opening_hours, booking_requests |

## Erweiterung E-8 Sportstätten-Buchungspilot (07.12.2026)
Grundlage: Teamentscheidung vom 07.12.2026 (ADR-0011), Konfliktschutz und Rolle (ADR-0012). Stil, Schichten und Datenmodi
bleiben unverändert: neue Kernlogik `src/lib/venues` (rein, ohne I/O), neue Schnittstelle `VenueRepository` im Datenzugriff
mit lokaler Umsetzung (Arbeitsspeicher, ADR-0010) und Supabase-Umsetzung (Tabellen lesen, Schreiben per RPC, ADR-0007).
Die Architektur wird damit erweitert, nicht gebrochen.

Zusätzliche Architekturtreiber für E-8:
| Qualitätsmerkmal | Konkrete Anforderung | Folge |
| --- | --- | --- |
| Korrektheit (NFR-6) | Eine Hallenzeit ist nie zweimal „Bestätigt“, auch bei gleichzeitigen Bestätigungen | Prüfung in Kernlogik + Zeilensperre in `decide_booking_request` + Exclusion-Constraint (ADR-0012) |
| Datenschutz (NFR-7) | Betreiber erhält nur Name und Kontakt der verantwortlichen Person; Gruppen sehen fremde Buchungen nur als „Belegt“ | Anfrage speichert keine Teilnehmenden; `OperatorRequestView` ohne Konto-Kennung; `list_venue_occupancy` liefert nur Zeitspannen |
| Ehrlichkeit (FB-24, FB-25) | „Angefragt“ ist keine Buchung; freie Zeiten sind nicht garantiert | Zustandsautomat mit getrenntem Status, fester Hinweistext in der Kernlogik |
| Verfügbarkeit in der Demo | Ganzer Ablauf ohne Server vorführbar | Demohallen und Demobuchungen im Arbeitsspeicher; Demo-Betreiberin „Nora“ |

### Bausteine (Ergänzung)
```mermaid
flowchart TD
  subgraph UI["Oberfläche"]
    VenuePages["Seiten /hallen/[id] (mit Kartenausschnitt), /meine-anfragen, /betreiber, /betreiber/halle"]
    DiscoverVenues["Entdecken: Bereich „Hallen“ (aufklappbare Liste mit Belegung + Hallen-Marker)"]
    WizardLink["Erstellen-Assistent: „Gebuchte Halle verwenden“"]
    ProfileRole["Profil: Rolle „Betreiber“"]
  end
  subgraph CORE["Kernlogik src/lib/venues (rein)"]
    VModel["venue-model, venue-error"]
    VValid["venue-validation, booking-validation"]
    VPrice["booking-price"]
    VState["booking-status (Zustandsübergänge)"]
    VConflict["booking-conflict"]
    VCal["occupancy-calendar, occupancy-grid, berlin-clock"]
    VLink["booking-link (Treffen ↔ Buchung)"]
    VOperator["operator-view (NFR-7)"]
    VDemo["demo-venues"]
  end
  subgraph DATA["Datenzugriff src/lib/data"]
    VPort["VenueRepository (Schnittstelle)"]
    VLocal["LocalVenueRepository"]
    VRemote["SupabaseVenueRepository + venue-row-mapping"]
    ELocal["LocalEventRepository (prüft Kopplung)"]
  end
  VenuePages & DiscoverVenues & WizardLink & ProfileRole --> VPort
  VenuePages --> VPrice & VCal & VState
  WizardLink --> VLink
  VLocal -.implementiert.-> VPort
  VRemote -.implementiert.-> VPort
  VLocal --> VValid & VState & VConflict & VDemo & VOperator
  ELocal --> VLink
  ELocal -->|findBooking| VLocal
  VRemote --> VValid & VOperator
  VRemote -->|K2 RPC| Supa[("Supabase")]
  VState --> VConflict
  VValid & VPrice & VState & VCal & VLink --> VModel
```
`src/lib/venues` darf `src/lib/events` (Sportarten, Berliner Kalendertag, Terminformat) nutzen. Die Gegenrichtung gibt es an genau einer Stelle: `src/lib/events/failure-message.ts` importiert `VenueError` aus `src/lib/venues/venue-error.ts`, damit `describeActionFailure` auch Hallenfehler wörtlich anzeigt (F-22, F-43). Sonst nutzt `src/lib/events` nichts aus `src/lib/venues`. Der lokale
Treffen-Speicher fragt Buchungen über eine übergebene Funktion `findBooking` ab (lose Kopplung, keine gegenseitige Abhängigkeit
der Repositories).

### Schnittstelle VenueRepository (`src/lib/data/venue-repository.ts`)
Alle Methoden asynchron. Fachfehler: `VenueError` mit deutscher Meldung (optional `field`); technische Fehler: `Error`.

| Funktion (Signatur) | Vorbedingung | Nachbedingung | Fehlerfälle (SQL-Code → Meldung) |
| --- | --- | --- | --- |
| `listVenues(): Promise<Venue[]>` | – | alle Hallen, nach Name | Netzfehler → `Error` |
| `getVenue(venueId): Promise<Venue \| null>` | – | Halle oder `null` | Netzfehler |
| `listOwnVenues(): Promise<Venue[]>` | – | Hallen mit `operatorId` = aktuelle Person; Gäste: leer | Netzfehler |
| `isOperator(): Promise<boolean>` | – | Rolle gelesen (Gäste: `false`) | Netzfehler |
| `setDemoOperatorRole?(enabled): Promise<void>` (optional, nur `LocalVenueRepository`) | angemeldet, nur Demo-Modus | Demo-Umschalter „Demo: als Betreiber ansehen“; im Supabase-Modus fehlt die Methode, die Rolle vergibt das Team per SQL (F-42 AK4) | `AUTH_REQUIRED` → „Bitte zuerst anmelden.“ |
| `saveVenue(input: VenueInput, venueId?): Promise<Venue>` | angemeldet, Rolle Betreiber; beim Bearbeiten Eigentümer | Halle angelegt bzw. geändert, Zeitfenster ersetzt | `NOT_OPERATOR_ROLE` → „Kein Zugriff: Nur Konten mit Betreiberrolle dürfen Hallen anbieten. Die Rolle vergibt das Projektteam.“; `NOT_VENUE_OPERATOR` → „Nur der Betreiber dieser Halle darf sie bearbeiten.“; `VENUE_NOT_FOUND`; `INVALID_INPUT` (detail = Constraint) → Feldmeldung aus `venue-validation` |
| `requestBooking(input: BookingRequestInput): Promise<BookingRequest>` | angemeldet; `validateBookingInput` erfüllt | neue Anfrage `requested`, Richtpreis serverseitig berechnet | `RULES_NOT_ACCEPTED`, `SPORT_NOT_OFFERED`, `START_IN_PAST`, `OUTSIDE_OPENING_HOURS`, `INVALID_INPUT` → Meldungen aus `booking-validation` |
| `listMyRequests(): Promise<BookingRequest[]>` | – | eigene Anfragen, nach Beginn; Gäste: leer | Netzfehler |
| `listOperatorRequests(): Promise<OperatorRequestView[]>` | – | Anfragen zu eigenen Hallen, ohne Konto-Kennung (NFR-7) | Netzfehler |
| `decideRequest(requestId, decision: 'confirm' \| 'decline'): Promise<OperatorRequestView>` | Betreiber der Halle | `confirmed` bzw. `declined` | `NOT_VENUE_OPERATOR` → „Nur der Betreiber dieser Halle darf Anfragen bestätigen oder ablehnen.“; `REQUEST_DECIDED` → „Diese Anfrage wurde bereits entschieden.“; `BOOKING_CONFLICT` → „In dieser Zeit ist die Halle bereits bestätigt vergeben.“; `BOOKING_STARTED` → „Der Termin hat bereits begonnen.“; `REQUEST_NOT_FOUND` |
| `cancelRequest(requestId): Promise<BookingRequest>` | anfragende Person, vor Beginn | `cancelled`; verknüpfte Treffen verlieren „Halle gebucht“ | `NOT_REQUESTER` → „Nur die anfragende Person darf die Anfrage stornieren.“; `REQUEST_CLOSED` → „Diese Anfrage ist bereits abgeschlossen.“; `BOOKING_STARTED` |
| `listOccupancy(venueId, fromIso, toIso): Promise<OccupancyBlock[]>` | – | Betreiber der Halle: angefragt + bestätigt mit Kurzangabe; alle anderen: nur bestätigte Zeitspannen ohne Personendaten | Netzfehler |

`EventRepository.createEvent` akzeptiert zusätzlich `EventInput.bookingId` (optional, F-50). Fehler: `BOOKING_NOT_FOUND`,
`BOOKING_NOT_OWN`, `BOOKING_NOT_CONFIRMED`, `EVENT_OUTSIDE_BOOKING` → Meldungen aus `booking-link` (Feld `startsAt`).

### Supabase-RPC (Migration `supabase/migrations/0003_venue_booking_pilot.sql`, `save_venue` ersetzt durch `0004_venue_equipment.sql`, `request_booking` ersetzt durch `0005_booking_without_sport.sql`)
Wie bisher `security definer`, `set search_path = ''`, Identität nur aus `auth.uid()`, `EXECUTE` nur für `authenticated`
(Ausnahme `list_venue_occupancy`: auch `anon`, liefert nur Zeitspannen).

| Funktion | Rückgabe | Fehlercodes |
| --- | --- | --- |
| `save_venue(p_venue_id uuid, p_name, p_address, p_latitude, p_longitude, p_sports text[], p_equipment text[], p_capacity, p_price_per_hour_cents, p_cancellation_terms, p_house_rules, p_opening_hours jsonb)` | `venues`-Zeile | `NOT_OPERATOR_ROLE`, `VENUE_NOT_FOUND`, `NOT_VENUE_OPERATOR`, `INVALID_INPUT` |
| `request_booking(p_venue_id, p_starts_at, p_ends_at, p_group_size, p_rules_accepted boolean, p_sport text default null)` – Name aus `profiles.display_name`, Kontakt aus der E-Mail des Kontos (seit 0005) | `booking_requests`-Zeile | `VENUE_NOT_FOUND`, `RULES_NOT_ACCEPTED`, `SPORT_NOT_OFFERED` (nur mit Sportart), `START_IN_PAST`, `OUTSIDE_OPENING_HOURS`, `INVALID_INPUT`, `CONTACT_MISSING` |
| `decide_booking_request(p_request_id uuid, p_decision text)` | `booking_requests`-Zeile | `REQUEST_NOT_FOUND`, `NOT_VENUE_OPERATOR`, `REQUEST_DECIDED`, `BOOKING_STARTED`, `BOOKING_CONFLICT`, `INVALID_INPUT` |
| `cancel_booking_request(p_request_id uuid)` | `booking_requests`-Zeile | `REQUEST_NOT_FOUND`, `NOT_REQUESTER`, `REQUEST_CLOSED`, `BOOKING_STARTED` |
| `list_venue_occupancy(p_venue_id uuid, p_from timestamptz, p_to timestamptz)` | `table(starts_at, ends_at)` nur bestätigt | `INVALID_INPUT` (Zeitraum > 31 Tage) |
| `create_event(…, p_booking_id uuid default null)` | `events`-Zeile | zusätzlich `BOOKING_NOT_FOUND`, `BOOKING_NOT_OWN`, `BOOKING_NOT_CONFIRMED`, `EVENT_OUTSIDE_BOOKING` |

### Ablauf: Anfrage → Bestätigung
Sequenzdiagramm, weil der Ablauf über zwei Personen, Browser und Datenbank geht und die Sperre die Reihenfolge bestimmt.
```mermaid
sequenceDiagram
  actor G as Gruppenverantwortliche
  actor B as Betreiberin
  participant UI as Hallen-Seite / Betreiberbereich
  participant K as Kernlogik venues
  participant R as VenueRepository
  participant DB as Postgres (RPC, RLS)
  G->>UI: Halle öffnen, Belegung der nächsten 7 Tage
  UI->>R: listOccupancy(venueId, von, bis)
  R->>DB: rpc list_venue_occupancy
  DB-->>R: nur bestätigte Zeitspannen
  UI->>K: buildOccupancyDays(perspective public)
  UI-->>G: Frei/Belegt + „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“
  G->>UI: Datum, Zeit, Sportart, Personen, Name, Kontakt, Häkchen Regeln
  UI->>K: calculateGuidePriceCents, describeGuidePrice
  UI-->>G: „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“
  G->>UI: Anfrage senden
  UI->>K: findBookingInputError(input, venue, now)
  UI->>R: requestBooking(input)
  R->>DB: rpc request_booking (prüft Regeln, Öffnungszeit, berechnet Richtpreis)
  DB-->>R: Zeile status=requested
  R-->>UI: BookingRequest
  UI-->>G: Meine Anfragen: „Angefragt – noch keine verbindliche Buchung“
  B->>UI: Betreiberbereich öffnen
  UI->>R: listOperatorRequests()
  R->>DB: select booking_requests (RLS: eigene Hallen)
  R->>K: toOperatorRequestView (ohne Konto-Kennung, NFR-7)
  B->>UI: Bestätigen
  UI->>R: decideRequest(id, confirm)
  R->>DB: rpc decide_booking_request
  DB->>DB: select venues for update (serialisiert Bestätigungen)
  alt keine überlappende bestätigte Buchung
    DB->>DB: update status=confirmed (Exclusion-Constraint prüft)
    DB-->>R: Zeile confirmed
    UI-->>B: „Bestätigt – verbindlich gebucht“
  else Überlappung
    DB-->>R: BOOKING_CONFLICT
    R-->>UI: VenueError „In dieser Zeit ist die Halle bereits bestätigt vergeben.“
  end
```

### Zustände einer Hallenanfrage
Zustandsdiagramm, weil eine Anfrage einen gespeicherten Status mit klaren, rollenabhängigen Übergängen hat.
```mermaid
stateDiagram-v2
  [*] --> Angefragt: request_booking (Häkchen Regeln, Öffnungszeit)
  Angefragt --> Bestaetigt: Betreiber bestätigt, vor Beginn, keine Überlappung mit Bestätigt
  Angefragt --> Abgelehnt: Betreiber lehnt ab
  Angefragt --> Storniert: anfragende Person storniert
  Bestaetigt --> Storniert: anfragende Person storniert vor Beginn
  Abgelehnt --> [*]
  Storniert --> [*]
  Bestaetigt --> [*]: Termin vorbei
  note right of Bestaetigt
    höchstens eine Bestätigung je Halle und Zeit (NFR-6)
    Treffen kann daran gekoppelt werden (F-50)
  end note
```
Gespeichert: `requested`, `confirmed`, `declined`, `cancelled`. Anzeige: „Angefragt – noch keine verbindliche Buchung“,
„Bestätigt – verbindlich gebucht“, „Abgelehnt“, „Storniert“ (Texte nur in `booking-status.ts`).

### Detailentwurf (Klassendiagramm-Erweiterung)
```mermaid
classDiagram
  class VenueInput {
    <<type>>
    +name, address, latitude, longitude
    +sports: Sport[]
    +capacity: number
    +pricePerHourCents: number
    +cancellationTerms, houseRules
    +equipment string[]
    +openingHours: OpeningSlot[]
  }
  class Venue {
    <<type>>
    +id, operatorId, operatorName
    +isDemo, isViewerOperator: boolean
  }
  class OpeningSlot {
    <<type>>
    +weekday: 1..7
    +opensAt: HH:MM
    +closesAt: HH:MM
  }
  class BookingRequestInput {
    <<type>>
    +venueId, sport, startsAt, endsAt
    +groupSize, responsibleName, contact
    +rulesAccepted: boolean
  }
  class BookingRequest {
    <<type>>
    +id, venueName, requesterId
    +guidePriceCents: number
    +status: BookingStatus
  }
  class OperatorRequestView {
    <<type>>
    BookingRequest ohne requesterId
  }
  class OccupancyBlock {
    <<type>>
    +startsAt, endsAt
    +status: requested or confirmed
    +detail?: string
  }
  class VenueError {
    +message: string
    +field?: string
  }
  class VenueRepository {
    <<interface>>
    +listVenues() Promise~Venue[]~
    +getVenue(id) Promise~Venue or null~
    +listOwnVenues() Promise~Venue[]~
    +isOperator() Promise~boolean~
    +setDemoOperatorRole(enabled)? Promise~void~
    +saveVenue(input, venueId?) Promise~Venue~
    +requestBooking(input) Promise~BookingRequest~
    +listMyRequests() Promise~BookingRequest[]~
    +listOperatorRequests() Promise~OperatorRequestView[]~
    +decideRequest(id, decision) Promise~OperatorRequestView~
    +cancelRequest(id) Promise~BookingRequest~
    +listOccupancy(venueId, from, to) Promise~OccupancyBlock[]~
  }
  class LocalVenueRepository {
    -storage: Arbeitsspeicher
    -persistent: localStorage (Rollen)
    +findBooking(id) BookingRequest or undefined
  }
  class SupabaseVenueRepository {
    -client: SupabaseClient
  }
  class BookingValidation {
    <<module>>
    +findBookingInputError(input, venue, now) VenueError or null
    +validateBookingInput(input, venue, now) void
  }
  class VenueValidation {
    <<module>>
    +findVenueInputError(input) VenueError or null
    +validateVenueInput(input) void
  }
  class BookingStatusModule {
    <<module booking-status>>
    +describeBookingStatus(status) string
    +confirmBooking(request, venue, bookings, actorId, now) BookingRequest
    +declineBooking(request, venue, actorId) BookingRequest
    +cancelBooking(request, actorId, now) BookingRequest
  }
  class BookingConflict {
    <<module>>
    +doTimesOverlap(a, b) boolean
    +findConfirmedConflict(candidate, bookings) BookingRequest or undefined
  }
  class BookingPrice {
    <<module>>
    +calculateGuidePriceCents(pricePerHour, startsAt, endsAt) number
    +describeGuidePrice(cents) string
  }
  class OccupancyCalendar {
    <<module>>
    +buildOccupancyDays(venue, blocks, startDay, perspective) OccupancyDay[]
  }
  class OccupancyGrid {
    <<module>>
    +buildOccupancyGrid(days) OccupancyGrid
    +describeGridCell(shortWeekday, hour, halves) string
    +listOperatorEntries(blocks, startDay, dayCount) string[]
  }
  OccupancyGrid ..> OccupancyCalendar
  class BookingLink {
    <<module>>
    +selectLinkableBookings(bookings, now) BookingRequest[]
    +buildEventLocationFromBooking(booking, venue) EventLocation
    +findBookingLinkError(times, booking, userId) string or null
  }
  class OperatorView {
    <<module>>
    +toOperatorRequestView(request) OperatorRequestView
  }
  Venue --|> VenueInput
  VenueInput *-- OpeningSlot
  BookingRequest --|> BookingRequestInput
  VenueRepository <|.. LocalVenueRepository
  VenueRepository <|.. SupabaseVenueRepository
  LocalVenueRepository ..> BookingValidation
  LocalVenueRepository ..> BookingStatusModule
  LocalVenueRepository ..> VenueValidation
  LocalVenueRepository ..> OperatorView
  SupabaseVenueRepository ..> BookingValidation
  SupabaseVenueRepository ..> OperatorView
  BookingStatusModule ..> BookingConflict
  BookingValidation ..> VenueError
  BookingStatusModule ..> VenueError
  OccupancyCalendar ..> OccupancyBlock
  LocalEventRepository ..> BookingLink
```

### Datenmodell (ER-Erweiterung)
```mermaid
erDiagram
  PROFILES ||--o{ VENUES : "betreibt (operator_id, optional bei Testdaten)"
  VENUES ||--|{ VENUE_OPENING_HOURS : "hat Zeitfenster"
  VENUES ||--o{ BOOKING_REQUESTS : "erhält"
  PROFILES ||--o{ BOOKING_REQUESTS : "fragt an (requester_id)"
  BOOKING_REQUESTS |o--o{ EVENTS : "gekoppelt (events.booking_id)"
  PROFILES {
    boolean is_operator "neu, nur per RPC"
  }
  VENUES {
    uuid id PK
    uuid operator_id FK "null nur bei is_demo"
    text operator_name "nur Testdaten"
    boolean is_demo
    text name
    text address
    float8 latitude
    float8 longitude
    text_array sports
    smallint capacity
    int price_per_hour_cents
    text cancellation_terms
    text house_rules
    text_array equipment
  }
  VENUE_OPENING_HOURS {
    uuid venue_id PK "FK venues"
    smallint weekday PK "1 = Montag"
    time opens_at PK
    time closes_at
  }
  BOOKING_REQUESTS {
    uuid id PK
    uuid venue_id FK
    uuid requester_id FK
    text sport
    timestamptz starts_at
    timestamptz ends_at
    smallint group_size
    text responsible_name
    text contact
    int guide_price_cents
    timestamptz rules_accepted_at
    text status
    timestamptz decided_at
    timestamptz cancelled_at
  }
  EVENTS {
    uuid booking_id FK "neu, optional"
  }
```

| Entität | Feld | Typ | Regel |
| --- | --- | --- | --- |
| profiles | is_operator | boolean | Standard `false`; nur das Projektteam setzt ihn per SQL, keine RPC (F-42 AK4) |
| venues | operator_id | uuid | FK `profiles`, `on delete cascade`; NULL nur bei `is_demo` mit `operator_name` |
| venues | name / address | text | 3–80 / 5–200 Zeichen (getrimmt) |
| venues | sports | text[] | 1–6 Einträge aus der Sportartenliste (wie `event-model.ts`) |
| venues | capacity | smallint | 2–200 Personen |
| venues | price_per_hour_cents | int | 0–50000 (Richtpreis je Stunde, 0 = kostenlos) |
| venues | cancellation_terms / house_rules | text | 10–500 Zeichen / ≤ 500 Zeichen |
| venues | equipment (Migration 0004) | text[] | höchstens 20 Punkte, je 2–40 Zeichen nach Trimmen, keine Doppelten ohne Rücksicht auf Groß-/Kleinschreibung (`venues_equipment_valid`, `private.is_valid_equipment`); Standard leer |
| venue_opening_hours | weekday, opens_at, closes_at | smallint, time, time | 1–7 (ISO, Montag = 1); `closes_at > opens_at`; keine Überschneidung am selben Tag (geprüft in `save_venue`); mindestens ein Zeitfenster je Halle |
| booking_requests | starts_at / ends_at | timestamptz | Ende nach Beginn; Beginn in der Zukunft und innerhalb eines Zeitfensters (Berliner Zeit, gleicher Tag; in `request_booking`) |
| booking_requests | group_size | smallint | 1–200 und ≤ Kapazität der Halle (in `request_booking`) |
| booking_requests | responsible_name / contact | text | 2–60 / 5–120 Zeichen; einzige Personendaten der Anfrage (NFR-7) |
| booking_requests | guide_price_cents | int | ≥ 0; serverseitig = Richtpreis × Dauer, kaufmännisch gerundet |
| booking_requests | status | text | `requested`, `confirmed`, `declined`, `cancelled` |
| booking_requests | (Tabelle) | – | Exclusion-Constraint `booking_requests_no_double_confirmation` (ADR-0012) |
| events | booking_id | uuid | FK `booking_requests`, `on delete set null`; beim Stornieren der Buchung auf NULL gesetzt |

### Sicherheitskonzept (Ergänzung)
| Tabelle | anon | authenticated | Policy / Begründung |
| --- | --- | --- | --- |
| venues | SELECT | SELECT | `venues_select_all`: Hallen sind öffentlich auffindbar. Schreiben nur per `save_venue` |
| venue_opening_hours | SELECT | SELECT | `venue_opening_hours_select_all` |
| booking_requests | – | SELECT eigene bzw. zu eigenen Hallen | `booking_requests_select_involved`: `requester_id = auth.uid()` oder Halle gehört `auth.uid()`. Fremde sehen nur Zeitspannen über `list_venue_occupancy` |
| profiles | wie bisher | wie bisher | `is_operator` nur per RPC (kein Spaltenrecht) |

Demo-Identitäten bleiben lokal: Die Demo-Betreiberin „Nora“ und Demobuchungen gibt es nur im Demo-Modus. Seed-Hallen
haben kein Konto (`operator_id` NULL, `is_demo`), Anfragen an sie bleiben im Supabase-Modus „Angefragt“, bis der Mensch
einer Testhalle ein Betreiberkonto zuordnet (Anleitung im Seed-Kommentar).

### Anforderung → Realisierung (E-8)
| Story | Bausteine | Schnittstellen | Daten |
| --- | --- | --- | --- |
| F-33 Hallenanfrage (Fassung 2 vom 08.12.2026: ohne Sportart, Person aus dem Konto) | Hallen-Seite, Meine Anfragen, `booking-validation`, `booking-status`, `operator-view`, `responsible-person` | `requestBooking` → `request_booking`, `listMyRequests` | booking_requests |
| F-34 Preis und Storno vorab | Hallen-Seite (Anfrageformular), `booking-price` | `calculateGuidePriceCents`, `describeGuidePrice` | venues.price_per_hour_cents, booking_requests.guide_price_cents, rules_accepted_at |
| F-35 Betreiberentscheidung | Betreiberbereich, `booking-status`, `booking-conflict` | `decideRequest` → `decide_booking_request`, `cancelRequest` → `cancel_booking_request` | booking_requests.status, Exclusion-Constraint |
| F-42/F-43 Halle anbieten und pflegen | Profil (Rolle), Betreiberbereich, Hallenformular mit Ausstattung (`equipment-choice`, Fassung 2 vom 08.12.2026), Hallenseite „Ausstattung“, Entdecken „Hallen“, `venue-validation` | `isOperator`, `saveVenue` → `save_venue(p_equipment)`, `listVenues` | profiles.is_operator, venues (equipment), venue_opening_hours |
| F-39 Hallenseite kompakt (Fassung 2 vom 08.12.2026, keine Schemaänderung) | Hallen-Seite mit Seitenspalte: „Auf einen Blick“ (Ausstattung, Hallenregeln), `venue-location-map` (Bereich „Lage der Halle“, wählt Karte oder Ersatzfläche über `useCanRenderMap`), `venue-location-canvas` (MapLibre nur im Browser, `interactive: false`), `venue-location-pin` (Nadel über `MarkerPillFace`), `PageFrame` mit Option `wide`, `venue-presentation`; `createThemedMap` mit Option `attribution` | `listHouseRules`, `VenueLocationMap({ venue })`, `PageFrame({ wide })` | venues (nur lesen) |
| F-37 Hallen aufklappen (07.12.2026) | Entdecken: `venue-result-list` (Zeilen mit `aria-expanded`), `venue-list-expansion` (`toggleVenueRow`), Kalender aus F-49 in der Zeile | `listVenues`, `listOccupancy` | venues, booking_requests |
| F-49 Belegungskalender (Fassung 2: Raster Tage × Stunden, 07.12.2026) | Hallen-Seite und aufklappbare Zeile in Entdecken, `occupancy-calendar` (Tage und Abschnitte), `occupancy-grid` (Raster, Zellbeschriftung, Anfragenliste der Betreiberin), `berlin-clock` | `listOccupancy` → `list_venue_occupancy` / RLS | booking_requests |
| F-50 Treffen mit Halle | Erstellen-Assistent, Detail („Halle gebucht“), `booking-link` | `createEvent({ bookingId })` → `create_event(p_booking_id)` | events.booking_id |

### Risiken und offene Punkte (E-8)
- **Annahmebasis:** kein realer Betreiber (FB-28), SIM-05 ist KI-Simulation; Prüfung in P6/P7 (ADR-0011).
- **Migration `0003` nicht angewendet** und nicht gegen eine echte Datenbank getestet; der Orchestrator wendet sie an.
  `eventRowColumns` liest danach `booking_id`: **Die Migration muss vor dem Deployment des Codes angewendet werden**, sonst
  scheitert das Laden der Treffen im Supabase-Modus.
- `btree_gist` muss im Projekt aktivierbar sein.
- Öffnungszeiten nur als Wochenmuster, keine Feiertage/Ausnahmen; Buchungen über Mitternacht nicht möglich.
- Keine Benachrichtigung (E-Mail/In-App) bei Entscheidung; Personen sehen den Status beim Öffnen von „Meine Anfragen“.

## Betrieb
- Hosting: Vercel, Produktion https://sportmate-gamma.vercel.app (Supabase-Modus).
- Daten: Supabase-Projekt des Teams (Region EU, Projekt-URL offen). Schema per Migration, Demodaten per
  `supabase/seed.sql` (vor jeder Präsentation erneut ausführen). Anleitung: `supabase/README.md`.
- Auslieferung: Vercel baut bei Merge auf `main` (Einrichtung offen); Preview je Pull Request möglich.
- Ohne `NEXT_PUBLIC_SUPABASE_URL`/`_ANON_KEY` läuft jede Bereitstellung im lokalen Demo-Modus.
- Ortssuche (F-52): im Supabase-Modus an (Nominatim), im Demo-Modus feste Beispielliste. `NEXT_PUBLIC_PLACE_SEARCH=off` schaltet sie
  in beiden Modi ab (Groß-/Kleinschreibung und Rand-Leerzeichen egal); die Einstellung wirkt erst nach neuem Build. Eintrag in `.env.example`
  fehlt noch und ist Sache eines Menschen (Agenten schreiben keine `.env`-Dateien).

## Risiken und offene Punkte
- **Freigaben des Menschen:** Abhängigkeitsrichtung (ADR-0003); Migration und Seed (Rechte/Schema) lesen.
- **SQL angewendet und getestet:** Migrationen `0001` und `0002` laufen auf der Supabase-DB; Integrationslauf mit echter DB
  285/285 (23.11.2026). Menschliches Review der Migrationen steht weiter aus. Kopfkommentar in `0001` nennt noch „nicht
  ausgeführt“ (REV-09).
- **Paralleltest fehlt:** Überbuchungsschutz ist durch Entwurf, Review und sequenziellen Vollstand (Integrationstest) belegt, nicht durch einen automatischen Paralleltest.
- **Ungeprüfte Zeilentypen:** `data as unknown as EventRow` ohne Laufzeitprüfung (REV-13); `organizer_id` für `anon` lesbar (REV-10, Entscheidung offen).
- **Doppelte Regeln TS/SQL:** Abweichungen möglich; Kostenobergrenze angeglichen (Migration `0002`, REV-08), Höchstdauer 12 h jetzt auch in der Kernlogik (BUG-04).
- **Koordinaten der Demotreffen** nicht nachgemessen; vor Demo prüfen (lokal und Seed gleich halten).
- **OpenFreeMap** ohne Verfügbarkeitszusage; Fallback ist Pflicht. Datenschutzhinweis zu Kacheln offen.
- **Nominatim (F-52)** ohne Verfügbarkeitszusage, Zugang kann entzogen werden; die Grenze 1 Anfrage pro Sekunde gilt für die ganze App, die Drossel im Browser schützt nur je Person (SEC-08). Fällt der Dienst aus, bleibt Erstellen mit Karte von Hand möglich (AK6). Datenschutzerklärung (F-45) nennt den Dienst noch nicht (SEC-01).
- **Supabase kostenloser Tarif:** Pausieren inaktiver Projekte möglich (Grenzen bei Einrichtung prüfen).
- **Passwortlänge** (8 vs. 12) und E-Mail-Bestätigung für echten Betrieb offen.
- **Vision und Qualitätsziele** noch Vorlage; Treiber oben sind Annahmen.
- Zurückgestellt (Stories offen): Treffen bearbeiten, Hinweise/Benachrichtigungen, Umkreissuche/GPS,
  Profile mit Sportarten, Bewertungen. Buchungspilot seit 07.12.2026 in Arbeit (Abschnitt „Erweiterung E-8“).
