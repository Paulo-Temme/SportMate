# Design-27: Systemsequenz Organisator über Zusagen, Absagen und fehlende Mindestzahl informieren (Use Case 6.2, geplant)

- Art: Systemsequenzdiagramm (geplant, F-27, F-28 offen)
- Zweck: Wann erhält der Organisator einen Hinweis zu seinem Treffen?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 6.2), `docs/backlog.md` (F-27, F-28, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 6.2)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor T as Teilnehmende
  participant S as SportMate (geplant)
  actor Z as Zeitsteuerung
  actor O as Organisator
  T->>S: beitreten oder Teilnahme zurückziehen
  S->>S: Hinweis an Organisator anlegen
  S-->>O: „Tom ist dabei – 4 von 8“ oder „Tom hat abgesagt – 3 von 8“
  Z->>S: 2 Stunden vor Beginn prüfen
  alt Mindestzahl erreicht
    S->>S: kein Hinweis
  else Mindestzahl fehlt
    S-->>O: „Mindestzahl noch nicht erreicht (3 von 4)“
  end
```

**Legende / Lesehilfe:** Jede Zu- und Absage erreicht den Organisator. Zwei Stunden vor Beginn prüft eine Zeitsteuerung die Mindestzahl, damit er rechtzeitig absagen oder weiter werben kann. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
