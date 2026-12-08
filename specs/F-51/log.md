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
- Nicht umgestellt: `EventInput.sport` bleibt `Sport` und `EventFilters.sports` bleibt `Sport[]`; die Umstellung bricht die Übersetzung an 9 Stellen (Symbole, Karten, Chips, Suche, Entdecken) und gehört in die Umsetzung.
- Ausgeführte Befehle und Ergebnis: `make check` grün.
- Versuche: 1
