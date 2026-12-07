# SportMate – Architektur und Entwurf

| | |
| --- | --- |
| Projekt | SportMate – Hochschul-Softwareprojekt, Wintersemester 2026/27 |
| Team | Julien, Renat, Paulo, Niklas |
| Hauptverantwortlich | Renat (Rolle „Architektur und Entwurf“ laut Präsentation 1 vom 30.09.2026; vom Team am 07.12.2026 bestätigt) |
| Autorinnen und Autoren mit Anteil in % | |
| Stand | Entwurf vom 23.11.2026, zusammengestellt von der Agentenrolle reporter aus `docs/architecture.md` und `docs/decisions/`; Abschnitte 4–6, 8, 11, 12 nach dem Abgleich mit Commit `004a9fa` neu übernommen. 07.12.2026: UML ergänzt (Paket-, Aktivitäts-, Sequenzdiagramm „Beitreten mit Platzprüfung“, Verteilungsdiagramm mit Demo-Modus), alle Diagramme nummeriert und gegen `src/` (Stand `92d070d`) geprüft. 07.12.2026 nach dem Merge des Hallenpilots (`7685d8a`): E-8 in D-1, D-2, D-12 und Ordnerstruktur ergänzt, neue Abbildungen D-13 bis D-16 aus `docs/architecture.md` (Abschnitt „Erweiterung E-8“), ADR-0011/0012, Doppelbuchungsschutz und Datenschutz (7.3) |
| Repository | <https://github.com/Paulo-Temme/SportMate> (Branch `develop`) |
| Live-App | <https://sportmate-gamma.vercel.app> |

<div class="pagebreak"></div>

## Inhalt

1. Überblick und Notation
2. Architekturtreiber und Randbedingungen
3. Architekturstil, Begründung und verworfene Alternativen
4. Bausteine und Schnittstellen (Komponentensicht)
5. Verhalten (Aktivitäts-, Sequenz- und Zustandsdiagramme)
6. Detailentwurf (Klassendiagramm)
7. Datenmodell (ER-Diagramm) und Sicherheitskonzept
8. Verteilungssicht
9. Entwurfsprinzipien und wo sie im Code sichtbar sind
10. Entscheidungen (ADR 0001–0012)
11. Nachvollziehbarkeit Anforderung → Realisierung
12. Risiken und offene Punkte
13. Lücken

Abkürzungen: **ADR** = Architecture Decision Record (Entscheidungsnotiz) · **RLS** = Row Level Security, Zugriffsregeln
je Tabellenzeile in PostgreSQL · **RPC** = Remote Procedure Call, hier: Postgres-Funktion, die die App über Supabase
aufruft · **JWT** = JSON Web Token, Anmeldenachweis im Browser · **UI** = Oberfläche · **SSR** = serverseitiges Rendern.

## 1. Überblick und Notation

SportMate ist eine mobile Web-App (Next.js) mit Supabase als verwaltetem Backend. Die Karte ist der Startbildschirm,
die Trefferliste liegt in einem Bottom Sheet darüber. Ohne Supabase-Konfiguration läuft dieselbe App im lokalen
Demo-Modus vollständig im Browser.

Status der Architektur: Entwurf vom 23.11.2026 (Rolle architect), Freigabe durch das Team offen. Übernommen und
weiterentwickelt aus der Architektur von Präsentation 3 (27.10.2026) (`docs/architecture.md`, Abschnitt Änderungen).
Am 07.12.2026 um den Sportstätten-Buchungspilot E-8 (F-33 … F-38) erweitert (ADR-0011, ADR-0012): neue Kernlogik
`src/lib/venues`, neue Schnittstelle `VenueRepository`, Tabellen `venues`, `venue_opening_hours`, `booking_requests` und
Spalte `events.booking_id` (Migration `0003`). Stil, Schichten und Datenmodi bleiben unverändert; die Architektur wird
erweitert, nicht gebrochen. Migration `0003` ist **nicht** auf der Live-Datenbank angewendet und noch nicht von einem
Menschen gelesen (Abschnitt 12).

Alle Diagramme in Mermaid, damit sie im Repo versioniert und im Pull Request geprüft werden. Die Notation folgt UML 2;
wo Mermaid eine UML-Diagrammart nicht kennt (Komponenten-, Paket-, Aktivitäts-, Verteilungs-, Anwendungsfalldiagramm),
wird sie mit einem Flussdiagramm nachgebildet und die Abbildungsregel unter dem Diagramm genannt.

| Sicht | UML-Diagrammart | Umsetzung in Mermaid | Warum diese |
| --- | --- | --- | --- |
| Anforderungen aus Nutzersicht | Anwendungsfalldiagramm | Flowchart, Systemgrenze als Subgraph (Dokument „Anforderungen“, Abbildung A-1) | zeigt Akteure, Anwendungsfälle und `«include»`/`«extend»` auf einen Blick |
| Bausteine und Abhängigkeiten | Komponentendiagramm | Flowchart mit Subgraphen je Schicht | zeigt Module, Schnittstellen und Konnektoren |
| Schichten und Ordner | Paketdiagramm | Flowchart, Pakete als Subgraphen, `«import»`-Kanten | zeigt die tatsächlichen Importbeziehungen zwischen den Ordnern und damit die Abhängigkeitsrichtung |
| Ablauf aus Sicht der Nutzerin | Aktivitätsdiagramm | Flowchart mit Start-/Endknoten, Aktionen und Entscheidungen | zeigt Verzweigungen (Gast/angemeldet, voll/frei) und Fehlerwege in einem Ablauf |
| Abläufe zwischen Bausteinen | Sequenzdiagramm | `sequenceDiagram` | zeigt Reihenfolge der Aufrufe über Modul- und Systemgrenzen, auch Nebenläufigkeit (`par`) |
| Zustände eines Treffens bzw. einer Hallenanfrage | Zustandsdiagramm | `stateDiagram-v2` | Treffen und Hallenanfragen haben gespeicherte Zustände mit klaren, rollenabhängigen Übergängen |
| Struktur der Kernlogik | Klassendiagramm | `classDiagram` | zeigt Typen, Schnittstelle und Umsetzungen; Module ohne Klassen als `<<module>>` |
| Daten | ER-Diagramm + Feldtabelle | `erDiagram` | Beziehungen und Kardinalitäten; Regeln stehen in der Tabelle |
| Verteilung | Verteilungsdiagramm | Flowchart, Knoten (`«device»`, `«execution environment»`) als Subgraphen | zeigt Laufzeitknoten, Artefakte und Protokolle, getrennt für Produktion und Demo-Modus |

