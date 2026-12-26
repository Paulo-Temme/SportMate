// Unit-Tests der Ortssuche: Eingabeprüfung (AK4) und Drossel mit Zwischenspeicher (AK7), alles ohne Netz und ohne echte Wartezeit (F-52).
import { describe, expect, it, vi } from 'vitest';
import { createThrottledPlaceSearch, describePlaceAddress, PlaceSearchUnavailable, validatePlaceQuery, type PlaceQuery, type PlaceSearch } from './place-search';

const message = 'Bitte PLZ (5 Ziffern) oder Ort angeben.';
const kiel: PlaceQuery = { postalCode: '24103', city: 'Kiel', street: '' };
const flensburg: PlaceQuery = { postalCode: '24937', city: 'Flensburg', street: '' };

describe('validatePlaceQuery', () => {
  it('F-52 AK4: PLZ und Ort leer ergibt die Meldung', () => {
    expect(validatePlaceQuery({ postalCode: '', city: '', street: '' })).toBe(message);
  });

  it('F-52 AK4: nur Leerzeichen in PLZ und Ort zählt als leer', () => {
    expect(validatePlaceQuery({ postalCode: '   ', city: '  ', street: 'Holstenstraße 1' })).toBe(message);
  });

  it.each(['2410', '24a03', '241033', '24 103', '2410x'])('F-52 AK4: PLZ "%s" ohne 5 Ziffern ergibt die Meldung', (postalCode) => {
    expect(validatePlaceQuery({ postalCode, city: 'Kiel', street: '' })).toBe(message);
  });

  it('F-52 AK4: eine falsche PLZ ohne Ort ergibt die Meldung', () => {
    expect(validatePlaceQuery({ postalCode: '2410', city: '', street: '' })).toBe(message);
  });

  it('F-52 AK4: nur Ort "Kiel" ist gültig', () => {
    expect(validatePlaceQuery({ postalCode: '', city: 'Kiel', street: '' })).toBeNull();
  });

  it('F-52 AK4: nur PLZ "24103" ist gültig', () => {
    expect(validatePlaceQuery({ postalCode: '24103', city: '', street: '' })).toBeNull();
  });

  it('F-52 AK4: Rand-Leerzeichen zählen nicht, " 24103 " und " Kiel " sind gültig', () => {
    expect(validatePlaceQuery({ postalCode: ' 24103 ', city: ' Kiel ', street: '' })).toBeNull();
    expect(validatePlaceQuery({ postalCode: ' 24103 ', city: '', street: '' })).toBeNull();
  });

  it('F-52 AK4: PLZ und Ort zusammen mit Straße sind gültig', () => {
    expect(validatePlaceQuery({ postalCode: '24103', city: 'Kiel', street: 'Holstenstraße 1' })).toBeNull();
  });
});

type Recorder = { inner: PlaceSearch; findPlace: ReturnType<typeof vi.fn>; startedAt: number[] };

/** Gesteuerte Uhr: `wait` stellt die Zeit vor, sonst läuft nichts. Zeit startet bei 10 000 ms. */
function createClock() {
  let time = 10_000;
  const waits: number[] = [];
  return {
    now: () => time,
    wait: async (ms: number) => {
      waits.push(ms);
      time += ms;
    },
    advance: (ms: number) => {
      time += ms;
    },
    waits,
  };
}

function createRecorder(clock: { now: () => number }, result: Awaited<ReturnType<PlaceSearch['findPlace']>> = { latitude: 54.32, longitude: 10.13 }): Recorder {
  const startedAt: number[] = [];
  const findPlace = vi.fn(async () => {
    startedAt.push(clock.now());
    return result;
  });
  return { inner: { findPlace }, findPlace, startedAt };
}

