# Design-08: Sequenz Teilnahme zurückziehen (Use Case 5.2)

- Art: Sequenzdiagramm
- Zweck: Wie gibt eine Teilnehmende ihren Platz frei, und welche Fälle lehnt die Datenbank ab?
- Notation: Ein Sequenzdiagramm zeigt Bestätigung, Aufruf der Datenbankfunktion und Fehlerfälle.
- Quellen: `src/components/event/event-detail.tsx`, `src/components/event/detail-action.tsx`, `src/components/event/confirm-dialog.tsx`, `src/hooks/use-participation.ts`, `src/lib/data/supabase-event-repository.ts`, `supabase/migrations/0001_initial_schema.sql` (leave_event, Trigger participations_sync_count); Story F-23
- Verwendet in: design 5, requirements 6 (Use Case 5.2)
- Stand: 92d070d · 2026-12-06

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

**Legende / Lesehilfe:** Vor dem Zurückziehen fragt ein Dialog nach. Die Datenbank prüft, ob die Person überhaupt
zurückziehen darf: Organisatoren sagen stattdessen das ganze Treffen ab (design-17). Danach ist der Platz frei und das
Treffen fehlt unter „Meine Treffen“.
