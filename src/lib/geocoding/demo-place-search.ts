// Ortssuche mit fester Beispielliste für Demo-Modus und Tests, ohne Netz (F-52 AK8).
import type { GeoPoint } from '@/lib/events/event-model';
import type { PlaceQuery, PlaceSearch } from './place-search';

type DemoPlace = { postalCode: string; city: string; name: string; point: GeoPoint };

// Ortsmitten laut OpenStreetMap, gerundet.
const demoPlaces: DemoPlace[] = [
  { postalCode: '24937', city: 'flensburg', name: 'Flensburg', point: { latitude: 54.7937, longitude: 9.4469 } },
  { postalCode: '24103', city: 'kiel', name: 'Kiel', point: { latitude: 54.3233, longitude: 10.1228 } },
];

function matches(place: DemoPlace, query: PlaceQuery): boolean {
  const postalCode = query.postalCode.trim();
  const city = query.city.trim().toLowerCase();
  if (postalCode === '' && city === '') return false;
  return (postalCode === '' || postalCode === place.postalCode) && (city === '' || city === place.city);
}

/**
 * Erzeugt die Demo-Suche mit mindestens „24937 Flensburg“ und „24103 Kiel“.
 * Eingaben: keine. Rückgabe: `PlaceSearch`; `findPlace` liefert Punkt, PLZ und Stadt, `null` für alles außerhalb der Liste. Fehler: keine.
 * Feature: F-52 AK8, BUG-09
 */
export function createDemoPlaceSearch(): PlaceSearch {
  return {
    findPlace: async (query) => {
      const place = demoPlaces.find((candidate) => matches(candidate, query));
      return place ? { ...place.point, postalCode: place.postalCode, city: place.name } : null;
    },
  };
}
