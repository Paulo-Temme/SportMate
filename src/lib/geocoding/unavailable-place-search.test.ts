// Unit-Test der abgeschalteten Ortssuche (F-52 AK9).
import { describe, expect, it } from 'vitest';
import { PlaceSearchUnavailable } from './place-search';
import { createUnavailablePlaceSearch } from './unavailable-place-search';

describe('createUnavailablePlaceSearch', () => {
  it('F-52 AK9: wirft immer PlaceSearchUnavailable mit der Meldung aus der Spec', async () => {
    const search = createUnavailablePlaceSearch();
    const query = { postalCode: '24103', city: 'Kiel', street: '' };
    await expect(search.findPlace(query)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
    await expect(search.findPlace(query)).rejects.toThrow('Suche gerade nicht möglich – verschiebe die Karte selbst.');
  });
});
