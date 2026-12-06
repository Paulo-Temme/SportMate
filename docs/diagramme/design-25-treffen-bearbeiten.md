# Design-25: Systemsequenz Treffen bearbeiten (Use Case 4.2, geplant)

- Art: Systemsequenzdiagramm (geplant, F-19, F-26 offen)
- Zweck: Wie ändert ein Organisator sein Treffen, und welche Grenzen gelten?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 4.2), `docs/backlog.md` (F-19, F-26, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 4.2)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor O as Organisator
  participant S as SportMate (geplant)
  actor T as Teilnehmende
  O->>S: eigenes Treffen öffnen, „Bearbeiten“
  alt Treffen hat begonnen
    S-->>O: „Bearbeiten“ nicht verfügbar
  else
    O->>S: Zeit, Ort oder Plätze ändern, speichern
    alt Kapazität kleiner als Angemeldete
      S-->>O: „Mindestens n – so viele sind schon angemeldet“
    else andere Person versucht zu ändern
      S-->>O: abgelehnt (Rechte in der Datenbank)
    else gültig
      S->>S: Änderung speichern
      S-->>O: neue Angaben
      S-->>T: Hinweis zur Änderung (design-26)
    end
  end
```

**Legende / Lesehilfe:** Nur die organisierende Person darf ändern, und nur vor Beginn. Die Kapazität darf nicht unter die Zahl der Angemeldeten fallen. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
