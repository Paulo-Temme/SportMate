// Ortssuche mit fester Beispielliste für Demo-Modus und Tests, ohne Netz (F-52 AK8).
import type { GeoPoint } from '@/lib/events/event-model';
import type { PlaceQuery, PlaceSearch } from './place-search';

type DemoPlace = { postalCode: string; city: string; point: GeoPoint };

// Ortsmitten laut OpenStreetMap, gerundet.
const demoPlaces: DemoPlace[] = [
  { postalCode: '24937', city: 'flensburg', point: { latitude: 54.7937, longitude: 9.4469 } },
  { postalCode: '24103', city: 'kiel', point: { latitude: 54.3233, longitude: 10.1228 } },
];

function matches(place: DemoPlace, query: PlaceQuery): boolean {
  const postalCode = query.postalCode.trim();
  const city = query.city.trim().toLowerCase();
  if (postalCode === '' && city === '') return false;
  return (postalCode === '' || postalCode === place.postalCode) && (city === '' || city === place.city);
}

/**
 * Erzeugt die Demo-Suche mit mindestens „24937 Flensburg“ und „24103 Kiel“.
 * Eingaben: keine. Rückgabe: `PlaceSearch`; `findPlace` gibt `null` für alles außerhalb der Liste. Fehler: keine.
 * Feature: F-52 AK8
 */
export function createDemoPlaceSearch(): PlaceSearch {
  return {
    findPlace: async (query) => demoPlaces.find((place) => matches(place, query))?.point ?? null,
  };
}
