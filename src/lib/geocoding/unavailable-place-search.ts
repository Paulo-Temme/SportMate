// Ortssuche für abgeschaltete Einstellung `NEXT_PUBLIC_PLACE_SEARCH=off`: sendet nie eine Anfrage (F-52 AK9).
import { PlaceSearchUnavailable, type PlaceSearch } from './place-search';

/**
 * Erzeugt die abgeschaltete Suche.
 * Eingaben: keine. Rückgabe: `PlaceSearch`, deren `findPlace` immer `PlaceSearchUnavailable` wirft. Fehler: keine beim Erzeugen.
 * Feature: F-52 AK9
 */
export function createUnavailablePlaceSearch(): PlaceSearch {
  return {
    findPlace: async () => {
      throw new PlaceSearchUnavailable();
    },
  };
}
