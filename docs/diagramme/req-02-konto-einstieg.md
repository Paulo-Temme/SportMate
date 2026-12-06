# Req-02: Use Cases Konto, Einstieg und Bedienbarkeit

- Art: Use-Case-Diagramm
- Zweck: Welche Abläufe rund um Konto, ersten Besuch und Fehlerfälle bietet SportMate Gästen und angemeldeten Personen?
- Notation: Ein Use-Case-Diagramm zeigt auf einen Blick, wer welche Abläufe nutzt und welche Abläufe aufeinander aufbauen.
- Quellen: `docs/requirements/use-cases.md` (Epic 1 und Epic 9), `docs/backlog.md` (F-01–F-04, F-31, F-32, F-36, F-44–F-48)
- Verwendet in: requirements 6.2
- Stand: 92d070d · 2026-12-06

```mermaid
flowchart LR
  gast(["👤 Gast"])
  person(["👤 Sportinteressierte"])
  subgraph system["SportMate"]
    uc11("UC 1.1 Registrieren<br/>F-01")
    uc12("UC 1.2 Anmelden und abmelden<br/>F-01, F-02")
    uc13("UC 1.3 Passwort zurücksetzen<br/>F-36 (geplant)")
    uc14("UC 1.4 Profil pflegen<br/>F-03 (geplant)")
    uc15("UC 1.5 Konto löschen<br/>F-04 (geplant)")
    uc91("UC 9.1 SportMate kennenlernen<br/>F-31, F-32")
    rechtliches("Impressum und Datenschutz lesen<br/>F-44, F-45 (geplant)")
    uc92("UC 9.2 Mit Fehlern und Wartezeiten umgehen<br/>F-46–F-48 (geplant)")
  end
  gast --- uc11
  gast --- uc12
  gast --- uc13
  gast --- uc91
  gast --- uc92
  uc91 -. "«include»" .-> rechtliches
  uc11 -. "«include»" .-> rechtliches
  uc13 -. "«extend»" .-> uc12
  uc12 --- person
  uc14 --- person
  uc15 --- person
  uc92 --- person
  classDef geplant stroke-dasharray: 5 4
  class uc13,uc14,uc15,rechtliches,uc92 geplant
```

**Legende / Lesehilfe:** Links steht der Gast ohne Konto, rechts die angemeldete Person. Abgerundete Kästen sind
Use Cases mit den zugehörigen Stories; gestrichelt umrandete sind geplant und noch nicht gebaut. „«include»“ heißt:
der Ablauf enthält den anderen immer (die Datenschutzerklärung ist bei der Registrierung verlinkt), „«extend»“ heißt:
er zweigt nur bei Bedarf ab (Passwort vergessen während der Anmeldung).
