# SportMate – Architektur und Entwurf

## 1. Überblick und Notation

SportMate ist eine mobile Web-App (Next.js) mit Supabase als verwaltetem Backend. Die Karte ist der Startbildschirm,
die Trefferliste liegt in einem Bottom Sheet darüber. Ohne Supabase-Konfiguration läuft dieselbe App im lokalen
Demo-Modus vollständig im Browser.

Die Architektur baut auf dem Entwurf aus Präsentation 3 (27.10.2026) auf; die Freigabe durch das Team ist offen. Seitdem kamen
dazu:

Tabelle: Erweiterungen der Architektur

| Datum | Erweiterung | Neue Teile | Entscheidung |
| --- | --- | --- | --- |
| 07.12.2026 | Hallenpilot (E-8) | `src/lib/venues`, `VenueRepository`, Tabellen `venues`, `venue_opening_hours`, `booking_requests`, Spalte `events.booking_id` | ADR-0011 bis ADR-0013 |
| 08.12.2026 | Ortssuche (F-52) | `src/lib/geocoding`, Dienst Nominatim | ADR-0014 |
| Dezember 2026 | Hallenbilder (F-61), Profil (F-03), Melden und Blockieren (F-63) | `VenueImageRepository`, `ProfileRepository`, `ModerationRepository`, Tabellen `venue_images`, `user_blocks`, `user_reports` | keine eigene Notiz |
| 14.12.2026 | Stripe-Demo (F-64 bis F-83, ohne F-68 und F-69) | `src/lib/payments`, drei Server-Routen, `PaymentRepository`, `CheckoutGateway` | ADR-0015 |

Schichten und Datenmodi blieben dabei gleich. Alle Migrationen `0001` bis `0010` sind auf der Live-Datenbank angewendet (geprüft am
26.12.2026). Ein Mensch hat sie noch nicht gelesen.

Alle Diagramme in Mermaid, damit sie im Repo versioniert und im Pull Request geprüft werden. Die Notation folgt UML 2;
wo Mermaid eine UML-Diagrammart nicht kennt (Komponenten-, Paket-, Aktivitäts-, Verteilungs-, Anwendungsfalldiagramm),
wird sie mit einem Flussdiagramm nachgebildet und die Abbildungsregel unter dem Diagramm genannt.

| Sicht | UML-Diagrammart | Umsetzung in Mermaid | Warum diese |
| --- | --- | --- | --- |
| Anforderungen aus Nutzersicht | Anwendungsfalldiagramm | Flowchart, Systemgrenze als Subgraph (Dokument „Anforderungen“, Abschnitt 5.0) | zeigt Akteure, Anwendungsfälle und `«include»`/`«extend»` auf einen Blick |
| Bausteine und Abhängigkeiten | Komponentendiagramm | Flowchart mit Subgraphen je Schicht | zeigt Module, Schnittstellen und Konnektoren |
| Schichten und Ordner | Paketdiagramm | Flowchart, Pakete als Subgraphen, `«import»`-Kanten | zeigt die tatsächlichen Importbeziehungen zwischen den Ordnern und damit die Abhängigkeitsrichtung |
| Ablauf aus Sicht der Nutzerin | Aktivitätsdiagramm | Flowchart mit Start-/Endknoten, Aktionen und Entscheidungen | zeigt Verzweigungen (Gast/angemeldet, voll/frei) und Fehlerwege in einem Ablauf |
| Abläufe zwischen Bausteinen | Sequenzdiagramm | `sequenceDiagram` | zeigt Reihenfolge der Aufrufe über Modul- und Systemgrenzen, auch Nebenläufigkeit (`par`) |
| Zustände eines Treffens bzw. einer Hallenanfrage | Zustandsdiagramm | `stateDiagram-v2` | Treffen und Hallenanfragen haben gespeicherte Zustände mit klaren, rollenabhängigen Übergängen |
| Struktur der Kernlogik | Klassendiagramm | `classDiagram` | zeigt Typen, Schnittstelle und Umsetzungen; Module ohne Klassen als `<<module>>` |
| Daten | ER-Diagramm + Feldtabelle | `erDiagram` | Beziehungen und Kardinalitäten; Regeln stehen in der Tabelle |
| Verteilung | Verteilungsdiagramm | Flowchart, Knoten (`«device»`, `«execution environment»`) als Subgraphen | zeigt Laufzeitknoten, Artefakte und Protokolle, getrennt für Produktion und Demo-Modus |

Die Diagramme zum Hallenpilot (Sequenz „Halle anfragen und bestätigen“, Zustände einer Hallenanfrage, Klassen- und
ER-Erweiterung) sind aus `docs/architecture.md`, Abschnitt „Erweiterung E-8“, übernommen; Komponenten-, Paket- und
Verteilungsdiagramm wurden um die Bausteine des Hallenpilots ergänzt und gegen `src/` auf Stand `7685d8a` geprüft. Die
Diagramme je Use Case in Kapitel 5 stammen aus dem Diagrammkatalog `docs/diagramme/`. Die Nummern der Abbildungen vergibt
die PDF-Erzeugung.

## 2. Architekturtreiber und Randbedingungen

Die Qualitätsziele stützen sich auf die Ziele und Messgrößen in `docs/vision.md`,
auf `docs/design.md` und auf die Vorarbeit aus Präsentation 3.

| Qualitätsmerkmal | Konkrete Anforderung | Folge für die Architektur |
| --- | --- | --- |
| 1. Bedienbarkeit (mobil) | Treffen in der Nähe in wenigen Sekunden finden; App wirkt wie eine native Mobile-App; Karte nicht fremd (Prototyp-Kritik, design.md) | Mobile-first, Karte als Startbildschirm, Bottom Sheet (ADR-0005); Vektorkarte mit Tokens (ADR-0004); Karte und Liste aus einer Trefferquelle |
| 2. Korrektheit/Zuverlässigkeit der Teilnahme | Ein Treffen wird nie überbucht, auch wenn zwei Personen gleichzeitig den letzten Platz nehmen | Atomare Postgres-Funktionen mit Zeilensperre + Check-Constraint (ADR-0006) |
| 3. Sicherheit und Datenschutz | Nur eigene Teilnahmen lesbar; Fremde sehen Belegung, nicht Namen; keine E-Mail öffentlich; keine Demo-Identitäten auf dem Server | RLS je Tabelle, Schreiben nur per RPC mit `auth.uid()` (ADR-0002, ADR-0007); Profile nur mit Anzeigename |
| 4. Wartbarkeit/Testbarkeit | Kernlogik per Mutation Testing prüfbar; Tests ohne Server und Netz; Agenten arbeiten parallel | Reine Kernlogik in `src/lib/events` ohne I/O; Repository-Schnittstelle mit lokaler Umsetzung (ADR-0003); kleine Dateien mit einer Aufgabe |
| 5. Verfügbarkeit in der Demo | Präsentation funktioniert ohne Netz und ohne Supabase | Lokaler Demo-Modus, Karten-Fallback "Karte offline" |
| E-8 Korrektheit (NFR-6) | Eine Hallenzeit ist nie zweimal „Bestätigt“, auch bei gleichzeitigen Bestätigungen | Prüfung in Kernlogik + Zeilensperre in `decide_booking_request` + Exclusion-Constraint (ADR-0012, Abschnitt 7.3) |
| E-8 Datenschutz (NFR-7) | Betreiber erhält nur Name und Kontakt der verantwortlichen Person; Gruppen sehen fremde Buchungen nur als „Belegt“ | Anfrage speichert keine Teilnehmenden; `OperatorRequestView` ohne Konto-Kennung; `list_venue_occupancy` liefert nur Zeitspannen (Abschnitt 7.3) |
| E-8 Ehrlichkeit (FB-24, FB-25) | „Angefragt“ ist keine Buchung; freie Zeiten sind nicht garantiert | Zustandsautomat mit getrenntem Status (Zustandsdiagramm „Hallenanfrage“), fester Hinweistext in der Kernlogik |

Quelle für Qualitätsmerkmale als Architekturtreiber: Len Bass, Paul Clements, Rick Kazman,
"Software Architecture in Practice", 3. Auflage, 2012.

### Randbedingungen
- Technik: Next.js (App Router) + TypeScript, Vitest, Playwright; SE-Eval misst ohne Umbau (CLAUDE.md).
- Backend Supabase (Auth, Postgres, RLS), Hosting Vercel, Karte MapLibre GL + OpenFreeMap, Animation `motion`, Symbole `lucide-react`.
- Budget: kostenlose Tarife; kein kostenpflichtiger Kartendienst, kein API-Key für die Karte.
- Zeit: Semesterprojekt, kleines Team; Agentenprozess mit Freigabepunkten (`docs/prozess.md`).
- Recht: DSGVO – Datensparsamkeit, keine Standortspeicherung, Datenschutzerklärung nennt externe Dienste wie die Kartenkacheln (F-45).
- Keine Secrets im Code, kein `service_role`-Schlüssel in der App. Der Stripe-Testschlüssel steht nur in einer
  Server-Umgebungsvariable (ADR-0015).
- Alle Texte deutsch; Gestaltung verbindlich nach `docs/design.md`.

## 3. Architekturstil, Begründung und verworfene Alternativen

**Modularer Monolith** (eine Next.js-Anwendung) mit **Schichten innerhalb des Browsers** und einem
verwalteten Backend (Supabase) als zweitem Laufzeitknoten. Innerhalb der App: Oberfläche → Kernlogik,
Oberfläche → Datenzugriff (Schnittstelle), Datenzugriff → Kernlogik; die Kernlogik hängt von nichts ab
(Präzisierung der CLAUDE.md-Regel, angenommen am 26.12.2026: ADR-0003).

Verworfene Alternativen: getrenntes REST-Backend oder Microservices (zu viel Betrieb für eng gekoppelte
Abläufe, ADR-0001); eigene Route-Handler-Schicht zwischen Browser und Supabase (kein Sicherheitsgewinn
gegenüber RLS, ADR-0007). Einzige Ausnahme sind drei Server-Routen der Stripe-Demo: Der geheime Zahlungsschlüssel
darf nicht in den Browser (ADR-0015). Quellen: Martin Fowler, "MonolithFirst" (2015); Repository-Muster nach
Martin Fowler, "Patterns of Enterprise Application Architecture" (2002).

## 4. Bausteine und Schnittstellen (Komponentensicht)

### 4.1 Bausteine

Die Abbildung zeigt die Bausteine der drei
Schichten innerhalb der Next.js-App und die externen Dienste. Gestrichelte Kanten bedeuten „implementiert“
(Realisierung einer Schnittstelle), K1–K6 sind die Konnektoren, die unter dem Diagramm beschrieben sind.

```mermaid
flowchart TD
  subgraph UI["Oberfläche (src/app, src/components, src/hooks)"]
    Pages["Seiten / Routen<br/>Startseite, Entdecken, Treffen-Detail, Meine Treffen, Erstellen, Profil, Anmelden,<br/>Halle, Meine Anfragen, Betreiberbereich (E-8), Impressum, Datenschutz"]
    VenueUI["Hallen-Bereich (E-8)<br/>components/venues"]
    MapStage["Kartenbühne<br/>components/map (MapLibre, Offline-Karte, Marker-/Gruppen-Pillen)"]
    Sheet["Bottom Sheet + Trefferliste + Detail<br/>components/sheet, discover, event"]
    Form["Erstellen-Assistent<br/>components/create-event"]
    Nav["Tab-Leiste / Seitenleiste<br/>components/navigation"]
    Hooks["Hooks<br/>use-event-list, use-event-detail, use-participation, use-dialog-focus, use-venue-query"]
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
    VenueCore["venues (E-8)<br/>Hallen, Anfragen, Konflikt, Belegung"]
  end
  subgraph DATA["Datenzugriff (src/lib/data)"]
    Port["EventRepository, VenueRepository (E-8)<br/>(Schnittstellen)"]
    AuthPort["AuthGateway<br/>(Schnittstelle)"]
    Factory["data-services<br/>Wahl lokal/Supabase"]
    MorePorts["ProfileRepository, ModerationRepository, VenueImageRepository<br/>(Schnittstellen, je lokal und Supabase)"]
    PayPort["PaymentRepository (nur lokal), CheckoutClient (Browser)"]
    Gateway["CheckoutGateway, StripeCheckoutGateway<br/>(nur Server)"]
    Local["LocalEventRepository + LocalVenueRepository + LocalAuthGateway<br/>Treffen und Hallen im Arbeitsspeicher, Konten/Sitzung in localStorage (ADR-0010)"]
    Remote["SupabaseEventRepository + SupabaseVenueRepository + SupabaseAuthGateway<br/>supabase-js, Fehlerübersetzung"]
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
  Pages --> VenueUI
  VenueUI --> VenueCore
  Local & Remote --> VenueCore
  VenueCore --> Model
```

