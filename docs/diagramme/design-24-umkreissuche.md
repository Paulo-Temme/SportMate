# Design-24: Systemsequenz Treffen in der Nähe eines Ortes suchen (Use Case 2.3, geplant)

- Art: Systemsequenzdiagramm (geplant, F-10, F-11 offen)
- Zweck: Wie sucht eine Person Treffen im Umkreis, ohne ihren Standort preiszugeben?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 2.3), `docs/backlog.md` (F-10, F-11, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 2.3)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor P as Person
  participant S as SportMate (geplant)
  participant B as Browser (Standortfreigabe)
  alt Ort eingeben
    P->>S: Stadtteil, z. B. „Weiche“
  else „Meinen Standort verwenden“
    S->>B: Standort anfragen
    alt verweigert
      B-->>S: abgelehnt
      S-->>P: „Standort nicht freigegeben – gib einen Ort ein“
    else freigegeben
      B-->>S: Koordinaten
    end
  end
  P->>S: Umkreis 2, 5, 10 oder 20 km (vorausgewählt 5 km)
  S->>S: Treffen im Umkreis filtern
  S-->>P: Karte auf den Ort zentriert, nur Treffen im Umkreis
  Note over S: Suchort wird weder im Konto noch in der Datenbank gespeichert (SM-R22)
```

**Legende / Lesehilfe:** Die Suche funktioniert auch ohne Standortfreigabe über einen eingegebenen Ort. Der Suchort gilt nur für die aktuelle Suche. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
