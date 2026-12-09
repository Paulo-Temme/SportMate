// Unit-Tests der Demo-Ortssuche mit fester Beispielliste, ohne Netz (F-52 AK8).
import { describe, expect, it } from 'vitest';
import { createDemoPlaceSearch } from './demo-place-search';

describe('createDemoPlaceSearch', () => {
  it('F-52 AK8: "24937" und "Flensburg" liefern den Punkt von Flensburg', async () => {
    const point = await createDemoPlaceSearch().findPlace({ postalCode: '24937', city: 'Flensburg', street: '' });
    expect(point?.latitude).toBeCloseTo(54.78, 1);
    expect(point?.longitude).toBeCloseTo(9.43, 1);
  });

  it('F-52 AK8: "24103" und "Kiel" liefern den Punkt von Kiel', async () => {
    const point = await createDemoPlaceSearch().findPlace({ postalCode: '24103', city: 'Kiel', street: '' });
    expect(point?.latitude).toBeCloseTo(54.32, 1);
    expect(point?.longitude).toBeCloseTo(10.13, 1);
  });

  it('F-52 AK8: nur der Ort "Kiel" aus der Liste wird gefunden', async () => {
    const point = await createDemoPlaceSearch().findPlace({ postalCode: '', city: 'Kiel', street: '' });
    expect(point?.latitude).toBeCloseTo(54.32, 1);
    expect(point?.longitude).toBeCloseTo(10.13, 1);
  });

  it('F-52 AK8: nur die PLZ "24937" aus der Liste wird gefunden', async () => {
    const point = await createDemoPlaceSearch().findPlace({ postalCode: '24937', city: '', street: '' });
    expect(point?.latitude).toBeCloseTo(54.78, 1);
    expect(point?.longitude).toBeCloseTo(9.43, 1);
  });

  it('F-52 AK8: eine Straße ändert das Ergebnis nicht', async () => {
    const point = await createDemoPlaceSearch().findPlace({ postalCode: '24103', city: 'Kiel', street: 'Holstenstraße 1' });
    expect(point?.latitude).toBeCloseTo(54.32, 1);
  });

  it('F-52 AK5/AK8: eine unbekannte Eingabe ergibt null', async () => {
    expect(await createDemoPlaceSearch().findPlace({ postalCode: '99999', city: 'Nirgendwo', street: '' })).toBeNull();
  });

  it('F-52 AK5/AK8: unbekannter Ort allein und unbekannte PLZ allein ergeben null', async () => {
    const search = createDemoPlaceSearch();
    expect(await search.findPlace({ postalCode: '', city: 'Nirgendwo', street: '' })).toBeNull();
    expect(await search.findPlace({ postalCode: '99999', city: '', street: '' })).toBeNull();
  });

  it('BUG-09: liefert PLZ und Stadt des gefundenen Orts mit, auch wenn nur der Ort getippt wurde', async () => {
    const place = await createDemoPlaceSearch().findPlace({ postalCode: '', city: 'kiel', street: '' });
    expect(place).toMatchObject({ postalCode: '24103', city: 'Kiel' });
  });
});
