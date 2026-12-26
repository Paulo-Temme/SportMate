# Design-06: Sequenz Einem Treffen beitreten inkl. letzter Platz und Überschneidungsregel (Use Case 5.1)

- Art: Sequenzdiagramm
- Zweck: Wie verhindert SportMate, dass der letzte Platz doppelt vergeben wird und dass jemand zwei sich überschneidenden Treffen zusagt?
- Notation: Ein Sequenzdiagramm mit par-Block zeigt zwei gleichzeitige Beitritte und die Sperre in der Datenbank; ein alt-Block zeigt die Überschneidungsregel.
- Quellen: `src/components/event/detail-action.tsx`, `src/hooks/use-participation.ts`, `src/lib/events/failure-message.ts`, `src/lib/data/supabase-event-repository.ts`, `src/lib/data/supabase-error-translation.ts`, `src/lib/events/participation.ts`, `src/lib/events/time-overlap.ts`, `src/components/event/detail-action.tsx`, `src/lib/data/local-event-repository.ts`, `supabase/migrations/0001_initial_schema.sql` (join_event, Check events_not_overbooked), `supabase/migrations/0006_no_overlapping_participation.sql` (join_event mit Überschneidungsprüfung); Stories F-22, F-25, F-53 (Spec `specs/F-53/spec.md`); NFR-5
- Verwendet in: design 5, requirements 6 (Use Case 5.1)
- Stand: 3c7e88c · 2026-12-08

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

**Legende / Lesehilfe:** Beide Anfragen kommen fast gleichzeitig an. Die Datenbank sperrt das Treffen für die Dauer
einer Anfrage, deshalb sieht die zweite Anfrage schon den neuen Stand und wird abgelehnt. Fehlercodes der Datenbank
werden an einer Stelle in deutsche Meldungen übersetzt; technische Rohtexte sieht niemand. Neu seit F-53: Wer schon bei einem Treffen zur selben Zeit dabei ist (auch als Organisation), sieht statt des Knopfs eine Meldung mit dem Titel; die Datenbank prüft dasselbe noch einmal und sperrt dafür zuerst die Profilzeile der Person, damit zwei gleichzeitige Beitritte derselben Person nacheinander laufen. Die Migration `0006` ist live angewendet (geprüft am 26.12.2026).
