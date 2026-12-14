// Unit-Tests der Suchreihenfolge „erst PLZ, dann Ort“ (BUG-10), ohne Netz.
import { describe, expect, it, vi } from 'vitest';
import { createPostalCodeFirstPlaceSearch } from './postal-code-first-place-search';
import { PlaceSearchUnavailable, type FoundPlace, type PlaceQuery, type PlaceSearch } from './place-search';

const tarup: FoundPlace = { latitude: 54.7858, longitude: 9.473, postalCode: '24943', city: 'Flensburg' };
const cityCentre: FoundPlace = { latitude: 54.7833, longitude: 9.4333, postalCode: '24891', city: 'Flensburg' };

function innerReturning(...results: Array<FoundPlace | null>) {
  const findPlace = vi.fn<(query: PlaceQuery) => Promise<FoundPlace | null>>();
  results.forEach((result) => findPlace.mockResolvedValueOnce(result));
  findPlace.mockResolvedValue(null);
  const inner: PlaceSearch = { findPlace };
  return { inner, findPlace };
}

describe('createPostalCodeFirstPlaceSearch', () => {
  it('BUG-10 AK1: PLZ und Ort ohne Straße suchen zuerst nur nach der PLZ', async () => {
    const { inner, findPlace } = innerReturning(tarup);
    const place = await createPostalCodeFirstPlaceSearch(inner).findPlace({ postalCode: '24943', city: 'Flensburg', street: '' });
    expect(place).toEqual(tarup);
    expect(findPlace).toHaveBeenCalledTimes(1);
    expect(findPlace).toHaveBeenCalledWith({ postalCode: '24943', city: '', street: '' });
  });

  it('BUG-10 AK4: findet die PLZ-Suche nichts, wird mit dem Ort allein gesucht', async () => {
    const { inner, findPlace } = innerReturning(null, cityCentre);
    const place = await createPostalCodeFirstPlaceSearch(inner).findPlace({ postalCode: '24999', city: 'Flensburg', street: '' });
    expect(place).toEqual(cityCentre);
    expect(findPlace).toHaveBeenNthCalledWith(2, { postalCode: '', city: 'Flensburg', street: '' });
  });

  it('BUG-10 AK3: mit Straße wird zuerst genau mit PLZ, Ort und Straße gesucht', async () => {
    const holm: FoundPlace = { latitude: 54.7843, longitude: 9.4354, postalCode: '24937', city: 'Flensburg' };
    const { inner, findPlace } = innerReturning(holm);
    const query = { postalCode: '24937', city: 'Flensburg', street: 'Holm' };
    expect(await createPostalCodeFirstPlaceSearch(inner).findPlace(query)).toEqual(holm);
    expect(findPlace).toHaveBeenCalledWith(query);
  });

  it('BUG-10 AK3/AK4: mit Straße ohne Treffer folgen PLZ allein, dann Ort allein', async () => {
    const { inner, findPlace } = innerReturning(null, null, cityCentre);
    await createPostalCodeFirstPlaceSearch(inner).findPlace({ postalCode: '24937', city: 'Flensburg', street: 'Gibtsnicht 1' });
    expect(findPlace.mock.calls.map(([query]) => query)).toEqual([
      { postalCode: '24937', city: 'Flensburg', street: 'Gibtsnicht 1' },
      { postalCode: '24937', city: '', street: '' },
      { postalCode: '', city: 'Flensburg', street: '' },
    ]);
  });

  it('BUG-10: nur der Ort ergibt genau eine Suche mit der unveränderten Anfrage', async () => {
    const { inner, findPlace } = innerReturning(cityCentre);
    await createPostalCodeFirstPlaceSearch(inner).findPlace({ postalCode: '', city: 'Kiel', street: '' });
    expect(findPlace).toHaveBeenCalledTimes(1);
    expect(findPlace).toHaveBeenCalledWith({ postalCode: '', city: 'Kiel', street: '' });
  });

  it('BUG-10: ohne jeden Treffer ergibt die Suche null', async () => {
    const { inner } = innerReturning();
    expect(await createPostalCodeFirstPlaceSearch(inner).findPlace({ postalCode: '99999', city: 'Nirgendwo', street: '' })).toBeNull();
  });

  it('BUG-10: ein Fehler des Dienstes wird weitergegeben und bricht die Reihe ab', async () => {
    const findPlace = vi.fn().mockRejectedValue(new PlaceSearchUnavailable());
    const search = createPostalCodeFirstPlaceSearch({ findPlace });
    await expect(search.findPlace({ postalCode: '24943', city: 'Flensburg', street: '' })).rejects.toBeInstanceOf(PlaceSearchUnavailable);
    expect(findPlace).toHaveBeenCalledTimes(1);
  });
});
