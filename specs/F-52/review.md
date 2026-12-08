# Review F-52 (Treffpunkt über PLZ und Ort suchen, Straße optional)

Datum: 08.12.2026 · Geprüft: `git diff fb61ce3..cddec15` (59c0124 ADR/Spec, 1643525 Stubs, 006ce76 Tests rot, ce66368
Spec-Nachtrag, 62bbf95 Test rot, 5da9a28 E2E-Korrektur tester, cddec15 Umsetzung) auf Branch `feature/F-52-ortssuche`,
Stand `cddec15` · Prüfende Rolle: reviewer (Agent) · Leitfaden: `docs/review-leitfaden.md`
Umfang: `src/lib/geocoding/{place-search,nominatim-place-search,demo-place-search,unavailable-place-search}.ts`,
`src/lib/data/data-services.ts`, `src/components/create-event/{place-search-fields.tsx,.module.css,step-place-time.tsx,create-wizard.tsx}`,
`src/components/map/{location-picker,location-picker-map}.tsx`, `src/components/app/app-services.tsx`, Tests und E2E dazu
(rund 320 Zeilen Code, 830 Zeilen Tests, Rest Doku; über der Richtgröße 400, aber gut teilbar nach Baustein).
Ergebnis: **Freigabe mit Auflagen** (nichts blockierend, 1 × wichtig, 8 × Hinweis; menschliches Review der Datenweitergabe an
die OSMF offen). Auflage: REV-01 vor dem Merge beheben oder als technische Schuld eintragen.

## Stufe 1: Spec-Konformität
| Kriterium | Test vorhanden und aussagekräftig? | Umsetzung erfüllt es? | Bemerkung |
| --- | --- | --- | --- |
| AK1 | ja (E2E Klick und Enter, Treffer bleibt beim Weitergehen; Komponente: Labels, Punkt gemeldet, „Sucht …“, `data-latitude`/`data-longitude`, Kartensprung) | ja | `onPlaceFound` → `onChange(point)` → Entwurfspunkt; Karte springt per `jumpTo` (`location-picker-map.tsx:46–52`) |
| AK2 | nur Komponente (`location-picker-map.test.tsx:60`), Abweichung im Nachtrag begründet | ja | Nach `jumpTo` meldet `moveend` den auf 6 Stellen gerundeten Mittelpunkt; F-17-Weg unverändert |
| AK3 | ja (Unit: genaue Parameter, `street` nur nicht leer, Kodierung, URL an `fetch`; Komponente: Straße geht in die Anfrage) | ja | Straße lebt nur im Zustand von `PlaceSearchFields`, nie im Entwurf |
| AK4 | ja (Unit: leer, Leerzeichen, falsche PLZ, nur Ort/PLZ; Komponente: keine Anfrage, `role="alert"`; E2E) | ja | Prüfung in der Oberfläche vor `findPlace` (Festlegung tester) |
| AK5 | ja (Unit Nominatim und Demo, Komponente, E2E „99999 Nirgendwo“) | ja | Karte bleibt, `onPlaceFound` wird nicht gerufen |
| AK6 | Unit + Komponente (E2E im Nachtrag begründet weggelassen) | ja | Zeitüberschreitung 8 s als Wettlauf, Abbruch per `AbortController`, Status ≠ 2xx und kein JSON → `PlaceSearchUnavailable` |
| AK7 | ja (Drossel: erste sofort, Abstand, Restzeit, einstellbar, gleichzeitig; Zwischenspeicher: gleich, getrimmt, `null`, andere Straße, Fehler nicht gespeichert; Komponente: nicht beim Tippen, kein zweiter Klick) | ja | siehe Bewertung Drossel unten |
| AK8 | ja (Unit Demo, Auswahl lokal in `data-services`; E2E Flensburg/Kiel, Nominatim-Anfragen abgefangen und gezählt = 0) | ja | |
| AK9 | ja (Unit `unavailable`, `selectPlaceSearch('off')`, `buildDataServices(…, 'off')` ohne `fetch`; Komponente Quellenangabe) | ja | `off` gilt auch im lokalen Modus (`data-services.ts:605–607`) – sinnvoll, nicht verlangt |
| Q1 | Unit (nur erlaubte Parameter) | ja | Datenschutzhinweis: keine Seite vorhanden (F-45 offen), „falls vorhanden“ greift nicht |
| Q2 | E2E (`boundingBox` ≥ 44 px), Komponente (Labels, `role="alert"`) | ja | Knopf 48 px (`place-search-fields.module.css:22`) |
| Nachträge | Zwischenspeicher für `null`, AK2/AK6 Ebene, AK9 | ja | Test 62bbf95 vor Umsetzung, grün |

