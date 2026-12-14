// Ortssuche mit fester Beispielliste für Demo-Modus und Tests, ohne Netz (F-52 AK8, BUG-10 AK5).
import type { GeoPoint } from '@/lib/events/event-model';
import type { PlaceQuery, PlaceSearch } from './place-search';

type DemoPlace = { postalCode: string; name: string; point: GeoPoint };

// Mittelpunkte der PLZ-Gebiete laut OpenStreetMap (Nominatim, 09.12.2026), gerundet. Je Ort steht die zentrale PLZ zuerst.
const demoPlaces: DemoPlace[] = [
  { postalCode: '24937', name: 'Flensburg', point: { latitude: 54.7844, longitude: 9.4302 } },
  { postalCode: '24939', name: 'Flensburg', point: { latitude: 54.8034, longitude: 9.4187 } },
  { postalCode: '24941', name: 'Flensburg', point: { latitude: 54.769, longitude: 9.4064 } },
  { postalCode: '24943', name: 'Flensburg', point: { latitude: 54.7858, longitude: 9.473 } },
  { postalCode: '24944', name: 'Flensburg', point: { latitude: 54.8113, longitude: 9.478 } },
  { postalCode: '24955', name: 'Harrislee', point: { latitude: 54.8047, longitude: 9.3915 } },
  { postalCode: '24960', name: 'Glücksburg', point: { latitude: 54.8486, longitude: 9.5685 } },
  { postalCode: '24983', name: 'Handewitt', point: { latitude: 54.7675, longitude: 9.3257 } },
  { postalCode: '24103', name: 'Kiel', point: { latitude: 54.3233, longitude: 10.1228 } },
];

function matches(place: DemoPlace, query: PlaceQuery): boolean {
  const postalCode = query.postalCode.trim();
  const city = query.city.trim().toLowerCase();
  if (postalCode === '' && city === '') return false;
  return (postalCode === '' || postalCode === place.postalCode) && (city === '' || city === place.name.toLowerCase());
}

/**
 * Erzeugt die Demo-Suche: alle Flensburger PLZ, Harrislee, Glücksburg, Handewitt und „24103 Kiel“.
 * Groß-/Kleinschreibung und Rand-Leerzeichen sind egal.
 * Eingaben: keine. Rückgabe: `PlaceSearch`; `findPlace` liefert Punkt, PLZ und Stadt, `null` für alles außerhalb der Liste. Fehler: keine.
 * Feature: F-52 AK8, BUG-09, BUG-10 AK5
 */
export function createDemoPlaceSearch(): PlaceSearch {
  return {
    findPlace: async (query) => {
      const place = demoPlaces.find((candidate) => matches(candidate, query));
      return place ? { ...place.point, postalCode: place.postalCode, city: place.name } : null;
    },
  };
}
