# Design-19: Sequenz SportMate kennenlernen und Demo-Modus (Use Case 9.1)

- Art: Sequenzdiagramm
- Zweck: Wie entscheidet die App zwischen Supabase und Demo-Modus, und wie führt die Startseite in die App?
- Notation: Ein Sequenzdiagramm zeigt den Start der App und den Einstieg mit vorgewählter Sportart.
- Quellen: `src/components/app/app-services.tsx`, `src/lib/data/data-services.ts`, `src/lib/data/supabase-client.ts`, `src/components/app/app-shell.tsx`, `src/components/landing/landing-page.tsx`, `src/components/landing/preview-map.tsx`, `src/lib/events/discover-link.ts`, `src/components/discover/discover-screen.tsx`; Stories F-31, F-32
- Verwendet in: design 5, requirements 6 (Use Case 9.1)
- Stand: 92d070d · 2026-12-06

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

**Legende / Lesehilfe:** Beim Start entscheidet `data-services` einmal, woher die Daten kommen. Ohne Server läuft
dieselbe Oberfläche mit Beispieldaten im Browser und zeigt das dauerhaft an. Die Startseite zeigt echte kommende
Treffen als Vorschau und führt mit einer gewählten Sportart direkt in die gefilterte Übersicht.