Nicht in der Spec, aber gebaut: nichts Fachliches. Abweichung Oberfläche: Die Suche steht vor (über) der Hallenauswahl, nicht
unmittelbar über der Karte (REV-02). Tests vor Code: ja (006ce76/62bbf95 rot laut Log, cddec15 ändert keine Testdatei; 5da9a28
ist eine Testkorrektur durch den tester vor der Umsetzung). Alle Commits beginnen mit `F-52`, keine Co-Author-Zeilen.
Umgangene Regeln: keine (`any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `.only`, `.skip`, `console.log` im Diff nicht vorhanden).

## Stufe 2: Entwurf und Codequalität
Geprüft: E1–E7, C1–C10, U1–U6 (S: nur Datenweitergabe, siehe unten).

**Abhängigkeiten:** `src/lib/geocoding` importiert nur `GeoPoint` aus `src/lib/events` (Datenzugriff → Kernlogik, erlaubt).
`data-services.ts` wählt die Umsetzung (wie Repositories, ADR-0003). Die Oberfläche bekommt `PlaceSearch` über `useAppServices`
und importiert aus `src/lib/geocoding` nur Schnittstelle, Meldungstexte und `validatePlaceQuery` – entspricht E2 sinngemäß
(`place-search.ts` ist die Schnittstellendatei). Kein Netz in Komponenten. Meldungstexte stehen einmal (`place-search.ts:8–20`).

**Drossel und Zwischenspeicher (`place-search.ts:77–107`):** Die Warteschlange (`queue = result.catch(...)`) serialisiert alle
Anfragen; jede beginnt frühestens `minIntervalMs` nach dem Beginn der vorigen. Gleichzeitige Aufrufe derselben Anfrage teilen sich
die laufende Promise (kein Doppelversand). Fehler entfernen den Eintrag (`:103`), werden also nicht gecacht; ein Fehler blockiert die
Warteschlange nicht. Eine hängende Anfrage hält die nächste höchstens bis zur Zeitüberschreitung (8 s) auf – vertretbar, da die
Oberfläche ohnehin nur eine Suche gleichzeitig zulässt. Der Speicher wächst ohne Grenze, aber nur um eine Zeile je getippter
Suche einer Person in einer Sitzung (REV-06, nicht relevant). Die Grenze 1/s gilt nur je Browser (in ADR-0014 benannt).

**Nominatim (`nominatim-place-search.ts`):** Nur die erlaubten Parameter (`:18–24`), Basis-URL fest, keine Kontodaten. Zeitgeber
wird im `finally` gelöscht, keine unbehandelte Ablehnung (beide Promises hängen an `Promise.race`). Jeder Fehler wird zu
`PlaceSearchUnavailable` – gewollt (AK6). Antwort wird geprüft (Array, `lat`/`lon` endlich) – mit kleiner Lücke (REV-05).
Ausweis über Referer: `next.config.ts` setzt keine `Referrer-Policy`, Browser-Standard sendet den Ursprung – passt zu ADR-0014 Punkt 4.

**Oberfläche, Portal-Lösung:** Ein `<form>` darf in keinem anderen stehen; der Assistent rendert in Schritt 2 einen Platz vor
seinem Formular (`create-wizard.tsx:150`), `StepPlaceTime` portiert die Suche dorthin (`step-place-time.tsx:33`). Im DOM nicht
verschachtelt (gültiges HTML, natives Enter sendet nur das Suchformular). `stopPropagation()` (`place-search-fields.tsx:55`)
ist nötig und ausreichend, weil React `submit` durch Portale nach oben reicht; das Assistenten-Formular hat sonst keine
Ereignis-Handler (`create-wizard.tsx:151–158`), andere hochgereichte Ereignisse schaden also nicht. Lese- und Fokusreihenfolge:
Überschrift → Suche → Hallenauswahl → Karte → Ort/Datum/Zeit → „Weiter“ – logisch. Ohne verknüpfbare Buchung (Normalfall,
`booking-choice.tsx:29`) steht die Suche direkt über der Karte; nur mit Buchungen liegt die Hallenauswahl dazwischen (REV-02).
Einfachere Alternative ohne Portal wäre ein `<div role="search">` mit `type="button"` und Enter-Behandlung im `onKeyDown` direkt
über `LocationPicker`; sie widerspricht aber der Festlegung des testers (`<form>`, `type="submit"`, Test
`place-search-fields.test.tsx:78`). Das `form`-Attribut hilft nicht, weil auch das leere Ziel-`<form>` außerhalb liegen müsste.
Die Portal-Lösung ist daher angemessen; Kosten: der Assistent kennt ein Detail von Schritt 2 (Platz nur bei `step === 2`).

**Kartensprung (`location-picker-map.tsx:46–52`):** `jumpTo` nur, wenn der Mittelpunkt um mindestens 1e-6 abweicht. Ablauf:
Treffer → `initial` neu → `jumpTo` → `moveend` → gerundeter Punkt (≤ 5e-7 Abweichung) → `initial` erneut → keine Abweichung → Ende.
Keine Schleife. Beim ersten Rendern läuft der Effekt nach dem Erzeugen der Karte und tut nichts. `data-latitude`/`data-longitude`
(`location-picker.tsx:40`) zeigen den Entwurfspunkt ungerundet – geeignet als Nachweis für AK1 auch mit Offline-Karte.

**Code:** Namen nach C1; Dateien und exportierte Funktionen mit Kommentar und Feature-ID (C2); Komplexität klein
(`createThrottledPlaceSearch` ≈ 3, `readFirstPoint` ≈ 5, `submit` ≈ 3, Sprung-Effekt ≈ 3; C3). Keine neue npm-Abhängigkeit (C10).
Tokens statt harter Farben (U4), Fehler mit `role="alert"` (U2), Zustand „Sucht …“ (U1).

| ID | Datei:Zeile | Prüfpunkt | Schweregrad | Beschreibung | Empfehlung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REV-01 | `src/components/create-event/place-search-fields.tsx:53–65` | C5, U1 | wichtig | Ein Treffer, der eintrifft, nachdem Schritt 2 verlassen wurde, setzt trotzdem den Entwurfspunkt: „Weiter“ bleibt während der Suche bedienbar, `onPlaceFound` → `onChange(point)` läuft nach dem Aushängen von `PlaceSearchFields` weiter. Bei langsamer Antwort (bis 8 s) ändert sich der Treffpunkt in Schritt 3 unbemerkt; die Person hat den Punkt in Schritt 2 aber schon bestätigt. Ungetestet. | Ergebnis nach dem Aushängen verwerfen (z. B. `useRef`-Flag, in einem `useEffect`-Aufräumer auf `false`; `onPlaceFound` nur bei eingehängter Komponente). Test: Suche mit offener Promise, `unmount()`, Promise erfüllen, `onPlaceFound` nicht gerufen. | offen |
| REV-02 | `src/components/create-event/step-place-time.tsx:33`, `src/components/create-event/create-wizard.tsx:150` | A4, D1 | Hinweis | Spec „Oberfläche“ sagt „Über der Karte“; die Suche steht vor der Hallenauswahl. Bei vorhandenen Buchungen liegt „Gebuchte Halle verwenden“ zwischen Suche und Karte. Die Abweichung steht nur im Log, nicht in der Spec. Folge ist gering (Normalfall ohne Buchung: direkt über der Karte). Die Portal-Lösung selbst ist sauber (siehe oben). | Abweichung in `specs/F-52/spec.md` unter „Änderungen“ festhalten; optional Reihenfolge so lassen (Suche zuerst ist auch logisch). | offen |
| REV-03 | `src/components/create-event/step-place-time.tsx:33–35` | U1 | Hinweis | Ist eine Halle gewählt, verschiebt ein Suchtreffer den Punkt, `bookingId` bleibt; das Treffen zeigt dann „Halle gebucht“ an anderer Stelle. Gleiches Verhalten wie Verschieben der Karte seit F-50 (kein neuer Fehler), die Suche direkt über der Hallenauswahl lädt aber eher dazu ein. | Bei gewählter Halle die Suche ausblenden oder einen Hinweis zeigen; oder als bekannte Grenze von F-50 notieren. | offen |
| REV-04 | `src/components/create-event/place-search-fields.tsx:68`, `:88` | U2, U3 | Hinweis | (a) Das Suchformular hat keinen Namen und keine Rolle; als `role="search"` mit `aria-label="Ort suchen"` wäre es als Bereich auffindbar. (b) `disabled` am fokussierten Knopf während der Suche lässt den Fokus in manchen Browsern auf `body` fallen (Klick-Bedienung). | (a) `role="search" aria-label="Treffpunkt suchen"` ergänzen. (b) `aria-disabled` statt `disabled` (der `running`-Schutz verhindert Doppelsuche ohnehin). | offen |
| REV-05 | `src/lib/geocoding/nominatim-place-search.ts:33–36` | C4 | Hinweis | `Number(null)` und `Number(true)` sind endlich; ein Treffer mit `lat: null` würde als Punkt (0, 0) angenommen statt als Dienstfehler. Nominatim liefert Text, daher theoretisch. | `typeof record.lat === 'string' && typeof record.lon === 'string'` prüfen, dann ist auch der Sonderfall `''` abgedeckt; Test mit `lat: null`. | offen |
| REV-06 | `src/lib/geocoding/place-search.ts:81` | – | Hinweis | Zwischenspeicher ohne Obergrenze. Bei einer Suche auf Knopfdruck je Person und Sitzung praktisch bedeutungslos; nur der Vollständigkeit halber. | Hinnehmen; bei Wiederverwendung (z. B. Entdecken) auf z. B. 50 Einträge begrenzen. | akzeptiert (Begründung) |
| REV-07 | `src/lib/geocoding/nominatim-place-search.ts:22–23` | A4 | Hinweis | `postalcode` und `city` gehen auch leer hinaus (`postalcode=&city=Kiel`). Die Spec nennt sie als Parameter, und Nominatim ignoriert leere Werte nach meinem Kenntnisstand; prüfbar war das ohne Netz nicht. | Leere Felder weglassen wie bei `street` (Test AK3 entsprechend anpassen) oder im Manuellen Test M1 „nur Ort“ einmal live prüfen. | offen |
| REV-08 | `src/lib/geocoding/place-search.ts:1` | E1, E4 | Hinweis | Die Datei hat vier Aufgaben (Schnittstelle, Meldungstexte, Eingabeprüfung, Drossel mit Zwischenspeicher) und mischt Kernlogik (Prüfung) mit Datenzugriff (Drossel). Von der Spec („Entwurf“) so vorgegeben, daher kein Verstoß. | Bei der nächsten Änderung `createThrottledPlaceSearch` in `throttled-place-search.ts` auslagern. | offen |
| REV-09 | `src/components/create-event/create-wizard.tsx:63` | C2 | Hinweis | Leerzeile ohne `*` mitten im JSDoc-Kommentar von `CreateWizard`. | Zeile durch ` *` ersetzen. | offen |

## Datenweitergabe (Besondere Vorsicht laut Log)
PLZ, Ort, Straße und die IP-Adresse gehen an die OpenStreetMap Foundation, nur auf Knopfdruck, nur im Supabase-Modus, nicht bei
`NEXT_PUBLIC_PLACE_SEARCH=off`. Im Code ist das auf die erlaubten Parameter begrenzt (Unit-Tests AK3). Die Datenschutzerklärung
(F-45) fehlt noch. **Mensch muss diesen Code selbst lesen:** `src/lib/geocoding/nominatim-place-search.ts` und ADR-0014 (neue
Datenweitergabe an Dritte).

## Prüfläufe (08.12.2026, Stand cddec15)
`source ~/.nvm/nvm.sh && make check`: ESLint 0 Befunde, `tsc --noEmit` 0 Fehler, Vitest 72 Dateien bestanden / 1 übersprungen,
**788 Tests bestanden, 2 übersprungen** (Supabase-Integration ohne Zugangsdaten). Exit 0.
Coverage: nicht selbst gelaufen (Auftrag: nur `make check`). Playwright: nicht selbst gelaufen (Auftrag); laut Log des coders
`f-52-ortssuche.spec.ts` 16 von 16 grün, mit F-17/F-51/F-53 zusammen 42 grün.

## Bug-Tickets (Entwürfe)
**REV-01 – Später Suchtreffer ändert den Treffpunkt nach Verlassen von Schritt 2** (Schweregrad: mittel, Story F-52)
- Schritte: Supabase-Modus, langsames Netz. Schritt 2, „24103“ und „Kiel“, „Suchen“. Während „Sucht …“ auf „Weiter“ tippen.
- Erwartet: Der Punkt aus Schritt 2 bleibt; ein später Treffer wird verworfen.
- Tatsächlich: Trifft die Antwort in Schritt 3 ein, wird der Entwurfspunkt auf Kiel gesetzt und so veröffentlicht.

## Technische Schulden
- REV-01 nur, falls nicht vor dem Merge behoben.
- REV-02 bis REV-09 können aufgeschoben werden (Doku der Abweichung, Randfälle, Barrierefreiheit-Feinschliff, Aufteilung).

## Doku, die nachziehen muss (Abgleich `sync`)
- `docs/architecture.md`: Baustein `src/lib/geocoding`, externer Dienst Nominatim in Verteilungssicht und Komponentendiagramm
  (Spec „Entwurf“, ADR-0014 „Konsequenzen“); im Diff noch nicht enthalten.
- `specs/F-52/spec.md` „Änderungen“: Position der Suche (REV-02).
- `docs/traceability.md` per `make trace`, `docs/backlog.md` Status nach Merge; Datenschutzerklärung bei F-45.

Freigabe mit Auflagen

## Nachtrag (Orchestrator, 08.12.2026)
- Festlegungen in der Spec unter „Änderungen“ (8cc8387), Tests 717ff4b, Umsetzung 21bdcbb.
- REV-01 (wichtig): Ergebnis nach Verlassen von Schritt 2 wird verworfen, Komponententest ergänzt, grün.
- REV-04, REV-05, REV-07, REV-09 behoben. REV-02 bewusst belassen und in der Spec festgehalten. REV-03, REV-06, REV-08 nicht in dieser Story.
- Prüfläufe nach den Korrekturen: `make check` grün (Vitest 817 bestanden, 2 übersprungen); Playwright komplett 280 bestanden, 2 übersprungen.
- Kein erneutes Review: ein „wichtig“-Befund, mit Test belegt.