Abbildung: Komponentendiagramm – Bausteine und Konnektoren


Konnektoren: **K1** TypeScript-Aufruf über die Schnittstelle (asynchron, Promise); **K2** HTTPS zur
Supabase Data API (PostgREST: Tabellenlesen, `rpc()`), Nutzer-JWT im Header; **K3** HTTPS zu Supabase Auth
(E-Mail/Passwort, Sitzung im Browser); **K4** HTTPS zu OpenFreeMap (Stil-JSON, Vektorkacheln, Schriften); **K5** HTTPS zum öffentlichen
Nominatim-Dienst der OpenStreetMap Foundation (GET `/search`, JSON; nur PLZ, Ort, Straße; höchstens 1 Anfrage pro Sekunde je Browser,
nur auf Knopfdruck, ADR-0014); **K6** HTTPS vom Vercel-Server zur Stripe-API (nur Testmodus, ADR-0015).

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
| `data-services` | Wahl lokal/Supabase anhand der Umgebungsvariablen; eine Instanz je Browser; seit E-8 zusätzlich `venues: VenueRepository`, seit F-52 `placeSearch` (`NEXT_PUBLIC_PLACE_SEARCH=off` schaltet die Ortssuche ab) | beide Umsetzungen, `PlaceSearch` | Konfiguration |
| `PlaceSearch` (`src/lib/geocoding`, F-52) | Vertrag der Ortssuche: PLZ, Ort, Straße (optional) → Kartenpunkt oder „nicht gefunden“; Eingabeprüfung (`validatePlaceQuery`), Drossel mit Zwischenspeicher (`createThrottledPlaceSearch`), Meldungstexte, Quellenangabe | Kernlogik-Typen (`GeoPoint`) | Dienst (Nominatim), URL-Bau, Antwortformat, Zeitgrenze |
| `NominatimPlaceSearch`, `DemoPlaceSearch`, `PlaceSearchUnavailable` (F-52) | Echter Betrieb: `fetch` an Nominatim (`countrycodes=de`, `limit=1`, `accept-language=de`, 8 s, `credentials: 'omit'`); Demo-Modus und Tests: feste Beispielliste ohne Netz; abgeschaltet: meldet immer „nicht erreichbar“ | `PlaceSearch` | Nominatim-Parameter, Antwortprüfung (`lat`/`lon` als Text, endlich, ±90/±180) |
| Hallen-Bereich (`components/venues`, E-8) | Hallenseite mit „Auf einen Blick“ (Ausstattung, Hallenregeln), Bildergalerie (F-61, seit 09.12.2026 statt der Standortkarte), Belegungskalender und Anfrageformular, Meine Anfragen, Betreiberbereich (Anfragen entscheiden, Hallen anlegen/bearbeiten), Hallenliste in Entdecken (Zeilen klappen auf, Belegung in der Zeile, F-37 seit 07.12.2026) | `VenueRepository` (über `app-services`, Hook `use-venue-query`), `src/lib/venues` | Formularzustand |
| `src/lib/venues` (E-8) | Fachregeln Hallenpilot: Halle und Anfrage prüfen, Richtpreis, Zustandsübergänge, Überlappung `[Beginn, Ende)`, 7-Tage-Belegung, Kopplung Treffen ↔ Buchung, Betreibersicht ohne Konto-Kennung, Demohallen | `src/lib/events` (Sportarten, Berliner Kalendertag, Terminformat) | Regeldetails, Meldungstexte |
| `VenueRepository` mit `LocalVenueRepository`, `SupabaseVenueRepository` (E-8) | Vertrag für Hallen, Anfragen, Rolle und Belegung; lokal im Arbeitsspeicher (Rolle und eigene Anfragen in `localStorage`, F-81), Supabase: Tabellen lesen, Schreiben per RPC (`venue-row-mapping`, `booking-row-mapping`) | `src/lib/venues`, `@supabase/supabase-js` | Tabellen, RPC-Namen, Fehlercodes |
| `ProfileRepository`, `src/lib/profile` (F-03) | Öffentliches Profil lesen, eigenes Profil ändern; Regeln für Name, Kurztext, Gegend, Altersgruppe und bis zu 6 Sportarten | Kernlogik-Typen, `event-model` | Speicherort, Spaltennamen, JSON-Format der Sportarten |
| `ModerationRepository`, `src/lib/moderation` (F-63) | Blockieren, Melden, Blockierliste, eigene Sperre; Sperre ab Meldungen von 3 verschiedenen Personen | Kernlogik-Typen | wer gemeldet hat, Zählung der Meldungen |
| `VenueImageRepository`, `venue-images` (F-61) | Bilder einer Halle listen, hochladen, löschen, Titelbild wählen; höchstens 8 Bilder, je 5 MB, JPEG, PNG oder WebP | `src/lib/venues` | Speicher-Bucket, Dateipfade |
| `src/lib/payments`, `components/payments` (F-64 bis F-83) | Regeln und Ansichten zum Bezahlen im Demo-Modus: Endpreis, Anzahlung, Aufteilung, Anteile, Zahlungsstand | `src/lib/venues`, `src/lib/events` | Rechenweg, Grenzwerte |
| `PaymentRepository`, `CheckoutClient` | Zahlungen, Zahlungsart und Anteile je Buchung im `localStorage`; Aufruf der eigenen Server-Routen. Im Supabase-Modus gibt es kein Bezahlen (`payments` ist `null`) | `src/lib/payments` | Speicherschlüssel, URLs |
| `src/app/api/stripe`, `CheckoutGateway` (nur Server) | Drei Routen: Status, Checkout anlegen, Zahlung prüfen | `src/lib/payments`, Paket `stripe` | geheimer Schlüssel, Stripe-API, Fehlertexte |
| `src/lib/legal`, `components/legal` (F-44, F-45) | Impressum und Datenschutzerklärung mit den genutzten Diensten | nichts | – |
| Supabase (extern) | Konten, Sitzungen, Daten, RLS, atomare Fachoperationen | – | Passwörter, Sperren, Rechte |
| Nominatim (extern, OpenStreetMap Foundation) | Geocoding für die Ortssuche (F-52); öffentlicher Dienst ohne Verfügbarkeitszusage, Nutzungsregeln in ADR-0014 | – | Kartendatenbank |
| Stripe (extern) | Checkout-Seite im Testmodus (ADR-0015) | – | Kartendaten, Zahlungsabwicklung |

### 4.2 Schnittstellen

Was ein Baustein anderen anbietet. Alles andere ist intern.

#### EventRepository (`src/lib/data/event-repository.ts`)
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

#### PlaceSearch (`src/lib/geocoding/place-search.ts`, F-52, ADR-0014)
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

#### Kernlogik (`src/lib/events`, Auswahl)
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

#### Supabase-RPC (Postgres-Funktionen, `supabase/migrations/0001_initial_schema.sql`; `join_event` und `create_event` ersetzt durch `0006_no_overlapping_participation.sql`)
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

#### VenueRepository (`src/lib/data/venue-repository.ts`, E-8)
Alle Methoden asynchron. Fachfehler: `VenueError` mit deutscher Meldung (optional `field`); technische Fehler: `Error`.
Quelle: `docs/architecture.md`, „Schnittstelle VenueRepository“.

| Funktion (Signatur) | Vorbedingung | Nachbedingung | Fehlerfälle (Auswahl) |
| --- | --- | --- | --- |
| `listVenues()`, `getVenue(venueId)`, `listOwnVenues()` | – | Hallen nach Name / eine Halle oder `null` / eigene Hallen (Gäste: leer) | Netzfehler → `Error` |
| `isOperator()`; optional `setDemoOperatorRole(enabled)` nur im Demo-Modus | angemeldet (nur der Demo-Umschalter) | Rolle gelesen; im Demo-Modus „Demo: als Betreiber ansehen“; im Supabase-Modus vergibt das Team die Rolle (F-42 AK4) | `AUTH_REQUIRED` |
| `saveVenue(input, venueId?)` | Rolle Betreiber; beim Bearbeiten Eigentümer | Halle angelegt bzw. geändert, Zeitfenster ersetzt | `NOT_OPERATOR_ROLE`, `NOT_VENUE_OPERATOR`, `VENUE_NOT_FOUND`, `INVALID_INPUT` |
| `requestBooking(input)` | angemeldet; `validateBookingInput` erfüllt | neue Anfrage `requested`, Richtpreis serverseitig berechnet | `RULES_NOT_ACCEPTED`, `SPORT_NOT_OFFERED`, `START_IN_PAST`, `OUTSIDE_OPENING_HOURS`, `INVALID_INPUT` |
| `listMyRequests()`, `listOperatorRequests()` | – | eigene Anfragen / Anfragen zu eigenen Hallen ohne Konto-Kennung (NFR-7) | Netzfehler |
| `decideRequest(requestId, 'confirm' \| 'decline', finalPriceCents?)` | Betreiber der Halle; Endpreis nur im Demo-Modus mit Bezahlen (F-71) | `confirmed` bzw. `declined` | `NOT_VENUE_OPERATOR`, `REQUEST_DECIDED`, `BOOKING_CONFLICT` → „In dieser Zeit ist die Halle bereits bestätigt vergeben.“, `BOOKING_STARTED` |
| `deleteVenue?(venueId)` | nur Demo-Modus, eigene Halle (F-77) | Halle gelöscht; im Supabase-Modus fehlt die Methode | fremde oder unbekannte Halle → `VenueError` |
| `cancelRequest(requestId)` | anfragende Person, vor Beginn | `cancelled`; verknüpfte Treffen verlieren „Halle gebucht“ | `NOT_REQUESTER`, `REQUEST_CLOSED`, `BOOKING_STARTED` |
| `listOccupancy(venueId, fromIso, toIso)` | – | Betreiber: angefragt + bestätigt mit Kurzangabe; alle anderen: nur bestätigte Zeitspannen ohne Personendaten | Netzfehler |

`EventRepository.createEvent` nimmt seit F-50 optional `bookingId` an (Fehler `BOOKING_NOT_FOUND`, `BOOKING_NOT_OWN`,
`BOOKING_NOT_CONFIRMED`, `EVENT_OUTSIDE_BOOKING`). Neue RPCs in Migration `0003`: `save_venue`,
`request_booking`, `decide_booking_request`, `cancel_booking_request`, `list_venue_occupancy` (auch für `anon`, nur
Zeitspannen) und `create_event` mit zusätzlichem Parameter `p_booking_id`; alle wie bisher `security definer`,
`set search_path = ''`, Identität nur aus `auth.uid()`.

#### Weitere Schnittstellen (`src/lib/data`)
Alle Methoden sind asynchron. Technische Fehler liefern `Error`.

Tabelle: Schnittstellen für Profil, Hallenbilder, Melden und Bezahlen

