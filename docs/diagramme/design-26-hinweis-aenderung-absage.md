# Design-26: Systemsequenz Über Änderung oder Absage informiert werden (Use Case 6.1, geplant)

- Art: Systemsequenzdiagramm (geplant, F-26, F-29 offen)
- Zweck: Wie erfahren Teilnehmende von einer Änderung oder Absage?
- Notation: Systemsequenzdiagramm: SportMate erscheint als ein Kasten, weil die inneren Bausteine erst beim Entwurf der Story festgelegt werden (Spec, architect); so wird nichts erfunden.
- Quellen: `docs/requirements/use-cases.md` (Use Case 6.1), `docs/backlog.md` (F-26, F-29, Akzeptanzkriterien)
- Verwendet in: design 5, requirements 6 (Use Case 6.1)
- Stand: 92d070d · 2026-12-06

```mermaid
sequenceDiagram
  autonumber
  actor O as Organisator
  participant S as SportMate (geplant)
  participant M as E-Mail-Versand (Dienst offen)
  actor T as Teilnehmende
  O->>S: Zeit oder Ort ändern oder Treffen absagen (design-25, design-17)
  loop für jede teilnehmende Person
    S->>S: Hinweis anlegen, z. B. „Treffen A: Beginn jetzt 19:00 Uhr“
  end
  opt Absage weniger als 24 Stunden vor Beginn
    S->>M: genau eine E-Mail „Abgesagt: Titel“ je Person
    M-->>T: E-Mail
  end
  T->>S: App öffnen
  S-->>T: Glockensymbol mit Zahl neuer Hinweise
  T->>S: Hinweis öffnen
  S-->>T: Treffen, Hinweis ohne Neu-Markierung
  Note over S: Personen ohne Teilnahme erhalten nichts
```

**Legende / Lesehilfe:** Hinweise entstehen automatisch für alle Teilnehmenden. Eine E-Mail gibt es nur bei kurzfristiger Absage; der E-Mail-Dienst ist noch offen. Meldungstexte stammen aus den Akzeptanzkriterien. Sobald die Story umgesetzt ist,
ersetzt ein Sequenzdiagramm mit den echten Bausteinen dieses Diagramm.
