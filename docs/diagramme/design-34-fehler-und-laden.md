# Design-34: Systemsequenz Mit Fehlern und Wartezeiten umgehen (Use Case 9.2, geplant)

- Art: Systemsequenzdiagramm (geplant, F-46, F-47, F-48 offen)
- Zweck: Was sieht eine Person beim Laden, bei Fehlern und bei falschen Links?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 9.2), `docs/backlog.md` (F-46, F-47, F-48, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 9.2)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant S as SportMate (geplant)
  P->>S: Seite mit Liste öffnen (Entdecken, Meine Treffen, Hallen, Meine Anfragen)
  S-->>P: einheitliche Ladeanzeige, vom Screenreader angesagt
  alt Daten kommen nicht
    S-->>P: „Das hat nicht geklappt“, „Erneut versuchen“
    P->>S: „Erneut versuchen“
  else keine Einträge
    S-->>P: Leerzustand mit Text und nächstem Schritt
  else Daten da
    S-->>P: Liste
  end
  P->>S: falschen Link öffnen
  alt Seite unbekannt
    S-->>P: „Seite nicht gefunden“, „Zur Startseite“, „Treffen entdecken“
  else unerwarteter Fehler
    S-->>P: „Etwas ist schiefgelaufen“, „Erneut versuchen“, keine technische Meldung
  end
  Note over P,S: alle Schritte auch nur mit Tastatur und sichtbarem Fokus (F-48)
```

**Legende / Lesehilfe:** Diese Zustände gelten für alle Seiten gleich. Einzelne Seiten haben heute schon eigene Lade- und Fehlertexte; F-47 vereinheitlicht sie. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
