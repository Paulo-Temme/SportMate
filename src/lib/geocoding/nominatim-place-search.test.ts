// Unit-Tests der Nominatim-Umsetzung: Anfrage-URL (AK3), Antwort (AK1, AK5), Fehler und Zeitüberschreitung (AK6), alles ohne Netz (F-52).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildNominatimUrl, createNominatimPlaceSearch } from './nominatim-place-search';
import { PlaceSearchUnavailable, type PlaceQuery } from './place-search';

afterEach(() => vi.useRealTimers());

const kiel: PlaceQuery = { postalCode: '24103', city: 'Kiel', street: '' };

describe('buildNominatimUrl', () => {
  it('F-52 AK3 (BUG-09: mit addressdetails): ohne Straße enthält die Anfrage genau die festen Parameter, PLZ und Ort', () => {
    const url = new URL(buildNominatimUrl(kiel));
    expect(url.origin + url.pathname).toBe('https://nominatim.openstreetmap.org/search');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      format: 'json',
      limit: '1',
      countrycodes: 'de',
      'accept-language': 'de',
      addressdetails: '1',
      postalcode: '24103',
      city: 'Kiel',
    });
  });

  it('F-52 AK3: ohne Straße gibt es keinen Parameter "street"', () => {
    expect(new URL(buildNominatimUrl(kiel)).searchParams.has('street')).toBe(false);
  });

  it('F-52 AK3: eine Straße aus Leerzeichen zählt als leer und wird nicht gesendet', () => {
    expect(new URL(buildNominatimUrl({ ...kiel, street: '   ' })).searchParams.has('street')).toBe(false);
  });

  it('F-52 AK3: mit Straße "Holstenstraße 1" enthält die Anfrage die Straße', () => {
    const url = new URL(buildNominatimUrl({ ...kiel, street: 'Holstenstraße 1' }));
    expect(url.searchParams.get('street')).toBe('Holstenstraße 1');
    expect(url.searchParams.get('postalcode')).toBe('24103');
    expect(url.searchParams.get('city')).toBe('Kiel');
  });

  it('F-52 AK3: Sonderzeichen werden kodiert, die Werte kommen unverändert zurück', () => {
    const url = new URL(buildNominatimUrl({ postalCode: '', city: 'Bad Oldesloe & Co', street: 'Straße #1' }));
    expect(url.searchParams.get('city')).toBe('Bad Oldesloe & Co');
    expect(url.searchParams.get('street')).toBe('Straße #1');
  });

  it('F-52 AK3 (SEC-06/REV-07): leere PLZ oder leerer Ort werden nicht gesendet, auch nicht aus Leerzeichen', () => {
    const onlyCity = new URL(buildNominatimUrl({ postalCode: '', city: 'Kiel', street: '' })).searchParams;
    expect(onlyCity.has('postalcode')).toBe(false);
    expect(onlyCity.get('city')).toBe('Kiel');
    const onlyPostalCode = new URL(buildNominatimUrl({ postalCode: '24103', city: '  ', street: '' })).searchParams;
    expect(onlyPostalCode.has('city')).toBe(false);
    expect(onlyPostalCode.get('postalcode')).toBe('24103');
  });

  it('F-52 AK3: eine eigene Basis-URL wird verwendet', () => {
    const url = new URL(buildNominatimUrl(kiel, 'http://localhost:9999/search'));
    expect(url.origin + url.pathname).toBe('http://localhost:9999/search');
    expect(url.searchParams.get('city')).toBe('Kiel');
  });
});

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('createNominatimPlaceSearch', () => {
  it('BUG-09: liest PLZ und Stadt aus address (city, sonst town, sonst village)', async () => {
    const answer = (address: Record<string, string>) => createNominatimPlaceSearch({ fetchImpl: async () => jsonResponse([{ lat: '54.3', lon: '10.1', address }]) });
    expect(await answer({ city: 'Kiel', postcode: '24103' }).findPlace(kiel)).toEqual({ latitude: 54.3, longitude: 10.1, city: 'Kiel', postalCode: '24103' });
    expect(await answer({ town: 'Husum', postcode: '25813' }).findPlace(kiel)).toMatchObject({ city: 'Husum', postalCode: '25813' });
    expect(await answer({ village: 'Glücksburg' }).findPlace(kiel)).toEqual({ latitude: 54.3, longitude: 10.1, city: 'Glücksburg' });
  });

  it('F-52 AK1: ein Treffer wird zum Punkt, lat und lon kommen als Text', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse([{ lat: '54.3213', lon: '10.1349', display_name: 'Kiel' }]));
    const search = createNominatimPlaceSearch({ fetchImpl });
    expect(await search.findPlace(kiel)).toEqual({ latitude: 54.3213, longitude: 10.1349 });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('F-52 AK3: die Anfrage an fetch ist die URL aus buildNominatimUrl', async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => jsonResponse([{ lat: '1', lon: '2' }]));
    await createNominatimPlaceSearch({ fetchImpl }).findPlace({ ...kiel, street: 'Holstenstraße 1' });
    const requested = String(fetchImpl.mock.calls[0][0]);
    expect(requested).toBe(buildNominatimUrl({ ...kiel, street: 'Holstenstraße 1' }));
  });

  it('F-52 AK5: ein leeres Ergebnis ergibt null', async () => {
    const search = createNominatimPlaceSearch({ fetchImpl: async () => jsonResponse([]) });
    expect(await search.findPlace({ postalCode: '99999', city: 'Nirgendwo', street: '' })).toBeNull();
  });

  it('F-52 AK6: ein Netzwerkfehler ergibt PlaceSearchUnavailable', async () => {
    const search = createNominatimPlaceSearch({
      fetchImpl: async () => {
        throw new TypeError('Failed to fetch');
      },
    });
    await expect(search.findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
  });

  it.each([429, 500, 503])('F-52 AK6: HTTP-Status %i ergibt PlaceSearchUnavailable', async (status) => {
    const search = createNominatimPlaceSearch({ fetchImpl: async () => jsonResponse([], status) });
    await expect(search.findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
  });

  it('F-52 AK6: eine Antwort, die kein JSON ist, ergibt PlaceSearchUnavailable', async () => {
    const search = createNominatimPlaceSearch({ fetchImpl: async () => new Response('<html>Wartung</html>', { status: 200 }) });
    await expect(search.findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
  });

  it('F-52 AK6: die Meldung von PlaceSearchUnavailable ist der Text aus der Spec', async () => {
    const search = createNominatimPlaceSearch({
      fetchImpl: async () => {
        throw new TypeError('Failed to fetch');
      },
    });
    await expect(search.findPlace(kiel)).rejects.toThrow('Suche gerade nicht möglich – verschiebe die Karte selbst.');
  });

  it('F-52 AK6: ein fetch, das nie antwortet, ergibt nach timeoutMs PlaceSearchUnavailable', async () => {
    vi.useFakeTimers();
    const search = createNominatimPlaceSearch({ fetchImpl: () => new Promise<Response>(() => {}), timeoutMs: 50 });
    const outcome = expect(search.findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
    await vi.advanceTimersByTimeAsync(50);
    await outcome;
  });

  it('F-52 AK6: ein fetch, das auf das Abbruchsignal reagiert, ergibt nach timeoutMs PlaceSearchUnavailable', async () => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn(
      (_url: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
        }),
    );
    const search = createNominatimPlaceSearch({ fetchImpl, timeoutMs: 50 });
    const outcome = expect(search.findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
    await vi.advanceTimersByTimeAsync(50);
    await outcome;
  });

  it('F-52 AK6: ohne Einstellung gilt eine Zeitüberschreitung von 8000 ms', async () => {
    vi.useFakeTimers();
    let settled = false;
    const search = createNominatimPlaceSearch({ fetchImpl: () => new Promise<Response>(() => {}) });
    const outcome = expect(search.findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
    void outcome.then(() => {
      settled = true;
    });
    await vi.advanceTimersByTimeAsync(7999);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await outcome;
    expect(settled).toBe(true);
  });

  it('F-52 AK6: eine rechtzeitige Antwort wird nicht durch den Zeitgeber verworfen', async () => {
    vi.useFakeTimers();
    const search = createNominatimPlaceSearch({ fetchImpl: async () => jsonResponse([{ lat: '54.3', lon: '10.1' }]), timeoutMs: 50 });
    const result = search.findPlace(kiel);
    await vi.advanceTimersByTimeAsync(100);
    expect(await result).toEqual({ latitude: 54.3, longitude: 10.1 });
  });

  it.each([
    ['lat null', { lat: null, lon: null }],
    ['lat 91', { lat: '91', lon: '10' }],
    ['lat -91', { lat: '-91', lon: '10' }],
    ['lon 181', { lat: '54', lon: '181' }],
    ['lon -181', { lat: '54', lon: '-181' }],
    ['lat true, lon Leerzeichen', { lat: true, lon: ' ' }],
    ['lat leer', { lat: '', lon: '10' }],
    ['lon kein Zahlentext', { lat: '54', lon: 'zehn' }],
    ['lat als Zahl statt Text', { lat: 54.3, lon: '10.1' }],
    ['lon als Zahl statt Text', { lat: '54.3', lon: 10.1 }],
    ['lat fehlt', { lon: '10.1' }],
    ['lat Unendlich', { lat: 'Infinity', lon: '10' }],
  ])('F-52 AK6 (SEC-02/REV-05): ungültige Koordinaten (%s) ergeben PlaceSearchUnavailable', async (_name, entry) => {
    const search = createNominatimPlaceSearch({ fetchImpl: async () => jsonResponse([entry]) });
    await expect(search.findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
  });

  it.each([
    ['90', '180', { latitude: 90, longitude: 180 }],
    ['-90', '-180', { latitude: -90, longitude: -180 }],
    ['0', '0', { latitude: 0, longitude: 0 }],
  ])('F-52 AK1 (SEC-02): die Grenzwerte lat %s, lon %s gelten noch', async (lat, lon, expected) => {
    const search = createNominatimPlaceSearch({ fetchImpl: async () => jsonResponse([{ lat, lon }]) });
    expect(await search.findPlace(kiel)).toEqual(expected);
  });

  it('F-52 AK6 (SEC-03): fetch bekommt credentials "omit" und referrerPolicy "strict-origin-when-cross-origin"', async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => jsonResponse([{ lat: '54.3', lon: '10.1' }]));
    await createNominatimPlaceSearch({ fetchImpl }).findPlace(kiel);
    const init = fetchImpl.mock.calls[0][1];
    expect(init?.credentials).toBe('omit');
    expect(init?.referrerPolicy).toBe('strict-origin-when-cross-origin');
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });
});
