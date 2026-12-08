# Review F-51 (eigene Sportart beim Erstellen eines Treffens)

Datum: 08.12.2026 · Geprüft: `git diff 87133f5..7a8e655` (31d46f3 Spec, 22aac51/473f19b Stubs, 75daa6f Tests rot,
94dd178 Spec-Nachtrag, 7a8e655 Umsetzung) auf Branch `feature/F-51-eigene-sportart`, Stand `8e0e0b7` · Prüfende Rolle:
reviewer (Agent) · Leitfaden: `docs/review-leitfaden.md`
Umfang: `src/lib/events/{sport-name,event-model,event-validation,event-creation,event-search}.ts`,
`src/lib/data/{event-row-mapping,supabase-error-translation}.ts`, `src/components/create-event/{step-basics.tsx,event-draft.ts}`,
`src/components/discover/sport-chips.tsx`, `src/components/event/sport-icon.tsx`, `src/components/map/{map-marker-item.ts,marker-pill.tsx}`,
Tests und E2E dazu (rund 230 Zeilen Code, 210 Zeilen Tests). Migration 0007 nur grob (Sicherheit: `specs/F-51/sicherheit.md`).
Ergebnis: **Freigabe mit Auflagen** (Agenten-Review; nichts blockierend, 1 × wichtig, 7 × Hinweis; menschliches Review der
Migration offen). Auflage: REV-01 vor dem Merge beheben oder als technische Schuld eintragen; SEC-01 vor dem Anwenden der Migration.

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK1 | ja (E2E: erst Fußball, dann „Andere Sportart“; Feld sichtbar, fokussiert, alle 6 Radios nicht gewählt) | ja | Fokus per `useEffect` auf `customChosen` (`step-basics.tsx:33`); Wahl setzt `sport` auf leer (`:44`) |
| AK2 | ja (Unit `normalizeSport`, Tab/Zeilenumbruch am Rand, `createEvent` speichert „Padel“; E2E mit „ Padel “) | ja | Lokal über `createEvent`, Supabase über `toCreateEventParams` – dieser Weg ist ungetestet (REV-01) |
| AK3 | ja (Unit: „P“, „ P “, 31, leer, nur Leerzeichen; Ränder 2, 30, 30 mit Randleerzeichen; `describeFieldRule`; E2E „P“ mit `aria-invalid` und ohne Schritt 2) | ja | Längenzählung in UTF-16-Einheiten, DB zählt Zeichen (REV-03) |
| AK4 | ja (Unit für alle 6 Sportarten, Groß/Klein, Randleerzeichen; `createEvent` „volleyball“ → „Volleyball“) | ja | Nur Groß-/Kleinschreibung, wie verlangt; „Fussball“ bleibt eigene Sportart (REV-02) |
| AK5 | ja (Komponente `data-sport-icon` für „Padel“ und alle 6; E2E Detail, Liste, Karte) | ja | Symbol über `SportIcon` überall: Liste (`event-card.tsx:95`), Detail (`event-detail.tsx:174`), Karte und Landing-Vorschau (`MarkerPillFace`, `preview-marker.tsx:45`), Vorschau-Karte (`preview-caption.tsx:33`), Meine Treffen (`my-event-row.tsx:34`). Cluster zeigen keine Sportart (`cluster-pill.tsx` ohne `sport`). E2E prüft Meine Treffen und Landing nicht (unkritisch, gleiche Komponente) |
| AK6 | ja (Unit: „Weitere“ nur eigene, „Volleyball“ nur Volleyball, beide = ODER, UND mit Suchtext, ohne Filter enthalten; E2E) | ja | E2E prüft bei „Volleyball“ nur, dass Padel fehlt; die Ausschließlichkeit sichert der Unit-Test |
| AK7 | manuell (M1), offen | – | Grob: Constraint `char_length(btrim(sport)) between 2 and 30` entspricht der TS-Regel (Abweichungen REV-03, SEC-01 bis SEC-03). **Mensch muss diesen Code selbst lesen.** |
| Q1 | E2E über `getByRole('radio', { name: 'Andere Sportart' })` und `getByLabel('Deine Sportart')` | ja | Gleicher Chip wie die festen Sportarten (≥ 44 px über `ChoiceChips`), sichtbares Label über `FormField`, Fehler mit `aria-invalid` und `role="alert"` am Feld |

