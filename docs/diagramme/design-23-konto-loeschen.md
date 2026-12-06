# Design-23: Systemsequenz Konto löschen (Use Case 1.5, geplant)

- Art: Systemsequenzdiagramm (geplant, F-04 offen)
- Zweck: Wie löscht eine Person ihr Konto, und was passiert mit offenen Treffen?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 1.5), `docs/backlog.md` (F-04, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 1.5)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant S as SportMate (geplant)
  P->>S: „Konto löschen“
  S-->>P: Bestätigung abfragen
  P->>S: bestätigen
  alt organisiert noch ein kommendes Treffen
    S-->>P: „Sage zuerst deine Treffen ab“, nichts gelöscht
  else
    S->>S: Konto und Teilnahmen entfernen, Plätze werden frei
    S-->>P: abgemeldet
    P->>S: Anmeldung mit alten Zugangsdaten
    S-->>P: „E-Mail oder Passwort falsch.“
  end
```

**Legende / Lesehilfe:** Wer noch ein kommendes Treffen organisiert, muss es zuerst absagen. Danach entfernt SportMate Konto und Teilnahmen vollständig (C-1 DSGVO). Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