| Schnittstelle | Funktion | Wirkung | Regeln und Fehlerfälle |
| --- | --- | --- | --- |
| `ProfileRepository` | `getProfile(userId)` | öffentliches Profil oder `null` | ohne E-Mail (F-03 AK3) |
| `ProfileRepository` | `updateOwnProfile(input)` | ändert nur das eigene Profil | angemeldet; Name 2–40 Zeichen, Kurztext bis 200, Gegend bis 40, höchstens 6 Sportarten; sonst `ProfileError` |
| `VenueImageRepository` | `listImages(venueId)` | Bilder der Halle, Titelbild zuerst | auch für Gäste |
| `VenueImageRepository` | `uploadImage`, `deleteImage`, `setCoverImage` | Bild hinzufügen, löschen, als Titelbild wählen | nur Betreiber der Halle; höchstens 8 Bilder, je 5 MB, JPEG, PNG oder WebP; sonst `VenueError` |
| `ModerationRepository` | `blockUser`, `unblockUser`, `listBlockedUsers` | Person blockieren, freigeben, eigene Liste | angemeldet; blockierte Personen werden aus eigenen kommenden Treffen entfernt |
| `ModerationRepository` | `reportUser(userId, input)` | meldet eine Person einmal mit Grund, Text bis 500 Zeichen | nur nach einem gemeinsamen Treffen; ab 3 verschiedenen Meldenden ist das Konto gesperrt |
| `ModerationRepository` | `isOwnAccountBanned()` | eigene Sperre abfragen | Gäste: `false` |
| `PaymentRepository` | `recordPayment`, `listPayments` | Zahlung verbuchen, Zahlungen einer Buchung lesen | gleiche Stripe-Sitzung zählt nur einmal |
| `PaymentRepository` | `getPaymentPlan`, `savePaymentPlan`, `listShares`, `saveShares` | Zahlungsart und Anteile lesen und speichern | nur organisierende Person (bei der Zahlungsart prüft das die Oberfläche), nicht mehr nach der ersten Zahlung; sonst `PaymentError` |
| `PaymentRepository` | `listSharesForViewer`, `listPaymentStatesForVenue` | eigene Einladungen; Zahlungsstand je Buchung für den Betreiber | nur eigene Halle |
| `CheckoutGateway` (Server) | `createSession`, `getSession` | Checkout bei Stripe anlegen und prüfen | nur Testschlüssel `sk_test_…` |
| `CheckoutClient` (Browser) | `isEnabled`, `startCheckout`, `fetchSession` | ruft die drei eigenen Routen auf | ohne Schlüssel ist Bezahlen unsichtbar |

### 4.3 Ordnerstruktur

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

### 4.4 Paketdiagramm der Schichten

Jedes Paket entspricht einem Ordner unter `src/`;
eine Kante `«import»` bedeutet, dass mindestens eine Datei (ohne Tests) aus dem Zielpaket importiert. Die Kanten sind aus
den `import`-Anweisungen im Stand `92d070d` ausgezählt, nicht aus der Planung übernommen; die Kanten zu `lib/venues` (E-8)
sind auf Stand `7685d8a` ausgezählt. Keine Kante zeigt von `lib` zurück in die Oberfläche; `lib/events`, `lib/auth` und
`lib/venues` hängen von keinem Datenzugriff ab. Die Kanten zu `lib/geocoding` (F-52) sind auf Stand `a0223a2` ausgezählt. Die Kanten zu
`lib/payments`, `lib/profile`, `lib/moderation` und `lib/legal` haben wir am 26.12.2026 auf Stand `e549c0d` ergänzt.

```mermaid
flowchart TB
  subgraph OF["«layer» Oberfläche"]
    APP["«package»<br/>app<br/>Routen (App Router)"]
    COMP["«package»<br/>components<br/>app, auth, card, create-event, discover, event, landing,<br/>legal, map, moderation, my-events, navigation,<br/>payments, profile, settings, sheet, venues"]
    HOOKS["«package»<br/>hooks<br/>use-event-list, use-event-detail,<br/>use-participation, use-profile, use-blocked-users,<br/>use-dialog-focus, use-media-query, use-venue-query"]
  end
  subgraph KL["«layer» Kernlogik (rein, ohne I/O)"]
    EV["«package»<br/>lib/events"]
    AU["«package»<br/>lib/auth"]
    MAP["«package»<br/>lib/map"]
    UI["«package»<br/>lib/ui"]
    VEN["«package»<br/>lib/venues (E-8)"]
    GEO["«package»<br/>lib/geocoding (F-52)<br/>PlaceSearch, Nominatim, Demo"]
    PAY["«package»<br/>lib/payments"]
    PRO["«package»<br/>lib/profile, lib/moderation"]
    LEG["«package»<br/>lib/legal"]
  end
  subgraph DZ["«layer» Datenzugriff"]
    DATA["«package»<br/>lib/data<br/>…Repository, AuthGateway, CheckoutGateway,<br/>Local…, Supabase…, data-services"]
  end
  EXT["«external»<br/>@supabase/supabase-js"]
  STR["«external»<br/>stripe (nur Server)"]

  APP -->|«import»| COMP
  COMP -->|«import»| HOOKS
  HOOKS -->|«import» app-services, Toasts| COMP
  COMP -->|«import»| EV
  COMP -->|«import»| MAP
  COMP -->|«import»| UI
  HOOKS -->|«import»| EV
  HOOKS -->|«import»| UI
  COMP -->|«import» app-services, auth-form, Typ in booking-choice| DATA
  DATA -->|«import»| EV
  DATA -->|«import»| AU
  EV -->|«import» AuthError| AU
  MAP -->|«import» Typen| EV
  DATA -->|«import»| EXT
  COMP -->|«import»| VEN
  HOOKS -->|«import» Typ VenueRepository| DATA
  DATA -->|«import»| VEN
  VEN -->|«import» Sportarten, Kalendertag, Terminformat| EV
  EV -->|«import» VenueError| VEN
  COMP -->|«import» PlaceSearch, Meldungen| GEO
  DATA -->|«import» Umsetzungen wählen| GEO
  APP -->|«import» Server-Routen| PAY
  APP -->|«import» Server-Routen| DATA
  COMP -->|«import»| PAY
  COMP -->|«import»| PRO
  COMP -->|«import»| LEG
  DATA -->|«import»| PAY
  DATA -->|«import»| PRO
  DATA -->|«import»| STR
  PAY -->|«import»| VEN
  PAY -->|«import»| EV
  VEN -->|«import» Endpreis, Zahlungsstand| PAY
  EV -->|«import» booking-entries| PAY
  PRO -->|«import» Typen| EV
  EV -->|«import» Fehlertypen| PRO
```

Abbildung: Paketdiagramm – Schichten und Importbeziehungen


Abweichungen von der einfachen Regel „Oberfläche → Kernlogik → Datenzugriff“ (`CLAUDE.md`): (1) Datenzugriff → Kernlogik
statt umgekehrt, damit die Kernlogik nichts von Speicherorten weiß (ADR-0003, angenommen am 26.12.2026). (2) `hooks` und
`components/app` importieren sich gegenseitig: Die Hooks holen die `DataServices` über `app-services` aus
`components/app`, die Komponenten nutzen die Hooks. Das ist ein Zyklus auf Paketebene, nicht auf Dateiebene; er ist bisher
in keiner Entscheidungsnotiz beschrieben (offen). (3) Nur drei Komponenten importieren ausführbaren Code aus `lib/data`
(`components/app/app-services.tsx`, `components/auth/auth-form.tsx` für `AuthError`, `components/profile/profile-view.tsx` für
„Demo zurücksetzen“), keine importiert `@supabase/*`.
Seit E-8 kommen zwei reine Typ-Importe von `VenueRepository` hinzu (`hooks/use-venue-query.ts`,
`components/create-event/booking-choice.tsx`). (4) **Neu mit E-8:** `lib/events` und `lib/venues` importieren sich
gegenseitig: `venues` nutzt Sportarten, Berliner Kalendertag und Terminformat aus `events` (laut Architektur erlaubt),
`events/failure-message.ts` importiert `VenueError`, damit alle Fehlermeldungen an einer Stelle übersetzt werden. Das ist
ein Zyklus auf Paketebene ohne Laufzeitzyklus; der Review von F-43 stuft ihn als „sollte“ ein, er steht in
`docs/tech-debt.md` (Vorschlag: gemeinsamer Fehlertyp in eigenem Modul). (5) Weitere gegenseitige Abhängigkeiten kamen im Dezember
dazu: `lib/payments` mit `lib/venues` und `lib/events` sowie `lib/events` mit `lib/profile` und `lib/moderation` (Fehlertypen in
`failure-message.ts`). Eine Entscheidungsnotiz zu diesen Zyklen gibt es nicht. (6) Die Server-Routen in `src/app/api/stripe`
importieren `lib/data` direkt, weil sie das `CheckoutGateway` verdrahten (ADR-0015).

## 5. Verhalten (Aktivitäts-, Sequenz- und Zustandsdiagramme)

### Aktivitätsdiagramm: Treffen finden und beitreten

Der Ablauf zeigt den
Kernweg einer neuen Person von der Startseite bis „Du bist dabei“. Die Entscheidung „Button-Zustand“ trifft
`resolveJoinAction` mit `checkJoinAvailability` im Browser; die verbindliche Platzprüfung macht danach das Repository
(Supabase: `join_event` mit Zeilensperre, lokal: `addParticipant`). Deshalb gibt es zwei „voll“-Wege: vorab (Button
„Ausgebucht“, deaktiviert) und beim Absenden (jemand war schneller, Meldung „Leider gerade ausgebucht.“).

```mermaid
flowchart TD
  Start(((Start))) --> A1[Startseite oder /entdecken öffnen]
  A1 --> A2[Karte und Liste kommender Treffen ansehen]
  A2 --> A3[Sportart, Zeitraum, Niveau oder Freitext filtern]
  A3 --> D1{Treffer vorhanden?}
  D1 -- nein --> A4[Leerzustand mit Filter zurücksetzen]
  A4 --> A3
  D1 -- ja --> A5[Treffen wählen: Detail im Bottom Sheet,<br/>Karte fliegt zum Treffpunkt]
  A5 --> A6[Angaben prüfen: Termin, Treffpunkt, Niveau,<br/>Alter, freie Plätze]
  A6 --> D2{Button-Zustand<br/>resolveJoinAction}
  D2 -- Ausgebucht --> A7[Button deaktiviert: Ausgebucht]
  A7 --> D5{anderes Treffen suchen?}
  D2 -- abgesagt oder begonnen --> A8[kein Beitritt möglich, Hinweistext]
  A8 --> D5
  D5 -- ja --> A3
  D5 -- nein --> Ende2(((Ende ohne Beitritt)))
  D2 -- Dabei oder Organisiert von dir --> Ende3(((Ende: schon dabei)))
  D2 -- Jetzt teilnehmen --> A9[Jetzt teilnehmen drücken]
  A9 --> D3{angemeldet?}
  D3 -- nein, Gast --> A10[Weiterleitung /anmelden?weiter=/treffen/id]
  A10 --> A11[Anmelden oder registrieren]
  A11 --> A12[Rücksprung zur Detailansicht]
  A12 --> A6
  D3 -- ja --> A13[joinEvent: verbindliche Prüfung<br/>Status, Beginn, freie Plätze]
  A13 --> D4{Ergebnis}
  D4 -- frei --> A14[Teilnahme gespeichert, Toast: Du bist dabei,<br/>Listen neu laden]
  A14 --> Ende1(((Ende: dabei)))
  D4 -- inzwischen voll --> A15[Toast: Leider gerade ausgebucht.,<br/>Listen neu laden]
  A15 --> D5
  D4 -- anderer Fehler --> A16[verständliche Fehlermeldung als Toast]
  A16 --> D5
```

Abbildung: Aktivitätsdiagramm – Treffen finden und beitreten (F-05, F-06, F-12, F-02, F-22)


Abbildung in Mermaid: Start- und Endknoten als Doppelkreis, Aktionen als Rechtecke, Entscheidungen als Rauten mit
beschrifteten Ausgängen (Wächterbedingungen). Nach der Anmeldung muss die Person „Jetzt teilnehmen“ erneut drücken; der
Beitritt wird nicht automatisch nachgeholt (`src/hooks/use-participation.ts`, `src/components/auth/return-path.ts`).

