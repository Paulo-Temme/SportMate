// Suchreihenfolge der Ortssuche: genaue Anfrage, dann PLZ allein, dann Ort allein (BUG-10).
import type { FoundPlace, PlaceQuery, PlaceSearch } from './place-search';

/**
 * Legt die Reihenfolge der Anfragen fest. Mit Straße zuerst die genaue Anfrage; danach die PLZ allein, weil Nominatim
 * bei PLZ und Ort die PLZ übergeht und die Stadtmitte liefert; zuletzt der Ort allein. Gleiche Anfragen entfallen.
 */
function planQueries(query: PlaceQuery): PlaceQuery[] {
  const postalCode = query.postalCode.trim();
  const city = query.city.trim();
  const street = query.street.trim();
  const planned: PlaceQuery[] = [];
  if (street !== '' || postalCode === '' || city === '') planned.push(query);
  if (postalCode !== '') planned.push({ postalCode, city: '', street: '' });
  if (city !== '') planned.push({ postalCode: '', city, street: '' });
  const seen = new Set<string>();
  return planned.filter((candidate) => {
    const key = JSON.stringify([candidate.postalCode.trim(), candidate.city.trim(), candidate.street.trim()]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Umhüllt eine Suche so, dass eine getippte PLZ Vorrang vor dem Ort hat: mit Straße erst die genaue Anfrage,
 * dann die PLZ allein, dann der Ort allein. Der erste Treffer gilt; die Anfragen laufen nacheinander.
 * Eingaben: innere Suche (z. B. gedrosselte Nominatim-Suche). Rückgabe: Suche.
 * Fehler: gibt Fehler der inneren Suche sofort weiter (keine weiteren Anfragen).
 * Feature: BUG-10 AK1, AK3, AK4
 */
export function createPostalCodeFirstPlaceSearch(inner: PlaceSearch): PlaceSearch {
  return {
    async findPlace(query) {
      for (const candidate of planQueries(query)) {
        const place: FoundPlace | null = await inner.findPlace(candidate);
        if (place) return place;
      }
      return null;
    },
  };
}
