# Design-28: Systemsequenz Teilnehmende aus eigenem Treffen entfernen (Use Case 4.4, geplant)

- Art: Systemsequenzdiagramm (geplant, F-21 offen)
- Zweck: Wie gibt ein Organisator einen Platz frei, wenn jemand nicht kommt?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 4.4), `docs/backlog.md` (F-21, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 4.4)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor O as Organisator
  participant S as SportMate (geplant)
  actor T as Tom
  O->>S: Teilnehmerliste öffnen (umgesetzt, design-16)
  O->>S: bei Tom „Entfernen“, bestätigen
  alt Organisator wählt sich selbst
    S-->>O: „Sage das Treffen stattdessen ab“
  else
    S->>S: Teilnahme von Tom entfernen
    S-->>O: „1 von 8 Plätzen frei“
    T->>S: „Meine Treffen“
    S-->>T: Treffen fehlt in der Liste
  end
```

**Legende / Lesehilfe:** Die Teilnehmerliste gibt es schon; das Entfernen ist geplant. Der Organisator kann sich nicht selbst entfernen, sondern sagt das Treffen ab. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
