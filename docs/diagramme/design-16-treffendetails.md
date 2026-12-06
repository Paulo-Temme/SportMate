# Design-16: Sequenz Treffendetails ansehen und Link öffnen (Use Case 3.1, 3.2, 4.4)

- Art: Sequenzdiagramm
- Zweck: Wie lädt die Detailansicht ein Treffen und die Teilnehmerliste, und wer sieht welche Namen?
- Notation: Ein Sequenzdiagramm zeigt die parallelen Ladeaufrufe und die Fälle „nicht gefunden“ und „Fehler“.
- Quellen: `src/components/discover/discover-screen.tsx`, `src/components/event/event-detail.tsx`, `src/hooks/use-event-detail.ts`, `src/components/event/join-action.ts`, `src/lib/events/event-presentation.ts`, `src/lib/data/supabase-event-repository.ts`, `supabase/migrations/0001_initial_schema.sql` (list_event_participants); Stories F-12, F-13, F-14, F-15 AK3, F-20, F-25
- Verwendet in: design 5, requirements 6 (Use Case 3.1, 3.2, 4.4)
- Stand: 92d070d · 2026-12-06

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

**Legende / Lesehilfe:** Treffen und Teilnehmerliste werden gleichzeitig geladen. Ob jemand Namen sieht, entscheidet die
Datenbank in der Funktion `list_event_participants`, nicht die Oberfläche. Alle Anzeigetexte entstehen in der
Kernlogik `event-presentation`, damit Liste und Details gleich formulieren.