Randbedingungen geprüft:
- Hallen und Hallenanfragen bleiben bei `Sport` (`venue-model.ts:22`, `:56`, `venue-row-mapping.ts`, `booking-row-mapping.ts`).
- F-50 „Treffen mit Halle“: Die Kopplung übernimmt nur Ort und Zeit (`booking-link.ts`, `toBookingDraftPatch`), keine Sportart;
  `create_event` (0006) vergleicht die Sportart nicht mit der Buchung. Eine Buchung „Volleyball“ und ein Treffen „Padel“ sind
  also möglich, genau wie heute Buchung „Volleyball“ und Treffen „Fußball“. Kein neuer Widerspruch.
- F-31 und `?sport=`: `readSportParam` (`discover-link.ts:21–23`) lässt nur die 6 festen Werte zu, `?sport=Weitere` und
  `?sport=Padel` werden ignoriert (Spec: Link bleibt für feste Sportarten). `buildDiscoverHref(sport?: Sport)` unverändert.
- Landing-Kacheln zählen je feste Sportart (`landing-sports.tsx:12`); eigene Sportarten zählen dort nicht, das ist gewollt.
- Freier Text: nur als React-Text (`event-card.tsx:96`, `event-detail.tsx:176`). Die Marker-Pille zeigt nur Symbol und Uhrzeit,
  nicht den Namen; `accessibleLabel` enthält die Sportart nicht. In der Karte schneidet `.meta > span` lange Namen mit „…“ ab
  (`event-card.module.css:105–114`), im Detail passen 30 Zeichen bei `--text-xs` in 360 px. Kein Umbruch- oder Überlaufproblem.
- Zurück zu Schritt 1: `StepBasics` wird neu eingehängt, `useState(() => !isFixedSport(draft.sport))` (`step-basics.tsx:30`)
  stellt „Andere Sportart“ mit dem eingegebenen Namen wieder her und fokussiert das Feld. Dasselbe nach einem Serverfehler am Feld
  `sport` (`create-wizard.tsx:113`). Ausnahme: exakt „Volleyball“ eingetippt → zurück zeigt den Radio „Volleyball“ (richtig).
  Ungetestet (REV-06).

