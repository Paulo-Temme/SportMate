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