### Diagramme je Use Case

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
| 1.4 | Profil pflegen (Use Case 1.4) | Sequenz | teilweise umgesetzt |
| 1.5 | Konto löschen (Use Case 1.5, geplant) | Systemsequenz (geplant) | geplant |
| 2.1 | Treffen in der Liste finden und filtern (Use Case 2.1) | Sequenz | umgesetzt |
| 2.2 | Treffen auf der Karte finden (Use Case 2.2) | Sequenz | umgesetzt |
| 2.3 | Treffen in der Nähe eines Ortes suchen (Use Case 2.3, geplant) | Systemsequenz (geplant) | geplant |
| 3.1, 3.2 | Treffendetails ansehen und Link öffnen (Use Case 3.1, 3.2, 4.4) | Sequenz | umgesetzt |
| 4.1 | Treffen erstellen (Use Case 4.1) | Sequenz | umgesetzt |
| 4.2 | Treffen bearbeiten (Use Case 4.2, geplant) | Systemsequenz (geplant) | geplant |
| 4.3 | Treffen absagen (Use Case 4.3) | Sequenz | umgesetzt |
| 4.4 | Teilnehmende aus eigenem Treffen entfernen (Use Case 4.4, geplant) | Systemsequenz (geplant) | geplant |
| 5.1 | Einem Treffen beitreten inkl. letzter Platz und Überschneidungsregel (Use Case 5.1) | Sequenz | umgesetzt |
| 5.2 | Teilnahme zurückziehen (Use Case 5.2) | Sequenz | umgesetzt |
| 5.3 | Eigene Treffen überblicken (Use Case 5.3) | Sequenz | umgesetzt |
| 6.1 | Über Änderung oder Absage informiert werden (Use Case 6.1, geplant) | Systemsequenz (geplant) | geplant |
| 6.2 | Organisator über Zusagen, Absagen und fehlende Mindestzahl informieren (Use Case 6.2, geplant) | Systemsequenz (geplant) | geplant |
| 7.1 | Passende Halle finden (Use Case 7.1, geplant) | Systemsequenz (geplant) | geplant |
| 7.2 | Halle anfragen (Use Case 7.2) | Sequenz | teilweise umgesetzt |
| 7.3 | Anfrage verfolgen und stornieren (Use Case 7.3) | Sequenz | teilweise umgesetzt |
| 8.1 | Halle pflegen (Use Case 8.1) | Sequenz | teilweise umgesetzt |
| 8.2 | Anfrage entscheiden (Use Case 8.2) | Sequenz | teilweise umgesetzt |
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

#### Profil pflegen (Use Case 1.4)

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant UI as ProfileEditForm (/profil/bearbeiten)
  participant K as Kernlogik profile-model
  participant R as ProfileRepository
  participant DB as Postgres Tabelle profiles
  actor A as andere Person
  P->>UI: „Profil bearbeiten“ öffnen
  UI->>R: getProfile(eigene Kennung)
  R-->>UI: UserProfile
  P->>UI: Name, Kurztext, Gegend, Altersgruppe, Sportarten mit Niveau
  UI->>K: validateProfileInput(input)
  alt Angaben ungültig
    K-->>UI: Meldung je Feld
    UI-->>P: Meldung am Feld, nichts gespeichert
  else gültig
    UI->>R: updateOwnProfile(input)
    R->>K: requireValidProfileInput(input)
    R->>DB: update eigene Zeile (Supabase-Modus, RLS)
    alt Fehler
      R-->>UI: ProfileError oder Error
      UI-->>P: Fehlermeldung als Toast
    else gespeichert
      R-->>UI: UserProfile
      UI-->>P: Toast „Profil gespeichert“, zurück zu /profil
    end
  end
  A->>R: Profilseite /profil/[id] lädt getProfile(Kennung)
  R-->>A: öffentliche Angaben, keine E-Mail
```

Abbildung: Sequenz Profil pflegen (Use Case 1.4)

Das Profil ist freiwillig; ein leeres Profil hindert niemanden am Beitreten. Name und Angaben sind öffentlich, die E-Mail nicht. In Supabase schützt die Regel `profiles_update_own` die Zeile; Spaltenrechte erlauben nur die Profilfelder. Die Oberfläche im Supabase-Modus ist nicht geprüft.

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
    E->>X: describeAgeGroup, describeBringAlong
    X-->>E: Anzeigetexte, z. B. „Alter: offen für alle“
    E->>E: resolveJoinAction(event, now)
    E-->>P: Details mit Treffpunkt, Niveau, Alter, „Organisiert von Lea“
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
  participant PS as PlaceSearch
  participant N as Nominatim (OSMF)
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
  opt Schritt 2: Ortssuche (F-52), nur auf „Suchen“, nie beim Tippen
    O->>W: PLZ, Ort, Straße (optional), „Suchen“
    W->>PS: validatePlaceQuery(query), findPlace(query)
    alt Eingabe leer oder PLZ ohne 5 Ziffern
      PS-->>W: „Bitte PLZ (5 Ziffern) oder Ort angeben.“
    else Dienst erreichbar, Ort gefunden
      PS->>N: GET /search (höchstens 1 Anfrage pro Sekunde, 8 s)
      N-->>PS: lat, lon
      PS-->>W: FoundPlace (Punkt, PLZ, Stadt), Karte springt, Nadel setzt den Entwurfspunkt
    else nicht gefunden
      PS-->>W: „Ort nicht gefunden – prüfe PLZ und Ort.“
    else nicht erreichbar oder abgeschaltet
      PS-->>W: „Suche gerade nicht möglich – verschiebe die Karte selbst.“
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
  participant A as DetailAction / MyEventCard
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
  DB->>DB: Lea: keine Überschneidung mit eigenen Treffen (F-53, siehe unten)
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
  alt Zeit überschneidet sich mit einem eigenen, nicht abgesagten Treffen (F-53)
    Note over UA: Vorab: checkJoinAvailability(event, now, ownEvents) mit findOverlappingEvent
    UA-->>A: statt „Jetzt teilnehmen“: „Zur selben Zeit bist du schon bei „Titel“ dabei.“
    A->>UA: umgeht die Sperre, z. B. zweiter Tab
    UA->>R: joinEvent(id)
    R->>DB: rpc join_event(id)
    DB->>DB: Profilzeile der Person sperren (for no key update), dann Prüfung starts_at < neues Ende und neuer Beginn < ends_at
    DB-->>R: EVENT_OVERLAP
    R-->>UA: EventError „Zur selben Zeit bist du schon bei einem anderen Treffen dabei.“
    Note over DB: F-53 AK1: halb offene Zeiträume, direkt anschließend ist erlaubt – abgesagte Treffen zählen nicht
  end
  Note over DB: Zweites Netz: Check events_not_overbooked verhindert Überbuchung auch bei Codefehlern
  Note over UA,R: Demo-Modus: addParticipant() aus participation prüft die Regeln im Speicher, LocalEventRepository.requireNoOverlap die Überschneidung (Meldung mit Titel)
```

Abbildung: Sequenz Einem Treffen beitreten inkl. letzter Platz und Überschneidungsregel (Use Case 5.1)

Beide Anfragen kommen fast gleichzeitig an. Die Datenbank sperrt das Treffen für die Dauer
einer Anfrage, deshalb sieht die zweite Anfrage schon den neuen Stand und wird abgelehnt. Fehlercodes der Datenbank
werden an einer Stelle in deutsche Meldungen übersetzt; technische Rohtexte sieht niemand. Neu seit F-53: Wer schon bei einem Treffen zur selben Zeit dabei ist (auch als Organisation), sieht statt des Knopfs eine Meldung mit dem Titel; die Datenbank prüft dasselbe noch einmal und sperrt dafür zuerst die Profilzeile der Person, damit zwei gleichzeitige Beitritte derselben Person nacheinander laufen. Die Migration `0006` ist live angewendet (geprüft am 26.12.2026).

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
  participant S as my-events-overview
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
    V->>S: selectTabEvents(events, tab, now)
    S-->>V: Treffen des Reiters „Ich nehme teil“, „Ich organisiere“ oder „Vergangen“
    alt Reiter leer
      V-->>P: „Noch keine Treffen“ mit Link „Zur Übersicht“ oder „Treffen erstellen“
    else
      V-->>P: Karten mit „Dabei“, „Organisiert von dir“ oder „Abgesagt“
    end
  end
  opt Profil öffnen
    P->>V: /profil (ProfileStats)
    Note over V,S: gleiche Abfrage, splitViewerEvents zählt „Treffen dabei“ und „organisiert“
  end
```

Abbildung: Sequenz Eigene Treffen überblicken (Use Case 5.3)

„Meine Treffen“ nutzt dieselbe Schnittstelle wie die Trefferliste, nur mit dem Filter
`mine`. Die Datenbank liefert nur die eigenen Teilnahmen; daraus ergeben sich die Treffen. Die Kernlogik teilt sie
in die drei Reiter; das Profil zählt dieselben Listen.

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
    S-->>P: Karte und Liste: Name, Adresse, Richtpreis
  end
  P->>S: Sportart, Datum, Uhrzeit wählen
  S->>S: Hallen filtern: Sportart, Öffnungszeit, keine bestätigte Anfrage zur Zeit
  alt keine passt
    S-->>P: „Keine passende Halle gefunden“, „Filter zurücksetzen“
  else
    S-->>P: passende Hallen, „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“
  end
  P->>S: Halle in Liste oder Karte wählen
  S-->>P: Zeile klappt auf: Raster 7 Tage × Stunden („Frei“ / „Belegt“ / „Geschlossen“), „bis … Personen“, „Betrieben von …“
  P->>S: „Halle anfragen“
  S-->>P: Hallenseite: Bildergalerie, Kopf mit Adresse und Richtpreis, „Auf einen Blick“ (Ausstattung, Hallenregeln), Belegung
  Note over S,P: ohne Preis „Preis auf Anfrage“, Anfrage bleibt möglich
  Note over S: im Pilot nur gekennzeichnete Testdaten („Testdaten – keine echte Halle“)
```

Abbildung: Systemsequenz Passende Halle finden (Use Case 7.1, geplant)

Stöbern geht ohne Konto. SportMate zeigt nur Hallen, die zur gewählten Zeit offen sind und keine bestätigte Anfrage haben, garantiert die Verfügbarkeit aber nicht. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.

#### Halle anfragen (Use Case 7.2)

```mermaid
sequenceDiagram
  autonumber
  actor P as Gruppenverantwortliche
  participant UI as BookingRequestSection (/hallen/[id])
  participant K as Kernlogik venues
  participant R as VenueRepository
  participant DB as Postgres rpc request_booking
  P->>UI: Seite einer Halle öffnen
  UI-->>P: „Eine Anfrage ist noch keine Buchung.“, Stornobedingungen
  alt Gast
    UI-->>P: „Zum Anfragen bitte anmelden.“, Link zur Anmeldung mit Rücksprung (design-07)
  else angemeldet
    UI-->>P: Name und E-Mail aus dem Konto (nur Anzeige, resolveResponsiblePerson)
    P->>UI: Datum, Beginn, Ende, Personen
    UI->>K: calculateGuidePriceCents, describeGuidePrice
    UI-->>P: „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“
    P->>UI: Häkchen „Hallenregeln und Stornobedingungen gelesen“, „Anfrage senden“
    UI->>K: findBookingInputError(input, venue, now)
    alt Eingabe ungültig
      K-->>UI: VenueError mit Feld
      UI-->>P: Meldung am Feld, z. B. „Das Ende muss nach dem Beginn liegen.“ oder „Bitte bestätige, dass du Hallenregeln und Stornobedingungen gelesen hast.“
    else gültig
      UI->>R: requestBooking(input)
      R->>DB: rpc request_booking (Zeit, Öffnungszeit, Häkchen – Richtpreis serverseitig)
      alt Datenbank lehnt ab
        DB-->>R: Fehlercode
        R-->>UI: VenueError mit deutscher Meldung
        UI-->>P: Meldung am Feld oder Toast
      else gespeichert
        DB-->>R: Zeile mit Status requested
        R-->>UI: BookingRequest
        UI-->>P: Toast „Anfrage gesendet“, weiter zu „Meine Anfragen“: „Angefragt – noch keine verbindliche Buchung“
        Note over DB: Betreiberin sieht nur Name und Kontakt der verantwortlichen Person, Personenzahl, Zeit (NFR-7, design-33)
      end
    end
  end
  Note over R: Demo-Modus: LocalVenueRepository speichert im localStorage (F-81), createBookingRequest statt RPC
```