### Abbildungsverzeichnis

| Nr. | Titel | Abschnitt |
| --- | --- | --- |
| D-1 | Komponentendiagramm: Bausteine und Konnektoren | 4.1 |
| D-2 | Paketdiagramm: Schichten und Importbeziehungen | 4.4 |
| D-3 | Aktivitätsdiagramm: Treffen finden und beitreten | 5.1 |
| D-4 | Sequenzdiagramm: Treffen suchen (Entdecken) | 5.2 |
| D-5 | Sequenzdiagramm: Treffen erstellen | 5.3 |
| D-6 | Sequenzdiagramm: Beitreten mit Platzprüfung | 5.4 |
| D-7 | Sequenzdiagramm: Konkurrenzfall „letzter Platz“ | 5.5 |
| D-8 | Sequenzdiagramm: Anmeldung | 5.6 |
| D-9 | Zustandsdiagramm: Treffen | 5.7 |
| D-10 | Klassendiagramm: Kernlogik und Datenzugriff | 6 |
| D-11 | ER-Diagramm: Datenmodell in Supabase | 7.1 |
| D-12 | Verteilungsdiagramm: Produktion und Demo-Modus | 8 |
| D-13 | Sequenzdiagramm: Halle anfragen und bestätigen (E-8) | 5.8 |
| D-14 | Zustandsdiagramm: Hallenanfrage (E-8) | 5.9 |
| D-15 | Klassendiagramm: Erweiterung Hallenpilot (E-8) | 6.1 |
| D-16 | ER-Diagramm: Erweiterung Hallenpilot (E-8) | 7.1 |

Die Abbildungen D-13 bis D-16 sind unverändert aus `docs/architecture.md`, Abschnitt „Erweiterung E-8“ (architect,
07.12.2026) übernommen; D-1, D-2 und D-12 wurden um die E-8-Bausteine ergänzt und gegen `src/` auf Stand `7685d8a` geprüft.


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
| E-8 Korrektheit (NFR-6) | Eine Hallenzeit ist nie zweimal „Bestätigt“, auch bei gleichzeitigen Bestätigungen | Prüfung in Kernlogik + Zeilensperre in `decide_booking_request` + Exclusion-Constraint (ADR-0012, Abschnitt 7.3) |
| E-8 Datenschutz (NFR-7) | Betreiber erhält nur Name und Kontakt der verantwortlichen Person; Gruppen sehen fremde Buchungen nur als „Belegt“ | Anfrage speichert keine Teilnehmenden; `OperatorRequestView` ohne Konto-Kennung; `list_venue_occupancy` liefert nur Zeitspannen (Abschnitt 7.3) |
| E-8 Ehrlichkeit (FB-24, FB-25) | „Angefragt“ ist keine Buchung; freie Zeiten sind nicht garantiert | Zustandsautomat mit getrenntem Status (D-14), fester Hinweistext in der Kernlogik |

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

**Abbildung D-1: Komponentendiagramm – Bausteine und Konnektoren.** Die Abbildung zeigt die Bausteine der drei
Schichten innerhalb der Next.js-App und die beiden externen Dienste. Gestrichelte Kanten bedeuten „implementiert“
(Realisierung einer Schnittstelle), K1–K4 sind die Konnektoren, die unter dem Diagramm beschrieben sind.

