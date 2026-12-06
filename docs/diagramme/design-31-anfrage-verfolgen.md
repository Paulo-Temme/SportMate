# Design-31: Systemsequenz Anfrage verfolgen und zurückziehen (Use Case 7.3, geplant)

- Art: Systemsequenzdiagramm (geplant, F-40, F-41 offen)
- Zweck: Wie verfolgt eine Gruppe ihre Anfragen und zieht eine zurück?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 7.3), `docs/backlog.md` (F-40, F-41, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 7.3)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor P as Gruppenverantwortliche
  participant S as SportMate (geplant)
  actor B as Hallenbetreiber
  P->>S: „Meine Anfragen“
  alt keine Anfragen
    S-->>P: „Noch keine Anfragen“, Link zu „Hallen“
  else
    S-->>P: Status „Angefragt“, „Bestätigt“, „Abgelehnt“ mit Grund oder „Zurückgezogen“
  end
  B->>S: Anfrage entscheiden (design-33)
  S-->>P: Hinweis, z. B. „Halle Demo Nord: Anfrage für Fr, 12.12., 18:00–20:00 bestätigt“
  P->>S: „Anfrage zurückziehen“, bestätigen
  alt schon bestätigt
    S-->>P: Stornobedingungen, „Zum Stornieren wende dich an den Betreiber“
  else offen
    S->>S: Status „Zurückgezogen“
    S-->>B: Anfrage nicht mehr offen
  end
```

**Legende / Lesehilfe:** Die Gruppe sieht jederzeit den Stand ihrer Anfragen. Offene Anfragen kann sie selbst zurückziehen; bestätigte nur über den Betreiber stornieren. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
