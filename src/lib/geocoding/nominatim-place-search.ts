// Ortssuche über den öffentlichen Nominatim-Dienst von OpenStreetMap (F-52, ADR-0014).
import type { PlaceQuery, PlaceSearch } from './place-search';

/** Einstellungen der Nominatim-Suche; alles austauschbar für Tests ohne Netz. Feature: F-52 */
export type NominatimOptions = { fetchImpl?: typeof fetch; timeoutMs?: number; baseUrl?: string };

/**
 * Baut die Anfrage-URL: format=json, limit=1, countrycodes=de, accept-language=de, postalcode, city, street nur wenn angegeben.
 * Eingaben: Anfrage, optional Basis-URL (Standard `https://nominatim.openstreetmap.org/search`). Rückgabe: URL-Text.
 * Fehler: keine.
 * Feature: F-52 AK3
 */
export function buildNominatimUrl(_query: PlaceQuery, _baseUrl?: string): string {
  throw new Error('noch nicht umgesetzt');
}

/**
 * Erzeugt die Suche über Nominatim (Zeitüberschreitung Standard 8000 ms).
 * Eingaben: Optionen. Rückgabe: `PlaceSearch`; `findPlace` wirft `PlaceSearchUnavailable` bei Netzwerkfehler,
 * Zeitüberschreitung oder Fehlerstatus und gibt `null` bei leerem Ergebnis.
 * Feature: F-52 AK1, AK5, AK6
 */
export function createNominatimPlaceSearch(_options?: NominatimOptions): PlaceSearch {
  return {
    findPlace: () => {
      throw new Error('noch nicht umgesetzt');
    },
  };
}
