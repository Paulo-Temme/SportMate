# Req-03: Use Cases Treffen finden

- Art: Use-Case-Diagramm
- Zweck: Wie finden Gäste und angemeldete Personen ein passendes Treffen und alle Angaben dazu?
- Notation: Ein Use-Case-Diagramm zeigt die Abläufe des Bereichs und wie sie aufeinander verweisen.
- Quellen: `docs/requirements/use-cases.md` (Epic 2 und Epic 3), `docs/backlog.md` (F-05–F-16)
- Verwendet in: requirements 6.2
- Stand: 92d070d · 2026-12-06

```mermaid
flowchart LR
  gast(["👤 Gast"])
  person(["👤 Sportinteressierte"])
  teilnehmende(["👤 Teilnehmende"])
  subgraph system["SportMate"]
    uc21("UC 2.1 Treffen in der Liste finden und filtern<br/>F-05, F-06, F-07, F-09")
    uc22("UC 2.2 Treffen auf der Karte finden<br/>F-08")
    uc23("UC 2.3 Treffen in der Nähe suchen<br/>F-10, F-11 (geplant)")
    uc31("UC 3.1 Treffendetails ansehen<br/>F-12–F-14, F-20, F-25")
    teilen("UC 3.2 Link teilen<br/>F-15")
    route("UC 3.2 Route öffnen<br/>F-16 (geplant)")
    beitreten("UC 5.1 Beitreten<br/>siehe req-04")
  end
  gast --- uc21
  gast --- uc22
  gast --- uc23
  gast --- uc31
  uc21 --- person
  uc22 --- person
  uc31 --- person
  teilen --- teilnehmende
  route --- teilnehmende
  uc23 -. "«extend»" .-> uc21
  uc31 -. "«extend»" .-> uc21
  uc31 -. "«extend»" .-> uc22
  teilen -. "«extend»" .-> uc31
  route -. "«extend»" .-> uc31
  beitreten -. "«extend»" .-> uc31
  classDef geplant stroke-dasharray: 5 4
  classDef verweis fill:#f4f4f4,stroke:#999
  class uc23,route geplant
  class beitreten verweis
```

**Legende / Lesehilfe:** Stöbern geht ohne Konto, deshalb ist der Gast an fast allen Abläufen beteiligt. Aus Liste
und Karte gelangt man zu den Details; von dort zweigen Teilen, Route und Beitreten ab. Gestrichelt umrandet: geplant.
Der graue Kasten verweist auf das Diagramm req-04, in dem das Beitreten ausführlich steht.
