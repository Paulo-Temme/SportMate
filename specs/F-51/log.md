# Protokoll F-51

Freigabe: Sammelfreigabe `/aenderung` am 07.12.2026 von Renat Schentler; Nachtrag (Migrationsnummer, AK7 manuell) durch Orchestrator im Auftrag am 08.12.2026.

## 2026-12-08 · planner (Orchestrator im Auftrag)
- Geänderte Dateien: `specs/F-51/spec.md` (aus dem freigegebenen Entwurf, Migration 0004 → 0007, AK7 manuell), `specs/F-51/log.md`, `docs/backlog.md` (F-51 in E-4).
- Ausgeführte Befehle und Ergebnis: keine (nur Spec).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: Datenbankschema (Migration 0007) – menschliches Review nötig.** Quelle ist Annahme.

## 2026-12-08 · coder
- Schritt: Schnittstellen-Stubs für den tester, kein Verhalten.
- Geänderte Dateien: `src/lib/events/event-model.ts` (Typ `EventSport`, `customSportLimits`, `otherSportsFilter`, Typ `SportFilterValue`), `src/lib/events/sport-name.ts` (neu: `normalizeSport` als Stub, `isFixedSport` echt), `specs/F-51/log.md`.
- Nicht umgestellt (Stand erster Commit, siehe nächster Eintrag): `EventInput.sport` bleibt `Sport` und `EventFilters.sports` bleibt `Sport[]`; die Umstellung bricht die Übersetzung an 9 Stellen (Symbole, Karten, Chips, Suche, Entdecken) und gehört in die Umsetzung.
- Ausgeführte Befehle und Ergebnis: `make check` grün.
- Versuche: 1

## 2026-12-08 · coder (Nachtrag, nur Typen)
- Schritt: `EventInput.sport` ist jetzt `EventSport`, `EventFilters.sports` ist `SportFilterValue[]`; nur so angepasst, dass es kompiliert, für die 6 festen Sportarten ändert sich nichts.
- Mit „F-51: vorläufig, Umsetzung folgt“ markiert: `src/components/event/sport-icon.tsx` (Typ `EventSport`, Fußball-Icon als Ersatz), `src/components/map/map-marker-item.ts`, `src/components/map/marker-pill.tsx`, `src/components/discover/sport-chips.tsx` (`toggleSport`, Chip „Weitere“ fehlt), `src/lib/events/event-search.ts` (Filter „Weitere“ fehlt).
- Ausgeführte Befehle und Ergebnis: `make check` grün.
- Versuche: 1

## 2026-12-08 · tester
- Schritt: fehlschlagende Tests zu AK1–AK6 (AK7 manuell M1), Zuordnung in der Spec.
- Geänderte Dateien: neu `src/lib/events/sport-name.test.ts`, `src/components/event/sport-icon.test.tsx`, `e2e/f-51-eigene-sportart.spec.ts`; ergänzt `src/lib/events/event-creation.test.ts`, `src/lib/events/event-search.test.ts`; `specs/F-51/spec.md` (Zuordnung, Festlegungen), `specs/F-51/log.md`.
- Änderung an altem Test: in `event-creation.test.ts` Zeile `{ sport: 'Hockey' }` → `{ sport: '' }` (Hockey ist laut Story nun gültig; die Prüfung „Sportart ungültig“ bleibt erhalten).
- Festlegungen: Symbol-Kennzeichnung `data-sport-icon`; Schritt 1 ist eine Radiogruppe, „Andere Sportart“ daher als Radio-Button getestet (nicht `aria-pressed`).
- Ausgeführte Befehle und Ergebnis: `npx eslint .` und `npx tsc --noEmit` grün; `npx vitest run`: 35 fehlgeschlagen (alle F-51), 666 bestanden, 2 übersprungen (vorher bestehende Tests alle grün); E2E nur `--list` (8 Einträge = 4 Tests × 2 Projekte), nicht ausgeführt.
- Hinweis: Einige F-51-Fälle sind schon grün, weil sie bestehendes Verhalten sichern (z. B. Filter „Volleyball“ liefert nur Volleyball). Die E2E-Tests sind unausgeführt und können Locator-Feinheiten (z. B. Chip „Weitere“, Kartenmarker) noch anpassen müssen.
- Versuche: 1