Abbildung: Sequenz Halle anfragen (Use Case 7.2)

Eine Anfrage ist nie eine Buchung: Sie bekommt den Status „Angefragt“, bis der Betreiber entscheidet. Die Gruppe sieht den Richtpreis und die Stornobedingungen vor dem Absenden. Geprüft wird zweimal, erst in der Kernlogik im Browser, dann in der Datenbank; Meldungstexte stehen an einer Stelle im Code. Die Datenbankregeln sind am 26.12.2026 lokal geprüft; die Oberfläche im Supabase-Modus ist nicht geprüft.

#### Anfrage verfolgen und stornieren (Use Case 7.3)

```mermaid
sequenceDiagram
  autonumber
  actor P as Gruppenverantwortliche
  participant UI as MyRequestsView (/meine-anfragen)
  participant K as Kernlogik booking-status
  participant R as VenueRepository
  participant DB as Postgres rpc cancel_booking_request
  P->>UI: „Meine Anfragen“ öffnen
  UI->>R: listMyRequests()
  alt Ladefehler
    UI-->>P: „Deine Anfragen konnten nicht geladen werden. Bitte versuche es erneut.“
  else keine Anfragen
    UI-->>P: „Noch keine Anfragen.“, Link „Hallen ansehen“
  else Anfragen vorhanden
    R-->>UI: BookingRequest[] nach Beginn
    UI->>K: describeBookingStatus(status)
    UI-->>P: je Anfrage Halle, Zeit, Personen, Richtpreis, Status „Angefragt“, „Bestätigt“, „Abgelehnt“ oder „Storniert“
  end
  Note over UI,P: Eine Entscheidung des Betreibers (design-33) erscheint erst beim nächsten Öffnen der Liste (F-41 offen)
  opt Termin liegt in der Zukunft, Status Angefragt oder Bestätigt
    P->>UI: „Stornieren“
    UI-->>P: Dialog „Anfrage stornieren?“, Hinweis auf die Stornobedingungen der Halle
    P->>UI: „Stornieren“ bestätigen
    UI->>R: cancelRequest(id)
    R->>DB: rpc cancel_booking_request
    alt fremde Anfrage, schon abgeschlossen oder Termin begonnen
      DB-->>R: Fehlercode
      R-->>UI: VenueError z. B. „Diese Anfrage ist bereits abgeschlossen.“
      UI-->>P: Toast mit Meldung
    else
      DB-->>R: Zeile mit Status cancelled
      UI-->>P: Toast „Anfrage storniert“, Liste lädt neu
    end
  end
  Note over R: Demo-Modus: LocalVenueRepository ruft cancelBooking aus booking-status auf und speichert im localStorage (F-81)
```

Abbildung: Sequenz Anfrage verfolgen und stornieren (Use Case 7.3)

Die Gruppe sieht jederzeit den Stand ihrer Anfragen. Stornieren geht vor Beginn des Termins, auch bei bestätigten Anfragen; die Stornobedingungen der Halle gelten. Ob die Gruppe von einer Entscheidung benachrichtigt wird, ist noch nicht gebaut (F-41). Die Datenbankregeln sind am 26.12.2026 lokal geprüft; die Oberfläche im Supabase-Modus ist nicht geprüft.

### Epic 8: Bereich für Hallenbetreiber

#### Halle pflegen (Use Case 8.1)

```mermaid
sequenceDiagram
  autonumber
  actor B as Hallenbetreiber
  participant UI as OperatorDashboard und VenueFormPage
  participant K as Kernlogik venue-validation
  participant R as VenueRepository
  participant DB as Postgres rpc save_venue
  B->>UI: Betreiberbereich öffnen (/betreiber)
  UI->>R: isOperator(), listOwnVenues()
  alt nicht angemeldet
    UI-->>B: „Bitte zuerst anmelden.“, Link zur Anmeldung
  else Konto ohne Betreiberrolle
    UI-->>B: „Kein Zugriff: Nur Konten mit Betreiberrolle dürfen Hallen anbieten. Die Rolle vergibt das Projektteam.“
  else Betreiberrolle
    R-->>UI: eigene Hallen
    UI-->>B: „Deine Hallen“ mit „Bearbeiten“ und „Halle anlegen“
    B->>UI: Name, Adresse, Kartenpunkt, Sportarten, Ausstattung, Kapazität, Richtpreis, Stornobedingungen, Hallenregeln, Zeitfenster, „Halle speichern“
    UI->>K: findVenueInputError(input)
    alt Angabe ungültig
      K-->>UI: VenueError mit Feld
      UI-->>B: Meldung am Feld, z. B. „Bitte einen Richtpreis zwischen 0 und 500 € pro Stunde angeben.“ oder „Ein Zeitfenster muss nach seinem Beginn enden.“
    else gültig
      UI->>R: saveVenue(input, venueId)
      R->>DB: rpc save_venue
      alt keine Rolle oder fremde Halle
        DB-->>R: NOT_OPERATOR_ROLE oder NOT_VENUE_OPERATOR
        R-->>UI: VenueError „Nur der Betreiber dieser Halle darf sie bearbeiten.“
        UI-->>B: Toast mit Meldung
      else gespeichert
        DB-->>R: Halle, Zeitfenster ersetzt
        UI-->>B: Toast „Halle gespeichert“, zurück zu „Deine Hallen“
      end
    end
  end
  Note over R: Demo-Modus: LocalVenueRepository prüft Rolle und Eigentum im Speicher – Rolle über den Umschalter im Profil
```

Abbildung: Sequenz Halle pflegen (Use Case 8.1)

Nur Konten mit Betreiberrolle kommen in den Betreiberbereich, und nur eigene Hallen lassen sich ändern. Die Eingaben werden im Browser und noch einmal in der Datenbank geprüft. Der Richtpreis einer offenen Anfrage bleibt der Preis zum Zeitpunkt des Absendens. Die Datenbankregeln sind am 26.12.2026 lokal geprüft; die Oberfläche im Supabase-Modus ist nicht geprüft.

#### Anfrage entscheiden (Use Case 8.2)

```mermaid
sequenceDiagram
  autonumber
  actor B as Hallenbetreiber
  participant UI as OperatorRequests (/betreiber)
  participant K as Kernlogik booking-status
  participant R as VenueRepository
  participant DB as Postgres rpc decide_booking_request
  B->>UI: Betreiberbereich öffnen
  UI->>R: listOperatorRequests()
  R-->>UI: OperatorRequestView[] ohne Konto-Kennung (NFR-7)
  alt keine Anfragen
    UI-->>B: „Keine offenen Anfragen.“
  else
    UI-->>B: Anfragen, offene zuerst, mit Zeit, Personen, Richtpreis, Name und Kontakt der verantwortlichen Person
    B->>UI: „Bestätigen“ oder „Ablehnen“
    UI->>R: decideRequest(id, confirm oder decline)
    R->>DB: rpc decide_booking_request
    DB->>DB: Halle sperren (select for update), zwei gleichzeitige Bestätigungen laufen nacheinander
    alt nicht Betreiber der Halle, schon entschieden oder Termin begonnen
      DB-->>R: NOT_VENUE_OPERATOR, REQUEST_DECIDED oder BOOKING_STARTED
      R-->>UI: VenueError z. B. „Diese Anfrage wurde bereits entschieden.“
      UI-->>B: Toast mit Meldung
    else Bestätigen und überlappende bestätigte Anfrage
      DB-->>R: BOOKING_CONFLICT (Exclusion-Constraint als zweites Netz)
      R-->>UI: VenueError „In dieser Zeit ist die Halle bereits bestätigt vergeben.“
      UI-->>B: Toast mit Meldung, Status bleibt „Angefragt“
    else Ablehnen oder Bestätigen ohne Überschneidung
      DB-->>R: Zeile mit Status declined oder confirmed
      UI-->>B: Toast „Anfrage bestätigt“ oder „Anfrage abgelehnt“, Liste lädt neu
    end
  end
  Note over K,R: Demo-Modus: LocalVenueRepository ruft confirmBooking oder declineBooking auf, ist Bezahlen angeboten, mit dem Endpreis aus dem Dialog (F-71) – findConfirmedConflict prüft die Überschneidung
  Note over DB: NFR-6: eine Hallenzeit hat nie zweimal den Status „Bestätigt“. Die Gruppe sieht das Ergebnis nur in „Meine Anfragen“ (design-31, F-41 offen)
```

Abbildung: Sequenz Anfrage entscheiden (Use Case 8.2)

Verbindlich wird eine Anfrage erst durch die Bestätigung des Betreibers. Überschneidende Zeiten lassen sich nicht doppelt bestätigen: Die Fachregel prüft das, die Zeilensperre ordnet gleichzeitige Anfragen, und der Constraint der Datenbank ist das letzte Netz. Die Datenbankregeln sind am 26.12.2026 lokal geprüft; die Oberfläche im Supabase-Modus ist nicht geprüft.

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
    C-->>G: Banner „Demo-Modus – Anfragen und Zahlungen bleiben in diesem Browser, Treffen und Hallen springen beim Neuladen zurück“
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

Gespeichert sind nur `published` und `cancelled`. Alle anderen Zustände leitet `describeEventStatus` in
`src/lib/events/event-presentation.ts` aus Zeit, Belegung und Mindestzahl ab (keine doppelte Speicherung, P3 ADR-07); die
Namen im Diagramm entsprechen den angezeigten Texten („Sucht noch Mitspielende“, „Findet statt“, „Ausgebucht“, „Läuft
bereits“, „Beendet“, „Abgesagt“).

