# Design-21: Systemsequenz Passwort zurücksetzen (Use Case 1.3, geplant)

- Art: Systemsequenzdiagramm (geplant, F-36 offen)
- Zweck: Wie setzt eine Person ein vergessenes Passwort zurück, ohne zu verraten, ob ein Konto existiert?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 1.3), `docs/backlog.md` (F-36, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 1.3)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor G as Gast
  participant S as SportMate (geplant)
  participant M as E-Mail-Versand (Dienst offen)
  G->>S: „Passwort vergessen“, E-Mail eingeben
  alt Demo-Modus
    S-->>G: „Im Demo-Modus nicht verfügbar“
  else Konto existiert
    S->>M: Link (60 Minuten gültig, einmal nutzbar)
    S-->>G: „Wenn ein Konto zu dieser E-Mail existiert, haben wir dir einen Link geschickt“
  else kein Konto
    S-->>G: dieselbe Meldung, keine E-Mail
  end
  G->>S: Link aus der E-Mail öffnen
  alt älter als 60 Minuten oder schon benutzt
    S-->>G: „Der Link ist abgelaufen – fordere einen neuen an“
  else gültig
    G->>S: neues Passwort
    alt kürzer als 8 Zeichen
      S-->>G: „Mindestens 8 Zeichen“
    else
      S->>S: Passwort speichern, altes ungültig
      S-->>G: Anmeldung mit neuem Passwort möglich
    end
  end
```

**Legende / Lesehilfe:** Die Meldung nach dem Absenden ist immer gleich, damit niemand fremde E-Mail-Adressen ausprobieren kann. Welcher E-Mail-Dienst den Link verschickt, ist noch offen. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
