# Design-04: Sequenz Treffen in der Liste finden und filtern (Use Case 2.1)

- Art: Sequenzdiagramm
- Zweck: Welche Bausteine wirken zusammen, wenn eine Person die Trefferliste öffnet und filtert?
- Notation: Ein Sequenzdiagramm zeigt die zeitliche Folge der Aufrufe von der Oberfläche bis zur Datenbank.
- Quellen: `src/components/discover/discover-screen.tsx`, `src/components/discover/result-list.tsx`, `src/hooks/use-event-list.ts`, `src/lib/data/supabase-event-repository.ts`, `src/lib/data/local-event-repository.ts`, `src/lib/events/event-search.ts`, `src/lib/events/list-order.ts`; Stories F-05, F-06, F-07, F-09
- Verwendet in: design 5, requirements 6 (Use Case 2.1)
- Stand: 92d070d · 2026-12-06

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

**Legende / Lesehilfe:** Die Oberfläche fragt nie selbst die Datenbank, sondern immer über die Schnittstelle
`EventRepository`. Im Supabase-Modus liest sie Tabellen, im Demo-Modus den Browserspeicher; gefiltert wird in beiden
Fällen von derselben Kernlogik `searchEvents`. Jede Filteränderung löst denselben Ablauf erneut aus.