```mermaid
stateDiagram-v2
  state "Veröffentlicht (published)" as Veroeffentlicht
  state "Sucht noch Mitspielende" as SuchtMitspieler
  state "Findet statt" as FindetStatt
  state "Läuft bereits" as Laeuft
  state "Abgesagt (cancelled)" as Abgesagt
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

### Umsetzung im Hallenpilot: Halle anfragen und bestätigen (Use Case 7.2 und 8.2)

Der Ablauf geht über zwei
Personen, Browser und Datenbank; die Zeilensperre auf der Halle bestimmt die Reihenfolge gleichzeitiger Bestätigungen.
Die Gruppenverantwortliche sieht vor dem Absenden nur bestätigte Zeitspannen („Belegt“), den Hinweis „Verfügbarkeit nicht
garantiert“ und den Richtpreis; die Betreiberin entscheidet im Betreiberbereich. Im Demo-Modus übernimmt
`LocalVenueRepository` die Rolle der Datenbank und prüft mit derselben Kernlogik (`booking-conflict`).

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

Abbildung: Sequenzdiagramm – Halle anfragen und bestätigen (F-33, F-34, F-35, F-49)


### Zustände einer Hallenanfrage

Eine Anfrage hat einen gespeicherten Status mit
rollenabhängigen Übergängen: Nur der Betreiber der Halle bestätigt oder lehnt ab, nur die anfragende Person storniert.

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

Abbildung: Zustandsdiagramm – Hallenanfrage (F-33, F-35, F-40, F-50)


Gespeichert: `requested`, `confirmed`, `declined`, `cancelled`. Anzeige: „Angefragt – noch keine verbindliche Buchung“,
„Bestätigt“, „Abgelehnt“, „Storniert“ (Texte nur in `src/lib/venues/booking-status.ts`).
Eine entschiedene Anfrage lässt sich nicht erneut entscheiden (`REQUEST_DECIDED`, F-35 AK7).

## 6. Detailentwurf (Klassendiagramm)

Die Schnittstellen `EventRepository` und
`AuthGateway` haben je eine lokale und eine Supabase-Umsetzung; `data-services` erzeugt die passende. Gestrichelte Pfeile
sind Abhängigkeiten (Nutzung), durchgezogene mit Dreieck Vererbung bzw. Realisierung.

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

Abbildung: Klassendiagramm – Kernlogik und Datenzugriff


Die früher als „nötige Erweiterung“ genannten Felder (`participantCount`, `isViewerParticipant`, `locationName`, `costCents`,
`bringAlong`, `organizerName`, `isDemo`) sind umgesetzt. Teilnehmende stehen nur in `StoredEvent` (lokaler Modus), nie in
`SportEvent`; Namen liefert `listParticipants`.

### 6.1 Erweiterung Hallenpilot (E-8)

Wie bei den Treffen hat die Schnittstelle `VenueRepository`
eine lokale und eine Supabase-Umsetzung; die Fachregeln liegen als Module ohne Klassen (`<<module>>`) in `src/lib/venues`.
`OperatorRequestView` ist die Sicht des Betreibers auf eine Anfrage ohne Konto-Kennung (NFR-7).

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

Abbildung: Klassendiagramm – Erweiterung Hallenpilot


### 6.2 Erweiterung Profil, Melden, Hallenbilder und Bezahlen

Diese Schnittstellen kamen nach dem Hallenpilot dazu. Bezahlen hat nur eine lokale Umsetzung, weil es im Supabase-Modus nicht
angeboten wird (ADR-0015).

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
  class PaymentRepository {
    <<interface>>
    +recordPayment(payment) Promise~PaymentRecord~
    +listPayments(bookingId) Promise~PaymentRecord[]~
    +savePaymentPlan(bookingId, plan) Promise~PaymentPlan~
    +saveShares(bookingId, shares) Promise~PaymentShare[]~
    +listPaymentStatesForVenue(venueId) Promise~BookingPaymentSummary[]~
  }
  class CheckoutGateway {
    <<interface, nur Server>>
    +createSession(input)
    +getSession(sessionId)
  }
  class CheckoutClient {
    +isEnabled() Promise~boolean~
    +startCheckout(request) Promise~string~
    +fetchSession(sessionId)
  }
  class LocalPaymentRepository
  class StripeCheckoutGateway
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
  PaymentRepository <|.. LocalPaymentRepository
  CheckoutGateway <|.. StripeCheckoutGateway
  CheckoutClient ..> CheckoutGateway : über /api/stripe
```

Abbildung: Klassendiagramm – Erweiterung Profil, Melden, Hallenbilder und Bezahlen

Gestrichelte Dreieckspfeile bedeuten „setzt die Schnittstelle um“. Die Regeln liegen in reinen Modulen, die beide Umsetzungen nutzen.

## 7. Datenmodell (ER-Diagramm) und Sicherheitskonzept

### 7.1 Datenmodell

Drei eigene Tabellen und die Kontentabelle von Supabase
Auth; die Regeln je Feld stehen in der Tabelle unter dem Diagramm.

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

Abbildung: ER-Diagramm – Datenmodell in Supabase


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

Drei neue Tabellen, eine neue Spalte in
`profiles` (Rolle) und eine in `events` (Kopplung an eine bestätigte Buchung). Die Migration
ist seit dem 26.12.2026 als live angewendet bestätigt.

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

Abbildung: ER-Diagramm – Erweiterung Hallenpilot (Migration `0003`, E-8)


| Entität | Feld | Typ | Regel |
| --- | --- | --- | --- |
| profiles | is_operator | boolean | Standard `false`; nur das Projektteam setzt ihn per SQL, keine RPC (F-42 AK4) |
| venues | operator_id | uuid | FK `profiles`, `on delete cascade`; NULL nur bei `is_demo` mit `operator_name` |
| venues | name / address | text | 3–80 / 5–200 Zeichen (getrimmt) |
| venues | sports | text[] | 1–6 Einträge aus der Sportartenliste (wie `event-model.ts`) |
| venues | capacity | smallint | 2–200 Personen |
| venues | price_per_hour_cents | int | 0–50000 (Richtpreis je Stunde, 0 = kostenlos) |
| venues | cancellation_terms / house_rules | text | 10–500 Zeichen / ≤ 500 Zeichen |
| venues | equipment (Migration 0004) | text[] | höchstens 20 Punkte, je 2–40 Zeichen, keine Doppelten (`venues_equipment_valid`) |
| venue_opening_hours | weekday, opens_at, closes_at | smallint, time, time | 1–7 (ISO, Montag = 1); `closes_at > opens_at`; keine Überschneidung am selben Tag (geprüft in `save_venue`); mindestens ein Zeitfenster je Halle |
| booking_requests | starts_at / ends_at | timestamptz | Ende nach Beginn; Beginn in der Zukunft und innerhalb eines Zeitfensters (Berliner Zeit, gleicher Tag; in `request_booking`) |
| booking_requests | group_size | smallint | 1–200 und ≤ Kapazität der Halle (in `request_booking`) |
| booking_requests | responsible_name / contact | text | 2–60 / 5–120 Zeichen; einzige Personendaten der Anfrage (NFR-7) |
| booking_requests | guide_price_cents | int | ≥ 0; serverseitig = Richtpreis × Dauer, kaufmännisch gerundet |
| booking_requests | status | text | `requested`, `confirmed`, `declined`, `cancelled` |
| booking_requests | (Tabelle) | – | Exclusion-Constraint `booking_requests_no_double_confirmation` (ADR-0012) |
| events | booking_id | uuid | FK `booking_requests`, `on delete set null`; beim Stornieren der Buchung auf NULL gesetzt |

Mit den Migrationen `0008` bis `0010` kamen drei weitere Tabellen und fünf Spalten in `profiles` dazu.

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

Die Stripe-Demo ändert das Schema nicht. Ihre Daten liegen im Demo-Modus im `localStorage`.

### 7.2 Sicherheitskonzept

Grundsatz: Der Browser ist nicht vertrauenswürdig. Schutz entsteht ausschließlich in Supabase durch
Grants, RLS und geprüfte Funktionen (ADR-0007). Kernlogik im Browser ist nur Bedienhilfe.

| Tabelle | anon | authenticated | Policy / Begründung |
| --- | --- | --- | --- |
| profiles | SELECT | SELECT; UPDATE nur `display_name`, `bio`, `home_area`, `age_group`, `sports` der eigenen Zeile (seit `0009`) | `profiles_select_all` (Organisatorname öffentlich, keine E-Mail); `profiles_update_own`: `id = auth.uid()` |
| events | SELECT | SELECT | `events_select_all`: Karte ohne Anmeldung. Kein INSERT/UPDATE/DELETE-Recht; nur per RPC |
| participations | – | SELECT eigene Zeilen | `participations_select_own`: `user_id = auth.uid()`. Teilnehmerliste fremder Personen nur per `list_event_participants` (nur Mitglieder) |
| venues (E-8) | SELECT | SELECT | `venues_select_all`: Hallen sind öffentlich auffindbar. Schreiben nur per `save_venue` (Rolle Betreiber, Eigentum über `operator_id`) |
| venue_opening_hours (E-8) | SELECT | SELECT | `venue_opening_hours_select_all` |
| booking_requests (E-8) | – | SELECT eigene bzw. zu eigenen Hallen | `booking_requests_select_involved`: `requester_id = auth.uid()` oder die Halle gehört `auth.uid()`. Fremde sehen nur Zeitspannen über `list_venue_occupancy` |
| profiles.is_operator (E-8) | wie profiles | wie profiles | Spalte öffentlich lesbar (ohne Kontaktdaten), ändern nur das Projektteam per SQL (keine Selbstvergabe, F-42 AK4) |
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
- Hallenpilot (E-8): Testhallen im Seed haben kein Konto (`operator_id` NULL, `is_demo`, wie ADR-0008); Anfragen an sie
  bleiben im Supabase-Modus „Angefragt“, bis ein Mensch einer Testhalle ein Testkonto als Betreiber zuordnet (Anleitung im
  Kommentar von `supabase/seed.sql`). Die Demo-Betreiberin „Nora“ und das Demo-Konto „Hallenbetreiber“ gibt es nur im Demo-Modus.
- **Stripe-Demo (ADR-0015):** Der geheime Schlüssel liegt nur auf dem Server und gilt nur mit Präfix `sk_test_`. Antworten enthalten
  feste Meldungen statt Stripe-Fehlertexten. An Stripe gehen Betrag, Hallenname, Termin und zwei Kennungen, keine Namen. Der
  Zahlungsstand im Browser ist nur Anzeige.

### 7.3 Doppelbuchungsschutz und Datenschutz im Hallenpilot (E-8)

**Doppelbuchungsschutz (NFR-6, F-35 AK7/AK5, ADR-0012).** Zwei Bestätigungen können gleichzeitig ankommen, z. B. aus zwei
Browser-Tabs der Betreiberin. Der Schutz liegt deshalb wie bei der Teilnahme (ADR-0006) in der Datenbank, mit drei Netzen:

1. **Kernlogik** `src/lib/venues/booking-conflict.ts` prüft Überlappung mit halboffenen Intervallen `[Beginn, Ende)`:
   18:00–20:00 und 20:00–22:00 überlappen nicht, 18:00–20:00 und 19:00–21:00 schon. Das dient der Bedienung und dem
   Demo-Modus.
2. **Zeilensperre:** Die RPC `decide_booking_request` sperrt die Hallenzeile (`select … for update`) und prüft danach, ob es
   eine überlappende bestätigte Buchung gibt (`BOOKING_CONFLICT`). Gleichzeitige Bestätigungen für dieselbe Halle laufen so
   nacheinander.
3. **Exclusion-Constraint** `booking_requests_no_double_confirmation`:
   `exclude using gist (venue_id with =, tstzrange(starts_at, ends_at, '[)') with &&) where (status = 'confirmed')`
   (Erweiterung `btree_gist`). PostgreSQL lehnt damit jede zweite Zeile ab, die für dieselbe Halle (`=`) einen
   überlappenden Zeitraum (`&&`) im Status `confirmed` hätte – auch bei Codefehlern, späteren RPCs oder direktem SQL.

Angefragte Zeiten dürfen sich bewusst überlappen: Eine Anfrage ist keine Buchung (FB-24), der Betreiber wählt aus. Geprüft
ist Netz 1 durch Unit-Tests und Akzeptanztest (F-35 AK4, im Demo-Modus); Die Netze 2
und 3 haben wir am 26.12.2026 auf einem lokalen PostgreSQL von Hand geprüft: In 50 von 50 Runden gewann bei zwei
gleichzeitigen Bestätigungen genau eine. Ein automatischer Test fehlt.

**Datenschutz (NFR-7, F-33 AK3, F-49 AK1/AK2).** Eine Anfrage enthält als Personendaten nur Name und Kontakt der
verantwortlichen Person (`responsible_name`, `contact`); Teilnehmende werden nicht gespeichert (FB-26). Der Betreiber liest
Anfragen zu eigenen Hallen über die RLS-Policy; die Oberfläche zeigt ihm die Sicht `OperatorRequestView`, die keine
Konto-Kennung (`requesterId`) enthält (Unit-Test mit exakter Schlüsselliste). Gruppen sehen im Belegungskalender fremde
Buchungen nur als „Belegt“: `list_venue_occupancy` liefert nur `starts_at`/`ends_at` bestätigter Buchungen, ohne Namen. Ein
eigener Datenschutz-Endpunkt ist deshalb nicht nötig (ADR-0012). Tabelle und RLS sind
lokal geprüft (26.12.2026); die Spalte `is_operator` ist öffentlich lesbar, enthält aber keine Kontaktdaten.

## 8. Verteilungssicht

Teil „Produktion“: Vercel liefert die
gebaute Next.js-App aus und führt drei Server-Routen für die Stripe-Demo aus; die übrige Fachlogik und die Rechte liegen im Browser bzw. in Supabase (Auth, PostgREST, PostgreSQL mit RLS und
RPC). Teil „Demo-Modus“: Ohne `NEXT_PUBLIC_SUPABASE_*` wählt `data-services` die lokalen Umsetzungen, alles läuft im
Browser; ohne Netz zeigt die Karte den Rückfall „Karte offline“. Die Ortssuche (F-52) geht direkt vom Browser an den
öffentlichen Dienst Nominatim, nicht über Vercel oder Supabase (ADR-0014); im Demo-Modus nutzt sie eine feste Beispielliste ohne Netz.

