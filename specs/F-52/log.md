# Protokoll F-52

Freigabe: Sammelfreigabe `/aenderung` am 07.12.2026 von Renat Schentler (gilt auch für ADR-0014); Nachtrag (AK7 Zwischenspeicher, AK9) durch Orchestrator im Auftrag am 08.12.2026 nach Lesen der Nominatim-Nutzungsregeln.

## 2026-12-08 · architect + planner (Orchestrator im Auftrag)
- Geänderte Dateien: `docs/decisions/0014-ortssuche-ueber-nominatim.md` (neu), `docs/decisions/README.md`, `specs/F-52/spec.md` (aus dem freigegebenen Entwurf), `specs/F-52/log.md`, `docs/backlog.md` (F-52 in E-4).
- Ausgeführte Befehle und Ergebnis: keine (nur Doku).
- Versuche: 1
- Auffälligkeiten / Mensch muss selbst lesen: **Besondere Vorsicht: neue externe Datenweitergabe (PLZ, Ort, Straße und IP-Adresse an die OSMF) – menschliches Review nötig; Datenschutzerklärung (F-45) offen.** Quelle ist Annahme.

## 2026-12-08 · coder (Schnittstellen-Stubs für den tester)
- Geänderte Dateien: `src/lib/geocoding/place-search.ts`, `nominatim-place-search.ts`, `demo-place-search.ts`, `unavailable-place-search.ts` (alle neu, Stubs), `src/components/create-event/place-search-fields.tsx` (neu, leeres Gerüst), `src/lib/data/data-services.ts` (`placeSearch` in `DataServices`, `selectPlaceSearch`), `src/components/app/app-services.tsx` (Typ `placeSearch`), `specs/F-52/log.md`.
- Ausgeführte Befehle und Ergebnis: `make check` grün (Lint, Typprüfung, 713 Tests bestanden).
- Versuche: 1
- Auffälligkeiten: Kein Verhalten umgesetzt. Die Fabriken liefern Objekte, deren `findPlace` (bzw. `validatePlaceQuery`) `Error('noch nicht umgesetzt')` wirft; so bleibt die Servicefabrik aufrufbar. `PlaceSearchUnavailable` ist schon echt. `location-picker` unverändert.
