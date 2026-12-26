# Req-04: Use Cases Treffen organisieren, Teilnahme und Benachrichtigungen

- Art: Use-Case-Diagramm
- Zweck: Was können Organisatoren und Teilnehmende mit einem Treffen tun, und wann informiert das System sie?
- Notation: Ein Use-Case-Diagramm zeigt Akteure, Abläufe und die automatischen Hinweise als eingebundene Abläufe.
- Quellen: `docs/requirements/use-cases.md` (Epic 4, 5 und 6), `docs/backlog.md` (F-17–F-29)
- Verwendet in: requirements 6.2
- Stand: 26.12.2026

```mermaid
flowchart LR
  organisator(["👤 Organisator"])
  person(["👤 Sportinteressierte /<br/>Teilnehmende"])
  zeit(["⏱ Zeitsteuerung"])
  subgraph system["SportMate"]
    uc41("UC 4.1 Treffen erstellen<br/>F-17, F-25, F-51–F-53, F-57")
    uc42("UC 4.2 Treffen bearbeiten<br/>F-19 (geplant)")
    uc43("UC 4.3 Treffen absagen<br/>F-18")
    uc44("UC 4.4 Teilnehmende verwalten<br/>F-20, F-21")
    uc51("UC 5.1 Einem Treffen beitreten<br/>F-22, F-25, F-53")
    uc52("UC 5.2 Teilnahme zurückziehen<br/>F-23")
    uc53("UC 5.3 Eigene Treffen überblicken<br/>F-24, F-54, F-56, F-83")
    uc61("UC 6.1 Über Änderung oder Absage informieren<br/>F-26, F-29 (geplant)")
    uc62("UC 6.2 Organisator informieren<br/>F-27, F-28 (geplant)")
    anmelden("UC 1.2 Anmelden<br/>siehe req-02")
  end
  organisator --- uc41
  organisator --- uc42
  organisator --- uc43
  organisator --- uc44
  organisator --- uc53
  uc51 --- person
  uc52 --- person
  uc53 --- person
  uc62 --- zeit
  uc41 -. "«include»" .-> anmelden
  uc51 -. "«include»" .-> anmelden
  uc42 -. "«include»" .-> uc61
  uc43 -. "«include»" .-> uc61
  uc51 -. "«include»" .-> uc62
  uc52 -. "«include»" .-> uc62
  classDef geplant stroke-dasharray: 5 4
  classDef verweis fill:#f4f4f4,stroke:#999
  class uc42,uc61,uc62 geplant
  class anmelden verweis
```

**Legende / Lesehilfe:** Links der Organisator, rechts die Personen, die beitreten, und die Zeitsteuerung, die zwei
Stunden vor Beginn die Mindestzahl prüft. Erstellen und Beitreten setzen eine Anmeldung voraus. Jede Änderung, Absage,
Zusage oder Absage einer Person löst automatisch einen Hinweis aus (geplant, gestrichelt).