```mermaid
flowchart LR
  subgraph PROD["Produktion"]
    direction TB
    subgraph Device["«device» Smartphone oder Rechner"]
      subgraph BrowserP["«execution environment» Browser"]
        Bundle["«artifact» Next.js-Client-Bundle<br/>React, MapLibre GL (WebGL), supabase-js"]
        LS1["localStorage: Supabase-Sitzung (JWT)"]
      end
    end
    subgraph Vercel["«execution environment» Vercel"]
      Next["«artifact» Next.js-Build<br/>Seiten und JS-Bundles<br/>NEXT_PUBLIC_SUPABASE_URL, _ANON_KEY"]
      Fn["«artifact» Server-Routen /api/stripe<br/>STRIPE_SECRET_KEY, nur sk_test_"]
    end
    subgraph Supabase["«execution environment» Supabase (Projekt des Teams)"]
      SAuth["«component» Supabase Auth"]
      API["«component» Data API (PostgREST)"]
      PG[("«database» PostgreSQL<br/>Tabellen, RLS, RPC, Trigger<br/>Migrationen 0001 bis 0010")]
      ST[("«component» Storage<br/>Bucket venue-images")]
    end
    OFM["«external» OpenFreeMap<br/>Stil, Vektorkacheln, Schriften"]
    NOM["«external» Nominatim (OpenStreetMap Foundation)<br/>Ortssuche, öffentlicher Dienst"]
    BrowserP -->|HTTPS: HTML, JS, CSS| Next
    BrowserP -->|HTTPS: Anmelden, Token| SAuth
    BrowserP -->|HTTPS: REST und rpc, JWT| API
    API --> PG
    BrowserP -->|HTTPS: Hallenbilder| ST
    BrowserP -->|HTTPS: Bezahlen nur anbieten, wenn Demo-Modus| Fn
    Fn -->|HTTPS| STR["«external» Stripe (Testmodus)"]
    SAuth --> PG
    BrowserP -->|HTTPS: Kacheln| OFM
    BrowserP -->|HTTPS: Ortssuche auf Knopfdruck| NOM
  end
  subgraph DEMO["Demo-Modus (lokal, ohne Supabase-Variablen)"]
    direction TB
    subgraph Dev["«device» Rechner im Team"]
      NextDev["«execution environment» Node.js<br/>npm run dev bzw. Playwright-Webserver Port 3010"]
      subgraph BrowserD["«execution environment» Browser"]
        Local["«artifact» gleiches Client-Bundle<br/>LocalEventRepository: Treffen im Arbeitsspeicher<br/>LocalVenueRepository (E-8): Hallen im Arbeitsspeicher, Rolle und Anfragen in localStorage<br/>LocalAuthGateway: Demo-Konten in localStorage"]
      end
    end
    BrowserD -->|HTTP localhost| NextDev
    BrowserD -.->|optional HTTPS, sonst Karte offline| OFM2["«external» OpenFreeMap"]
  end
```

Abbildung: Verteilungsdiagramm – Produktion und Demo-Modus


Im Demo-Modus gibt es keine Verbindung zu Supabase; Neuladen stellt bei Treffen und Hallen den Ausgangszustand her (ADR-0010).
Eigene Anfragen, Zahlungen, Profile und Blockierungen bleiben im `localStorage`; „Demo zurücksetzen“ löscht Anfragen und Zahlungen (F-81). Die
Akzeptanztests laufen in genau dieser Umgebung mit `NEXT_PUBLIC_MAP_MODE=offline`. In welcher Region das Supabase-Projekt
liegt und aus welchem Branch Vercel baut, ist im Repository nicht belegt. Am 26.12.2026 zeigte die gehostete Version noch nicht
den Stand von `main`: `/impressum` und `/datenschutz` lieferten 404. Die Ursache ist noch nicht geklärt. Eigene
Server-Logik gibt es nur in den drei Stripe-Routen (ADR-0015). Ohne Testschlüssel sind sie wirkungslos. Bei neuen Migrationen gilt:
erst die Datenbank, dann der Code. Der Code liest zum Beispiel `events.booking_id`; ohne `0003` scheitert das Laden der Treffen.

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
  (ADR-0009). (3) Abhängigkeitsrichtung Datenzugriff → Kernlogik (ADR-0003, angenommen am 26.12.2026).
  (4) Belegungszähler als gespeicherte Ableitung (ADR-0006). (5) Fachregeln des Hallenpilots (Überlappung, Öffnungszeiten,
  Richtpreis) doppelt in TS und SQL, Meldungstexte einmal in `src/lib/venues` (ADR-0012). (6) Gegenseitige
  Modulabhängigkeit `lib/events` ↔ `lib/venues` (Abschnitt 4.4, `docs/tech-debt.md`). (7) Die Überschneidungsregel (F-53)
  steht ebenfalls in TS (`time-overlap`) und SQL (Migration 0006), nach demselben Muster wie die Platzregel (ADR-0003,
  ADR-0006); eine eigene ADR gibt es dazu nicht (`docs/tech-debt.md`). (8) Die Sportart eines Treffens ist seit Migration 0007
  freier Text mit 2–30 Zeichen; Normalisierung (`sport-name`) und Längenregel stehen in TS, die Längenregel zusätzlich im SQL-Check.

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
SQL 10000 Cent (REV-08, Migration `0002_cost_limit.sql`). Offen sind REV-02, REV-09, REV-10, REV-13 und REV-14 (`docs/tech-debt.md`).

## 10. Entscheidungen (ADR 0001–0015)

Format nach Michael Nygard, „Documenting Architecture Decisions“ (2011). Notizen 0001–0010 vom 23.11.2026 (0001–0009 Rolle
architect, 0010 Rolle coder im Auftrag des Orchestrators), angenommen am 26.12.2026 von Renat Schentler
(`docs/decisions/README.md`). 0011 und 0012 vom 07.12.2026 (Rolle architect im Auftrag des Orchestrators): 0011 angenommen
(Teamentscheidung 07.12.2026, Dokument bestätigt am 26.12.2026), 0012 angenommen am 26.12.2026.

| Nr. | Entscheidung | Wichtigste verworfene Alternativen | Begründung (Kurzfassung) | Quelle/Literatur |
| --- | --- | --- | --- | --- |
| 0001 | Modularer Monolith mit Next.js (App Router), Module mit festen Abhängigkeitsrichtungen | React-SPA + eigenes REST-Backend; Microservices; statische Seite | eng gekoppelte Abläufe, kleines Team, SE-Eval-Stack; Modulgrenzen über Regeln, Review und Lint | Fowler, „MonolithFirst“ (2015) |
| 0002 | Supabase (Auth, PostgreSQL, RLS, RPC) statt eigenem Backend | eigene Route Handler + ORM + Auth; Firebase; selbst betriebenes PostgreSQL | keine eigene Passwortverwaltung, kein Serverbetrieb, SQL-Constraints für Kapazität und Eindeutigkeit, kostenloser Tarif | Supabase-Dokumentation, „Securing your data“ |
| 0003 | Schnittstelle `EventRepository` mit lokaler und Supabase-Umsetzung; Demo-Modus | nur Supabase mit Demo-Projekt; Supabase lokal per Docker; Mock Service Worker | Präsentation und Tests ohne Netz; Oberfläche kennt den Speicherort nicht; bewusste Präzisierung der Abhängigkeitsrichtung (Datenzugriff → Kernlogik) | Fowler, „Patterns of Enterprise Application Architecture“ (2002) |
| 0004 | MapLibre GL + OpenFreeMap Positron statt Leaflet-Rasterkarte | Leaflet + OSM-Raster (P3); Leaflet + Vektor-Plugin; Mapbox/Google; eigener Tile-Server | Vektorkarte in App-Farben umfärbbar, kein API-Key, OSM-Standardkacheln nicht für Produktivbetrieb gedacht; Fallback „Karte offline“ Pflicht | Tile Usage Policy der OSMF |
| 0005 | Mobile-first: Karte als Startbildschirm, Bottom Sheet mit drei Rastpunkten | Liste als Startseite; Desktop-first; getrennte Seiten ohne Sheet | Zielgerät Smartphone (Annahme), Designentscheidung `docs/design.md`; eine Trefferquelle für Karte und Liste | `docs/design.md` |
| 0006 | Atomare Teilnahme per Postgres-Funktion mit Zeilensperre, Zähler per Trigger, Check-Constraint | Button deaktivieren; zählen und einfügen aus dem Client; nur Constraint; SERIALIZABLE | Überbuchung auch bei gleichzeitigen Klicks und direkten API-Aufrufen ausgeschlossen; stabile Fehlercodes; Idempotenz | PostgreSQL-Dokumentation, „Explicit Locking“ |
| 0007 | Datenzugriff direkt aus dem Browser mit supabase-js und RLS | Route Handler/Server Actions als Zwischenschicht (P3); Server-Komponenten mit `@supabase/ssr` | Zwischenschicht ohne Sicherheitsgewinn, da RLS und Funktionen schützen; Demo-Modus läuft ohnehin im Browser | Supabase-Dokumentation, „API keys“ |
| 0008 | Seed-Treffen ohne Konto (`organizer_id` NULL nur bei `is_demo`, `external_participants`) | fiktive Konten in `auth.users`; Seed-Konten per Admin-API; keine Seed-Daten | keine leere Karte in der Demo, keine Demo-Identitäten auf dem Server, kein `service_role`-Schlüssel | Supabase-Dokumentation, „Seeding your database“ |
| 0009 | Suche und Filter in der Kernlogik (`searchEvents`) statt in der Datenbank | Filtern per SQL/PostgREST; PostGIS-Umkreissuche; technische Schlüssel + Mapping | beide Modi filtern identisch, Karte und Liste zeigen dasselbe; kleine Datenmenge | – |
| 0010 | Demo-Modus hält Treffen nur im Arbeitsspeicher; Konten und Sitzung im `localStorage`; Produktion nutzt ausschließlich Supabase | Treffen in `localStorage` (ursprünglich ADR-0003); `sessionStorage`; Demo gegen eigenes Supabase-Projekt | jede Vorführung und jeder E2E-Test startet mit demselben Stand; das Banner nennt das; seit F-81 liegen eigene Anfragen zusätzlich im `localStorage`; präzisiert ADR-0003 | – |
| 0011 | Hochstufung des Hallenpilots E-8 inklusive Betreiberseite: F-33/F-34/F-35 Should, neu F-43 Should, F-49/F-50 Could; Betreiberentscheidung in der App mit Konto; alles Sichtbare an Hallen ist Testdaten | bei Could/Won't bleiben (Stand P5, entspricht der Evidenz FB-07/FB-28); nur F-33/F-34 ohne Betreiberseite; Bestätigung per E-Mail-Link ohne Konto | Team will den Ablauf in P6/P7 vorführen und mit echten Personen prüfen; **keine neue Nutzerevidenz**, Hypothese H-3b bleibt offen; Risiko: Aufwand für eine Funktion, die echte Betreiber evtl. nicht nutzen (FB-28); Migration `0003` braucht menschliches Review | Teamentscheidung 07.12.2026 |
| 0012 | Doppelbestätigung per Exclusion-Constraint (plus Kernlogik und Zeilensperre), Betreiberrolle als Profilspalte `is_operator` (vergibt nur das Projektteam), Eigentum über `venues.operator_id` | nur Trigger; nur Zeilensperre; feste Zeitraster als Zeilen; Rolle in Auth-Metadaten; eigene Tabelle `operators` | Constraint ist deklarativ und greift auch bei direktem SQL; `user_metadata` ist von Nutzenden selbst änderbar; eine Spalte genügt für den Piloten; Erweiterung `btree_gist` nötig | PostgreSQL-Dokumentation, „Range Types“ |
| 0013 | ID-Abgleich des Hallenpilots mit der Backlog-Gliederung E-7/E-8: Renats IDs und Akzeptanzkriterien gelten, die gebaute Umsetzung wird ihnen zugeordnet | – (Auftrag des Teams 07.12.2026) | Parallel gebaute und neu gegliederte Story-IDs trugen dieselben Nummern für verschiedene Inhalte | Auftrag des Teams 07.12.2026 |
| 0014 | Ortssuche über den öffentlichen Nominatim-Dienst hinter der Schnittstelle `PlaceSearch` (nur auf Knopfdruck, höchstens 1 Anfrage pro Sekunde, Zwischenspeicher, Quellenangabe, abschaltbar per `NEXT_PUBLIC_PLACE_SEARCH=off`) | Photon (Komoot); kommerzielle Dienste mit Schlüssel; eigene PLZ-Liste; eigener Nominatim-Server | kein Budget und kein Schlüssel im Code, Kartendaten kommen schon aus OpenStreetMap; PLZ, Ort, Straße und IP-Adresse gehen an die OSMF (Datenschutzerklärung F-45 nennt das); Grenze 1/s gilt nur je Browser | Nominatim Usage Policy der OpenStreetMap Foundation (gelesen am 08.12.2026); Annahme durch Renat Schentler (Sammelfreigabe 07.12.2026) |
| 0015 | Drei Server-Routen für Stripe-Zahlungen, nur Testmodus und nur Demo-Modus; Zahlungsdaten im `localStorage` | Tabellen, Webhook und `service_role` in Supabase; Zahlungsdaten im Arbeitsspeicher oder `sessionStorage`; Checkout in neuem Tab | geheimer Schlüssel darf nicht in den Browser; der Weg zu Stripe lädt die Seite neu; begrenzte Ausnahme von ADR-0007 und ADR-0010, ohne Schlüssel unsichtbar | Stripe-Dokumentation, „How Checkout works“ |

