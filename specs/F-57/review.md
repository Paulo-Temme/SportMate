# Review F-57 (Erstellen-Assistent: Endzeit und sichtbare Fehler)

Datum: 09.12.2026 · Geprüft: `git diff 962cf7a..099708b` (bbc500a Tests rot, 068602f Stub, 523b571 Unit-Tests rot, 099708b Umsetzung)
auf Branch `feature/F-57-erstellen-endzeit-fehler`, Stand `099708b` · Prüfende Rolle: reviewer (Agent) · Leitfaden: `docs/review-leitfaden.md`
Umfang: `src/lib/events/end-time.ts`, `src/components/create-event/{create-wizard,step-place-time,step-details,choice-chips}.tsx`,
`src/components/map/location-picker.tsx`, Tests in `src/lib/events/end-time.test.ts`, `src/components/create-event/{create-wizard,step-fields}.test.tsx`,
`e2e/f-57-erstellen-fehler.spec.ts` (rund 150 Zeilen Code, 265 Zeilen Tests; 406 Zeilen insgesamt, an der Richtgröße 400).
Ergebnis: **Freigabe** (nichts blockierend, nichts wichtig, 5 × Hinweis). Kein Login-, Rechte-, Zahlungs- oder Datenbankcode.

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK1 | ja (Unit, beide Beispiele, `toBe`) | ja | `end-time.ts:27–34` |
| AK2 | ja (Integration: Ende 21:00 lässt Beginn 18:00, Beginn 19:00 ergibt 22:00) | ja | `step-place-time.tsx:46` |
| AK3 | ja (Unit: 22:30 → 23:59, danach 20:00 → 21:29, Randwert 21:59/22:00) | ja | `Math.min(…, 23:59)` |
| AK4 | ja (Unit: sieben Fälle inkl. leer/unlesbar, dazu genau 12 Std. gültig) | ja | Meldung beim „Weiter“ bleibt `findStepErrors` (unverändert) |
| AK5 | ja (Integration mit Vorlage 18:00–20:00, danach Verschiebung) | ja | Hallenbuchung (F-50) nur über bestehende E2E `f-50-treffen-mit-halle` (REV-02) |
| AK6 | ja (Hinweis über `aria-describedby` aufgelöst; 4 Zeichen → alte Meldung) | ja | `step-details.tsx:25` |
| AK7 | ja (Integration: drei Schritte + Fachfehler `startsAt`; `scrollIntoView`, `activeElement`, `aria-invalid`, nichts gespeichert; E2E 375 × 812 `toBeInViewport`/`toBeFocused`) | ja | E2E läuft parallel, Ergebnis offen |
| AK8 | ja (Fokus gewählte Option „Alle Niveaus“; Kartengruppe fokussiert; Verknüpfung + `role="alert"` für Niveau und Karte) | ja | Fall „keine Option gewählt → erste Option“ ohne Test (REV-01) |
| AK9 | ja (Weiter und Zurück aus gescrolltem Schritt 2: `scrollY` 0, Fokus auf Überschrift) | ja | `key={step}` am `h1` |
| Q1 | teils (Verknüpfung und `role="alert"` getestet; `prefers-reduced-motion` nicht) | ja | `applyFocus` nutzt `behavior: 'auto'` bei reduzierter Bewegung |

Nicht in der Spec, aber gebaut: nichts. Aus der Spec fehlt nichts. Tests vor Code: ja (bbc500a/523b571 nur Tests, 068602f nur Stub,
099708b ändert keine Testdatei). Alle Commits beginnen mit `F-57`; Issue #32 im Backlog. Gelöschte oder geänderte bestehende Tests:
keine. Umgangene Regeln: keine (`any`, `@ts-ignore`, `eslint-disable`, `.only`, `.skip`, `console.log` im Diff nicht vorhanden).

## Stufe 2: Entwurf und Codequalität
Geprüft: E1–E7, C1–C10, U1–U6 (S entfällt).

**Entwurf:** `shiftEndTime` ist rein, liegt in `src/lib/events` und importiert nichts (E1, E2, E5). Die Oberfläche ruft sie nur im
`onChange` von „Beginn“ auf; Vorlage und Halle setzen die Zeiten direkt, daher keine Verschiebung (AK5). Fokus und Scrollen liegen in
kleinen Hilfsfunktionen (`findFocusTarget`, `applyFocus`, `StepFocus`); das Ziel wird über `[aria-invalid="true"], [data-error="true"]`
im Formular gefunden, also gilt genau ein Ziel (erster Fehler, Randbedingung). Einfach, keine neue Abhängigkeit (C10).

**Komplexität (C3):** nicht mit sonarjs gemessen; geschätzt `shiftEndTime` 3, `applyFocus` 3, `findFocusTarget` 2, die Änderung an
`next`/`publish` je +1. Alles deutlich unter 15, höchstens zwei Ebenen Verschachtelung.