```mermaid
flowchart TD
  subgraph UI["Oberfläche (src/app, src/components, src/hooks)"]
    Pages["Seiten / Routen<br/>Startseite, Entdecken, Treffen-Detail, Meine Treffen, Erstellen, Profil, Anmelden,<br/>Halle, Meine Anfragen, Betreiberbereich (E-8)"]
    VenueUI["Hallen-Bereich (E-8)<br/>components/venues"]
    MapStage["Kartenbühne<br/>components/map (MapLibre, Offline-Karte, Marker-/Gruppen-Pillen)"]
    Sheet["Bottom Sheet + Trefferliste + Detail<br/>components/sheet, discover, event"]
    Form["Erstellen-Assistent<br/>components/create-event"]
    Nav["Tab-Leiste / Seitenleiste<br/>components/navigation"]
    Hooks["Hooks<br/>use-event-list, use-event-detail, use-participation, use-dialog-focus, use-venue-query"]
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
    VenueCore["venues (E-8)<br/>Hallen, Anfragen, Konflikt, Belegung"]
  end
  subgraph DATA["Datenzugriff (src/lib/data)"]
    Port["EventRepository, VenueRepository (E-8)<br/>(Schnittstellen)"]
    AuthPort["AuthGateway<br/>(Schnittstelle)"]
    Factory["data-services<br/>Wahl lokal/Supabase"]
    Local["LocalEventRepository + LocalVenueRepository + LocalAuthGateway<br/>Treffen und Hallen im Arbeitsspeicher, Konten/Sitzung in localStorage (ADR-0010)"]
    Remote["SupabaseEventRepository + SupabaseVenueRepository + SupabaseAuthGateway<br/>supabase-js, Fehlerübersetzung"]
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
  Pages --> VenueUI
  VenueUI --> VenueCore
  Local & Remote --> VenueCore
  VenueCore --> Model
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
| `data-services` | Wahl lokal/Supabase anhand der Umgebungsvariablen; eine Instanz je Browser; seit E-8 zusätzlich `venues: VenueRepository` | beide Umsetzungen | Konfiguration |
| Hallen-Bereich (`components/venues`, E-8) | Hallenseite mit Belegungskalender und Anfrageformular, Meine Anfragen, Betreiberbereich (Anfragen entscheiden, Hallen anlegen/bearbeiten), Hallenliste in Entdecken | `VenueRepository` (über `app-services`, Hook `use-venue-query`), `src/lib/venues` | Formularzustand |
| `src/lib/venues` (E-8) | Fachregeln Hallenpilot: Halle und Anfrage prüfen, Richtpreis, Zustandsübergänge, Überlappung `[Beginn, Ende)`, 7-Tage-Belegung, Kopplung Treffen ↔ Buchung, Betreibersicht ohne Konto-Kennung, Demohallen | `src/lib/events` (Sportarten, Berliner Kalendertag, Terminformat) | Regeldetails, Meldungstexte |
| `VenueRepository` mit `LocalVenueRepository`, `SupabaseVenueRepository` (E-8) | Vertrag für Hallen, Anfragen, Rolle und Belegung; lokal im Arbeitsspeicher (Rolle in `localStorage`), Supabase: Tabellen lesen, Schreiben per RPC (`venue-row-mapping`, `booking-row-mapping`) | `src/lib/venues`, `@supabase/supabase-js` | Tabellen, RPC-Namen, Fehlercodes |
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

#### VenueRepository (`src/lib/data/venue-repository.ts`, E-8)
Alle Methoden asynchron. Fachfehler: `VenueError` mit deutscher Meldung (optional `field`); technische Fehler: `Error`.
Quelle: `docs/architecture.md`, „Schnittstelle VenueRepository“.

| Funktion (Signatur) | Vorbedingung | Nachbedingung | Fehlerfälle (Auswahl) |
| --- | --- | --- | --- |
| `listVenues()`, `getVenue(venueId)`, `listOwnVenues()` | – | Hallen nach Name / eine Halle oder `null` / eigene Hallen (Gäste: leer) | Netzfehler → `Error` |
| `isOperator()`, `setOperator(enabled)` | angemeldet (nur `setOperator`) | Rolle gelesen/gesetzt | `AUTH_REQUIRED` |
| `saveVenue(input, venueId?)` | Rolle Betreiber; beim Bearbeiten Eigentümer | Halle angelegt bzw. geändert, Zeitfenster ersetzt | `NOT_OPERATOR_ROLE`, `NOT_VENUE_OPERATOR`, `VENUE_NOT_FOUND`, `INVALID_INPUT` |
| `requestBooking(input)` | angemeldet; `validateBookingInput` erfüllt | neue Anfrage `requested`, Richtpreis serverseitig berechnet | `RULES_NOT_ACCEPTED`, `SPORT_NOT_OFFERED`, `START_IN_PAST`, `OUTSIDE_OPENING_HOURS`, `INVALID_INPUT` |
| `listMyRequests()`, `listOperatorRequests()` | – | eigene Anfragen / Anfragen zu eigenen Hallen ohne Konto-Kennung (NFR-7) | Netzfehler |
| `decideRequest(requestId, 'confirm' \| 'decline')` | Betreiber der Halle | `confirmed` bzw. `declined` | `NOT_VENUE_OPERATOR`, `REQUEST_DECIDED`, `BOOKING_CONFLICT` → „In dieser Zeit ist die Halle bereits bestätigt vergeben.“, `BOOKING_STARTED` |
| `cancelRequest(requestId)` | anfragende Person, vor Beginn | `cancelled`; verknüpfte Treffen verlieren „Halle gebucht“ | `NOT_REQUESTER`, `REQUEST_CLOSED`, `BOOKING_STARTED` |
| `listOccupancy(venueId, fromIso, toIso)` | – | Betreiber: angefragt + bestätigt mit Kurzangabe; alle anderen: nur bestätigte Zeitspannen ohne Personendaten | Netzfehler |

`EventRepository.createEvent` nimmt seit F-38 optional `bookingId` an (Fehler `BOOKING_NOT_FOUND`, `BOOKING_NOT_OWN`,
`BOOKING_NOT_CONFIRMED`, `EVENT_OUTSIDE_BOOKING`). Neue RPCs in Migration `0003`: `set_operator_role`, `save_venue`,
`request_booking`, `decide_booking_request`, `cancel_booking_request`, `list_venue_occupancy` (auch für `anon`, nur
Zeitspannen) und `create_event` mit zusätzlichem Parameter `p_booking_id`; alle wie bisher `security definer`,
`set search_path = ''`, Identität nur aus `auth.uid()`.

### 4.3 Ordnerstruktur

```
src/
  app/                      Routen (App Router): (entdecken)/page.tsx = Entdecken, (entdecken)/treffen/[id]/ = Detail,
                            meine-treffen/, erstellen/, profil/, anmelden/;
                            E-8: hallen/[id]/ (Halle, Belegung, Anfrage), meine-anfragen/, betreiber/, betreiber/halle/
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
    venues/                 E-8: Anfrageformular, Belegungskalender, Meine Anfragen, Betreiberbereich, Hallenformular,
                            Zeitfenster-Editor, Hallenliste, Rolle im Profil
  hooks/                    use-event-list, use-event-detail, use-participation, use-dialog-focus, use-media-query, use-stored-flag,
                            use-venue-query (E-8)
  lib/
    events/                 Kernlogik Treffen (rein): event-model, stored-event, event-validation, event-search,
                            participation, event-creation, event-presentation, list-order, viewer-events,
                            failure-message, event-error, acting-user, demo-events, demo-people
    auth/                   credential-validation, auth-error, auth-user
    map/                    map-theme (Kartenfarben aus Tokens), marker-grouping (Gruppen, Auffächern, Offline-Projektion)
    ui/                     sheet-snap (Rastpunkte), focus-trap (Fokusfalle der Dialoge)
    venues/                 Kernlogik Hallen und Anfragen (E-8, rein): venue-model, venue-error, venue-validation,
                            venue-presentation, booking-validation, booking-creation, booking-price, booking-status,
                            booking-conflict, booking-link, occupancy-calendar, berlin-clock, operator-view,
                            demo-venues, demo-bookings
    data/                   Datenzugriff: event-repository und auth-gateway (Schnittstellen), local-event-repository,
                            local-auth-gateway, local-session, key-value-storage, supabase-event-repository,
                            supabase-auth-gateway, supabase-client, event-row-mapping, supabase-error-translation, data-services;
                            E-8: venue-repository (Schnittstelle), local-venue-repository, supabase-venue-repository,
                            venue-row-mapping, booking-row-mapping
e2e/                        Playwright-Akzeptanztests (lokaler Modus, Offline-Karte), 94 Tests × 2 Projekte (Stand 7685d8a)
tests/integration/          Vitest-Integrationstests (lokal; Supabase nur mit SUPABASE_INTEGRATION=1)
supabase/
  migrations/0001_initial_schema.sql, 0002_cost_limit.sql, 0003_venue_booking_pilot.sql (E-8, nicht live angewendet)
  seed.sql                  (Testhallen setzen 0003 voraus)
  README.md
