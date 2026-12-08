// Ortssuche mit fester Beispielliste für Demo-Modus und Tests, ohne Netz (F-52 AK8).
import type { PlaceSearch } from './place-search';

/**
 * Erzeugt die Demo-Suche mit mindestens „24937 Flensburg“ und „24103 Kiel“.
 * Eingaben: keine. Rückgabe: `PlaceSearch`; `findPlace` gibt `null` für alles außerhalb der Liste. Fehler: keine.
 * Feature: F-52 AK8
 */
export function createDemoPlaceSearch(): PlaceSearch {
  return {
    findPlace: () => {
      throw new Error('noch nicht umgesetzt');
    },
  };
}
