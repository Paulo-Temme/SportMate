# Design-33: Systemsequenz Anfrage entscheiden (Use Case 8.2, geplant)

- Art: Systemsequenzdiagramm (geplant, F-35, F-41, F-42 offen)
- Zweck: Wie entscheidet ein Betreiber eine Anfrage, ohne eine Hallenzeit doppelt zu vergeben?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 8.2), `docs/backlog.md` (F-35, F-41, F-42, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 8.2)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor B as Hallenbetreiber
  participant S as SportMate (geplant)
  actor P as Gruppenverantwortliche
  B->>S: „Mein Betrieb“
  S-->>B: offene Anfragen mit Zeit, Sportart, Gruppengröße, Name und Kontakt
  B->>S: Anfrage öffnen
  alt inzwischen zurückgezogen
    S-->>B: „Anfrage wurde zurückgezogen“, keine Schaltflächen
  else
    alt „Ablehnen“ ohne Grund
      B->>S: „Ablehnen“
      S-->>B: „Bitte gib einen kurzen Grund an“, Status bleibt „Angefragt“
    else Überschneidung mit bestätigter Anfrage
      S-->>B: „Bestätigen“ gesperrt, „Überschneidet sich mit einer bestätigten Anfrage“
    else „Bestätigen“ oder „Ablehnen“ mit Grund
      B->>S: Entscheidung
      S->>S: Status speichern, zwei gleichzeitige Bestätigungen: genau eine gewinnt
      S-->>B: „Bestätigt“ oder „Abgelehnt“
      S-->>P: Hinweis zur Entscheidung (design-31)
    end
  end
  Note over S: NFR-6: eine Hallenzeit hat nie zweimal den Status „Bestätigt“
```

**Legende / Lesehilfe:** Verbindlich wird eine Anfrage erst durch den Betreiber. Überschneidende Zeiten lassen sich nicht doppelt bestätigen, auch nicht gleichzeitig. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