describe('createThrottledPlaceSearch', () => {
  it('F-52 AK7: die erste Anfrage geht sofort hinaus, ohne zu warten', async () => {
    const clock = createClock();
    const recorder = createRecorder(clock);
    const search = createThrottledPlaceSearch(recorder.inner, { now: clock.now, wait: clock.wait });
    expect(await search.findPlace(kiel)).toEqual({ latitude: 54.32, longitude: 10.13 });
    expect(recorder.startedAt).toEqual([10_000]);
    expect(clock.waits).toEqual([]);
  });

  it('F-52 AK7: eine zweite, andere Anfrage direkt danach beginnt frühestens 1000 ms nach der ersten', async () => {
    const clock = createClock();
    const recorder = createRecorder(clock);
    const search = createThrottledPlaceSearch(recorder.inner, { now: clock.now, wait: clock.wait });
    await search.findPlace(kiel);
    await search.findPlace(flensburg);
    expect(recorder.findPlace).toHaveBeenCalledTimes(2);
    expect(recorder.startedAt[1] - recorder.startedAt[0]).toBeGreaterThanOrEqual(1000);
  });

  it('F-52 AK7: nach 400 ms Pause wartet die zweite Anfrage nur noch die restlichen 600 ms', async () => {
    const clock = createClock();
    const recorder = createRecorder(clock);
    const search = createThrottledPlaceSearch(recorder.inner, { now: clock.now, wait: clock.wait });
    await search.findPlace(kiel);
    clock.advance(400);
    await search.findPlace(flensburg);
    expect(clock.waits).toEqual([600]);
    expect(recorder.startedAt[1] - recorder.startedAt[0]).toBe(1000);
  });

  it('F-52 AK7: nach mehr als 1000 ms Pause wird nicht gewartet', async () => {
    const clock = createClock();
    const recorder = createRecorder(clock);
    const search = createThrottledPlaceSearch(recorder.inner, { now: clock.now, wait: clock.wait });
    await search.findPlace(kiel);
    clock.advance(1500);
    await search.findPlace(flensburg);
    expect(clock.waits).toEqual([]);
  });

  it('F-52 AK7: der Mindestabstand ist einstellbar (minIntervalMs 2500)', async () => {
    const clock = createClock();
    const recorder = createRecorder(clock);
    const search = createThrottledPlaceSearch(recorder.inner, { now: clock.now, wait: clock.wait, minIntervalMs: 2500 });
    await search.findPlace(kiel);
    await search.findPlace(flensburg);
    expect(recorder.startedAt[1] - recorder.startedAt[0]).toBeGreaterThanOrEqual(2500);
  });

  it('F-52 AK7: gleichzeitig gestartete Anfragen beginnen ebenfalls im Abstand von mindestens 1000 ms', async () => {
    const clock = createClock();
    const recorder = createRecorder(clock);
    const search = createThrottledPlaceSearch(recorder.inner, { now: clock.now, wait: clock.wait });
    await Promise.all([search.findPlace(kiel), search.findPlace(flensburg), search.findPlace({ postalCode: '', city: 'Lübeck', street: '' })]);
    expect(recorder.startedAt).toHaveLength(3);
    expect(recorder.startedAt[1] - recorder.startedAt[0]).toBeGreaterThanOrEqual(1000);
    expect(recorder.startedAt[2] - recorder.startedAt[1]).toBeGreaterThanOrEqual(1000);
  });

  it('F-52 AK7: dieselbe Anfrage zweimal ruft die innere Suche nur einmal auf und liefert dasselbe Ergebnis', async () => {
    const clock = createClock();
    const recorder = createRecorder(clock);
    const search = createThrottledPlaceSearch(recorder.inner, { now: clock.now, wait: clock.wait });
    const first = await search.findPlace(kiel);
    const second = await search.findPlace({ ...kiel });
    expect(recorder.findPlace).toHaveBeenCalledTimes(1);
    expect(second).toEqual(first);
    expect(clock.waits).toEqual([]);
  });

  it('F-52 AK7: "nicht gefunden" (null) wird wie ein Treffer zwischengespeichert, die innere Suche läuft nur einmal', async () => {
    const clock = createClock();
    const recorder = createRecorder(clock, null);
    const search = createThrottledPlaceSearch(recorder.inner, { now: clock.now, wait: clock.wait });
    const nowhere: PlaceQuery = { postalCode: '99999', city: 'Nirgendwo', street: '' };
    expect(await search.findPlace(nowhere)).toBeNull();
    expect(await search.findPlace({ ...nowhere })).toBeNull();
    expect(recorder.findPlace).toHaveBeenCalledTimes(1);
  });

  it('F-52 AK7: gleiche Anfrage nach Entfernen der Rand-Leerzeichen kommt aus dem Zwischenspeicher', async () => {
    const clock = createClock();
    const recorder = createRecorder(clock);
    const search = createThrottledPlaceSearch(recorder.inner, { now: clock.now, wait: clock.wait });
    await search.findPlace(kiel);
    await search.findPlace({ postalCode: ' 24103 ', city: '  Kiel', street: ' ' });
    expect(recorder.findPlace).toHaveBeenCalledTimes(1);
  });

  it('F-52 AK7: eine andere Straße ist eine andere Anfrage', async () => {
    const clock = createClock();
    const recorder = createRecorder(clock);
    const search = createThrottledPlaceSearch(recorder.inner, { now: clock.now, wait: clock.wait });
    await search.findPlace(kiel);
    await search.findPlace({ ...kiel, street: 'Holstenstraße 1' });
    expect(recorder.findPlace).toHaveBeenCalledTimes(2);
  });

  it('F-52 AK7: an die innere Suche gehen die Werte ohne Rand-Leerzeichen', async () => {
    const clock = createClock();
    const recorder = createRecorder(clock);
    const search = createThrottledPlaceSearch(recorder.inner, { now: clock.now, wait: clock.wait });
    await search.findPlace({ postalCode: ' 24103 ', city: ' Kiel ', street: ' Holstenstraße 1 ' });
    expect(recorder.findPlace).toHaveBeenCalledWith({ postalCode: '24103', city: 'Kiel', street: 'Holstenstraße 1' });
  });

  it('F-52 AK7: ein Fehler der inneren Suche wird weitergegeben und nicht zwischengespeichert', async () => {
    const clock = createClock();
    const findPlace = vi
      .fn<PlaceSearch['findPlace']>()
      .mockRejectedValueOnce(new PlaceSearchUnavailable())
      .mockResolvedValueOnce({ latitude: 54.32, longitude: 10.13 });
    const search = createThrottledPlaceSearch({ findPlace }, { now: clock.now, wait: clock.wait });
    await expect(search.findPlace(kiel)).rejects.toBeInstanceOf(PlaceSearchUnavailable);
    expect(await search.findPlace(kiel)).toEqual({ latitude: 54.32, longitude: 10.13 });
    expect(findPlace).toHaveBeenCalledTimes(2);
  });
});