**Barrierefreiheit, Kartengruppe ohne `aria-invalid`:** Die Fehlermeldung ist trotzdem für Screenreader verknüpft. Die Gruppe hat
`role="group"`, `aria-label="Treffpunkt auf der Karte"`, bei Fehler `aria-describedby` auf die Meldungs-ID (`location-picker.tsx:43`)
und `tabIndex={-1}`; der Fokus geht auf die Gruppe, ein Screenreader liest also Name und Beschreibung (die Meldung) vor. Zusätzlich
kündigt `role="alert"` die Meldung beim Erscheinen an. Es fehlt nur die Zustandsansage „ungültig“; `aria-invalid` ist laut ARIA 1.2
für `group` nicht vorgesehen, die Ablehnung durch Lint ist also sachlich richtig. `data-error` dient nur als Fokusziel, nicht der
Zugänglichkeit. Fokus sichtbar über das globale `:focus-visible` (`globals.css:140`). Abweichung von Q1 („Feld trägt `aria-invalid`“)
ist vertretbar, aber in der Spec nicht vermerkt (REV-03).

| ID | Datei:Zeile | Prüfpunkt | Schweregrad | Beschreibung | Empfehlung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REV-01 | `src/components/create-event/create-wizard.test.tsx` (AK8), `create-wizard.tsx:56` | A3 | Hinweis | AK8 „sonst auf die erste Option der Gruppe“ ist umgesetzt (`querySelector('input')`), aber ohne Test; geprüft ist nur die gewählte Option. | Test: Schritt 1 ohne Sportart, „Weiter“ → Fokus auf erster Sportart. | offen |
| REV-02 | `create-wizard.test.tsx` (AK5) | A1 | Hinweis | AK5 nennt Hallenbuchung und Vorlage; auf Integrationsebene ist nur die Vorlage geprüft, die Halle nur durch die bestehende E2E (18:00–20:00). | Hinnehmen; gleicher Mechanismus (Zeiten direkt gesetzt). | offen |
| REV-03 | `src/components/map/location-picker.tsx:41–46`, `specs/F-57/spec.md` (Q1) | U2 | Hinweis | Kartengruppe ohne `aria-invalid` (ARIA erlaubt es an `group` nicht), Meldung aber per `aria-describedby` + `role="alert"` verknüpft. Abweichung von Q1 ohne Vermerk in der Spec. | In Q1 ergänzen: „bei Gruppen ohne `aria-invalid`, Meldung über `aria-describedby`“. M1 mit Bildschirmleser auch für die Karte ausführen. | offen |
| REV-04 | `src/components/create-event/choice-chips.tsx:28` | U2 | Hinweis | Uneinheitlich zu REV-03: `aria-invalid` steht am `<fieldset>` (implizit `group`), wo ARIA es ebenso nicht vorsieht; Lint prüft nur explizite Rollen. Wirkt nicht schädlich, wird aber von Screenreadern meist ignoriert. | Bei Gelegenheit einheitlich lösen (z. B. `data-error` oder `role="radiogroup"`, an dem `aria-invalid` gilt). | offen |
| REV-05 | `create-wizard.tsx:68–69`, `location-picker.tsx:71` | U2 | Hinweis | Nach Fokus auf das Feld liest ein Screenreader die Meldung über `aria-describedby` und zusätzlich über `role="alert"` – mögliche Doppelansage (von Q1 so verlangt). | Beim manuellen Test M1 beobachten; nur bei Störung ändern. | offen |

## Prüfläufe (09.12.2026, Stand 099708b)
`source ~/.nvm/nvm.sh && make check`: Lint und Typprüfung ohne Befund, Vitest 79 Dateien bestanden / 1 übersprungen,
**942 Tests bestanden, 2 übersprungen** (Supabase-Integration ohne Zugangsdaten). Exit 0.
`make coverage`: gesamt 94,13 % Anweisungen, 89,41 % Zweige; `src/lib/events` (mit `end-time.ts`) 100 % Zeilen, 98,86 % Zweige,
100 % Funktionen. Die geänderten Komponenten liegen außerhalb der gemessenen `src/lib`.
Playwright: nicht selbst gelaufen (Auftrag: läuft parallel); Ergebnis von `f-57-erstellen-fehler` und der in der Spec genannten
bestehenden E2E (`f-17`, `f-50`, `f-53`, `f-56`) steht aus.

## Bug-Tickets (Entwürfe)
Keine; kein Fehler im Verhalten gefunden.

## Technische Schulden
- REV-04 (einheitliche Fehlerauszeichnung an Gruppen) kann aufgeschoben werden: betrifft nur die Zustandsansage, die Meldung selbst ist verknüpft.
- REV-01 bis REV-03, REV-05 sind Testlücken an risikoarmer Stelle bzw. Doku-Feinschliff.

## Doku, die nachziehen muss (Abgleich `sync`)
- `specs/F-57/spec.md` Q1 (REV-03); M1 nach dem manuellen Test eintragen.
- `docs/backlog.md` Status nach Merge; `docs/traceability.md` per `make trace`.

Freigabe
