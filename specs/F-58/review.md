# Review F-58 (Altersangabe als Empfehlung)

Datum: 08.12.2026 · Geprüft: `git diff f1db595..a8069a3` (6f1a60b Tests rot, a8069a3 Umsetzung) auf Branch
`feature/F-58-alter-empfehlung`, Stand `a8069a3` · Prüfende Rolle: reviewer (Agent) · Leitfaden: `docs/review-leitfaden.md`
Umfang: `src/lib/events/event-presentation.ts`, `src/components/create-event/{choice-chips,step-details}.tsx`, Tests in
`src/lib/events/event-presentation.test.ts`, `src/components/{create-event/step-fields,discover/filter-controls,event/event-card}.test.tsx`,
`e2e/{f-05-liste,f-12-details}.spec.ts` (rund 30 Zeilen Code, 115 Zeilen Tests; unter der Richtgröße 400).
Ergebnis: **Freigabe** (nichts blockierend, nichts wichtig, 5 × Hinweis). Kein Login-, Rechte-, Zahlungs- oder Datenbankcode.

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK1 | ja (Unit `it.each` mit allen fünf Gruppen, exakter Text per `toBe`; F-00 AK4 angepasst) | ja | `event-presentation.ts:23` |
| AK2 | ja (Unit: `''` → „Alter: offen für alle“; `undefined`, `null`, „unbekannt“, 22, dazu ` 20–25 ` und „Empfohlen: 20–25 Jahre“ → „Alter: nicht angegeben“) | ja | Zusatzfälle sinnvoll (kein Trimmen, keine Doppelung) |
| AK3 | ja (Integration `event-card.test.tsx:27` positiv und negativ; E2E Detail positiv + `toHaveCount(0)`, E2E Liste mobil Text + Ein-Zeilen-Prüfung) | ja | Detailansicht nur per E2E geprüft (REV-01) |
| AK4 | ja (Legende per `getByRole('group', { name })`, alte Legende fehlt, Optionen in Reihenfolge, Hinweis über die IDs aus `aria-describedby` aufgelöst, Wert „20–25“ wird gemeldet) | ja | `step-details.tsx:37`, `choice-chips.tsx:23–42` |
| AK5 | ja (Filtergruppe „Altersgruppe“ mit sechs Optionen, keine Gruppe „Altersgruppe (Empfehlung)“; Ergebnis über `searchEvents` mit Fixture) | ja | unverändertes Verhalten, Test als Rückschrittschutz bewusst grün (Log tester) |
| Q1 | ja (aria-describedby, siehe AK4) | ja | Klasse `hint` (`create-wizard.module.css:144–147`, `--ink-2`) wie die übrigen Hinweise; Kontrast nicht gemessen, aber gleiche Klasse wie verlangt |

Nicht in der Spec, aber gebaut: nichts. Aus der Spec fehlt nichts. Randbedingungen eingehalten: Datenmodell, Prüfung
(`event-validation.ts:117`) und Filter (`filter-panel.tsx:84`) unverändert; `describeAgeGroup` wird nur in `event-card.tsx:102`
und `event-detail.tsx:143` genutzt. Tests vor Code: ja (6f1a60b enthält nur Tests und Log, a8069a3 ändert keine Testdatei).
Beide Commits beginnen mit `F-58`, keine Co-Author-Zeilen. Gelöschte Tests: keine; geänderte Tests sind die in der Spec
genannten, jeweils mit Kommentar „geändert durch F-58“. Umgangene Regeln: keine (`any`, `@ts-ignore`, `@ts-expect-error`,
`eslint-disable`, `.only`, `.skip` außer dem bestehenden `test.skip(!isMobile, …)`, `console.log` im Diff nicht vorhanden).

## Stufe 2: Entwurf und Codequalität
Geprüft: E1–E7, C1–C10, U1–U6 (S entfällt).

**Entwurf:** Der Text entsteht weiter an genau einer Stelle (`describeAgeGroup`, E6), Kernlogik ohne Import aus der Oberfläche
(E2). `ChoiceChips` bekommt den optionalen `hint` wie im Entwurf der Spec; die anderen Aufrufer (Sportart, Niveau) bleiben
unberührt, weil `aria-describedby` ohne Hinweis `undefined` ist. Einfachste Lösung: kein neues Muster, keine neue Abhängigkeit (C10).