Abweichungen gegenüber der Architektur aus Präsentation 3: MapLibre statt Leaflet (ADR-0004), Datenzugriff aus dem
Browser statt Route Handler (ADR-0007), gespeicherter Belegungszähler statt reiner Ableitung (ADR-0006), Repository und
Demo-Modus (ADR-0003). Zurückgestellt: Hinweise/Benachrichtigungen, Treffen bearbeiten. Profile mit Sportarten gibt es seit F-03. Der
Buchungspilot war bis 07.12.2026 zurückgestellt und ist seitdem als Pilot auf Annahmebasis umgesetzt (ADR-0011).

## 11. Nachvollziehbarkeit Anforderung → Realisierung

Story-IDs aus `docs/backlog.md`, Stand 26.12.2026; der Status je Story steht im Backlog.

| Story | Bausteine | Schnittstellen | Daten |
| --- | --- | --- | --- |
| F-05 Liste, F-08 Karte (Marker-Gruppen) | Entdecken, Kartenbühne, Bottom Sheet, `src/lib/map` | `listEvents`, `searchEvents`, `summarizePlaces`, `groupOverlappingMarkers` | events (SELECT anon) |
| F-06/F-07/F-09 Filtern und Suche | Suchleiste, Chips, Filterdialog, event-search | `listEvents(filters)` | events |
| F-12/F-13/F-14 Details | Detail, event-presentation | `getEvent`, `formatEventSchedule`, `describeAgeGroup` | events, profiles (Organisatorname) |
| F-17 Treffen erstellen | Erstellen-Assistent, event-validation | `createEvent` → `create_event` | events, participations |
| F-22 Teilnehmen (inkl. letzter Platz) | Teilnehmen-Knopf, `use-participation`, participation | `joinEvent` → `join_event` | participations, events.participant_count |
| F-23 Teilnahme zurückziehen | Detail, Bestätigungsdialog | `leaveEvent` → `leave_event` | participations |
| F-18 Treffen absagen | Detail, Bestätigungsdialog | `cancelEvent` → `cancel_event` | events.status |
| F-01/F-02 Registrieren, anmelden, Gast | Seite Anmelden, `AuthGateway` | `signUp`, `signIn`, `signOut`, `onAuthChange` | auth.users, profiles (Trigger) |
| F-24 Meine Treffen, Profilzähler | Meine Treffen, Profil, viewer-events | `listEvents({ mine: true })`, `splitViewerEvents` | participations (eigene) |
| F-32 Demo-Modus ohne Server | data-services, LocalEventRepository, LocalAuthGateway | `createDataServices`, `signInAsDemo` | Arbeitsspeicher (Treffen), localStorage (Konten, Sitzung) |
| F-20 Teilnehmerliste | Detail | `listParticipants` → `list_event_participants` | participations, profiles |
| F-52 Ortssuche | Erstellen-Assistent (`place-search-fields`), `src/lib/geocoding` | `PlaceSearch.findPlace`, `validatePlaceQuery` | – (nur Kartenpunkt) |
| F-51 Eigene Sportart, F-53 Überschneidung | Erstellen-Assistent, `sport-name`; Teilnehmen-Knopf, `time-overlap` | `normalizeSport`, `findOverlappingEvent`, `join_event`, `create_event` | events.sport, participations |
| F-54 bis F-56 Karten, Betreiberbereich, vergangene Treffen | `components/card`, `my-events`, `my-events-overview`, `operator-overview` | `selectTabEvents`, `findNextEvent` | events, booking_requests |
| F-03 Profil | Profilseiten, `src/lib/profile`, `use-profile` | `getProfile`, `updateOwnProfile` | profiles (Spalten aus `0009`) |
| F-61 Hallenbilder | Hallenseite, Halle pflegen, `venue-images`, `pending-venue-images` | `VenueImageRepository` | venue_images, Bucket `venue-images` |
| F-63 Melden und Blockieren | `components/moderation`, `src/lib/moderation`, `use-blocked-users` | `ModerationRepository` → `block_user`, `unblock_user`, `list_blocked_users`, `report_user` | user_blocks, user_reports, profiles.banned_at |
| F-44 Impressum, F-45 Datenschutz | Seiten `impressum`, `datenschutz`, `components/legal`, `src/lib/legal` | – | – |
| F-64 bis F-83 Stripe-Demo (ohne F-68, F-69) | `src/lib/payments`, `components/payments`, Server-Routen | `PaymentRepository`, `CheckoutClient`, `CheckoutGateway` | `localStorage` (nur Demo-Modus) |
| F-33 Hallenanfrage (E-8; Fassung 2: ohne Sportart, Person aus dem Konto) | Hallen-Seite, Meine Anfragen, `booking-validation`, `booking-status`, `operator-view`, `responsible-person` | `requestBooking` → `request_booking`, `listMyRequests` | booking_requests |
| F-34 Preis und Storno vorab (E-8) | Hallen-Seite (Anfrageformular), `booking-price` | `calculateGuidePriceCents`, `describeGuidePrice` | venues.price_per_hour_cents, booking_requests.guide_price_cents, rules_accepted_at |
| F-35 Betreiberentscheidung (E-8) | Betreiberbereich, `booking-status`, `booking-conflict` | `decideRequest` → `decide_booking_request` | booking_requests.status, Exclusion-Constraint |
| F-40 Anfragen verfolgen und stornieren | Meine Anfragen, `booking-status` | `listMyRequests`, `cancelRequest` → `cancel_booking_request` | booking_requests.status, events.booking_id |
| F-42/F-43 Halle anbieten und pflegen (E-8) | Profil (Rolle), Betreiberbereich, Hallenformular, Entdecken „Hallen“, `venue-validation` | `isOperator`, `saveVenue` → `save_venue`, `listVenues` | profiles.is_operator, venues, venue_opening_hours |
| F-49 Belegungskalender (E-8) | Hallen-Seite, `occupancy-calendar`, `berlin-clock` | `listOccupancy` → `list_venue_occupancy` / RLS | booking_requests |
| F-50 Treffen mit Halle (E-8) | Erstellen-Assistent, Detail („Halle gebucht“), `booking-link` | `createEvent({ bookingId })` → `create_event(p_booking_id)` | events.booking_id |

Die Oberfläche der Hallen ist im Demo-Modus geprüft, die Datenbankregeln lokal von Hand (26.12.2026).

## 12. Risiken und offene Punkte

- **Prüfung durch einen Menschen:** Migrationen und Seed (Rechte, Schema) hat noch niemand vollständig gelesen.
- **Datenbank:** Die Migrationen `0001` bis `0010` sind live angewendet (Prüfabfrage 26.12.2026), Regeln und Rechte lokal von Hand
  geprüft. Es fehlen automatische Integrationstests ab `0003` und das menschliche Lesen der Migrationen. Sechs Kopfkommentare
  nennen noch „nicht ausgeführt“ (REV-09).
- **Automatischer Paralleltest fehlt:** Gleichzeitige Beitritte und Bestätigungen haben wir am 26.12.2026 nur von Hand auf einem lokalen PostgreSQL geprüft (`docs/testing/supabase-pruefung.md`).
- **Ungeprüfte Zeilentypen:** `data as unknown as EventRow` ohne Laufzeitprüfung (REV-13); `organizer_id` für `anon` lesbar (REV-10, Entscheidung offen).
- **Doppelte Regeln TS/SQL:** Abweichungen möglich; Kostenobergrenze angeglichen (Migration `0002`, REV-08), Höchstdauer 12 h jetzt auch in der Kernlogik (BUG-04).
- **Koordinaten der Demotreffen** nicht nachgemessen; vor Demo prüfen (lokal und Seed gleich halten).
- **OpenFreeMap** ohne Verfügbarkeitszusage; Fallback ist Pflicht. Die Datenschutzerklärung nennt den Dienst (F-45).
- **Nominatim (F-52)** ohne Verfügbarkeitszusage, Zugang kann entzogen werden; die Grenze 1 Anfrage pro Sekunde gilt für die ganze App, die Drossel im Browser schützt nur je Person (SEC-08). Fällt der Dienst aus, bleibt Erstellen mit Karte von Hand möglich. Die Datenschutzerklärung nennt den Dienst (F-45).
- **Supabase kostenloser Tarif:** Pausieren inaktiver Projekte möglich (Grenzen bei Einrichtung prüfen).
- **E-Mail-Bestätigung** für echten Betrieb offen. Die Mindestlänge des Passworts bleibt bei 8 Zeichen (Teamentscheidung 26.12.2026).
- **Vision und Qualitätsziele** sind ein Entwurf; das Team hat sie noch nicht freigegeben.
- Zurückgestellt (Stories offen): Treffen bearbeiten, Hinweise/Benachrichtigungen, Umkreissuche/GPS, Bewertungen,
  Filter für Hallen (F-38), Hinweis zur Entscheidung (F-41). Einen Ablehnungsgrund gibt es nicht (Teamentscheidung 26.12.2026).
- **Hallenpilot E-8 auf Annahmebasis:** kein realer Betreiber (FB-28), SIM-05 ist KI-Simulation; Prüfung in P6/P7 (ADR-0011).
- **Betreiberbereich in der Live-App ungeprüft:** Dort gibt es noch kein Betreiberkonto. Betreiberbereich und Bild-Upload haben wir nur
  im Demo-Modus von Hand durchgespielt (26.12.2026).
- **Stripe-Demo (ADR-0015):** Bezahlen ist laut Vision kein Ziel und läuft nur im Demo-Modus mit Testschlüssel. Der Server prüft den
  Betrag nicht gegen die Buchung, die Route ist ohne Anmeldung erreichbar, und Stornieren löst keine Erstattung aus. Für echtes Geld
  wären ein Webhook und Tabellen in Supabase nötig (F-68, F-69, zurückgestellt).
- **E-8 fachlich begrenzt:** Öffnungszeiten nur als Wochenmuster (keine Feiertage/Ausnahmen), keine Buchung über
  Mitternacht, keine Benachrichtigung bei Entscheidung (Status beim Öffnen von „Meine Anfragen“).

