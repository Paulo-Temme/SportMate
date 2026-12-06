# Design-32: Systemsequenz Halle pflegen (Use Case 8.1, geplant)

- Art: Systemsequenzdiagramm (geplant, F-42, F-43 offen)
- Zweck: Wie pflegt ein Betreiber die Angaben seiner Halle, und wer darf das?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 8.1), `docs/backlog.md` (F-42, F-43, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 8.1)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor B as Hallenbetreiber
  participant S as SportMate (geplant)
  B->>S: „Mein Betrieb“ öffnen
  alt Konto ohne Betreiberrolle
    S-->>B: „Kein Zugriff“
  else Betreiberrolle (vergibt nur das Team)
    S-->>B: eigene Hallen
    B->>S: Adresse, Sportarten, Ausstattung, Richtpreis, Mindestdauer, Storno, Öffnungszeiten speichern
    alt Name oder Adresse fehlt
      S-->>B: Feld als „Pflichtfeld“ markiert
    else Preis unter 0 €
      S-->>B: „Der Preis muss 0 € oder mehr betragen“
    else Ende der Öffnungszeit vor Beginn
      S-->>B: „Das Ende muss nach dem Beginn liegen“
    else gültig
      S->>S: speichern, offene Anfragen behalten ihren Preis
      S-->>B: neue Angaben in den Hallendetails
    end
  end
  Note over S: Betreiber anderer Hallen können nichts ändern (Rechte in der Datenbank)
```

**Legende / Lesehilfe:** Nur Konten mit Betreiberrolle kommen in den Betreiberbereich, und nur für eigene Hallen. Preisänderungen gelten nicht rückwirkend für offene Anfragen. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