## 2026-12-08 · coder
- Schritt: Umsetzung, alle F-51-Tests grün (vorher 35 rot).
- Geänderte Dateien: `src/lib/events/sport-name.ts` (`normalizeSport`), `event-validation.ts` (Regel `sport` 2–30 Zeichen, neue Meldung auch für `describeFieldRule`), `event-creation.ts` (speichert normalisiert), `event-search.ts` (Filter „Weitere“, ODER mit festen), `src/lib/data/event-row-mapping.ts` (Zeilentyp `EventSport`, `p_sport` normalisiert), `src/components/event/sport-icon.tsx` (Trophy als neutrales Symbol, `data-sport-icon` immer gesetzt), `map-marker-item.ts`, `marker-pill.tsx`, `discover/sport-chips.tsx` (Chip „Weitere“), `create-event/step-basics.tsx` (Radio „Andere Sportart“, Feld „Deine Sportart“ mit Fokus und Fehlerzustand), `event-draft.ts` (Typ `EventSport`), `src/lib/data/supabase-error-translation.ts` (nur Kommentar), neu `supabase/migrations/0007_custom_sport.sql`.
- Entscheidungen: Constraint-Name `events_sport_allowed` bleibt, daher keine Änderung der Fehlerübersetzung; „Andere Sportart gewählt“ ist lokaler Zustand in `StepBasics` (der bestehende Test erwartet bei fester Wahl genau `{ sport }`), Wahl setzt `sport` auf leer; Fehler erscheint bei gewählter eigener Sportart am Feld, nicht an der Radiogruppe; Symbol `Trophy` (Lucide-Linienstil wie die übrigen, `docs/design.md`: neutrales Lucide-Icon); `buildDiscoverHref`/Filterlink bleibt für feste Sportarten; Liste, Karte, Detail zeigten `event.sport` bereits als Text. Alle Kommentare „F-51: vorläufig“ entfernt.
- **Besondere Vorsicht: Datenbankschema – Migration 0007 (Constraint `events_sport_allowed` → `char_length(btrim(sport)) between 2 and 30`) – Mensch muss sie selbst lesen. Nicht gegen eine Datenbank ausgeführt.** `create_event` (0006) prüft die Sportart nicht zusätzlich; unverändert. AK7 bleibt manuell (M1).
- Ausgeführte Befehle und Ergebnis: `make check` grün (65 Dateien bestanden, 1 übersprungen; 701 Tests bestanden, 2 übersprungen); E2E `f-51`, `f-17`, `f-06` auf Port 3071: 38 bestanden.
- Versuche: 1

## 2026-12-08 · security-reviewer
- Schritt: Sicherheitsprüfung von Migration 0007 (Constraint `events_sport_allowed`) gegen 0001, `create_event` (0006), Hallen/Anfragen (0003, 0005), F-50 und alle Ausgabestellen der Sportart.
- Geänderte Dateien: `specs/F-51/sicherheit.md` (neu), `specs/F-51/log.md`.
- Ergebnis: keine blockierenden Befunde. Empfohlen vor dem Anwenden: SEC-01 (mittel, Check auf gespeicherten Wert `sport = btrim(sport)`, sonst über die API ungetrimmte und unbegrenzt lange Werte), SEC-02 (niedrig, Steuer-/Zero-Width-/Bidi-Zeichen in DB und Client ablehnen, Ausgabe isolieren). SEC-03 bis SEC-07 Hinweise (Groß-/Kleinschreibung nur im Client normalisiert, `lock_timeout`, Kommentar/Rollback-Text, Übersetzungstest, Moderation).
- Kein XSS-Weg (nur React-Text, keine HTML-Senken, statische Metadaten, Marker per `createPortal`); Rechte unverändert; Hallen, Anfragen und F-50-Kopplung nicht umgehbar; lokaler Modus keine Sicherheitsgrenze (ADR-0003).
- **Besondere Vorsicht: Datenbankschema – Mensch muss `supabase/migrations/0007_custom_sport.sql` selbst lesen.** Migration nicht ausgeführt; M1 und N1–N8 offen.
- Ausgeführte Befehle und Ergebnis: nur lesend (`git diff 87133f5..HEAD`, `grep`); kein Code geändert, `make check` nicht nötig (nur Doku).
- Versuche: 1

