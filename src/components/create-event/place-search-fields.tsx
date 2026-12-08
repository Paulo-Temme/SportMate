'use client';
// Felder PLZ, Ort, Straße (optional) und Knopf „Suchen“ über der Karte in Schritt 2 (F-52).
import type { GeoPoint } from '@/lib/events/event-model';
import type { PlaceSearch } from '@/lib/geocoding/place-search';

/** Eingaben von `PlaceSearchFields`. Feature: F-52 */
export type PlaceSearchFieldsProps = {
  placeSearch: PlaceSearch;
  /** Wird mit dem gefundenen Punkt aufgerufen, damit die Karte dorthin springt. */
  onPlaceFound: (point: GeoPoint) => void;
};

/**
 * Suchfelder für den Treffpunkt. Vorläufig leeres Gerüst ohne Felder.
 * Eingaben: siehe `PlaceSearchFieldsProps`. Rückgabe: noch nichts. Fehler: keine.
 * Feature: F-52
 */
export function PlaceSearchFields(_props: PlaceSearchFieldsProps) {
  return null;
}
