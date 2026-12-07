# Design-29: Systemsequenz Passende Halle finden (Use Case 7.1, geplant)

- Art: Systemsequenzdiagramm (F-37 und F-39 teilweise umgesetzt im Hallenpilot, Filter F-38 offen)
- Zweck: Wie findet eine Gruppe eine Halle, die zu Sportart und Zeit passt, und erfährt die Kosten?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 7.1), `docs/backlog.md` (F-37, F-38, F-39, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 7.1)
- Stand: F-37 (Hallen aufklappen) · 2026-12-07

```mermaid
sequenceDiagram
  autonumber
  actor P as Gruppenverantwortliche
  participant S as SportMate (geplant)
  P->>S: „Hallen“ öffnen
  alt keine Halle eingetragen
    S-->>P: „Noch keine Hallen eingetragen“
  else
    S-->>P: Karte und Liste mit Stadtteil, Sportarten, Richtpreis
  end
  P->>S: Sportart, Datum, Uhrzeit wählen
  S->>S: Hallen filtern: Sportart, Öffnungszeit, keine bestätigte Anfrage zur Zeit
  alt keine passt
    S-->>P: „Keine passende Halle gefunden“, „Filter zurücksetzen“
  else
    S-->>P: passende Hallen, „Verfügbarkeit nicht garantiert – der Betreiber bestätigt“
  end
  P->>S: Halle in Liste oder Karte wählen
  S-->>P: Zeile klappt auf: Adresse, „bis … Personen“, Öffnungszeiten, „Betrieben von …“
  opt „Freie Zeiten ansehen“
    S-->>P: 7 Tage „Frei“ / „Belegt“ in der Zeile
  end
  P->>S: „Halle anfragen“
  S-->>P: Hallenseite: Ausstattung, Richtpreis, Mindestbuchung
  Note over S,P: ohne Preis „Preis auf Anfrage“, Anfrage bleibt möglich
  Note over S: im Pilot nur gekennzeichnete Testdaten („Testdaten – keine echte Halle“)
```

**Legende / Lesehilfe:** Stöbern geht ohne Konto. SportMate zeigt nur Hallen, die zur gewählten Zeit offen sind und keine bestätigte Anfrage haben, garantiert die Verfügbarkeit aber nicht. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
