# Design-18: Sequenz Eigene Treffen überblicken (Use Case 5.3)

- Art: Sequenzdiagramm
- Zweck: Wie entstehen die Reiter „Ich nehme teil“, „Ich organisiere“ und „Vergangen“ und die Zähler im Profil?
- Notation: Ein Sequenzdiagramm zeigt den Filter „mine“ vom Hook bis zur Datenbank.
- Quellen: `src/components/my-events/my-events-view.tsx`, `src/components/my-events/my-event-card.tsx` (Karten, F-54), `src/components/profile/profile-summary.tsx`, `src/hooks/use-event-list.ts`, `src/lib/data/supabase-event-repository.ts`, `src/lib/events/my-events-overview.ts`, `src/lib/events/viewer-events.ts`; Stories F-24, F-56
- Verwendet in: design 5, requirements 6 (Use Case 5.3)
- Stand: 92d070d · 2026-12-06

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

**Legende / Lesehilfe:** „Meine Treffen“ nutzt dieselbe Schnittstelle wie die Trefferliste, nur mit dem Filter
`mine`. Die Datenbank liefert nur die eigenen Teilnahmen; daraus ergeben sich die Treffen. Die Kernlogik teilt sie
in die drei Reiter; das Profil zählt dieselben Listen.