docs/decisions/             ADRs 0001–0012
```
Mutation Testing (SE-Eval/Stryker) zielt auf `src/lib/`. `demo-events.ts`/`demo-people.ts` sind Daten
und können dort ausgenommen werden (Vorschlag).

### 4.4 Paketdiagramm der Schichten

**Abbildung D-2: Paketdiagramm – Schichten und Importbeziehungen.** Jedes Paket entspricht einem Ordner unter `src/`;
eine Kante `«import»` bedeutet, dass mindestens eine Datei (ohne Tests) aus dem Zielpaket importiert. Die Kanten sind aus
den `import`-Anweisungen im Stand `92d070d` ausgezählt, nicht aus der Planung übernommen; die Kanten zu `lib/venues` (E-8)
sind auf Stand `7685d8a` ausgezählt. Keine Kante zeigt von `lib` zurück in die Oberfläche; `lib/events`, `lib/auth` und
`lib/venues` hängen von keinem Datenzugriff ab.

```mermaid
flowchart TB
  subgraph OF["«layer» Oberfläche"]
    APP["«package»<br/>app<br/>Routen (App Router)"]
    COMP["«package»<br/>components<br/>app, auth, create-event, discover, event,<br/>landing, map, my-events, navigation, profile, sheet, venues"]
    HOOKS["«package»<br/>hooks<br/>use-event-list, use-event-detail,<br/>use-participation, use-dialog-focus, use-venue-query"]
  end
  subgraph KL["«layer» Kernlogik (rein, ohne I/O)"]
    EV["«package»<br/>lib/events"]
    AU["«package»<br/>lib/auth"]
    MAP["«package»<br/>lib/map"]
    UI["«package»<br/>lib/ui"]
    VEN["«package»<br/>lib/venues (E-8)"]
  end
  subgraph DZ["«layer» Datenzugriff"]
    DATA["«package»<br/>lib/data<br/>EventRepository, AuthGateway, VenueRepository,<br/>Local…, Supabase…, data-services"]
  end
  EXT["«external»<br/>@supabase/supabase-js"]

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
```

Abweichungen von der einfachen Regel „Oberfläche → Kernlogik → Datenzugriff“ (`CLAUDE.md`): (1) Datenzugriff → Kernlogik
statt umgekehrt, damit die Kernlogik nichts von Speicherorten weiß (ADR-0003, Freigabe offen). (2) `hooks` und
`components/app` importieren sich gegenseitig: Die Hooks holen die `DataServices` über `app-services` aus
`components/app`, die Komponenten nutzen die Hooks. Das ist ein Zyklus auf Paketebene, nicht auf Dateiebene; er ist bisher
in keiner Entscheidungsnotiz beschrieben (offen). (3) Nur zwei Oberflächendateien importieren `lib/data`
(`components/app/app-services.tsx`, `components/auth/auth-form.tsx` für `AuthError`), keine importiert `@supabase/*`.
Seit E-8 kommen zwei reine Typ-Importe von `VenueRepository` hinzu (`hooks/use-venue-query.ts`,
`components/create-event/booking-choice.tsx`). (4) **Neu mit E-8:** `lib/events` und `lib/venues` importieren sich
gegenseitig: `venues` nutzt Sportarten, Berliner Kalendertag und Terminformat aus `events` (laut Architektur erlaubt),
`events/failure-message.ts` importiert `VenueError`, damit alle Fehlermeldungen an einer Stelle übersetzt werden. Das ist
ein Zyklus auf Paketebene ohne Laufzeitzyklus; der Review von F-36 stuft ihn als „sollte“ ein, er steht in
`docs/tech-debt.md` (Vorschlag: gemeinsamer Fehlertyp in eigenem Modul).

## 5. Verhalten (Aktivitäts-, Sequenz- und Zustandsdiagramme)

### 5.1 Aktivitätsdiagramm: Treffen finden und beitreten

**Abbildung D-3: Aktivitätsdiagramm – Treffen finden und beitreten (F-05, F-06, F-12, F-02, F-22).** Der Ablauf zeigt den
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
  A5 --> A6[Angaben prüfen: Termin, Treffpunkt, Niveau,<br/>Alter, Kosten, freie Plätze]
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

Abbildung in Mermaid: Start- und Endknoten als Doppelkreis, Aktionen als Rechtecke, Entscheidungen als Rauten mit
beschrifteten Ausgängen (Wächterbedingungen). Nach der Anmeldung muss die Person „Jetzt teilnehmen“ erneut drücken; der
Beitritt wird nicht automatisch nachgeholt (`src/hooks/use-participation.ts`, `src/components/auth/return-path.ts`).

### 5.2 Treffen suchen (Entdecken)

**Abbildung D-4: Sequenzdiagramm – Treffen suchen.** Die Seite lädt alle Treffer einmal über das Repository und gibt
dieselbe Liste an Karte und Bottom Sheet (`par`). Gefiltert wird in beiden Modi in der Kernlogik (`searchEvents`,
ADR-0009), deshalb zeigen Karte und Liste immer dieselben Treffen.

```mermaid
sequenceDiagram
  actor N as Nutzerin
  participant P as Seite Entdecken
  participant R as EventRepository
  participant S as event-search (Kernlogik)
  participant DB as Supabase (nur Supabase-Modus)
  participant M as Kartenbühne
  participant L as Bottom Sheet
  N->>P: App öffnen
  P->>R: listEvents(filters)
  alt Supabase-Modus
    R->>DB: select events veröffentlicht, Beginn in Zukunft, max. 500
    DB-->>R: Zeilen (RLS: öffentlich lesbar)
    R->>DB: select eigene participations (falls angemeldet)
    DB-->>R: eigene Zeilen
    R->>R: Zeilen auf SportEvent abbilden
  else Lokaler Modus
    R->>R: Treffen aus dem Arbeitsspeicher lesen (ADR-0010)
  end
  R->>S: searchEvents(events, filters, userId, now)
  S-->>R: gefilterte, sortierte Treffer
  R-->>P: SportEvent[]
  par gleiche Treffer an beide Ansichten
    P->>M: Marker setzen, überlappende zu Gruppen mit Anzahl (marker-grouping)
  and
    P->>L: Liste "12 Treffen in der Nähe"
  end
  N->>L: Sportart-Chip wählen
  L->>P: filters geändert
  P->>R: listEvents(neue filters)
  Note over P,L: Auswahl eines Treffens: Sheet zeigt Detail, Karte fliegt zum Treffpunkt
```

### 5.3 Treffen erstellen

**Abbildung D-5: Sequenzdiagramm – Treffen erstellen (F-17).** Der Assistent prüft jedes Feld schon im Browser mit
`findEventInputError`; die Datenbank prüft danach dieselben Regeln noch einmal (Constraints, Start in der Zukunft) und trägt
den Organisator als ersten Teilnehmenden ein.

```mermaid
sequenceDiagram
  actor O as Organisator
  participant F as Erstellen-Assistent
  participant V as event-validation
  participant R as EventRepository
  participant DB as Supabase create_event
  O->>F: Schritt 1-3 ausfüllen
  F->>V: findEventInputError(input, now) je Feld
  V-->>F: null oder EventError(field)
  F-->>O: Fehler direkt am Feld
  O->>F: Veröffentlichen
  F->>R: createEvent(input)
  alt Supabase-Modus
    R->>DB: rpc create_event(...)
    DB->>DB: auth.uid() und Profil prüfen, Start in Zukunft
    DB->>DB: insert events (Constraints), insert participations (Organisator)
    DB->>DB: Trigger: participant_count = 1
    DB-->>R: events-Zeile
  else Lokaler Modus
    R->>R: createEvent aus Kernlogik, im Arbeitsspeicher ablegen
  end
  R-->>F: SportEvent
  F-->>O: Detailansicht, Karte fliegt zum Treffpunkt
  Note over R,DB: Fehlercode, z. B. START_IN_PAST, wird zu EventError mit field
```

### 5.4 Beitreten mit Platzprüfung

**Abbildung D-6: Sequenzdiagramm – Beitreten mit Platzprüfung (F-02, F-22).** Das Diagramm zeigt den Weg einer einzelnen
Person durch die Oberflächenbausteine. Die Vorabprüfung `checkJoinAvailability` steuert nur den Button; verbindlich prüft
erst das Repository. Gäste werden vor jedem Datenzugriff zur Anmeldung umgeleitet.

```mermaid
sequenceDiagram
  actor N as Nutzerin
  participant D as DetailAction / EventCard
  participant J as resolveJoinAction + checkJoinAvailability
  participant H as useParticipation
  participant R as EventRepository
  participant DB as Supabase join_event (nur Supabase-Modus)
  N->>D: Detail oder Trefferkarte ansehen
  D->>J: resolveJoinAction(event, now)
  J-->>D: join / full / joined / organizer / cancelled / closed
  alt full
    D-->>N: Button "Ausgebucht" (deaktiviert)
  else join
    D-->>N: Button "Jetzt teilnehmen"
    N->>D: Jetzt teilnehmen
    D->>H: join(event)
    alt Gast (kein user)
      H-->>N: router.push(/anmelden?weiter=/treffen/id)
    else angemeldet
      H->>R: joinEvent(eventId)
      alt Supabase-Modus
        R->>DB: rpc join_event(p_event_id), JWT
        DB->>DB: select events for update, Status, Beginn, schon dabei?, Belegung unter Kapazität
        alt Platz frei
          DB->>DB: insert participations, Trigger zählt hoch
          DB-->>R: events-Zeile
        else voll
          DB-->>R: Fehler EVENT_FULL
        end
      else Lokaler Modus
        R->>R: addParticipant(event, viewer, now) prüft Kapazität
      end
      alt Erfolg
        R-->>H: SportEvent
        H-->>N: Toast "Du bist dabei", notifyDataChanged()
      else EventError
        R-->>H: EventError "Leider gerade ausgebucht."
        H-->>N: Toast als Fehler (describeActionFailure), notifyDataChanged()
      end
    end
  end
```

### 5.5 Konkurrenzfall „letzter Platz“

**Abbildung D-7: Sequenzdiagramm – zwei Personen wollen gleichzeitig den letzten Platz (NFR-5).** Die Zeilensperre
`select … for update` in `join_event` serialisiert die beiden Transaktionen; die zweite liest nach dem Warten den neuen
Stand und erhält `EVENT_FULL`. Der Check-Constraint `events_not_overbooked` ist das zweite Netz. Ein automatischer
Paralleltest dazu fehlt (Dokument „Testen“, Grenzen).

```mermaid
sequenceDiagram
  actor A as Person A
  actor B as Person B
  participant RA as Repository (Browser A)
  participant RB as Repository (Browser B)
  participant DB as Postgres join_event
  Note over A,B: Treffen 7 von 8 belegt, beide sehen "Noch 1 Platz"
  par gleichzeitig
    A->>RA: Teilnehmen
    RA->>DB: rpc join_event(id) mit JWT A
  and
    B->>RB: Teilnehmen
    RB->>DB: rpc join_event(id) mit JWT B
  end
  DB->>DB: Transaktion A: select events for update (Sperre erhalten)
  DB->>DB: Transaktion B: select events for update (wartet auf A)
  DB->>DB: A: Status, Beginn, nicht schon dabei, 7 von 8 belegt
  DB->>DB: A: insert participations, Trigger participant_count = 8
  DB-->>RA: events-Zeile (8 von 8), Commit, Sperre frei
  RA-->>A: "Du bist dabei", Zähler zählt hoch
  DB->>DB: B: liest neuen Stand 8 von 8
  DB-->>RB: Fehler EVENT_FULL
  RB-->>B: EventError "Leider gerade ausgebucht.", Liste neu laden
  Note over DB: Zweites Netz: Check events_not_overbooked verhindert Überbuchung auch bei Codefehler
```

### 5.6 Anmeldung (Supabase-Modus; Demo-Modus: Demoperson wählen)

**Abbildung D-8: Sequenzdiagramm – Registrieren und Anmelden (F-01).** Konten und Passwörter verwaltet Supabase Auth;
ein Datenbank-Trigger legt beim Registrieren das Profil mit dem Anzeigenamen an. Im Demo-Modus ersetzt `LocalAuthGateway`
diesen Ablauf durch die Wahl einer Demoperson.

```mermaid
sequenceDiagram
  actor N as Nutzer
  participant P as Seite Anmelden
  participant G as AuthGateway
  participant SA as Supabase Auth
  participant DB as Postgres
  alt Registrieren
    N->>P: Anzeigename, E-Mail, Passwort
    P->>G: signUp(email, password, displayName)
    G->>SA: auth.signUp mit options.data.display_name
    SA->>DB: insert auth.users
    DB->>DB: Trigger on_auth_user_created: insert profiles
    SA-->>G: Sitzung (E-Mail-Bestätigung für Demo aus)
  else Anmelden
    N->>P: E-Mail, Passwort
    P->>G: signIn(email, password)
    G->>SA: auth.signInWithPassword
    SA-->>G: Sitzung mit JWT oder Fehler
  end
  G-->>P: aktuelle Person oder Meldung "E-Mail oder Passwort falsch"
  P-->>N: zurück zur vorherigen Ansicht (z. B. Teilnehmen)
  Note over G,SA: JWT liegt im Browser, supabase-js sendet es bei jeder Anfrage mit
```

### 5.7 Zustände eines Treffens

**Abbildung D-9: Zustandsdiagramm – Treffen (F-17, F-18, F-22, F-23, F-25).** Gespeichert sind nur `published` und
`cancelled`. Alle anderen Zustände leitet `describeEventStatus` in `src/lib/events/event-presentation.ts` aus Zeit,
Belegung und Mindestzahl ab (keine doppelte Speicherung, P3 ADR-07); die Namen im Diagramm entsprechen den angezeigten
Texten („Sucht noch Mitspielende“, „Findet statt“, „Ausgebucht“, „Läuft bereits“, „Beendet“, „Abgesagt“).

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

### 5.8 Halle anfragen und bestätigen (E-8)

**Abbildung D-13: Sequenzdiagramm – Halle anfragen und bestätigen (F-33, F-34, F-35, F-37).** Der Ablauf geht über zwei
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
    UI-->>B: „Bestätigt – verbindlich gebucht“
  else Überlappung
    DB-->>R: BOOKING_CONFLICT
    R-->>UI: VenueError „In dieser Zeit ist die Halle bereits bestätigt vergeben.“
  end
```

### 5.9 Zustände einer Hallenanfrage (E-8)

**Abbildung D-14: Zustandsdiagramm – Hallenanfrage (F-33, F-35, F-38).** Eine Anfrage hat einen gespeicherten Status mit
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
    Treffen kann daran gekoppelt werden (F-38)
  end note
```

Gespeichert: `requested`, `confirmed`, `declined`, `cancelled`. Anzeige: „Angefragt – noch keine verbindliche Buchung“,
„Bestätigt – verbindlich gebucht“, „Abgelehnt“, „Storniert“ (Texte nur in `src/lib/venues/booking-status.ts`).
Eine entschiedene Anfrage lässt sich nicht erneut entscheiden (`REQUEST_DECIDED`, F-35 AK4).

## 6. Detailentwurf (Klassendiagramm)

**Abbildung D-10: Klassendiagramm – Kernlogik und Datenzugriff.** Die Schnittstellen `EventRepository` und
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

### 6.1 Erweiterung Hallenpilot (E-8)

**Abbildung D-15: Klassendiagramm – Erweiterung Hallenpilot.** Wie bei den Treffen hat die Schnittstelle `VenueRepository`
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
    +setOperator(enabled) Promise~void~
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

## 7. Datenmodell (ER-Diagramm) und Sicherheitskonzept

### 7.1 Datenmodell

**Abbildung D-11: ER-Diagramm – Datenmodell in Supabase.** Drei eigene Tabellen und die Kontentabelle von Supabase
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

**Abbildung D-16: ER-Diagramm – Erweiterung Hallenpilot (Migration `0003`, E-8).** Drei neue Tabellen, eine neue Spalte in
`profiles` (Rolle) und eine in `events` (Kopplung an eine bestätigte Buchung). Die Migration ist geschrieben, aber
**nicht auf der Live-Datenbank angewendet** und nicht gegen eine Datenbank getestet; das menschliche Review steht aus.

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
| profiles | is_operator | boolean | Standard `false`; nur `set_operator_role` ändert ihn |
| venues | operator_id | uuid | FK `profiles`, `on delete cascade`; NULL nur bei `is_demo` mit `operator_name` |
| venues | name / address | text | 3–80 / 5–200 Zeichen (getrimmt) |
| venues | sports | text[] | 1–6 Einträge aus der Sportartenliste (wie `event-model.ts`) |
| venues | capacity | smallint | 2–200 Personen |
| venues | price_per_hour_cents | int | 0–50000 (Richtpreis je Stunde, 0 = kostenlos) |
| venues | cancellation_terms / house_rules | text | 10–500 Zeichen / ≤ 500 Zeichen |
| venue_opening_hours | weekday, opens_at, closes_at | smallint, time, time | 1–7 (ISO, Montag = 1); `closes_at > opens_at`; keine Überschneidung am selben Tag (geprüft in `save_venue`); mindestens ein Zeitfenster je Halle |
| booking_requests | starts_at / ends_at | timestamptz | Ende nach Beginn; Beginn in der Zukunft und innerhalb eines Zeitfensters (Berliner Zeit, gleicher Tag; in `request_booking`) |
| booking_requests | group_size | smallint | 1–200 und ≤ Kapazität der Halle (in `request_booking`) |
| booking_requests | responsible_name / contact | text | 2–60 / 5–120 Zeichen; einzige Personendaten der Anfrage (NFR-7) |
| booking_requests | guide_price_cents | int | ≥ 0; serverseitig = Richtpreis × Dauer, kaufmännisch gerundet |
| booking_requests | status | text | `requested`, `confirmed`, `declined`, `cancelled` |
| booking_requests | (Tabelle) | – | Exclusion-Constraint `booking_requests_no_double_confirmation` (ADR-0012) |
| events | booking_id | uuid | FK `booking_requests`, `on delete set null`; beim Stornieren der Buchung auf NULL gesetzt |

### 7.2 Sicherheitskonzept

Grundsatz: Der Browser ist nicht vertrauenswürdig. Schutz entsteht ausschließlich in Supabase durch
Grants, RLS und geprüfte Funktionen (ADR-0007). Kernlogik im Browser ist nur Bedienhilfe.

| Tabelle | anon | authenticated | Policy / Begründung |
| --- | --- | --- | --- |
| profiles | SELECT | SELECT; UPDATE nur Spalte `display_name` der eigenen Zeile | `profiles_select_all` (Organisatorname öffentlich, keine E-Mail); `profiles_update_own`: `id = auth.uid()` |
| events | SELECT | SELECT | `events_select_all`: Karte ohne Anmeldung. Kein INSERT/UPDATE/DELETE-Recht; nur per RPC |
| participations | – | SELECT eigene Zeilen | `participations_select_own`: `user_id = auth.uid()`. Teilnehmerliste fremder Personen nur per `list_event_participants` (nur Mitglieder) |
| venues (E-8) | SELECT | SELECT | `venues_select_all`: Hallen sind öffentlich auffindbar. Schreiben nur per `save_venue` (Rolle Betreiber, Eigentum über `operator_id`) |
| venue_opening_hours (E-8) | SELECT | SELECT | `venue_opening_hours_select_all` |
| booking_requests (E-8) | – | SELECT eigene bzw. zu eigenen Hallen | `booking_requests_select_involved`: `requester_id = auth.uid()` oder die Halle gehört `auth.uid()`. Fremde sehen nur Zeitspannen über `list_venue_occupancy` |
| profiles.is_operator (E-8) | wie profiles | wie profiles | Spalte öffentlich lesbar (ohne Kontaktdaten), ändern nur per `set_operator_role` |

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
- Hallenpilot (E-8): Testhallen im Seed haben kein Konto (`operator_id` NULL, `is_demo`, wie ADR-0008); Anfragen an sie
  bleiben im Supabase-Modus „Angefragt“, bis ein Mensch einer Testhalle ein Testkonto als Betreiber zuordnet (Anleitung im
  Kommentar von `supabase/seed.sql`). Die Demo-Betreiberin „Nora“ gibt es nur im Demo-Modus.

### 7.3 Doppelbuchungsschutz und Datenschutz im Hallenpilot (E-8)

**Doppelbuchungsschutz (NFR-6, F-35 AK3/AK6, ADR-0012).** Zwei Bestätigungen können gleichzeitig ankommen, z. B. aus zwei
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
ist Netz 1 durch Unit-Tests und Akzeptanztest (F-35 AK3, im Demo-Modus); Netze 2 und 3 sind entworfen und vom Agenten-Review
gelesen, aber **nicht gegen eine Datenbank getestet** (manuelle Testfälle F-35 M1/M2 offen, weil Migration `0003` nicht
angewendet ist).

**Datenschutz (NFR-7, F-33 AK3, F-37 AK1/AK2).** Eine Anfrage enthält als Personendaten nur Name und Kontakt der
verantwortlichen Person (`responsible_name`, `contact`); Teilnehmende werden nicht gespeichert (FB-26). Der Betreiber liest
Anfragen zu eigenen Hallen über die RLS-Policy; die Oberfläche zeigt ihm die Sicht `OperatorRequestView`, die keine
Konto-Kennung (`requesterId`) enthält (Unit-Test mit exakter Schlüsselliste). Gruppen sehen im Belegungskalender fremde
Buchungen nur als „Belegt“: `list_venue_occupancy` liefert nur `starts_at`/`ends_at` bestätigter Buchungen, ohne Namen. Ein
eigener Datenschutz-Endpunkt ist deshalb nicht nötig (ADR-0012). Offen: Prüfung von Tabelle und RLS in der echten
Datenbank (F-33 M2, F-37 M1); die Spalte `is_operator` ist öffentlich lesbar, enthält aber keine Kontaktdaten.

## 8. Verteilungssicht

**Abbildung D-12: Verteilungsdiagramm – Produktion und Demo-Modus.** Teil „Produktion“: Vercel liefert nur die
gebaute Next.js-App aus, Fachlogik und Rechte liegen im Browser bzw. in Supabase (Auth, PostgREST, PostgreSQL mit RLS und
RPC). Teil „Demo-Modus“: Ohne `NEXT_PUBLIC_SUPABASE_*` wählt `data-services` die lokalen Umsetzungen, alles läuft im
Browser; ohne Netz zeigt die Karte den Rückfall „Karte offline“.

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
    end
    subgraph Supabase["«execution environment» Supabase (Projekt des Teams)"]
      SAuth["«component» Supabase Auth"]
      API["«component» Data API (PostgREST)"]
      PG[("«database» PostgreSQL<br/>Tabellen, RLS, RPC, Trigger<br/>Migrationen 0001, 0002 angewendet;<br/>0003 (E-8) noch nicht")]
    end
    OFM["«external» OpenFreeMap<br/>Stil, Vektorkacheln, Schriften"]
    BrowserP -->|HTTPS: HTML, JS, CSS| Next
    BrowserP -->|HTTPS: Anmelden, Token| SAuth
    BrowserP -->|HTTPS: REST und rpc, JWT| API
    API --> PG
    SAuth --> PG
    BrowserP -->|HTTPS: Kacheln| OFM
  end
  subgraph DEMO["Demo-Modus (lokal, ohne Supabase-Variablen)"]
    direction TB
    subgraph Dev["«device» Rechner im Team"]
      NextDev["«execution environment» Node.js<br/>npm run dev bzw. Playwright-Webserver Port 3010"]
      subgraph BrowserD["«execution environment» Browser"]
        Local["«artifact» gleiches Client-Bundle<br/>LocalEventRepository: Treffen im Arbeitsspeicher<br/>LocalVenueRepository (E-8): Hallen und Anfragen im Arbeitsspeicher, Rolle in localStorage<br/>LocalAuthGateway: Demo-Konten in localStorage"]
      end
    end
    BrowserD -->|HTTP localhost| NextDev
    BrowserD -.->|optional HTTPS, sonst Karte offline| OFM2["«external» OpenFreeMap"]
  end
```

Im Demo-Modus gibt es keine Verbindung zu Supabase; Neuladen stellt den Ausgangszustand her (ADR-0010). Die
Akzeptanztests laufen in genau dieser Umgebung mit `NEXT_PUBLIC_MAP_MODE=offline`. In welcher Region das Supabase-Projekt
liegt und ob Vercel aus `main` oder `develop` baut, ist im Repository nicht belegt (offen). Vercel führt keine eigene
Fachlogik aus. Der Code des Hallenpilots (`src/lib/venues` und `src/lib/data/*venue*` im Client-Bundle) liest im
Supabase-Modus `events.booking_id`; **Migration `0003` muss deshalb vor dem Bereitstellen dieses Codes auf der
Datenbank laufen**, sonst scheitert das Laden der Treffen in der Produktion (Review F-38, Befund 1).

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
  (4) Belegungszähler als gespeicherte Ableitung (ADR-0006). (5) Fachregeln des Hallenpilots (Überlappung, Öffnungszeiten,
  Richtpreis) doppelt in TS und SQL, Meldungstexte einmal in `src/lib/venues` (ADR-0012). (6) Gegenseitige
  Modulabhängigkeit `lib/events` ↔ `lib/venues` (Abschnitt 4.4, `docs/tech-debt.md`).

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

## 10. Entscheidungen (ADR 0001–0012)

Format nach Michael Nygard, „Documenting Architecture Decisions“ (2011). Notizen 0001–0010 vom 23.11.2026 (0001–0009 Rolle
architect, 0010 Rolle coder im Auftrag des Orchestrators), Status „vorgeschlagen“, Freigabe durch das Team offen
(`docs/decisions/README.md`). 0011 und 0012 vom 07.12.2026 (Rolle architect im Auftrag des Orchestrators): 0011 „angenommen
(Teamentscheidung 07.12.2026), menschliche Bestätigung des Dokuments offen“, 0012 „vorgeschlagen“.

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
| 0011 | Hochstufung des Hallenpilots E-8 inklusive Betreiberseite: F-33/F-34/F-35 Should, neu F-36 Should, F-37/F-38 Could; Betreiberentscheidung in der App mit Konto; alles Sichtbare an Hallen ist Testdaten | bei Could/Won't bleiben (Stand P5, entspricht der Evidenz FB-07/FB-28); nur F-33/F-34 ohne Betreiberseite; Bestätigung per E-Mail-Link ohne Konto | Team will den Ablauf in P6/P7 vorführen und mit echten Personen prüfen; **keine neue Nutzerevidenz**, Hypothese H-3b bleibt offen; Risiko: Aufwand für eine Funktion, die echte Betreiber evtl. nicht nutzen (FB-28); Migration `0003` braucht menschliches Review | Teamentscheidung 07.12.2026 |
| 0012 | Doppelbestätigung per Exclusion-Constraint (plus Kernlogik und Zeilensperre), Betreiberrolle als Profilspalte `is_operator` (nur per RPC), Eigentum über `venues.operator_id` | nur Trigger; nur Zeilensperre; feste Zeitraster als Zeilen; Rolle in Auth-Metadaten; eigene Tabelle `operators` | Constraint ist deklarativ und greift auch bei direktem SQL; `user_metadata` ist von Nutzenden selbst änderbar; eine Spalte genügt für den Piloten; Erweiterung `btree_gist` nötig | – (PostgreSQL-Dokumentation zu Exclusion Constraints wird nicht zitiert, offen) |

Abweichungen gegenüber der Architektur aus Präsentation 3: MapLibre statt Leaflet (ADR-0004), Datenzugriff aus dem
Browser statt Route Handler (ADR-0007), gespeicherter Belegungszähler statt reiner Ableitung (ADR-0006), Repository und
Demo-Modus (ADR-0003). Zurückgestellt: Hinweise/Benachrichtigungen, Treffen bearbeiten, Profile mit Sportarten. Der
Buchungspilot war bis 07.12.2026 zurückgestellt und ist seitdem als Pilot auf Annahmebasis umgesetzt (ADR-0011).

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
| F-33 Hallenanfrage (E-8) | Hallen-Seite, Meine Anfragen, `booking-validation`, `booking-status`, `operator-view` | `requestBooking` → `request_booking`, `listMyRequests` | booking_requests |
| F-34 Preis und Storno vorab (E-8) | Hallen-Seite (Anfrageformular), `booking-price` | `calculateGuidePriceCents`, `describeGuidePrice` | venues.price_per_hour_cents, booking_requests.guide_price_cents, rules_accepted_at |
| F-35 Betreiberentscheidung (E-8) | Betreiberbereich, `booking-status`, `booking-conflict` | `decideRequest` → `decide_booking_request`, `cancelRequest` → `cancel_booking_request` | booking_requests.status, Exclusion-Constraint |
| F-36 Halle anbieten (E-8) | Profil (Rolle), Betreiberbereich, Hallenformular, Entdecken „Hallen“, `venue-validation` | `setOperator`, `saveVenue` → `save_venue`, `listVenues` | profiles.is_operator, venues, venue_opening_hours |
| F-37 Belegungskalender (E-8) | Hallen-Seite, `occupancy-calendar`, `berlin-clock` | `listOccupancy` → `list_venue_occupancy` / RLS | booking_requests |
| F-38 Treffen mit Halle (E-8) | Erstellen-Assistent, Detail („Halle gebucht“), `booking-link` | `createEvent({ bookingId })` → `create_event(p_booking_id)` | events.booking_id |

E-8-Zeilen aus `docs/architecture.md` („Anforderung → Realisierung (E-8)“), Status aller sechs Stories „teilweise“
(Demo-Modus grün, Supabase-Modus offen).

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
  Profile mit Sportarten, Bewertungen.
- **Hallenpilot E-8 auf Annahmebasis:** kein realer Betreiber (FB-28), SIM-05 ist KI-Simulation; Prüfung in P6/P7 (ADR-0011).
- **Migration `0003` nicht angewendet** und nicht gegen eine echte Datenbank getestet; menschliches Review offen
  (Tabellen, RLS-Policy `booking_requests_select_involved`, sechs RPCs, neues `create_event`, Exclusion-Constraint). Reihenfolge:
  **erst Migration, dann Code bereitstellen**, weil `eventRowColumns` `booking_id` liest. `btree_gist` muss im Projekt
  aktivierbar sein (bei Supabase Standard, beim Anwenden prüfen).
- **E-8 fachlich begrenzt:** Öffnungszeiten nur als Wochenmuster (keine Feiertage/Ausnahmen), keine Buchung über
  Mitternacht, keine Benachrichtigung bei Entscheidung (Status beim Öffnen von „Meine Anfragen“).

## 13. Lücken

Siehe auch `abgabe/LUECKEN.md`.

| Bewertungskriterium | Was fehlt | Was das Team nachliefern muss |
| --- | --- | --- |
| Detailentwurf der Oberfläche | keine Diagramme für die React-Komponenten (Sheet, Karte, Assistent) | bei Bedarf Komponentendiagramm der Oberfläche |
| Aktivitätsdiagramm | erledigt am 07.12.2026 (Abbildung D-3, „Treffen finden und beitreten“) | – |
| Paketzyklus `hooks` ↔ `components/app` | in Abbildung D-2 sichtbar, in keiner Entscheidungsnotiz beschrieben | bewusst entscheiden (ADR) oder `app-services` in eigenes Paket verschieben |
| Begründung aller Entscheidungen | alle ADRs „vorgeschlagen“, Freigabe offen; ADR-0003 verlangt ausdrücklich eine Freigabe der Abhängigkeitsrichtung; für ADR-0002/0007/0008/0009 keine Literaturquelle; neue npm-Abhängigkeiten ohne Notiz | Freigaben eintragen; Quellen ergänzen oder „Quelle offen“ begründen |
| Architekturtreiber | Treiber im Dokument noch als „Annahmen des architect“ markiert, obwohl die Vision inzwischen vorliegt | mit `docs/vision.md` abgleichen |
| Menschliches Review | Migrationen `0001`/`0002` und Anmelde-/Datenzugriffsdateien laut Review-Protokoll noch nicht von einem Menschen gelesen | Review durchführen und vermerken |
| Offene Entwurfsbefunde | REV-10 (`organizer_id` öffentlich lesbar, Entscheidung offen), REV-13 (Zeilentypen ohne Laufzeitprüfung) | ADR schreiben bzw. generierte Typen nutzen |
| Hallenpilot E-8 | Migration `0003` nicht live angewendet und nicht menschlich gelesen; Netze 2 und 3 des Doppelbuchungsschutzes und die RLS ungetestet; Paketzyklus `lib/events` ↔ `lib/venues`; ADR-0011 nur „angenommen“, ADR-0012 „vorgeschlagen“, beide ohne Literatur | Review und Einspielen der Migration, manuelle Supabase-Testfälle, Zyklus auflösen oder entscheiden, ADRs bestätigen |
