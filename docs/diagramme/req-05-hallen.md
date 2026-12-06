# Req-05: Use Cases Hallen finden, anfragen und entscheiden

- Art: Use-Case-Diagramm
- Zweck: Wie fragt eine Gruppe eine Halle an, und wie entscheidet der Hallenbetreiber darüber?
- Notation: Ein Use-Case-Diagramm zeigt beide Seiten der Anfrage und die Abläufe, die sie verbinden.
- Quellen: `docs/requirements/use-cases.md` (Epic 7 und Epic 8), `docs/backlog.md` (F-33–F-35, F-37–F-43)
- Verwendet in: requirements 6.2
- Stand: 92d070d · 2026-12-06

```mermaid
flowchart LR
  gruppe(["👤 Gruppenverantwortliche"])
  gast(["👤 Gast"])
  betreiber(["👤 Hallenbetreiber"])
  subgraph system["SportMate (alle Abläufe geplant, Hallen im Pilot als Testdaten)"]
    uc71("UC 7.1 Passende Halle finden<br/>F-37, F-38, F-39")
    uc72("UC 7.2 Halle anfragen<br/>F-33, F-34")
    uc73("UC 7.3 Anfrage verfolgen und zurückziehen<br/>F-40, F-41")
    uc81("UC 8.1 Halle pflegen<br/>F-42, F-43")
    uc82("UC 8.2 Anfrage entscheiden<br/>F-35, F-41, F-42")
    anmelden("UC 1.2 Anmelden<br/>siehe req-02")
    rolle("Betreiberzugang prüfen<br/>F-42")
  end
  gast --- uc71
  gruppe --- uc71
  gruppe --- uc72
  gruppe --- uc73
  uc81 --- betreiber
  uc82 --- betreiber
  uc72 -. "«extend»" .-> uc71
  uc72 -. "«include»" .-> anmelden
  uc81 -. "«include»" .-> rolle
  uc82 -. "«include»" .-> rolle
  uc72 -- "offene Anfrage" --> uc82
  uc82 -- "Hinweis zur Entscheidung" --> uc73
  classDef geplant stroke-dasharray: 5 4
  classDef verweis fill:#f4f4f4,stroke:#999
  class uc71,uc72,uc73,uc81,uc82,rolle geplant
  class anmelden verweis
```

**Legende / Lesehilfe:** Links die Gruppe, die eine Halle sucht, rechts der Betreiber. Eine Anfrage ist nie eine
verbindliche Buchung: Sie bleibt „Angefragt“, bis der Betreiber sie bestätigt oder mit Grund ablehnt. Die
durchgezogenen Pfeile zeigen, wie die Anfrage zwischen beiden Seiten weiterläuft. Alle Abläufe sind geplant
(gestrichelt); die Hallen im Pilot sind gekennzeichnete Testdaten.