## 2026-12-08 · reviewer
- Schritt: Review `git diff 87133f5..7a8e655` gegen AK1–AK7, Q1 und Randbedingungen (Hallen, F-50-Kopplung, F-31 `?sport=`), Checklisten A, E, C, U.
- Geänderte Dateien: `specs/F-51/review.md` (neu), `specs/F-51/log.md`.
- Ergebnis: **Freigabe mit Auflagen**. Nichts blockierend; 1 × wichtig (REV-01: Normalisierung in `toCreateEventParams` ohne Orakel, Supabase-Weg für AK2/AK4 ungetestet); 7 × Hinweis (ß/ss, UTF-16- vs. Zeichenzählung, Eingabeverlust beim Wechsel, fehlender Längenhinweis, Zurück-Navigation ungetestet, Dateikommentare, Wahl des neutralen Symbols).
- Tests vor Code: ja (Umsetzung 7a8e655 ändert keine Testdatei). Keine umgangenen Regeln.
- Ausgeführte Befehle und Ergebnis: `source ~/.nvm/nvm.sh && make check` grün (65 Dateien bestanden, 1 übersprungen; 701 Tests bestanden, 2 übersprungen); `vitest run --coverage`: `sport-name.ts`, `event-validation.ts`, `event-creation.ts`, `event-search.ts` 100 %. E2E nicht selbst gelaufen (Orchestrator).
- **Besondere Vorsicht: Datenbankschema – Mensch muss `supabase/migrations/0007_custom_sport.sql` selbst lesen** (SEC-01 vor dem Anwenden).
- Versuche: 1

## 2026-12-08 · tester (Nachtrag zu Review und Sicherheitsprüfung)
- Schritt: Tests zu REV-01 bis REV-06 und SEC-06 ergänzt, Zuordnung in der Spec; schwache Assertion in `sport-icon.test.tsx` ersetzt (Padel zeichnet nicht den Fußball-Ball, Markup unterscheidet sich vom Fußball-Symbol).
- Geänderte Dateien: `src/lib/data/event-row-mapping.test.ts`, `src/lib/data/supabase-error-translation.test.ts`, `src/lib/events/sport-name.test.ts`, `src/lib/events/event-creation.test.ts`, `src/components/create-event/step-fields.test.tsx`, `src/components/event/sport-icon.test.tsx`, `e2e/f-51-eigene-sportart.spec.ts`, `specs/F-51/spec.md`, `specs/F-51/log.md`.
- Ergebnis `npx vitest run`: 8 rot, 705 grün, 2 übersprungen. Rot (richtiger Grund): REV-02 (4 Fälle, „ss“ noch nicht wie „ß“), REV-03 (2 Fälle, Zeichen statt UTF-16-Einheiten), REV-04 (Name geht verloren), REV-05 (Hinweis fehlt). Grün als Schutztests: REV-01, SEC-06, 31 Emoji (ist nur wegen Zählweise gültig/ungültig gleich), Icon-Assertion.
- E2E (REV-06) nur gelistet, nicht ausgeführt. `npx eslint .` und `npx tsc --noEmit` grün.
- Versuche: 1
