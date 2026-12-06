# Design-22: Systemsequenz Profil pflegen (Use Case 1.4, geplant)

- Art: Systemsequenzdiagramm (geplant, F-03 offen)
- Zweck: Was speichert SportMate im Profil, und was sehen andere davon?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 1.4), `docs/backlog.md` (F-03, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 1.4)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant S as SportMate (geplant)
  actor A as andere Personen
  P->>S: „Profil“ öffnen
  P->>S: Anzeigename, Sportarten mit Niveau, Altersgruppe
  alt Anzeigename kürzer als 2 oder länger als 40 Zeichen
    S-->>P: „2–40 Zeichen“, nichts gespeichert
  else gültig
    S->>S: Profil speichern
    S-->>P: gespeichert
  end
  A->>S: Profil von P ansehen
  S-->>A: Anzeigename, Sportarten mit Niveau, Altersgruppe
  Note over S,A: keine E-Mail, kein Geburtsdatum (C-1)
```

**Legende / Lesehilfe:** Das Profil ist freiwillig; ein leeres Profil hindert niemanden am Beitreten. Andere sehen nur die öffentlichen Angaben. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
