# Architektur

Wird vom architect erstellt und bei jedem Epic geprüft. Vom Menschen freigegeben.
Status: Entwurf vom 23.11.2026 (architect), Erweiterung E-8 vom 07.12.2026, Stripe-Demo vom 09.12.2026 (seit 14.12.2026 in `develop`), Abgleich mit dem Code am 26.12.2026 · Entscheidungen 0001–0015 angenommen (`docs/decisions/README.md`)

> **Besondere Vorsicht:** Abschnitte "Datenmodell", "Sicherheitskonzept" und die Dateien
> `supabase/migrations/0001_initial_schema.sql`, `0003_venue_booking_pilot.sql`, `0004_venue_equipment.sql`, `0005_booking_without_sport.sql`, `0006_no_overlapping_participation.sql`, `0007_custom_sport.sql`, `0008_venue_images.sql`, `0009_profile_details.sql`, `0010_block_and_report.sql` und `supabase/seed.sql` betreffen Rechte und Schema.
> Ein Mensch liest sie vor der Freigabe selbst.
>
> **Besondere Vorsicht: Zahlungen.** Der Abschnitt „Erweiterung Stripe-Demo“ (ADR-0015) bringt Server-Routen unter
> `src/app/api/stripe/`, den geheimen Schlüssel `STRIPE_SECRET_KEY` und Zahlungsdaten im `localStorage`. Routen,
> Schlüsselbehandlung und `src/lib/payments` liest ein Mensch selbst. Die Stripe-Demo widerspricht dem Nicht-Ziel „Bezahlung“
> der Vision. Sie ist seit dem 14.12.2026 gemergt, bleibt aber auf den Demo-Modus und Stripe-Testschlüssel begrenzt.

