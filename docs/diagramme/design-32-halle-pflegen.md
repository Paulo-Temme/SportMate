# Design-32: Sequenz Halle pflegen (Use Case 8.1)

- Art: Sequenzdiagramm (Stories F-42, F-43; Status laut Backlog „teilweise“)
- Zweck: Wie legt ein Betreiber eine Halle an oder ändert sie, und wer darf das?
- Notation: Sequenzdiagramm mit den echten Bausteinen, weil Betreiberbereich, Formular, Prüfregeln und Rechteprüfung in der Datenbank zusammenwirken.
- Umsetzungsstand: Betreiberbereich `/betreiber` und Hallenformular `/betreiber/halle` liegen aus dem Hallenpilot in `develop` (Commit `7685d8a`) und sind im Demo-Modus bedienbar. Die Ausstattung im Formular (Fassung 2, Pull Request #14) ist gemergt, die Hallenbilder kamen mit F-61 dazu. Abweichungen von der Story: Einstieg über das Profil statt eines Menüpunkts „Mein Betrieb“; Meldungen je Feld statt „Pflichtfeld“; Öffnungszeiten als buchbare Zeitfenster je Wochentag; Mindestdauer fehlt. Im Demo-Modus gibt es den Umschalter „Demo: als Betreiber ansehen“; im Supabase-Modus vergibt nur das Projektteam die Rolle; die Migrationen `0003`, `0004` und `0008` sind live angewendet, ein Betreiberkonto gibt es dort noch nicht.
- Quellen: `src/components/venues/operator-dashboard.tsx` (Kacheln und Hallenkarten, F-55), `src/components/venues/venue-form.tsx`, `src/components/venues/operator-role-section.tsx`, `src/lib/venues/venue-validation.ts`, `src/lib/data/venue-repository.ts`, `src/lib/data/supabase-venue-repository.ts`, `src/lib/data/local-venue-repository.ts`, `supabase/migrations/0003_venue_booking_pilot.sql`, `0004_venue_equipment.sql` (RPC `save_venue`); `docs/backlog.md` (F-42, F-43)
- Verwendet in: design 5, requirements 6 (Use Case 8.1)
- Stand: 3c7e88c · 2026-12-08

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

**Legende / Lesehilfe:** Nur Konten mit Betreiberrolle kommen in den Betreiberbereich, und nur eigene Hallen lassen sich ändern. Die Eingaben werden im Browser und noch einmal in der Datenbank geprüft. Der Richtpreis einer offenen Anfrage bleibt der Preis zum Zeitpunkt des Absendens. Die Datenbankregeln sind am 26.12.2026 lokal geprüft; die Oberfläche im Supabase-Modus ist nicht geprüft.