describe('describePlaceAddress', () => {
  it('BUG-10 AK2: eine gültige getippte PLZ wird nicht durch die PLZ des Dienstes ersetzt', () => {
    expect(describePlaceAddress({ latitude: 54.78, longitude: 9.43, postalCode: '24891', city: 'Flensburg' }, flensburg)).toBe('24937 Flensburg');
  });

  it('BUG-10 AK1: ohne PLZ im Treffer gilt die getippte PLZ', () => {
    expect(describePlaceAddress({ latitude: 54.78, longitude: 9.47, city: 'Flensburg' }, { postalCode: '24943', city: 'Flensburg', street: '' })).toBe('24943 Flensburg');
  });

  it('BUG-10: ohne getippte PLZ gilt die PLZ des Dienstes, die Stadt des Dienstes geht vor', () => {
    expect(describePlaceAddress({ latitude: 54.32, longitude: 10.13, postalCode: '24103', city: 'Kiel' }, { postalCode: '', city: 'kiel', street: '' })).toBe('24103 Kiel');
  });

  it('BUG-10: eine ungültige getippte PLZ zählt nicht, die PLZ des Dienstes gilt', () => {
    expect(describePlaceAddress({ latitude: 54.32, longitude: 10.13, postalCode: '24103', city: 'Kiel' }, { postalCode: '241', city: 'Kiel', street: '' })).toBe('24103 Kiel');
  });
});
