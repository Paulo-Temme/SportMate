# Req-05: Use Cases Hallen finden, anfragen und entscheiden

- Art: Use-Case-Diagramm
- Zweck: Wie fragt eine Gruppe eine Halle an, und wie entscheidet der Hallenbetreiber darüber?
- Notation: Ein Use-Case-Diagramm zeigt beide Seiten der Anfrage und die Abläufe, die sie verbinden.
- Quellen: `docs/requirements/use-cases.md` (Epic 7 und Epic 8), `docs/backlog.md` (F-33–F-35, F-37–F-43, F-49, F-50)
- Verwendet in: requirements 6.2
- Stand: Abgleich mit dem Hallenpilot (ADR-0013) · 2026-12-07

```mermaid
flowchart LR
  gruppe(["👤 Gruppenverantwortliche"])
  gast(["👤 Gast"])
  betreiber(["👤 Hallenbetreiber"])
  subgraph system["SportMate (Hallenpilot, im Demo-Modus teilweise umgesetzt, Hallen als Testdaten)"]
    uc71("UC 7.1 Passende Halle finden<br/>F-37, F-38, F-39")
    uc72("UC 7.2 Halle anfragen<br/>F-33, F-34")
    uc73("UC 7.3 Anfrage verfolgen und zurückziehen<br/>F-40, F-41")
    uc81("UC 8.1 Halle pflegen<br/>F-42, F-43")
    uc82("UC 8.2 Anfrage entscheiden<br/>F-35, F-41, F-42")
    anmelden("UC 1.2 Anmelden<br/>siehe req-02")
    rolle("Betreiberzugang prüfen<br/>F-42")
    uc49("Belegung ansehen<br/>F-49")
    uc50("Treffen mit gebuchter Halle erstellen<br/>F-50, erweitert UC 4.1")
  end
  gast --- uc71
  gruppe --- uc71
  gruppe --- uc72
  gruppe --- uc73
  gruppe --- uc49
  gruppe --- uc50
  uc49 --- betreiber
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
  class anmelden verweis
```

**Legende / Lesehilfe:** Links die Gruppe, die eine Halle sucht, rechts der Betreiber. Eine Anfrage ist nie eine
verbindliche Buchung: Sie bleibt „Angefragt“, bis der Betreiber sie bestätigt oder mit Grund ablehnt. Die
durchgezogenen Pfeile zeigen, wie die Anfrage zwischen beiden Seiten weiterläuft. Seit dem 07.12.2026 sind die Abläufe
im Demo-Modus teilweise umgesetzt (Abweichungen je Story in `docs/backlog.md`); Belegung (F-49) und Treffen mit gebuchter
Halle (F-50) kamen mit dem Pilot dazu. Die Hallen sind gekennzeichnete Testdaten.