**Barrierefreiheit:** `aria-describedby` liegt am `<fieldset>`, das per `<legend>` als Gruppe benannt ist; die ID kommt aus
`useId()` (eindeutig auch bei mehreren Instanzen, unbedingt aufgerufen). Der Hinweis steht sichtbar unter den Chips. In der
Detailansicht liest ein Screenreader „Alter, Empfohlen: 20–25 Jahre“ (verborgene Beschriftung `event-detail.tsx:36`) – laut
Spec „Nicht enthalten“ so gewollt.

**Kommentare:** Dateiköpfe und JSDoc nennen Zweck, Eingaben, Rückgabe, Fehlerfälle und F-58 (C2). Komplexität unverändert klein (C3).

| ID | Datei:Zeile | Prüfpunkt | Schweregrad | Beschreibung | Empfehlung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REV-01 | `specs/F-58/spec.md` (Zuordnung AK3), `src/components/event/event-card.test.tsx:27` | A1 | Hinweis | AK3 verlangt Integration für Liste **und** Detailansicht; auf Integrationsebene ist nur die Karte geprüft, die Detailansicht nur per E2E (`e2e/f-12-details.spec.ts:19–25`). Die Zuordnungstabelle der Spec sieht das genau so vor, daher kein Verstoß. | Hinnehmen; bei der nächsten Änderung an `event-detail.tsx` einen Komponententest „Empfohlen: 20–25 Jahre“ ergänzen. | offen |
| REV-02 | `src/components/create-event/choice-chips.tsx:25`, `:43–46` | U2 | Hinweis | Die Fehlermeldung (`role="alert"`) ist nicht per `aria-describedby` mit der Gruppe verknüpft, nur der Hinweis. Bestand vor F-58, durch den Hinweis aber jetzt naheliegend mitzulösen. | Bei Gelegenheit Fehler-ID ergänzen: `aria-describedby` = Hinweis- und Fehler-ID, dazu `aria-invalid` an der Gruppe. | offen |
| REV-03 | `src/components/event/event-card.tsx:2`, `src/components/event/event-detail.tsx:2` | C2 | Hinweis | Dateiköpfe nennen weiter „Alter“ ohne F-58; inhaltlich noch richtig (Text kommt aus `describeAgeGroup`), aber nicht mehr ganz genau. | Optional „Altersangabe (Empfehlung, F-58)“. | offen |
| REV-04 | `src/components/discover/filter-controls.test.tsx:88–89` | C8 | Hinweis | Zwei Leerzeilen vor dem neuen `describe`; der Dateikopf (`:2`) nennt F-58 nicht. | Leerzeile entfernen, F-58 im Kopf ergänzen. | offen |
| REV-05 | `specs/F-58/spec.md` (Randbedingungen, F-57) | A4 | Hinweis | Die Spec sagt, der Überblick im Assistenten (F-57) zeige denselben Text; im Stand `a8069a3` nutzt keine Datei in `src/components/create-event` `describeAgeGroup` (F-57 noch nicht im Branch). Kein Fehler dieser Story. | Beim Merge von F-57 prüfen, dass der Überblick `describeAgeGroup` nutzt. | offen |

## Prüfläufe (08.12.2026, Stand a8069a3)
`source ~/.nvm/nvm.sh && make check`: Lint und Typprüfung ohne Befund, Vitest 78 Dateien bestanden / 1 übersprungen,
**908 Tests bestanden, 2 übersprungen** (Supabase-Integration ohne Zugangsdaten). Exit 0.
`make coverage`: gesamt 94,07 % Anweisungen, 89,26 % Zweige; `src/lib/events/event-presentation.ts` 100 % Zeilen,
98,24 % Zweige, 100 % Funktionen. Die geänderten Komponenten liegen außerhalb der gemessenen `src/lib`.
Playwright: nicht selbst gelaufen (Auftrag: läuft parallel beim Menschen); Ergebnis von `f-05-liste` (mobil, Ein-Zeilen-Prüfung
mit dem längeren Text) und `f-12-details` steht noch aus.

## Bug-Tickets (Entwürfe)
Keine; kein Fehler im Verhalten gefunden.

## Technische Schulden
- REV-02 (Fehlermeldung der Chip-Gruppe verknüpfen) kann aufgeschoben werden: Bestand seit F-17, betrifft nur den Fehlerfall.
- REV-01, REV-03 bis REV-05 sind Feinschliff ohne Folgen für Nutzende.

## Doku, die nachziehen muss (Abgleich `sync`)
- `docs/backlog.md` ist im Spec-Commit f1db595 schon angepasst; Status nach Merge.
- `docs/traceability.md` per `make trace`.

Freigabe