## Änderungen
| Datum | Epic | Was hat sich geändert |
| --- | --- | --- |
| 2026-12-26 | Abgleich mit dem Code (A-08) | Ordnerstruktur, Bausteine und Tabelle Anforderung → Realisierung an den Stand von `develop` angeglichen. Neuer Abschnitt „Erweiterung Profil, Melden und Hallenbilder“ (F-03, F-61, F-63; Migrationen `0008` bis `0010`). Stripe-Demo als gemergt geführt (Pull Request #66). Migrationen `0001` bis `0010` als live angewendet vermerkt. Datenschutzerklärung und Passwortlänge (8 Zeichen, Teamentscheidung) nachgetragen. Keine neue Entscheidung. |
| 2026-12-09 | Stripe-Demo F-64 bis F-67, F-70, F-71 (architect, ADR-0015; nur Branch `stripe`, abgetrennte Demo) | Neuer Abschnitt „Erweiterung Stripe-Demo“. Neue Kernlogik `src/lib/payments` (rein, ohne Stripe-Paket). Neue Schnittstellen `PaymentRepository` (nur lokale Umsetzung, `localStorage`) und `CheckoutGateway` (nur Server, Umsetzung mit Paket `stripe`, Fake für Tests), im Browser `CheckoutClient`. Erstmals Server-Routen `src/app/api/stripe/{status,checkout,session}` und Rückkehrseite `/zahlung/rueckkehr`. Neuer externer Dienst Stripe (Konnektor K6). Schnittstellenänderungen: `ParticipantEntry.userId` (F-66), `VenueRepository.decideRequest(…, finalPriceCents?)` und `BookingRequest.finalPriceCents` (F-71), optionaler Zahlungsstand in `OperatorRequestView` (F-70). Kein Datenbankschema, keine Migration. Abweichung von ADR-0007, ADR-0010 und „Vercel ohne Fachlogik“, begrenzt auf Zahlungen. |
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
Die Qualitätsziele stützen sich auf die Ziele und Messgrößen in `docs/vision.md` (Entwurf vom 23.11.2026, Freigabe offen),
auf `docs/design.md` und auf die Vorarbeit aus Präsentation 3.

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
- Recht: DSGVO – Datensparsamkeit, keine Standortspeicherung, Datenschutzerklärung nennt externe Dienste wie die Kartenkacheln (F-45).
- Keine Secrets im Code, kein `service_role`-Schlüssel in der App. Der Stripe-Testschlüssel der Stripe-Demo steht nur in einer
  Server-Umgebungsvariable (ADR-0015).
- Alle Texte deutsch; Gestaltung verbindlich nach `docs/design.md`.

## Stil
**Modularer Monolith** (eine Next.js-Anwendung) mit **Schichten innerhalb des Browsers** und einem
verwalteten Backend (Supabase) als zweitem Laufzeitknoten. Innerhalb der App: Oberfläche → Kernlogik,
Oberfläche → Datenzugriff (Schnittstelle), Datenzugriff → Kernlogik; die Kernlogik hängt von nichts ab
(Präzisierung der CLAUDE.md-Regel, angenommen am 26.12.2026: ADR-0003).

Verworfene Alternativen: getrenntes REST-Backend oder Microservices (zu viel Betrieb für eng gekoppelte
Abläufe, ADR-0001); eigene Route-Handler-Schicht zwischen Browser und Supabase (kein Sicherheitsgewinn
gegenüber RLS, ADR-0007). Einzige Ausnahme sind drei Server-Routen für die Stripe-Demo: Der geheime
Zahlungsschlüssel darf nicht in den Browser (ADR-0015, Abschnitt „Erweiterung Stripe-Demo“). Quellen: Martin Fowler, "MonolithFirst" (2015); Repository-Muster nach
Martin Fowler, "Patterns of Enterprise Application Architecture" (2002).

## Bausteine
```mermaid
flowchart TD
  subgraph UI["Oberfläche (src/app, src/components, src/hooks)"]
    Pages["Seiten / Routen<br/>Startseite, Entdecken, Treffen-Detail, Meine Treffen, Erstellen, Profil, Anmelden,<br/>Halle, Meine Anfragen, Betreiberbereich, Impressum, Datenschutz"]
    MapStage["Kartenbühne<br/>components/map (MapLibre, Offline-Karte, Marker-/Gruppen-Pillen)"]
    Sheet["Bottom Sheet + Trefferliste + Detail<br/>components/sheet, discover, event"]
    Form["Erstellen-Assistent<br/>components/create-event"]
    Nav["Tab-Leiste / Seitenleiste<br/>components/navigation"]
    Hooks["Hooks<br/>use-event-list, use-event-detail, use-participation, use-dialog-focus"]
    Services["app-services<br/>stellt DataServices bereit"]
    PayUI["Bezahlen (Demo)<br/>components/payments, Seite zahlung/rueckkehr"]
    Routes["Server-Routen<br/>src/app/api/stripe (ADR-0015)"]
  end
  subgraph CORE["Kernlogik (src/lib, ohne data und geocoding) – rein, ohne I/O"]
    Model["event-model, stored-event<br/>Typen, Wertelisten"]
    Validation["event-validation<br/>inkl. Höchstdauer 12 h"]
    Search["event-search<br/>Filter, Kalenderfenster"]
    Participation["participation<br/>Teilnahmeregeln"]
    Presentation["event-presentation<br/>Plätze, Zustand, Termin mit Dauer, Heute/Morgen"]
    AuthCore["auth<br/>credential-validation, AuthError"]
    MapLogic["map<br/>map-theme, marker-grouping"]
    UiLogic["ui<br/>sheet-snap, focus-trap"]
    PeopleCore["profile, moderation<br/>Profilregeln, Melden, Sperre ab 3 Meldenden"]
    PayCore["payments<br/>Endpreis, Aufteilung, Anteile, Zahlungsstand"]
  end
  subgraph DATA["Datenzugriff (src/lib/data)"]
    Port["EventRepository<br/>(Schnittstelle)"]
    AuthPort["AuthGateway<br/>(Schnittstelle)"]
    Factory["data-services<br/>Wahl lokal/Supabase"]
    MorePorts["ProfileRepository, ModerationRepository, VenueImageRepository<br/>(Schnittstellen, je lokal und Supabase)"]
    PayPort["PaymentRepository (nur lokal), CheckoutClient (Browser)"]
    Gateway["CheckoutGateway, StripeCheckoutGateway<br/>(nur Server)"]
    Local["LocalEventRepository + LocalAuthGateway<br/>Treffen im Arbeitsspeicher, Konten/Sitzung in localStorage (ADR-0010)"]
    Remote["SupabaseEventRepository + SupabaseAuthGateway<br/>supabase-js, Fehlerübersetzung"]
    PlacePort["PlaceSearch<br/>(Schnittstelle, src/lib/geocoding)"]
    PlaceImpl["NominatimPlaceSearch + DemoPlaceSearch + abgeschaltete Suche<br/>Drossel 1/s, Zwischenspeicher, Zeitgrenze 8 s (F-52, ADR-0014)"]
  end
  Supa[("Supabase<br/>Auth + Postgres/RLS + RPC")]
  Tiles["OpenFreeMap<br/>Vektorkacheln + Stil"]
  StripeApi["Stripe<br/>Checkout im Testmodus"]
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
  Factory --> MorePorts & PayPort
  MorePorts --> PeopleCore
  MorePorts -->|K2 HTTPS| Supa
  Pages --> PayUI
  PayUI -->|K1 Methodenaufruf| Services
  PayUI --> PayCore
  PayPort --> PayCore
  PayPort -->|HTTPS, eigene Routen| Routes
  Routes --> PayCore & Gateway
  Gateway -->|K6 HTTPS, geheimer Testschlüssel| StripeApi
```

Konnektoren: **K1** TypeScript-Aufruf über die Schnittstelle (asynchron, Promise); **K2** HTTPS zur
Supabase Data API (PostgREST: Tabellenlesen, `rpc()`), Nutzer-JWT im Header; **K3** HTTPS zu Supabase Auth
(E-Mail/Passwort, Sitzung im Browser); **K4** HTTPS zu OpenFreeMap (Stil-JSON, Vektorkacheln, Schriften); **K5** HTTPS zum öffentlichen
Nominatim-Dienst der OpenStreetMap Foundation (GET `/search`, JSON; nur PLZ, Ort, Straße; höchstens 1 Anfrage pro Sekunde je Browser,
nur auf Knopfdruck, ADR-0014); **K6** HTTPS vom Vercel-Server zur Stripe-API (nur Testmodus, nur Stripe-Demo, ADR-0015; Bausteine im
Abschnitt „Erweiterung Stripe-Demo“).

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
| `ProfileRepository`, `src/lib/profile` (F-03) | Öffentliches Profil lesen, eigenes Profil ändern; Regeln für Name, Kurztext, Gegend, Altersgruppe und bis zu 6 Sportarten | Kernlogik-Typen, `event-model` | Speicherort, Spaltennamen, JSON-Format der Sportarten |
| `ModerationRepository`, `src/lib/moderation` (F-63) | Blockieren, Melden, Blockierliste, eigene Sperre; Sperre ab Meldungen von 3 verschiedenen Personen | Kernlogik-Typen | wer gemeldet hat, Zählung der Meldungen |
| `VenueImageRepository`, `venue-images` (F-61) | Bilder einer Halle listen, hochladen, löschen, Titelbild wählen; höchstens 8 Bilder, je 5 MB, JPEG, PNG oder WebP | `src/lib/venues` | Speicher-Bucket, Dateipfade |
| `src/lib/payments`, `components/payments` (F-64 bis F-83) | Regeln und Ansichten zum Bezahlen im Demo-Modus: Endpreis, Anzahlung, Aufteilung, Anteile, Zahlungsstand | `src/lib/venues`, `src/lib/events` | Rechenweg, Grenzwerte |
| `src/lib/legal`, `components/legal` (F-44, F-45) | Impressum und Datenschutzerklärung mit den genutzten Diensten | nichts | – |
| Supabase (extern) | Konten, Sitzungen, Daten, RLS, atomare Fachoperationen | – | Passwörter, Sperren, Rechte |
| Nominatim (extern, OpenStreetMap Foundation) | Geocoding für die Ortssuche (F-52); öffentlicher Dienst ohne Verfügbarkeitszusage, Nutzungsregeln in ADR-0014 | – | Kartendatenbank |

## Schnittstellen
Was ein Baustein anderen anbietet. Alles andere ist intern.

### EventRepository (`src/lib/data/event-repository.ts`)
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
leere Liste (Supabase: RPC `list_event_participants`, `NOT_PARTICIPANT` → leere Liste). `ParticipantEntry` hat die Felder
`userId`, `displayName` und `isOrganizer`; die Liste kommt in Beitrittsreihenfolge (Demo: Reihenfolge von `members`). `userId`
ist seit F-66 (Stripe-Demo) nötig, damit Anteile einer Person zugeordnet werden; `SupabaseEventRepository` füllt es aus `user_id`
der vorhandenen RPC, ohne Migration. Die Wahl einer Demoperson liegt beim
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
`createUnavailablePlaceSearch` (abgeschaltet). Davor sucht `createPostalCodeFirstPlaceSearch` zuerst nach der PLZ und dann nach dem
Ort (BUG-10). Die Meldung „Ort nicht gefunden – prüfe PLZ und Ort.“ und die Quellenangabe
„Suche: © OpenStreetMap-Mitwirkende“ liegen als Konstanten im Modul. `data-services` bietet `placeSearch` an.

### Profil, Hallenbilder, Melden und Blockieren (`src/lib/data`)
Alle Methoden sind asynchron. Technische Fehler liefern `Error`. Bezahlen steht im Abschnitt „Erweiterung Stripe-Demo“.

Tabelle: Schnittstellen für Profil, Hallenbilder und Melden

| Schnittstelle | Funktion | Wirkung | Regeln und Fehlerfälle |
| --- | --- | --- | --- |
| `ProfileRepository` | `getProfile(userId)` | öffentliches Profil oder `null` | ohne E-Mail (F-03 AK3) |
| `ProfileRepository` | `updateOwnProfile(input)` | ändert nur das eigene Profil | angemeldet; Name 2–40 Zeichen, Kurztext bis 200, Gegend bis 40, höchstens 6 Sportarten; sonst `ProfileError` |
| `VenueImageRepository` | `listImages(venueId)` | Bilder der Halle, Titelbild zuerst | auch für Gäste |
| `VenueImageRepository` | `uploadImage`, `deleteImage`, `setCoverImage` | Bild hinzufügen, löschen, als Titelbild wählen | nur Betreiber der Halle; höchstens 8 Bilder, je 5 MB, JPEG, PNG oder WebP; sonst `VenueError` |
| `ModerationRepository` | `blockUser`, `unblockUser`, `listBlockedUsers` | Person blockieren, freigeben, eigene Liste | angemeldet; blockierte Personen werden aus eigenen kommenden Treffen entfernt |
| `ModerationRepository` | `reportUser(userId, input)` | meldet eine Person einmal mit Grund, Text bis 500 Zeichen | nur nach einem gemeinsamen Treffen; ab 3 verschiedenen Meldenden ist das Konto gesperrt |
| `ModerationRepository` | `isOwnAccountBanned()` | eigene Sperre abfragen | Gäste: `false` |

### Kernlogik (`src/lib/events`, Auswahl)
| Modul | Funktion | Zweck | Fehlerfälle |
| --- | --- | --- | --- |
| event-validation | `findEventInputError(input, now): EventError \| null`, `validateEventInput(input, now): void`, `describeFieldRule(field)` | erstes ungültiges Feld in Formularreihenfolge; Dauer höchstens 12 h | wirft `EventError` (nur `validate…`) |
| event-search | `searchEvents(events, filters, now): SportEvent[]`, `toBerlinDay(moment)`, `buildCalendarWindow(now)` | Filtern/Sortieren, Kalendertag Berlin; Filterwert „Weitere“ passt auf jede Sportart außerhalb der 6 festen (F-51) | `RangeError` bei ungültigem Datum |
| sport-name | `normalizeSport(value): string`, `isFixedSport(value): value is Sport` | entfernt Leerzeichen am Rand und bildet Schreibweisen der festen Sportarten (Groß-/Kleinschreibung egal, „ss“ gleich „ß“) auf die feste Form ab; erkennt feste Sportarten (F-51) | wirft nicht |
| participation | `checkJoinAvailability(event, now, ownEvents?)`, `addParticipant`, `removeParticipant`, `cancelEvent` | Vorabprüfung für Knopf (mit `ownEvents` auch Grund `overlap`, F-53); Regeln im Demo-Modus | `EventError` |
| time-overlap | `findOverlappingEvent(target, ownEvents): Treffen \| null`, `describeOverlap(event): string` | erstes eigenes, nicht abgesagtes Treffen, dessen Zeitraum [Beginn, Ende) sich mit dem Ziel überschneidet; Meldung „Zur selben Zeit bist du schon bei „<Titel>“ dabei.“ (F-53) | wirft nicht |
| event-creation | `createEvent(input, organizer, eventId, now): StoredEvent` | neues Treffen, Organisator nimmt teil | `EventError` |
| event-presentation | `summarizePlaces`, `describeAgeGroup`, `describeEventStatus`, `describeBringAlong`, `formatEventSchedule`, `describeDayLabel`, `countMissingParticipants` | Anzeigetexte („5 von 10 Plätzen frei“, „Alter: offen für alle“, „… 17:00–19:00 Uhr · 2 Std.“, „Heute“) | `RangeError` bei ungültigem Datum (Termin, Tagesangabe) |
| viewer-events, list-order, failure-message | `splitViewerEvents`, `orderEventCards`, `describeActionFailure` | Meine Treffen/Profilzähler, „Ausgebuchte zuletzt“, Fehlertexte nie roh | wirft nicht |
| event-card-details, my-events-overview | `formatCardSchedule`, `describeLevelAndDuration`, `buildPlaceDots`, `describeMyEventBadges`, `findNextEvent`, `describeCountdown`, `pickSuggestedEvents`, `isPastEvent`, `selectTabEvents` (Reiter „Vergangen“, F-56); `formatTimeRange` (event-presentation, F-55) | Karten unter „Meine Treffen“: „Do, 10.12. \| 18:00 Uhr“, „Anfänger · 90 min“, Platzkreise „3/8“, Schilder, nächstes Treffen mit Countdown, Vorschläge im Leerzustand (F-54) | `RangeError` bei ungültigem Datum (`formatCardSchedule`) |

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
| 1.4 | [Sequenz Profil pflegen (Use Case 1.4)](diagramme/design-22-profil-pflegen.md) |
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
| 7.2 | [Sequenz Halle anfragen (Use Case 7.2)](diagramme/design-30-halle-anfragen.md) |
| 7.3 | [Sequenz Anfrage verfolgen und stornieren (Use Case 7.3)](diagramme/design-31-anfrage-verfolgen.md) |
| 8.1 | [Sequenz Halle pflegen (Use Case 8.1)](diagramme/design-32-halle-pflegen.md) |
| 8.2 | [Sequenz Anfrage entscheiden (Use Case 8.2)](diagramme/design-33-anfrage-entscheiden.md) |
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
| events | cost_cents | int | 0–5000 (Migration `0002_cost_limit.sql`, REV-08); die App speichert seit 09.12.2026 immer 0 und zeigt keine Kosten (F-13) |
| events | bring_along | text | ≤ 200 Zeichen |
| events | participant_count | smallint | ≥ 0, nur Trigger schreibt |
| events | external_participants | smallint | ≥ 0, nur Seed (ADR-0008) |
| events | (Tabelle) | – | `participant_count + external_participants <= capacity` |
| events | status / cancelled_at | text / timestamptz | `published`/`cancelled`; `cancelled_at` genau bei `cancelled` gesetzt |
| participations | (event_id, user_id) | uuid, uuid | PK (keine Doppelteilnahme); beide `on delete cascade` |

Indizes: `events(starts_at) where status='published'` (Suche), `events(organizer_id)`,
`participations(user_id)` (Meine Treffen).

Die Stripe-Demo ändert das Datenbankschema nicht; ihre Zahlungsdaten liegen im Demo-Modus im `localStorage` (Abschnitt
„Datenmodell (Stripe-Demo)“).

## Sicherheitskonzept
Grundsatz: Der Browser ist nicht vertrauenswürdig. Schutz entsteht ausschließlich in Supabase durch
Grants, RLS und geprüfte Funktionen (ADR-0007). Kernlogik im Browser ist nur Bedienhilfe.

| Tabelle | anon | authenticated | Policy / Begründung |
| --- | --- | --- | --- |
| profiles | SELECT | SELECT; UPDATE nur `display_name`, `bio`, `home_area`, `age_group`, `sports` der eigenen Zeile (seit `0009`) | `profiles_select_all` (Organisatorname öffentlich, keine E-Mail); `profiles_update_own`: `id = auth.uid()` |
| events | SELECT | SELECT | `events_select_all`: Karte ohne Anmeldung. Kein INSERT/UPDATE/DELETE-Recht; nur per RPC |
| participations | – | SELECT eigene Zeilen | `participations_select_own`: `user_id = auth.uid()`. Teilnehmerliste fremder Personen nur per `list_event_participants` (nur Mitglieder) |
| venue_images (`0008`) | SELECT | SELECT; INSERT, UPDATE (`position`, `is_cover`) und DELETE nur für Bilder der eigenen Halle | `venue_images_select_all`, `…_insert_operator`, `…_update_operator`, `…_delete_operator`; gleiche Regeln für die Dateien im Bucket `venue-images` |
| user_blocks (`0010`) | – | SELECT eigene Zeilen | `user_blocks_select_own`: `blocker_id = auth.uid()`. Schreiben nur per `block_user` und `unblock_user` |
| user_reports (`0010`) | – | – | Niemand liest Meldungen über die App. Schreiben nur per `report_user` |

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
- Passwörter verwaltet Supabase Auth. Die Mindestlänge ist 8 Zeichen (Teamentscheidung vom 26.12.2026).
- E-Mail-Bestätigung für die Demo aus (`supabase/README.md`), vor echtem Betrieb ein (offen).
- Datenschutz: kein Gerätestandort gespeichert; Kartenkacheln von OpenFreeMap übertragen IP und Ausschnitt
  (in der Datenschutzerklärung genannt, F-45). Konto löschen kaskadiert auf Profil, eigene Treffen und Teilnahmen.
- **Ortssuche (F-52):** PLZ, Ort und optional Straße gehen zusammen mit der IP-Adresse an die OpenStreetMap Foundation
  (Nominatim); das Gerät sendet keine Konto- oder Treffendaten dorthin, die Straße wird nicht gespeichert. Die
  Datenschutzerklärung nennt den Dienst (F-45). Mit `NEXT_PUBLIC_PLACE_SEARCH=off` lässt sich die Suche abschalten. Anfragen laufen nur auf Knopfdruck, ohne Cookies
  (`credentials: 'omit'`) und mit festem Referrer-Verhalten (`strict-origin-when-cross-origin`).
- Eingaben werden als Text gerendert (React escaped); keine HTML-Einbettung von Nutzertexten.
- **Stripe-Demo (ADR-0015):** Der Grundsatz „Schutz nur in Supabase“ gilt dort nicht, weil die Demo ohne Supabase läuft. Eigene
  Regeln im Abschnitt „Sicherheitskonzept (Stripe-Demo)“: Schlüssel nur auf dem Server, nur Testmodus, Zahlungsstand im Browser ist
  nur Anzeige.

## Verteilungssicht
```mermaid
flowchart LR
  subgraph Device["Gerät der Nutzerin (Smartphone/Desktop)"]
    Browser["Browser<br/>Next.js-Client-Bundle, MapLibre GL (WebGL)<br/>localStorage: Demo-Modus, Supabase-Sitzung"]
  end
  subgraph Vercel["Vercel"]
    Next["Next.js-Auslieferung<br/>statische Seiten + JS-Bundles<br/>Umgebungsvariablen NEXT_PUBLIC_SUPABASE_*"]
    Fn["Server-Routen /api/stripe<br/>STRIPE_SECRET_KEY, nur sk_test_"]
  end
  subgraph Supabase["Supabase (Region EU, Projekt des Teams)"]
    SAuth["Supabase Auth"]
    API["Data API (PostgREST)"]
    PG[("PostgreSQL<br/>Tabellen, RLS, RPC, Trigger")]
    ST[("Storage<br/>Bucket venue-images")]
  end
  OFM["OpenFreeMap<br/>Stil Positron, Vektorkacheln, Schriften"]
  NOM["Nominatim (OpenStreetMap Foundation)<br/>Ortssuche, öffentlicher Dienst"]
  Browser -->|HTTPS: HTML, JS, CSS| Next
  Browser -->|HTTPS: Anmelden, Token| SAuth
  Browser -->|HTTPS: REST + rpc, JWT| API
  API --> PG
  Browser -->|HTTPS: Hallenbilder| ST
  Browser -->|HTTPS: Bezahlen, nur Demo-Modus| Fn
  Fn -->|HTTPS, K6| STR["Stripe (Testmodus)"]
  SAuth --> PG
  Browser -->|HTTPS: Kacheln| OFM
  Browser -->|HTTPS: Ortssuche auf Knopfdruck| NOM
```

Im lokalen Demo-Modus entfallen die Verbindungen zu Supabase und zu Nominatim (feste Beispielliste, ADR-0014); ohne Netz
zusätzlich OpenFreeMap (Fallback "Karte offline"). Vercel führt keine eigene Fachlogik aus, mit einer Ausnahme: Dort
laufen drei Server-Routen für die Stripe-Demo, die mit dem geheimen Schlüssel die Stripe-API ansprechen (Knoten und
Verbindungen im Abschnitt „Erweiterung Stripe-Demo“, ADR-0015). Die Ortssuche (F-52) geht
direkt vom Browser an Nominatim, nicht über Vercel oder Supabase; Entscheidung und Nutzungsregeln: ADR-0014
(`docs/decisions/0014-ortssuche-ueber-nominatim.md`).

## Ordnerstruktur
```
src/
  app/                      Routen (App Router): page.tsx = Startseite (F-31), (entdecken)/entdecken, (entdecken)/treffen/[id],
                            erstellen, meine-treffen, anmelden, profil, profil/[id], profil/bearbeiten, hallen/[id], meine-anfragen,
                            betreiber, betreiber/halle, zahlung/rueckkehr, impressum, datenschutz
    api/stripe/             Server-Routen status, checkout, session; stripe-handlers, stripe-dependencies (ADR-0015)
  components/
    app/                    App-Rahmen, Seitenrahmen, Toasts, app-services (DataServices für die Oberfläche)
    auth/                   Anmelde-/Registrierformular, Rücksprungziel
    card/                   Kartenrahmen, Schilder, Platzkreise (F-54, F-55)
    create-event/           Erstellen-Assistent mit drei Schritten, eigene Sportart (F-51), Ortssuche (F-52), Vorlage (F-56)
    discover/               Suchleiste, Sportarten-Chips, Filterdialog, Trefferliste, Erstbesuch-Hinweis
    event/                  Trefferkarte, Detailansicht, Teilnehmen-Knopf, Bestätigungsdialog, Sport-Symbol
    landing/                Startseite: Kopf, Lauftext, Geschichte, Vorschaukarte (F-31)
    legal/                  Impressum, Datenschutzerklärung, Fußzeile (F-44, F-45)
    map/                    Kartenbühne (MapLibre, Offline-Karte, Marker- und Gruppen-Pillen, Ortswahl), nur Client
    moderation/             Melden-Dialog, Blockieren, Liste blockierter Personen (F-63)
    my-events/              Meine Treffen: Karten, „Nächstes Treffen“, Vorschläge, Reiter „Vergangen“ (F-54, F-56)
    navigation/             Tab-Leiste (mobil), Seitenleiste (Desktop)
    payments/               Bezahlen, Aufteilen, Anteile, Einladungen, Rückkehr von Stripe (Demo)
    profile/                eigenes und öffentliches Profil, Bearbeiten, „Demo zurücksetzen“ (F-03, F-81)
    settings/               Gruppen für Einstellungen
    sheet/                  Bottom Sheet mit Rastpunkten
    test-support/           Hilfsdaten für Komponententests (kein Produktivcode)
    venues/                 Hallenliste, Hallenseite mit Bildern, Anfrageformular, Betreiberbereich, Belegungskalender, Meine Anfragen
  hooks/                    use-event-list, use-event-detail, use-participation, use-profile, use-blocked-users, use-venue-query,
                            use-dialog-focus, use-media-query
  lib/
    auth/                   credential-validation, auth-error, auth-user
    data/                   Datenzugriff: Schnittstellen *-repository, auth-gateway, checkout-gateway, checkout-client;
                            Umsetzungen local-* und supabase-*, stripe-checkout-gateway (nur Server); Zeilenabbildung *-row-mapping,
                            supabase-error-translation, data-services (Wahl lokal/Supabase), clear-demo-state
    events/                 Kernlogik Treffen (rein): Modell, Prüfung, Suche, Teilnahme, Überschneidung, Anzeigetexte, Demodaten
    geocoding/              Ortssuche (F-52): place-search (Schnittstelle, Drossel), Umsetzungen nominatim-, demo-,
                            postal-code-first- und unavailable-place-search
    legal/                  contact (Angaben für Impressum und Datenschutz)
    map/                    map-theme, marker-grouping, preview-frame
    moderation/             moderation-model, moderation-error (F-63)
    payments/               Kernlogik Bezahlen (rein): Endpreis, Zahlungsart, Aufteilung, Anteile, Rückkehr, Zahlungsstand
    profile/                profile-model, profile-input-check, profile-error (F-03)
    ui/                     sheet-snap (Rastpunkte), focus-trap (Fokusfalle der Dialoge)
    venues/                 Kernlogik Hallen (rein): Modell, Prüfung, Preis, Status, Konflikt, Belegung, Kopplung, Bilder, Demohallen
e2e/                        Playwright-Akzeptanztests (lokaler Modus, Offline-Karte), 183 Tests × 2 Projekte (Stand 26.12.2026)
tests/integration/          Vitest-Integrationstests (lokal; Supabase nur mit SUPABASE_INTEGRATION=1)
supabase/
  migrations/               0001 bis 0010, alle live angewendet (Stand 26.12.2026)
  seed.sql, README.md
docs/decisions/             ADRs 0001–0015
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
  (ADR-0009). (3) Abhängigkeitsrichtung Datenzugriff → Kernlogik (ADR-0003, angenommen am 26.12.2026).
  (4) Belegungszähler als gespeicherte Ableitung (ADR-0006). (5) Die Überschneidungsregel (F-53) steht ebenfalls in TS
  (`time-overlap`) und SQL (Migration 0006), nach demselben Muster wie die Platzregel (ADR-0003, ADR-0006); gleiche
  Fehlerfälle, Zeiträume halb offen. Eine eigene ADR gibt es dazu nicht (siehe `docs/tech-debt.md`).

## Anforderung → Realisierung
Story-IDs aus `docs/backlog.md`, Stand 26.12.2026; der Status je Story steht im Backlog.

| Story | Bausteine | Schnittstellen | Daten |
| --- | --- | --- | --- |
| F-05 Liste, F-08 Karte (Marker-Gruppen) | Entdecken, Kartenbühne, Bottom Sheet, `src/lib/map` | `listEvents`, `searchEvents`, `summarizePlaces`, `groupOverlappingMarkers` | events (SELECT anon) |
| F-06/F-07/F-09 Filtern und Suche | Suchleiste, Chips, Filterdialog, event-search | `listEvents(filters)` | events |
| F-12/F-13/F-14 Details | Detail, event-presentation | `getEvent`, `formatEventSchedule`, `describeAgeGroup` | events, profiles (Organisatorname) |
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
| F-51 Eigene Sportart, F-53 Überschneidung | Erstellen-Assistent, `sport-name`; Teilnehmen-Knopf, `time-overlap` | `normalizeSport`, `findOverlappingEvent`, `join_event`, `create_event` | events.sport, participations |
| F-54 bis F-56 Karten, Betreiberbereich, vergangene Treffen | `components/card`, `my-events`, `my-events-overview`, `operator-overview` | `selectTabEvents`, `findNextEvent` | events, booking_requests |
| F-03 Profil | Profilseiten, `src/lib/profile`, `use-profile` | `getProfile`, `updateOwnProfile` | profiles (Spalten aus `0009`) |
| F-61 Hallenbilder | Hallenseite, Halle pflegen, `venue-images`, `pending-venue-images` | `VenueImageRepository` | venue_images, Bucket `venue-images` |
| F-63 Melden und Blockieren | `components/moderation`, `src/lib/moderation`, `use-blocked-users` | `ModerationRepository` → `block_user`, `unblock_user`, `list_blocked_users`, `report_user` | user_blocks, user_reports, profiles.banned_at |
| F-44 Impressum, F-45 Datenschutz | Seiten `impressum`, `datenschutz`, `components/legal`, `src/lib/legal` | – | – |
| F-64 bis F-83 Stripe-Demo (ohne F-68, F-69) | siehe Abschnitt „Erweiterung Stripe-Demo“ | `PaymentRepository`, `CheckoutGateway`, `CheckoutClient`, `/api/stripe/*` | `localStorage` (nur Demo-Modus) |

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
| Verfügbarkeit in der Demo | Ganzer Ablauf ohne Server vorführbar | Demohallen im Arbeitsspeicher, eigene Anfragen im `localStorage` (F-81); Demo-Konto „Hallenbetreiber“ (F-72) |

### Bausteine (Ergänzung)
```mermaid
flowchart TD
  subgraph UI["Oberfläche"]
    VenuePages["Seiten /hallen/[id] (mit Bildergalerie), /meine-anfragen, /betreiber, /betreiber/halle"]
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
| `decideRequest(requestId, decision: 'confirm' \| 'decline', finalPriceCents?: number): Promise<OperatorRequestView>` | Betreiber der Halle; `finalPriceCents` nur bei `confirm` und nur, wenn Bezahlen angeboten wird (F-71) | `confirmed` bzw. `declined`; bei `confirm` mit Endpreis ist `finalPriceCents` gesetzt, sonst `null`; `guidePriceCents` bleibt unverändert. `SupabaseVenueRepository` sendet keinen Endpreis an die RPC und liest `null` (keine Migration) | zusätzlich lokal: Endpreis ungültig → `VenueError` „Bitte einen Endpreis von 0 € oder mehr mit höchstens zwei Nachkommastellen angeben.“ bzw. „Dieser Betrag ist zu groß.“ (über `Number.MAX_SAFE_INTEGER`), Anfrage bleibt `requested`; `NOT_VENUE_OPERATOR` → „Nur der Betreiber dieser Halle darf Anfragen bestätigen oder ablehnen.“; `REQUEST_DECIDED` → „Diese Anfrage wurde bereits entschieden.“; `BOOKING_CONFLICT` → „In dieser Zeit ist die Halle bereits bestätigt vergeben.“; `BOOKING_STARTED` → „Der Termin hat bereits begonnen.“; `REQUEST_NOT_FOUND` |
| `deleteVenue?(venueId): Promise<void>` | nur Demo-Modus, eigene Halle (F-77) | Halle gelöscht; im Supabase-Modus fehlt die Methode | fremde oder unbekannte Halle → `VenueError` |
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
    UI-->>B: „Bestätigt“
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
„Bestätigt“, „Abgelehnt“, „Storniert“ (Texte nur in `booking-status.ts`).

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
    +decideRequest(id, decision, finalPriceCents) Promise~OperatorRequestView~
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
    boolean is_operator "neu, nur per SQL durch das Team"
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
| profiles | wie bisher | wie bisher | `is_operator` ändert nur das Projektteam per SQL (kein Spaltenrecht, F-42 AK4) |

Demo-Identitäten bleiben lokal: Die Demo-Betreiberin „Nora“ und das Demo-Konto „Hallenbetreiber“ (F-72) gibt es nur im Demo-Modus. Seed-Hallen
haben kein Konto (`operator_id` NULL, `is_demo`), Anfragen an sie bleiben im Supabase-Modus „Angefragt“, bis der Mensch
einer Testhalle ein Betreiberkonto zuordnet (Anleitung im Seed-Kommentar).

### Anforderung → Realisierung (E-8)
| Story | Bausteine | Schnittstellen | Daten |
| --- | --- | --- | --- |
| F-33 Hallenanfrage (Fassung 2 vom 08.12.2026: ohne Sportart, Person aus dem Konto) | Hallen-Seite, Meine Anfragen, `booking-validation`, `booking-status`, `operator-view`, `responsible-person` | `requestBooking` → `request_booking`, `listMyRequests` | booking_requests |
| F-34 Preis und Storno vorab | Hallen-Seite (Anfrageformular), `booking-price` | `calculateGuidePriceCents`, `describeGuidePrice` | venues.price_per_hour_cents, booking_requests.guide_price_cents, rules_accepted_at |
| F-35 Betreiberentscheidung | Betreiberbereich, `booking-status`, `booking-conflict` | `decideRequest` → `decide_booking_request` | booking_requests.status, Exclusion-Constraint |
| F-40 Anfragen verfolgen und stornieren | Meine Anfragen, `booking-status` | `listMyRequests`, `cancelRequest` → `cancel_booking_request` | booking_requests.status, events.booking_id |
| F-42/F-43 Halle anbieten und pflegen | Profil (Rolle), Betreiberbereich, Hallenformular mit Ausstattung (`equipment-choice`, Fassung 2 vom 08.12.2026), Hallenseite „Ausstattung“, Entdecken „Hallen“, `venue-validation` | `isOperator`, `saveVenue` → `save_venue(p_equipment)`, `listVenues` | profiles.is_operator, venues (equipment), venue_opening_hours |
| F-39 Hallenseite kompakt (Fassung 2 vom 08.12.2026, keine Schemaänderung) | Hallen-Seite mit Seitenspalte: „Auf einen Blick“ (Ausstattung, Hallenregeln), `venue-gallery` (Bilder der Halle, F-61; ersetzt seit 09.12.2026 die Standortkarte), `venue-presentation` | `listHouseRules`, `VenueGallery({ venue })` | venues, venue_images (nur lesen) |
| F-37 Hallen aufklappen (07.12.2026) | Entdecken: `venue-result-list` (Zeilen mit `aria-expanded`), `venue-list-expansion` (`toggleVenueRow`), Kalender aus F-49 in der Zeile | `listVenues`, `listOccupancy` | venues, booking_requests |
| F-49 Belegungskalender (Fassung 2: Raster Tage × Stunden, 07.12.2026) | Hallen-Seite und aufklappbare Zeile in Entdecken, `occupancy-calendar` (Tage und Abschnitte), `occupancy-grid` (Raster, Zellbeschriftung, Anfragenliste der Betreiberin), `berlin-clock` | `listOccupancy` → `list_venue_occupancy` / RLS | booking_requests |
| F-50 Treffen mit Halle | Erstellen-Assistent, Detail („Halle gebucht“), `booking-link` | `createEvent({ bookingId })` → `create_event(p_booking_id)` | events.booking_id |

### Risiken und offene Punkte (E-8)
- **Annahmebasis:** kein realer Betreiber (FB-28), SIM-05 ist KI-Simulation; Prüfung in P6/P7 (ADR-0011).
- Betreiberbereich in der Live-App nicht mit einem echten Konto geprüft; dort gibt es noch kein Betreiberkonto (26.12.2026).
- Öffnungszeiten nur als Wochenmuster, keine Feiertage/Ausnahmen; Buchungen über Mitternacht nicht möglich.
- Keine Benachrichtigung (E-Mail/In-App) bei Entscheidung; Personen sehen den Status beim Öffnen von „Meine Anfragen“.

## Erweiterung Profil, Melden und Hallenbilder (Abgleich 26.12.2026)
Drei Stories brachten eigene Schnittstellen und Tabellen: Profil (F-03, Migration `0009`), Hallenbilder (F-61, Migration `0008`) sowie
Melden und Blockieren (F-63, Migration `0010`). Stil, Schichten und Datenmodi bleiben. Jede Schnittstelle hat eine lokale und eine
Supabase-Umsetzung; `data-services` wählt sie aus. Die Funktionen stehen im Abschnitt „Schnittstellen“, die Rechte im
„Sicherheitskonzept“.

### Detailentwurf (Profil, Melden, Hallenbilder)
```mermaid
classDiagram
  class ProfileRepository {
    <<interface>>
    +getProfile(userId) Promise~UserProfile or null~
    +updateOwnProfile(input) Promise~UserProfile~
  }
  class ModerationRepository {
    <<interface>>
    +blockUser(userId) Promise~void~
    +unblockUser(userId) Promise~void~
    +listBlockedUsers() Promise~BlockedPerson[]~
    +reportUser(userId, input) Promise~void~
    +isOwnAccountBanned() Promise~boolean~
  }
  class VenueImageRepository {
    <<interface>>
    +listImages(venueId) Promise~VenueImage[]~
    +uploadImage(venueId, file) Promise~VenueImage~
    +deleteImage(venueId, imageId) Promise~void~
    +setCoverImage(venueId, imageId) Promise~void~
  }
  class LocalProfileRepository
  class SupabaseProfileRepository
  class LocalModerationRepository
  class SupabaseModerationRepository
  class LocalVenueImageRepository
  class SupabaseVenueImageRepository
  class ProfileModel {
    <<module>>
    +validateProfileInput(input) ProfileInputErrors
    +normalizeProfileInput(input) ProfileInput
  }
  class ModerationModel {
    <<module>>
    +validateReport(input) string or null
    +shouldBan(reporterIds) boolean
  }
  class VenueImages {
    <<module>>
    +findVenueImageError(file, count) string or null
    +sortVenueImages(images) VenueImage[]
  }
  ProfileRepository <|.. LocalProfileRepository
  ProfileRepository <|.. SupabaseProfileRepository
  ModerationRepository <|.. LocalModerationRepository
  ModerationRepository <|.. SupabaseModerationRepository
  VenueImageRepository <|.. LocalVenueImageRepository
  VenueImageRepository <|.. SupabaseVenueImageRepository
  LocalProfileRepository ..> ProfileModel
  SupabaseProfileRepository ..> ProfileModel
  LocalModerationRepository ..> ModerationModel
  SupabaseModerationRepository ..> ModerationModel
  LocalVenueImageRepository ..> VenueImages
  SupabaseVenueImageRepository ..> VenueImages
```

Abbildung: Klassendiagramm – Profil, Melden und Hallenbilder

Lesehilfe: Gestrichelte Dreieckspfeile bedeuten „setzt die Schnittstelle um“. Die Regeln liegen in reinen Modulen, die beide
Umsetzungen nutzen.

### Datenmodell (Profil, Melden, Hallenbilder)
```mermaid
erDiagram
  VENUES ||--o{ VENUE_IMAGES : "zeigt"
  PROFILES ||--o{ USER_BLOCKS : "blockiert (blocker_id)"
  PROFILES ||--o{ USER_REPORTS : "meldet (reporter_id)"
  PROFILES {
    uuid id PK
    text bio "seit 0009"
    text home_area "seit 0009"
    text age_group "seit 0009"
    jsonb sports "seit 0009"
    timestamptz banned_at "seit 0010"
  }
  VENUE_IMAGES {
    uuid id PK
    uuid venue_id FK
    text path "eindeutig"
    int position
    boolean is_cover
    timestamptz created_at
  }
  USER_BLOCKS {
    uuid blocker_id PK "FK profiles"
    uuid blocked_id PK "FK profiles"
    timestamptz created_at
  }
  USER_REPORTS {
    uuid id PK
    uuid reporter_id FK
    uuid reported_id FK
    text reason
    text details
    timestamptz created_at
  }
```

Abbildung: ER-Diagramm – Profilangaben, Hallenbilder, Blockierungen und Meldungen

Hallenbilder und Meldungen sind eigene Tabellen, weil eine Halle mehrere Bilder und eine Person mehrere Meldungen haben kann. Die
Profilangaben sind Spalten in `profiles`. Bei Blockierungen und Meldungen zeigt je ein weiterer Fremdschlüssel (`blocked_id`,
`reported_id`) auf die betroffene Person.

Tabelle: Felder der neuen Tabellen und Spalten

| Entität | Feld | Typ | Regel |
| --- | --- | --- | --- |
| profiles | bio / home_area | text | optional; bis 200 / bis 40 Zeichen |
| profiles | age_group | text | optional; `unter 20`, `20–25`, `26–35`, `36–50`, `über 50` |
| profiles | sports | jsonb | Liste aus Sportart und Niveau, höchstens 6 Einträge; den Inhalt prüft die App |
| profiles | banned_at | timestamptz | gesetzt ab Meldungen von 3 verschiedenen Personen oder durch das Projektteam |
| venue_images | venue_id, path | uuid, text | FK `venues`, `on delete cascade`; Pfad eindeutig und im Ordner der Halle |
| venue_images | position, is_cover | integer, boolean | 0–100000; höchstens ein Titelbild je Halle; höchstens 8 Bilder je Halle (`TOO_MANY_IMAGES`) |
| Bucket `venue-images` | Datei | Storage | öffentlich lesbar; bis 5 MB; JPEG, PNG oder WebP |
| user_blocks | (blocker_id, blocked_id) | uuid, uuid | PK; niemand blockiert sich selbst |
| user_reports | reason, details | text | `no_show`, `behavior`, `spam`, `other`; Text bis 500 Zeichen |
| user_reports | (reporter_id, reported_id) | uuid, uuid | eindeutig: jede Person meldet eine andere nur einmal |

Gesperrte Konten können keine Treffen erstellen und keinen beitreten (`ACCOUNT_BANNED`). Wer blockiert ist, kann Treffen der
blockierenden Person nicht beitreten (`EVENT_BLOCKED`). Beides prüfen Trigger in der Datenbank.

## Erweiterung Stripe-Demo (09.12.2026, seit 14.12.2026 in `develop`)
Die Stripe-Demo zeigt, wie eine bestätigte Hallenbuchung bis zur Bezahlung durchläuft. Sie ist eine abgetrennte Demo: Die Vision
nennt „Bezahlung, Kostenaufteilung in der Gruppe und direkte Hallenbuchung“ als Nicht-Ziel, FB-08 ist verworfen. Die Vision bleibt
unverändert; die Stories F-64 bis F-83 (ohne F-68 und F-69) zählen nicht zum Produktumfang, bis das Team entscheidet. Grundlage ist
ADR-0015. Der Branch `stripe` ist seit dem 14.12.2026 gemergt (Pull Request #66). Dieser Abschnitt beschreibt den Entwurf vom
09.12.2026 und wurde am 26.12.2026 an den Code angeglichen.

Die Architektur wird begrenzt erweitert, nicht gebrochen. Schichten, Abhängigkeitsrichtung und Datenmodi bleiben. Neu sind drei
Server-Routen und ein externer Dienst. Beides ist abgeschaltet, solange kein Testschlüssel gesetzt ist.

**Abgrenzung.** Bezahlen wird nur angeboten, wenn zwei Bedingungen gelten: Die App läuft im Demo-Modus, und auf dem Server ist
`STRIPE_SECRET_KEY` mit Präfix `sk_test_` gesetzt. Im Supabase-Modus gibt es kein Bezahlen, keinen Endpreis in der Datenbank und keine
Aufteilung. F-68 (Tabellen und Rechte in Supabase) und F-69 (Webhook mit `service_role`) sind zurückgestellt.

Zusätzliche Architekturtreiber:

Tabelle: Architekturtreiber der Stripe-Demo
| Qualitätsmerkmal | Konkrete Anforderung | Folge |
| --- | --- | --- |
| Sicherheit (Geheimnis) | Der geheime Stripe-Schlüssel erscheint nie im Browser, im Client-Bundle oder in einer Antwort (F-64 Q1, Q2) | Server-Routen unter `src/app/api/stripe/`; Schlüssel nur in `StripeCheckoutGateway` und `readStripeSettings`; feste Fehlermeldungen statt Stripe-Text |
| Sicherheit (kein echtes Geld) | Ein Live-Schlüssel wird nie akzeptiert (F-64 AK1) | Präfixprüfung `sk_test_`, Session-Kennungen nur `cs_test_…` |
| Korrektheit der Beträge | Ganze Cent, kein Überlauf, Summe der Anteile = Endpreis, Rundung festgelegt (F-65 AK4a, F-66 AK3a) | Rechnen nur mit ganzen Zahlen in `src/lib/payments`, Grenze `Number.MAX_SAFE_INTEGER`, Stripe-Grenzen als Konstanten in `paymentLimits` |
| Datenschutz (NFR-7) | Betreiberin sieht nur den Zustand der Zahlung, Teilnehmende nur ihren eigenen Anteil (F-70 Q1, F-67 Q1) | Zahlungsstand wird in `operator-view` auf Zustand und Text verdichtet; `x von y` nur für die organisierende Person |
| Testbarkeit | Tests ohne Netz und ohne Stripe; Kernlogik per Mutation Testing prüfbar | Tests ersetzen `CheckoutGateway` durch ein Testobjekt; Routen aus Fabrikfunktionen; E2E fängt `/api/stripe/*` ab |
| Rückfall | Ohne Schlüssel verhält sich die App wie vor F-64 (F-64 AK3, F-71 AK12) | Schalter `isPaymentOffered`, alle Zahlbereiche hängen daran |

### Bausteine (Stripe-Demo)
Wir verteilen die neuen Teile auf die vorhandenen Schichten. Die Regeln liegen in reiner Kernlogik, der Speicher und Stripe hinter
Schnittstellen im Datenzugriff, die Routen und Ansichten in der Oberfläche. Das Diagramm im Abschnitt „Bausteine“ zeigt sie.

Tabelle: Bausteine der Stripe-Demo
| Baustein | Schicht | Aufgabe | Darf abhängen von | Verbirgt (Information Hiding) |
| --- | --- | --- | --- | --- |
| `src/lib/payments` | Kernlogik (rein) | Regeln zum Bezahlen: Endpreis lesen und prüfen, Zahlungsart, Aufteilung, wer wie viel zahlen darf, Auswertung der Rückkehr, Zustände und Texte | `src/lib/venues` (`BookingRequest`, `bookingMessages`, `formatEuro`), `src/lib/events` (`SportEvent`) | Rundungs- und Rechenweg, Grenzwerte, Meldungstexte |
| `PaymentRepository` (`src/lib/data/payment-repository.ts`) | Datenzugriff, Schnittstelle | Vertrag für Zahlungen, Zahlungsart und Anteile je Buchung | Kernlogik-Typen | Speicherort |
| `LocalPaymentRepository` | Datenzugriff, Browser | Demo-Modus: Daten im `localStorage` (Ausnahme von ADR-0010), Verbuchen idempotent je `checkoutSessionId`, prüft vor dem Speichern mit der Kernlogik | `src/lib/payments`, `KeyValueStorage` (`persistent`), `LocalSession` | Speicherschlüssel, JSON-Format |
| `CheckoutGateway` (`src/lib/data/checkout-gateway.ts`) | Datenzugriff, nur Server | Vertrag „Checkout-Session anlegen“ und „Session prüfen“ | Kernlogik-Typen | Zahlungsanbieter |
| `StripeCheckoutGateway` | Datenzugriff, nur Server | Umsetzung mit dem Paket `stripe` und dem geheimen Schlüssel | `CheckoutGateway`, Paket `stripe` | Stripe-API, Schlüssel, Antwortformat, Fehlertexte |
| `src/app/api/stripe/stripe-handlers.ts`, `stripe-dependencies.ts` | Oberfläche, Server | Ablauf der Routen und ihre Verdrahtung mit Umgebungsvariablen und Gateway; Tests setzen eigene Abhängigkeiten ein | `CheckoutGateway`, `src/lib/payments` | – |
| `CheckoutClient` (`src/lib/data/checkout-client.ts`) | Datenzugriff, Browser | ruft die drei Routen per `fetch` auf und übersetzt Fehler in `PaymentError` | Kernlogik-Typen | URLs, HTTP-Status |
| Routen `src/app/api/stripe/status`, `checkout`, `session` | Oberfläche, Server | dünne Route Handler: Einstellungen lesen, Eingaben mit der Kernlogik prüfen, Gateway aufrufen, feste Antworten | `src/lib/payments`, `CheckoutGateway` | Schlüssel, Fehlertexte von Stripe |
| Rückkehrseite `src/app/zahlung/rueckkehr/` mit `checkout-return-view` | Oberfläche | Session prüfen lassen, mit `evaluateCheckoutReturn` auswerten, verbuchen, Ergebnis zeigen | `CheckoutClient`, `PaymentRepository`, `VenueRepository`, Kernlogik | Ladezustand |
| `components/payments` | Oberfläche | Bezahlknopf, Wahl der Zahlungsart, Dialog „Kosten aufteilen“, Bereich „Hallenkosten“ im Treffen | Kernlogik, `DataServices` | Formularzustand |
| geändert: „Meine Anfragen“, Betreiberbereich, „Meine Treffen“, Treffen-Detail | Oberfläche | zeigen Endpreis, Zahlbereich, Anteil, `x von y bezahlt`, Zahlungsstand | wie bisher plus `components/payments` | – |
| geändert: `data-services` | Datenzugriff | trägt `payments: PaymentRepository \| null` (im Supabase-Modus `null`) und `checkout: CheckoutClient` | alle Umsetzungen | Konfiguration |
| Stripe (extern, Stripe Inc.) | – | Checkout-Seite und Zahlungsabwicklung im Testmodus | – | Kartendaten, Zahlungsabwicklung |

Konnektor **K6**: HTTPS vom Vercel-Server zur Stripe-API (`createSession`, `getSession`), authentisiert mit dem geheimen Testschlüssel.
Der Browser ruft nur die eigenen Routen auf und wird für die Zahlung im selben Tab auf die von Stripe gehostete Checkout-Seite
weitergeleitet. Von dort kehrt er auf `/zahlung/rueckkehr?session_id=…` bzw. `/meine-anfragen?zahlung=abgebrochen` zurück.

Kernlogik `src/lib/payments` (Dateien): `payment-model` (Typen, `paymentLimits`), `payment-messages`,
`euro-input`, `final-price`, `stripe-settings`, `payment-offer`, `payment-rules`, `payment-plan`, `share-status`, `cost-split`,
`share-change`, `share-progress`, `checkout-request`, `checkout-return`, `booking-payment-state`, dazu seit F-73 bis F-79 `friend-split`, `checkout-intent`, `payment-rows` und `payment-error`. Jede Datei hat eine Aufgabe.
`src/lib/payments` importiert weder das Paket `stripe` noch `fetch`.

Abhängigkeitsrichtungen: `src/lib/payments` darf `src/lib/venues` und `src/lib/events` nutzen, nicht umgekehrt. Einzige Ausnahme ist
`src/lib/venues/operator-view.ts`: Es erhält den bereits verdichteten Zahlungsstand als Eingabe (Typ aus `src/lib/payments`), damit
`OperatorRequestView` keine Konto-Kennungen enthält (F-70 AK6). `confirmBooking` in `src/lib/venues` prüft den Endpreis mit
`findFinalPriceError` aus `src/lib/payments`; die Spec F-71 legt die Funktion bewusst dort ab, weil F-66 `parseEuroInput` wiederverwendet.
Das ist eine zweite Kante `venues` → `payments`. Damit kein Kreis entsteht, nutzt `src/lib/payments` aus `src/lib/venues` nur Typen und
Texte, die selbst nichts aus `src/lib/payments` importieren (`venue-model`, `booking-status`, `venue-presentation`). Zur Laufzeit
gibt es keinen Kreis; auf Paketebene und bei reinen Typ-Importen hängen beide voneinander ab.

### Schnittstellen (Stripe-Demo)
Alle Methoden asynchron. Fachfehler: `PaymentError` mit deutscher Meldung (optional `field` bzw. `userId`); technische Fehler: `Error`.

Tabelle: Schnittstelle PaymentRepository
| Funktion (Signatur) | Vorbedingung | Nachbedingung | Fehlerfälle |
| --- | --- | --- | --- |
| `listPayments(bookingId: string): Promise<PaymentRecord[]>` | – | verbuchte Zahlungen der Buchung, leer, wenn keine | Speicher unlesbar → leere Liste (beschädigte Einträge werden übersprungen) |
| `listSharesForViewer(): Promise<ShareInvitation[]>` | – | Anteile und Einladungen der angemeldeten Person (F-67, F-73) | Gäste: leere Liste |
| `saveIntent?`, `listIntents?`, `removeIntent?` | – | merkt begonnene Zahlungen, damit keine doppelt ausgelöst wird (F-79) | – |
| `recordPayment(payment: PaymentRecord): Promise<PaymentRecord>` | `payment` stammt aus `evaluateCheckoutReturn` (`kind: 'record'`) | Zahlung gespeichert; gleiche `checkoutSessionId` → unverändert (idempotent, F-64 AK21) | – |
| `getPaymentPlan(bookingId): Promise<PaymentPlan>` | – | gespeicherter Plan oder `{ mode: 'full' }` (F-65 AK9) | – |
| `savePaymentPlan(bookingId, plan: PaymentPlan): Promise<PaymentPlan>` | noch keine Zahlung; ob die Person organisiert, prüft die Oberfläche vorher mit `checkPaymentPlanChange` | Plan gespeichert | `PaymentError`: Meldung aus `findPaymentPlanError` oder „schon gezahlt“ (F-65 AK3–AK6) |
| `listShares(bookingId): Promise<PaymentShare[]>` | – | Anteile in gespeicherter Reihenfolge; leer = keine Aufteilung | – |
| `saveShares(bookingId, shares: PaymentShare[], invitation?: BookingInfo): Promise<PaymentShare[]>` | organisierende Person, Buchung bestätigt mit Endpreis, keine Zahlung; ohne `invitation` genau ein gekoppeltes Treffen, mit `invitation` (F-73) keines nötig | Anteile und Einladung gespeichert; bei Fehler nichts gespeichert | `PaymentError`: Meldungen aus `checkShareChange` bzw. `checkInvitationChange`, `findShareError` (F-66 AK5–AK14, AK19, AK20) |
| `listPaymentStatesForVenue(venueId): Promise<BookingPaymentSummary[]>` | angemeldet, Betreiberin der Halle | je bestätigter Buchung Endpreis, gezahlte Summe und Zahlungen mit Name, Betrag, Zeitpunkt; ohne Konto-Kennungen | `PaymentError` „Nur der Betreiber dieser Halle sieht den Zahlungsstand.“ (F-70 AK9) |

Tabelle: Schnittstelle CheckoutGateway (nur Server)
| Funktion (Signatur) | Vorbedingung | Nachbedingung | Fehlerfälle |
| --- | --- | --- | --- |
| `createSession(input: CheckoutSessionInput): Promise<{ id: string; url: string }>` | `input` aus `parseCheckoutRequest`; Währung `eur`, Menge 1, Zahlart `card`, Metadaten `bookingId`, `payerId`, Erfolgs- und Abbruchadresse | Session im Stripe-Testkonto angelegt | technischer Fehler → `Error` (Route antwortet `502` mit fester Meldung) |
| `getSession(sessionId: string): Promise<CheckoutSessionResult \| null>` | `isCheckoutSessionId(sessionId)` | `{ sessionId, paid, amountCents, bookingId, payerId }` oder `null`, wenn unbekannt | technischer Fehler → `Error` |

Tabelle: Schnittstelle CheckoutClient (Browser) und Server-Routen
| Funktion (Signatur) | Route | Antwort | Fehlerfälle (HTTP → Meldung) |
| --- | --- | --- | --- |
| `isEnabled(): Promise<boolean>` | `GET /api/stripe/status` | `200 { enabled }`, nie der Schlüssel | Netzfehler → `false` (Bezahlen nicht angeboten) |
| `startCheckout(request: CheckoutRequest): Promise<string>` (liefert die Stripe-URL) | `POST /api/stripe/checkout` | `200 { url }` | `400` „Die Zahlungsangaben sind ungültig.“; `503` und `502` „Bezahlen ist gerade nicht möglich. Bitte später erneut versuchen.“ → `PaymentError` |
| `fetchSession(sessionId: string): Promise<CheckoutSessionResult>` | `GET /api/stripe/session?session_id=…` | `200 { sessionId, paid, amountCents, bookingId, payerId }` | `400` und `404` „Zahlung nicht gefunden.“; `502`/`503` wie oben → `PaymentError` |

Die Routen entstehen aus `createStatusHandler`, `createCheckoutHandler` und `createSessionHandler` mit den Abhängigkeiten
`{ settings: StripeSettings; gateway: CheckoutGateway | null }`. Die Dateien `route.ts` verdrahten nur `process.env` und
`StripeCheckoutGateway`.

Geänderte Schnittstellen bestehender Bausteine:
- `EventRepository.listParticipants`: `ParticipantEntry.userId`, Beitrittsreihenfolge (F-66, siehe Abschnitt „Schnittstellen“).
- `VenueRepository.decideRequest(requestId, decision, finalPriceCents?)` und `BookingRequest.finalPriceCents: number | null` (F-71,
  siehe Abschnitt „Schnittstelle VenueRepository“). Feste Demo-Buchungen gibt es seit F-80 nicht mehr.
- `toOperatorRequestView` erhält optional den Zahlungsstand und gibt nur `paymentState` (Zustand und Text) weiter (F-70 AK6).
- `DataServices` trägt `payments` und `checkout` (siehe Bausteintabelle).

Kernlogik (Auswahl, Signaturen laut Specs):

Tabelle: Öffentliche Funktionen in src/lib/payments
| Modul | Funktion | Zweck | Fehlerfälle |
| --- | --- | --- | --- |
| stripe-settings | `readStripeSettings(environment): StripeSettings` | `enabled` nur bei `sk_test_…` (F-64 AK1) | wirft nicht |
| payment-offer | `isPaymentOffered({ mode, stripeEnabled }): boolean` | nur `local` und `true` (F-64 AK3, AK4) | wirft nicht |
| euro-input, final-price | `parseEuroInput(text)`, `findFinalPriceError(cents)`, `describeFinalPrice(cents)` | Euro-Eingabe ohne Gleitkomma in Cent, Endpreis prüfen und anzeigen (F-71) | `null` bzw. Meldung, wirft nicht |
| payment-rules | `checkPaymentAllowed({ booking, payments, viewerId, plan, shares }, now): PaymentAllowance` | wer wie viel zahlen darf (F-64 AK5–AK11a, F-65 AK8, F-66 AK16, F-67 AK5–AK8) | wirft nicht |
| payment-plan | `calculateAppAmount(shareCents, plan)`, `findPaymentPlanError(plan, shareCents)`, `checkPaymentPlanChange(input)` | App-Betrag und Rest vor Ort, kaufmännisch gerundet, ohne Überlauf (F-65) | wirft nicht |
| cost-split, share-change | `splitEvenly(targetCents, people)`, `findShareError(…)`, `describeSplitDrift(…)`, `checkShareChange(input)` | gleichmäßig mit Rest je 1 Cent auf die ersten Personen; Prüfung eigener Beträge (F-66) | `splitEvenly`: `RangeError` bei leerer Liste oder ungültigem Ziel |
| share-status, share-progress | `describeShareStatus(…)`, `summarizeShareProgress(…)`, `describeShareProgress(…)`, `findViewerShare(…)` | Zustand je Anteil, `x von y bezahlt` (F-65 AK7, F-67) | wirft nicht |
| checkout-request, checkout-return | `parseCheckoutRequest(body)`, `isCheckoutSessionId(value)`, `evaluateCheckoutReturn(result, viewerId, expectedCents)` | Eingaben der Routen prüfen; Rückkehr: verbuchen oder ablehnen (fremde Person, nicht bezahlt, falscher Betrag) | `null`, `false` bzw. `kind: 'reject'`, wirft nicht |
| booking-payment-state | `describeBookingPaymentState({ targetCents, paidCents })` | `open`, `partial`, `paid` oder `null` für die Betreiberin (F-70) | wirft nicht |

### Verhalten (Stripe-Demo)
Wir beschreiben drei Abläufe in Textform. Eigene Diagramme gibt es dazu nicht.

**Halle bezahlen.** Der Ablauf geht über Browser, eigenen Server, Stripe und zurück; die Seite lädt dazwischen neu. Beteiligte: Person, „Meine Anfragen“, `CheckoutClient`, Route `checkout`,
`CheckoutGateway`, Stripe, Rückkehrseite, Route `session`, `evaluateCheckoutReturn`, `LocalPaymentRepository`. Fehlerfälle: Zahlung
aus (`503`), Stripe-Fehler (`502`), Abbruch auf der Stripe-Seite, Session fremd, nicht bezahlt oder Betrag falsch, Rückkehrseite
neu geladen (idempotent).

**Zustand eines Anteils.** Der Anteil hat nur abgeleitete Zustände. Sie ergeben sich aus Plan, Betrag und Zahlungen: `open`, `deposit_paid`, `paid`, `nothing_due`, dazu „Buchung storniert – nichts zu
zahlen“. Übergänge: Zahlung verbucht, Buchung storniert, Beginn erreicht (Bezahlen gesperrt). Wie beim Treffen wird nichts davon
gespeichert.

**Kosten aufteilen.** Der Ablauf ist eine Kette von Prüfungen. Schritte: `checkShareChange` (bestätigt, organisierende Person, genau ein gekoppeltes Treffen, nicht abgesagt,
keine Zahlung; bei einer Einladung nach F-73 stattdessen `checkInvitationChange` ohne Treffen), Wahl „Gleichmäßig“ oder „Eigene Beträge“, `findShareError`, Speichern.

### Datenmodell (Stripe-Demo)
Die Datenbank ändert sich nicht. Es gibt keine Migration. Im Supabase-Modus bleibt `finalPriceCents` `null` (F-71 AK9). Im
Demo-Modus liegen die Zahlungsdaten im `localStorage` des Browsers, weil der Weg zu Stripe die Seite neu lädt (ADR-0015).
Treffen und Hallen bleiben im Arbeitsspeicher (ADR-0010). Selbst gestellte Anfragen liegen seit F-81 ebenfalls im `localStorage`
(`sportmate.booking-requests.v1`). Die Zahlungsdaten liegen unter `sportmate.payments`, `sportmate.payment-plans`,
`sportmate.payment-shares`, `sportmate.payment-invitations` und `sportmate.checkout-intents`. „Demo zurücksetzen“ löscht sie.

Tabelle: Zahlungsdaten im Demo-Modus (localStorage)
| Eintrag | Feld | Typ | Regel |
| --- | --- | --- | --- |
| `sportmate.payment-plans` je `bookingId` | plan | `PaymentPlan` | `{ mode: 'full' }` oder `{ mode: 'deposit', depositPercent }` mit ganzer Zahl 1–99; fehlt → `full`; nach der ersten Zahlung nicht änderbar |
| `sportmate.payment-shares` je `bookingId` | shares | `PaymentShare[]` | `userId`, `displayName`, `amountCents` (ganze Zahl ≥ 0); Summe = Endpreis; jede Person nimmt am gekoppelten Treffen teil oder ist eingeladen (F-73); Reihenfolge: organisierende Person, dann Beitrittsreihenfolge; leer = keine Aufteilung; nach der ersten Zahlung nicht änderbar |
| `sportmate.payments` (Liste) | payments | `PaymentRecord[]` | `checkoutSessionId` (eindeutig, `cs_test_…`), `bookingId`, `payerId`, `amountCents` (ganze Zahl, 50–99 999 999); nur über `evaluateCheckoutReturn` |
| `BookingRequest` (localStorage, F-81) | finalPriceCents | `number \| null` | ganze Zahl 0 bis `Number.MAX_SAFE_INTEGER`; nur bei `confirmed` gesetzt; 0 = nichts zu zahlen |

Beschädigte oder fremde Einträge im Speicher gelten als nicht vorhanden. Beträge über `Number.MAX_SAFE_INTEGER` oder nicht endliche
Werte führen zu „Dieser Betrag ist ungültig.“ (F-64 AK11a), nie zu einer Ausnahme.

### Sicherheitskonzept (Stripe-Demo)
Grundsatz: Der geheime Schlüssel verlässt den Server nie. Alles, was im Browser liegt, ist Anzeige für die Vorführung und keine
Buchhaltung; maßgeblich ist das Stripe-Dashboard im Testmodus.

- **Schlüssel:** nur `STRIPE_SECRET_KEY` (ohne `NEXT_PUBLIC_`), gelesen nur in Server-Modulen (`route.ts`, `StripeCheckoutGateway`).
  Der Build wird geprüft: `.next/static` enthält den Prüfwert nicht (F-64 M2). Antworten enthalten weder Schlüssel noch rohe Stripe-Fehler.
- **Nur Testmodus:** `sk_live_` und `rk_` gelten als „aus“; Session-Kennungen werden nur als `cs_test_…` mit höchstens 255 Zeichen
  angenommen.
- **Eingaben der Routen:** Der Server kennt die Buchung nicht. Er prüft den Betrag nur auf Form und Spanne. Die Zuordnung prüft die
  Rückkehrseite: Person, Bezahlt-Status und Betrag müssen zum erwarteten Anteil passen, sonst wird nichts verbucht. Eine
  serverseitige Betragsprüfung gehört zu F-69 (zurückgestellt).
- **Öffentliche Routen:** Die Routen verlangen keine Anmeldung, weil Demo-Konten nur im Browser existieren. Jede Person kann damit
  Test-Sessions im Stripe-Konto des Teams anlegen; es gibt keine Begrenzung der Anfragen (Risiko, siehe unten).
- **Daten an Stripe:** Betrag, Beschreibung der Buchung (Hallenname, Termin) und die Kennungen `bookingId` und `payerId`. Keine Namen,
  keine E-Mail-Adressen. Kartendaten gibt die Person nur bei Stripe ein. Die Datenschutzerklärung nennt Stripe (F-45).
- **Kein `service_role`**, kein Webhook, keine Tabelle, keine neue RLS-Regel.
- **NFR-7:** Die Betreiberin erhält nur `paymentState`; Teilnehmende sehen nur ihren eigenen Anteil; `x von y bezahlt` sieht nur die
  organisierende Person.

### Verteilungssicht (Stripe-Demo)
Auf Vercel kommt eine Laufzeit für Server-Funktionen hinzu, die die drei Routen ausführt. Sie spricht über K6 mit der Stripe-API.
Der Browser ruft die Routen über HTTPS auf und lädt die Checkout-Seite von Stripe im selben Tab. Supabase ist an der Stripe-Demo
nicht beteiligt. Das Diagramm im Abschnitt „Verteilungssicht“ zeigt die Knoten.

### Entwurfsprinzipien (Stripe-Demo)
- **Modularisierung und hohe Kohäsion:** je Regel eine Datei in `src/lib/payments`; Routen nur Verdrahtung.
- **Information Hiding:** Stripe-API und Schlüssel verbirgt `StripeCheckoutGateway`, URLs und HTTP-Status verbirgt `CheckoutClient`,
  Speicherformat verbirgt `LocalPaymentRepository`.
- **Lose Kopplung:** Oberfläche kennt nur `PaymentRepository` und `CheckoutClient`; Stripe ist austauschbar und im Test durch ein
  Testobjekt ersetzt.
- **Bewusste Abweichungen (ADR-0015):** Route Handler trotz ADR-0007; Zahlungsdaten im `localStorage` trotz ADR-0010; Kante
  `src/lib/venues` → `src/lib/payments` für Endpreisprüfung und Zahlungsstand (siehe Bausteine).

### Anforderung → Realisierung (Stripe-Demo)
Tabelle: Anforderung → Realisierung der Stripe-Demo
| Story | Bausteine | Schnittstellen | Daten |
| --- | --- | --- | --- |
| F-71 Endpreis beim Bestätigen | Betreiberbereich (Bestätigen-Dialog), „Meine Anfragen“, `euro-input`, `final-price`, `booking-status` | `decideRequest(…, finalPriceCents)`, `confirmBooking`, `parseEuroInput`, `findFinalPriceError` | `BookingRequest.finalPriceCents` (localStorage; Supabase `null`) |
| F-64 Halle bezahlen | „Meine Anfragen“, Bezahlknopf, Rückkehrseite, Routen `status`/`checkout`/`session`, `stripe-settings`, `payment-offer`, `payment-rules`, `checkout-request`, `checkout-return` | `CheckoutClient`, `CheckoutGateway`, `PaymentRepository.listPayments`/`recordPayment` | `sportmate.payments` (localStorage) |
| F-65 Voll oder Anzahlung | Wahl der Zahlungsart, `payment-plan`, `share-status` | `getPaymentPlan`, `savePaymentPlan`, `calculateAppAmount` | `sportmate.payment-plans` |
| F-66 Kosten aufteilen | Dialog „Kosten aufteilen“, `cost-split`, `share-change`, `friend-split` | `listShares`, `saveShares`, `EventRepository.listParticipants` (`userId`), `listEvents({ mine: true })` | `sportmate.payment-shares` |
| F-67 Eigenen Anteil bezahlen | Bereich „Hallenkosten“ im Treffen-Detail, Karte „Meine Treffen“, `share-progress` | `listSharesForViewer`, `checkPaymentAllowed`, `evaluateCheckoutReturn` | `sportmate.payments` |
| F-70 Zahlungsstand für die Betreiberin | Anfragekarte im Betreiberbereich, `booking-payment-state`, `operator-view` | `listPaymentStatesForVenue`, `toOperatorRequestView` (`paymentState`) | abgeleitet, nichts gespeichert |
| F-73 bis F-76, F-78 Verbindlich buchen, Zahlungsliste | „Meine Anfragen“, „Meine Treffen“, `friend-split`, `payment-rows`, `booking-duplicate` | `saveShares`, `listSharesForViewer` | Anteile, Einladungen |
| F-77 Halle löschen, F-72 Demo-Konto „Hallenbetreiber“ | Betreiberbereich | `VenueRepository.deleteVenue` (nur Demo) | Hallen im Arbeitsspeicher |
| F-79 Zahlungen nie doppelt auslösen | Rückkehrseite, `checkout-intent` | `saveIntent`, `listIntents`, `removeIntent` | `sportmate.checkout-intents` |
| F-80, F-81 Demo-Stand | Profil „Demo zurücksetzen“ | `clearDemoState` | eigene Anfragen im `localStorage` |
| F-68, F-69 | zurückgestellt (Paulo, 09.12.2026) | – | – |

### Risiken und offene Punkte (Stripe-Demo)
- **Vision:** Bezahlen und Kostenaufteilung sind Nicht-Ziele, FB-08 ist verworfen. Die Demo ist gemergt, bleibt aber auf den
  Demo-Modus begrenzt und zählt nicht zum Produktumfang. Eine Teamentscheidung dazu steht aus.
- **Stripe-Grenzen:** Der Mindestbetrag von 50 Cent steht in der Stripe-Dokumentation („Supported currencies“, geprüft am 26.12.2026).
  Unsere Obergrenze von 99 999 999 Cent liegt unter der dort genannten Grenze für die meisten Karten. Eine Session legt der Server mit
  dem geheimen Schlüssel an („Create a Checkout Session“; F-64 O1).
- **Betrag vom Browser:** Der Server prüft den Betrag nicht gegen die Buchung. Im Testmodus ohne Geld hinnehmbar; bei echtem Geld
  wäre das ein Fehler (F-69).
- **Öffentliche Checkout-Route ohne Begrenzung:** erlaubt beliebig viele Test-Sessions im Konto des Teams (F-64 O3).
- **Zahlungsstand im Browser fälschbar:** Er dient nur der Vorführung.
- **Vercel-Funktionen:** Erste Server-Funktion im Projekt. Kosten und Grenzen des kostenlosen Tarifs bei Einrichtung prüfen (offen).
- **Storno nach Zahlung:** keine automatische Erstattung; Hinweis offen (F-64 O4, F-67 O1).
- **Kante `venues` → `payments`:** Beide Pakete importieren sich gegenseitig. Eine Entscheidungsnotiz dazu gibt es nicht.

## Betrieb
- Hosting: Vercel, Produktion https://sportmate-gamma.vercel.app (Supabase-Modus). Am 26.12.2026 zeigte sie noch nicht den Stand von
  `main`: `/impressum` und `/datenschutz` lieferten 404. Die Ursache ist noch nicht geklärt.
- Daten: Supabase-Projekt des Teams (Region EU, Projekt-URL offen). Schema per Migration, Demodaten per
  `supabase/seed.sql` (vor jeder Präsentation erneut ausführen). Anleitung: `supabase/README.md`.
- Auslieferung: Aus welchem Branch Vercel baut, ist im Repository nicht belegt (offen).
- Ohne `NEXT_PUBLIC_SUPABASE_URL`/`_ANON_KEY` läuft jede Bereitstellung im lokalen Demo-Modus.
- Ortssuche (F-52): im Supabase-Modus an (Nominatim), im Demo-Modus feste Beispielliste. `NEXT_PUBLIC_PLACE_SEARCH=off` schaltet sie
  in beiden Modi ab (Groß-/Kleinschreibung und Rand-Leerzeichen egal); die Einstellung wirkt erst nach neuem Build. Eintrag in `.env.example`
  fehlt noch und ist Sache eines Menschen (Agenten schreiben keine `.env`-Dateien).
- Stripe-Demo (ADR-0015): Server-Umgebungsvariable `STRIPE_SECRET_KEY` mit einem Testschlüssel `sk_test_…`,
  nur in einer Vercel-Vorschau im Demo-Modus (ohne `NEXT_PUBLIC_SUPABASE_*`). Nie mit Präfix `NEXT_PUBLIC_`, nie ein Live-Schlüssel.
  Ohne den Schlüssel ist Bezahlen unsichtbar. Den Schlüssel trägt ein Mensch auf Vercel ein; den Eintrag in `.env.example` setzt
  ebenfalls ein Mensch. Neue Abhängigkeit `stripe` in `package.json`. Zahlungen prüft das Team im Stripe-Dashboard (Testmodus).

## Risiken und offene Punkte
- **Prüfung durch einen Menschen:** Migrationen und Seed (Rechte, Schema) hat noch niemand vollständig gelesen.
- **Datenbank:** Die Migrationen `0001` bis `0010` sind live angewendet (Prüfabfrage 26.12.2026), Regeln und Rechte lokal von Hand
  geprüft. Es fehlen automatische Integrationstests ab `0003` und das menschliche Lesen der Migrationen. Sechs Kopfkommentare
  nennen noch „nicht ausgeführt“ (REV-09).
- **Automatischer Paralleltest fehlt:** Gleichzeitige Beitritte und Bestätigungen haben wir am 26.12.2026 nur von Hand auf einem lokalen PostgreSQL geprüft (`docs/testing/supabase-pruefung.md`).
- **Ungeprüfte Zeilentypen:** `data as unknown as EventRow` ohne Laufzeitprüfung (REV-13); `organizer_id` für `anon` lesbar (REV-10, Entscheidung offen).
- **Doppelte Regeln TS/SQL:** Abweichungen möglich; Kostenobergrenze angeglichen (Migration `0002`, REV-08), Höchstdauer 12 h jetzt auch in der Kernlogik (BUG-04).
- **Koordinaten der Demotreffen** nicht nachgemessen; vor Demo prüfen (lokal und Seed gleich halten).
- **OpenFreeMap** ohne Verfügbarkeitszusage; Fallback ist Pflicht. Die Datenschutzerklärung nennt den Dienst (F-45).
- **Nominatim (F-52)** ohne Verfügbarkeitszusage, Zugang kann entzogen werden; die Grenze 1 Anfrage pro Sekunde gilt für die ganze App, die Drossel im Browser schützt nur je Person (SEC-08). Fällt der Dienst aus, bleibt Erstellen mit Karte von Hand möglich (AK6). Die Datenschutzerklärung nennt den Dienst (F-45).
- **Supabase kostenloser Tarif:** Pausieren inaktiver Projekte möglich (Grenzen bei Einrichtung prüfen).
- **Stripe-Demo (ADR-0015):** widerspricht dem Nicht-Ziel „Bezahlung“ der Vision; Teamentscheidung offen. Einzelrisiken im Abschnitt
  „Erweiterung Stripe-Demo“.
- **E-Mail-Bestätigung** für echten Betrieb offen. Die Mindestlänge des Passworts bleibt bei 8 Zeichen (Teamentscheidung 26.12.2026).
- **Vision und Qualitätsziele** sind ein Entwurf; das Team hat sie noch nicht freigegeben.
- Zurückgestellt (Stories offen): Treffen bearbeiten, Hinweise/Benachrichtigungen, Umkreissuche/GPS, Bewertungen,
  Filter für Hallen (F-38), Hinweis zur Entscheidung (F-41).