Nicht in der Spec, aber gebaut: nichts. Tests vor Code: ja (Stubs 22aac51/473f19b ohne Verhalten, Tests 75daa6f rot laut Log
35 Fehlschläge, Umsetzung 7a8e655 ändert keine Testdatei). Geänderter Alttest „Hockey ungültig“ → „leer ungültig“ ist in der
Spec begründet und vom Orchestrator bestätigt (94dd178). Alle Commits beginnen mit `F-51`, keine Co-Author-Zeilen.
Umgangene Regeln: keine (`any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `.only`, `.skip`, `console.log` im Diff
nicht vorhanden).

## Stufe 2: Entwurf und Codequalität
Geprüft: E1–E7, C1–C10, U1–U6 (S: security-reviewer). Normalisierung einmal in `src/lib/events/sport-name.ts`, genutzt von
`event-creation.ts` (lokal) und `event-row-mapping.ts` (Supabase); `isFixedSport` einmal, genutzt von Suche, Symbol und Assistent.
Grenzen einmal in `customSportLimits` (Modell), Regel in `event-validation.ts`, Text in der Regel. Abhängigkeitsrichtung stimmt:
`sport-name.ts` importiert nur `event-model`; die Oberfläche nutzt Kernlogik; `event-row-mapping.ts` (Datenzugriff) nutzt
Kernlogik. Kein `@supabase/*` außerhalb `src/lib/data`. Kommentare: alle neuen und geänderten exportierten Funktionen mit Zweck,
Eingaben, Rückgabe, Fehlerfällen, Feature-ID. Komplexität: `normalizeSport` 1, `matchesSport` 3, `StepBasics` etwa 5.
`EventSport = Sport | string` ist faktisch `string`; der Name dokumentiert die Absicht, die Typprüfung schützt damit nichts mehr
(bewusst, Spec „Entwurf“).

| ID | Datei:Zeile | Prüfpunkt | Schweregrad | Beschreibung | Empfehlung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REV-01 | `src/lib/data/event-row-mapping.ts:85`, `src/lib/data/event-row-mapping.test.ts:85` | A2, A3, C9 | wichtig | Im Supabase-Modus hängen AK2 und AK4 allein an `p_sport: normalizeSport(input.sport)`: Der Assistent übergibt den Rohwert („ Padel “, „volleyball“), und die Datenbank normalisiert nicht (SEC-01, SEC-03). Der einzige Test nutzt „Basketball“; der Mutant `p_sport: input.sport` überlebt alle Tests (Zeilen-Coverage 100 %, aber kein Orakel). Ohne den Aufruf stünde „volleyball“ unter „Weitere“ mit neutralem Symbol. | tester: zwei Fälle in `event-row-mapping.test.ts` unter `F-51 AK2`/`F-51 AK4`: „ Padel “ → `p_sport` „Padel“; „ volleyball “ → „Volleyball“. | offen |
| REV-02 | `src/lib/events/sport-name.ts:14–16` | A4, D1 | Hinweis | Nur Groß-/Kleinschreibung wird abgebildet (wie AK4 verlangt). „Fussball“ oder „FUSSBALL“ (ergibt `fussball`, nicht `fußball`) bleiben eigene Sportarten: neutrales Symbol, Treffer nur unter „Weitere“, nicht im Filter „Fußball“. Gerade auf Tastaturen ohne „ß“ eine naheliegende Eingabe. „FUẞBALL“ wird richtig abgebildet. | planner entscheidet: entweder AK4 um „ß/ss gleich“ ergänzen (Vergleich über `replace(/ß/g, 'ss')` auf beiden Seiten) oder als bekannte Grenze in der Spec nennen. | offen |
| REV-03 | `src/lib/events/event-validation.ts:32`, `supabase/migrations/0007_custom_sport.sql:26` | E6 | Hinweis | Der Client zählt UTF-16-Einheiten (`text.trim().length`), die Datenbank Zeichen (`char_length`). „🏓“ (1 Zeichen, 2 Einheiten) besteht den Client und scheitert erst beim Veröffentlichen an der Datenbank (Assistent springt mit Meldung zu Schritt 1); 16 Emojis meldet der Client als zu lang, obwohl die Datenbank sie annähme und die Meldung „2–30 Zeichen“ dann nicht stimmt. Selten, aber zwei Zählweisen für dieselbe Grenze. | Für die Regel `sport` in Codepunkten zählen (`[...text.trim()].length`) oder die Abweichung in der Spec nennen. | offen |
| REV-04 | `src/components/create-event/step-basics.tsx:43–44` | U1 | Hinweis | Wer „Padel“ eintippt, kurz eine feste Sportart wählt und wieder „Andere Sportart“, findet ein leeres Feld (Wahl setzt `sport` auf ''). Kein Fehler, aber vermeidbarer Eingabeverlust. | Den zuletzt eingegebenen Namen in einem `useRef` halten und beim erneuten Wählen zurückschreiben; oder hinnehmen. | offen |
| REV-05 | `src/components/create-event/step-basics.tsx:49–58` | U1, Q1 | Hinweis | Das Feld „Deine Sportart“ hat keinen Hinweis zur erlaubten Länge; das Titelfeld daneben hat einen (`hint` mit Grenzen). Die Grenze 2–30 erfährt man erst aus der Fehlermeldung. | `hint={\`z. B. Padel (${customSportLimits.min}–${customSportLimits.max} Zeichen)\`}` wie beim Titel. | offen |
| REV-06 | `src/components/create-event/step-basics.tsx:30`, `e2e/f-51-eigene-sportart.spec.ts`, `src/components/event/sport-icon.test.tsx:17` | A2, C9 | Hinweis | (a) Ungetestet: Zurück aus Schritt 2 behält „Andere Sportart“ und „Padel“ (Anfangszustand aus `isFixedSport(draft.sport)`); per Lesen geprüft, richtig. Ein Mutant `useState(false)` überlebt. (b) `not.toBe('Fußball')` nach `toBe('neutral')` prüft nichts zusätzlich. | tester: E2E-Schritt in AK1 oder AK5 ergänzen („Weiter“, „Zurück“, Radio „Andere Sportart“ gewählt, Feld hat „Padel“). (b) Zeile streichen oder das alte Fehlverhalten über `querySelector('[data-sport-icon="Fußball"]')` ausschließen. | offen |
| REV-07 | `src/components/create-event/step-basics.tsx:2`, `src/components/discover/sport-chips.tsx:2`, `src/lib/events/event-search.ts:1` | C2 | Hinweis | Dateikommentare nennen F-51 nicht, obwohl die Aufgabe sich erweitert hat („Sportart und Titel (F-17)“, „Sportarten-Chips (F-06)“ ohne „Weitere“). Die Funktionskommentare sind aktuell. | Kopfzeilen um „eigene Sportart / Weitere (F-51)“ ergänzen. | offen |
| REV-08 | `src/components/event/sport-icon.tsx:80`, `docs/design.md:59` | U5, E7 | Hinweis | Neutrales Symbol ist `Trophy` (Pokal). Das deutet Wettkampf an und passt zu „Freizeit, alle Niveaus“ nur bedingt; `docs/design.md` legt das Ersatzsymbol nicht fest. | Geschmack: z. B. Lucide `CircleDot` oder `Dumbbell` erwägen; die Wahl in `docs/design.md` festhalten (Abgleich `sync`). | offen |

Zur Migration (grob, Details `specs/F-51/sicherheit.md`): Der neue Check deckt die TS-Regel ab; bestehende Zeilen erfüllen ihn;
Name `events_sport_allowed` bleibt, die Fehlerübersetzung (`supabase-error-translation.ts:28`) gilt weiter. Ich teile SEC-01
(gespeicherter Wert ungetrimmt und ohne obere Grenze) als wichtigsten Punkt vor dem Anwenden; REV-01 ist die Client-Seite davon.

## Prüfläufe (08.12.2026, Stand 8e0e0b7)
`source ~/.nvm/nvm.sh && make check`: ESLint 0 Befunde, `tsc --noEmit` 0 Fehler, Vitest 65 Dateien bestanden / 1
übersprungen, **701 Tests bestanden, 2 übersprungen** (Supabase-Integration ohne Zugangsdaten). Exit 0.
Coverage (`vitest run --coverage`): `sport-name.ts`, `event-validation.ts`, `event-creation.ts`, `event-search.ts` 100 % in allen
Kategorien; `src/lib/events` gesamt 100/98,97; `event-row-mapping.ts` 100 % Zeilen (Orakel für die Normalisierung fehlt, REV-01).
Oberflächendateien (`step-basics.tsx`, `sport-chips.tsx`) nur über E2E.
Playwright: nicht selbst gelaufen (Orchestrator); laut Log des coders `f-51`, `f-17`, `f-06`: 38 bestanden.
Migration: nicht ausgeführt (keine Datenbank).

## Bug-Tickets (Entwürfe)
Keine. Kein Verhaltensfehler gefunden; REV-01 ist eine Testlücke, das Verhalten stimmt laut Code.

## Technische Schulden
- REV-01 nur, falls nicht vor dem Merge behoben.
- REV-02 bis REV-08 können aufgeschoben werden (Spec-Entscheidung, Randfälle, Bedienkomfort, Kommentare, Testschärfe).

## Doku, die nachziehen muss (Abgleich `sync`)
- `docs/architecture.md`: Datenmodell (`events.sport` frei, 2–30 Zeichen) und ER-Diagramm, wie in der Spec gefordert; Baustein
  `sport-name.ts`.
- `docs/design.md`: neutrales Sport-Symbol und Chip „Weitere“ (REV-08).
- `docs/traceability.md` per `make trace`, `docs/backlog.md` Status nach Merge.

## Mensch muss selbst lesen
Mensch muss diesen Code selbst lesen: `supabase/migrations/0007_custom_sport.sql` (Datenbankschema, Constraint auf
`public.events`); Prüfung im Detail in `specs/F-51/sicherheit.md`.

Freigabe mit Auflagen

## Nachtrag (Orchestrator, 08.12.2026)
- REV-01: Schutztests für `p_sport` („ Padel “, „ volleyball “) ergänzt (6a0aec5), Verhalten war richtig.
- REV-02 bis REV-05, REV-07 behoben (3e5a5c8), je mit Test (6a0aec5) außer REV-07 (Kommentare). Spec-Nachtrag 2be7b7e.
  Hinweis zu REV-03: `hasLengthBetween` zählt jetzt für alle Textfelder Codepoints – gleiche Zählweise wie `char_length` in der Datenbank.
- REV-06: E2E „zurück zu Schritt 1“ ergänzt, grün; schwache Assertion im Symboltest ersetzt.
- REV-08 im Doku-Abgleich (`docs/design.md`).
- Prüfläufe nach den Korrekturen: `make check` grün (Vitest 713 bestanden, 2 übersprungen); Playwright komplett 264 bestanden, 2 übersprungen.
- Kein erneutes Review: ein „wichtig“-Befund, mit Test belegt.
