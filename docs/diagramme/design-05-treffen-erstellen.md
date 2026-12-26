# Design-05: Sequenz Treffen erstellen (Use Case 4.1)

- Art: Sequenzdiagramm
- Zweck: Wie wird ein Treffen geprüft und gespeichert, und wo werden Eingabefehler erkannt?
- Notation: Ein Sequenzdiagramm zeigt, dass dieselben Regeln im Formular und in der Datenbank greifen.
- Quellen: `src/components/create-event/create-wizard.tsx`, `src/components/create-event/event-draft.ts`, `src/lib/events/event-validation.ts`, `src/lib/events/event-creation.ts`, `src/lib/data/supabase-event-repository.ts`, `src/lib/data/supabase-error-translation.ts`, `supabase/migrations/0001_initial_schema.sql` (create_event, Trigger participations_sync_count), `src/components/create-event/place-search-fields.tsx`, `src/lib/geocoding/place-search.ts`, `src/lib/geocoding/nominatim-place-search.ts`; Stories F-17, F-25, F-52
- Verwendet in: design 5, requirements 6 (Use Case 4.1)
- Stand: a0223a2 · 2026-12-08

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

**Legende / Lesehilfe:** Die Regeln für ein gültiges Treffen stehen einmal in `event-validation` und werden schon im
Formular je Schritt geprüft. Die Datenbank prüft trotzdem selbst (Constraints und Funktion `create_event`), weil sie
die Sicherheitsgrenze ist. Fehler aus der Datenbank führen zurück zum Schritt mit dem betroffenen Feld.
