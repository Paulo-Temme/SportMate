// Suchreihenfolge der Ortssuche: genaue Anfrage, dann PLZ allein, dann Ort allein (BUG-10).
import type { PlaceSearch } from './place-search';

/**
 * Umhüllt eine Suche so, dass eine getippte PLZ Vorrang vor dem Ort hat.
 * Eingaben: innere Suche. Rückgabe: Suche.
 * Fehler: noch nicht umgesetzt.
 * Feature: BUG-10
 */
export function createPostalCodeFirstPlaceSearch(inner: PlaceSearch): PlaceSearch {
  return { findPlace: () => Promise.reject(new Error(`noch nicht umgesetzt ${String(Boolean(inner))}`)) };
}
