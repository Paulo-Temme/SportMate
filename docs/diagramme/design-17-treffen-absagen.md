# Design-17: Sequenz Treffen absagen (Use Case 4.3)

- Art: Sequenzdiagramm
- Zweck: Wer darf ein Treffen absagen, und was passiert danach in Liste und „Meine Treffen“?
- Notation: Ein Sequenzdiagramm zeigt Bestätigung, Rechteprüfung in der Datenbank und den geplanten Hinweis.
- Quellen: `src/components/event/detail-action.tsx`, `src/components/my-events/my-events-view.tsx`, `src/components/event/confirm-dialog.tsx`, `src/hooks/use-participation.ts`, `src/lib/data/supabase-event-repository.ts`, `src/lib/events/participation.ts`, `supabase/migrations/0001_initial_schema.sql` (cancel_event); Stories F-18, F-26 (geplant)
- Verwendet in: design 5, requirements 6 (Use Case 4.3)
- Stand: 92d070d · 2026-12-06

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

**Legende / Lesehilfe:** Nur die organisierende Person darf absagen; das prüft die Datenbank selbst, auch wenn die
Oberfläche die Schaltfläche ohnehin nur ihr zeigt. Eine Absage ist endgültig. Die Hinweise an die Teilnehmenden
sind noch nicht gebaut und deshalb nur als Notiz eingetragen.
