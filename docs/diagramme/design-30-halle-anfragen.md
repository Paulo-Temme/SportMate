# Design-30: Systemsequenz Halle anfragen (Use Case 7.2, geplant)

- Art: Systemsequenzdiagramm (geplant, F-33, F-34 offen)
- Zweck: Wie stellt eine Gruppe eine Anfrage, und was erfährt der Betreiber davon?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 7.2), `docs/backlog.md` (F-33, F-34, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 7.2)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor P as Gruppenverantwortliche
  participant S as SportMate (geplant)
  actor B as Hallenbetreiber
  P->>S: „Anfrage stellen“
  opt nicht angemeldet
    S-->>P: Anmeldung, danach zurück zum Formular (design-07)
  end
  P->>S: Datum, Beginn, Ende, Sportart, Gruppengröße, Name und Kontakt
  alt Ende vor Beginn
    S-->>P: „Das Ende muss nach dem Beginn liegen“
  else
    S-->>P: „Richtpreis 50 € – endgültiger Preis laut Angebot des Betreibers“, Stornobedingungen
    P->>S: „Hallenregeln und Stornobedingungen gelesen“, absenden
    alt Häkchen fehlt
      S-->>P: wird nicht gesendet
    else
      S->>S: Anfrage speichern mit Preis zum Zeitpunkt des Absendens
      S-->>P: „Angefragt – noch keine verbindliche Buchung“
      S-->>B: offene Anfrage in „Mein Betrieb“ (design-33)
      Note over S,B: nur Name und Kontakt der verantwortlichen Person, Sportart, Gruppengröße, Zeit (NFR-7)
    end
  end
```

**Legende / Lesehilfe:** Eine Anfrage ist nie eine Buchung. Die Gruppe sieht den Richtpreis und die Stornobedingungen vor dem Absenden; der Betreiber erhält nur die nötigsten Daten. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
