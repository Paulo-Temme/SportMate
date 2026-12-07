# Design-20: Sequenz Treffen auf der Karte finden (Use Case 2.2)

- Art: Sequenzdiagramm
- Zweck: Wie entstehen Markierungen und Gruppen auf der Karte, und was passiert bei Auswahl oder Kartenausfall?
- Notation: Ein Sequenzdiagramm zeigt die Aufrufe zwischen Ansicht, Kartenbausteinen und Kartendienst.
- Quellen: `src/components/discover/discover-screen.tsx`, `src/components/map/event-map.tsx`, `src/components/map/maplibre-map.tsx`, `src/components/map/map-display-items.ts`, `src/components/map/offline-map.tsx`, `src/lib/map/marker-grouping.ts`; Story F-08
- Verwendet in: design 5, requirements 6 (Use Case 2.2)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant D as DiscoverScreen
  participant E as EventMap
  participant M as MaplibreMap
  participant G as marker-grouping
  participant T as OpenFreeMap (Kacheln)
  participant O as OfflineMap
  D->>D: toMarker(event) für dieselbe Trefferliste wie die Liste
  D->>E: EventMap(markers, cameraRequest)
  E->>E: useCanRenderMap()
  alt WebGL und Netz vorhanden
    E->>M: MaplibreMap(markers)
    M->>T: Vektorkacheln laden (HTTPS)
    T-->>M: Kacheln
    M->>G: buildDisplayItems → groupOverlappingMarkers()
    G-->>M: einzelne Markierungen und Gruppen mit Anzahl
    D->>M: cameraRequest fit (alle Treffer über dem Sheet)
    M-->>P: Karte mit Markierungen
    alt Person wählt eine Gruppe
      P->>M: Gruppe antippen
      M->>G: canSpreadGroup(members)
      G-->>M: true
      M->>M: zoomToCluster(), Treffen erscheinen einzeln
    else Person wählt eine Markierung
      P->>M: Markierung antippen
      M->>D: onSelectMarker(id)
      D->>D: router.push(/treffen/id)
      Note over D: Details öffnen sich im Sheet (design-16), Karte fliegt zum Treffpunkt
    end
  else Kacheln laden nicht oder kein WebGL
    M-->>E: onUnavailable()
    E->>O: OfflineMap(markers)
    O-->>P: „Karte nicht verfügbar, die Liste zeigt alle Treffer.“
    Note over O: F-08 AK3: Liste bleibt vollständig bedienbar
    opt Gruppe in der Offline-Karte aufgefächert
      P->>O: „Alle Treffen auf der Karte zeigen“
      O->>O: Gesamtansicht wiederherstellen
    end
  end
```

**Legende / Lesehilfe:** Karte und Liste bekommen dieselben Treffer, deshalb zeigen sie immer dasselbe (F-08 AK1).
Überlappende Markierungen fasst die Kernlogik `marker-grouping` zu Gruppen zusammen. Fällt der Kartendienst aus,
übernimmt eine einfache Offline-Karte ohne Kacheln.
