import { describe, expect, it } from 'vitest';
import { toggleVenueRow } from './venue-list-expansion';

// Kennungen der Testhallen aus demo-venues.ts.
const nord = 'demo-halle-nord';
const demo = 'demo-halle';

describe('F-37 AK2c: Klappzustand der Hallen-Liste (höchstens eine Zeile offen)', () => {
  it('F-37 AK2a: klappt die angeklickte Zeile auf, wenn keine offen ist', () => {
    expect(toggleVenueRow(null, nord)).toBe(nord);
  });

  it('F-37 AK2b: klappt dieselbe Zeile beim erneuten Klick zu', () => {
    expect(toggleVenueRow(nord, nord)).toBeNull();
  });

  it('F-37 AK2c: klappt die offene Zeile zu, wenn eine andere angeklickt wird (die andere bleibt zu)', () => {
    expect(toggleVenueRow(nord, demo)).toBeNull();
  });

  it('F-37 AK2c: klappt die andere Zeile beim nächsten Klick auf, Reihenfolge Nord, Demo, Demo', () => {
    const afterFirst = toggleVenueRow(null, nord);
    const afterSecond = toggleVenueRow(afterFirst, demo);
    const afterThird = toggleVenueRow(afterSecond, demo);
    expect([afterFirst, afterSecond, afterThird]).toEqual([nord, null, demo]);
  });

  it('F-37 AK2c: behandelt Kennungen unterscheidbar nach Groß- und Kleinschreibung', () => {
    expect(toggleVenueRow('Demo-Halle', 'demo-halle')).toBeNull();
    expect(toggleVenueRow(null, 'demo-halle')).toBe('demo-halle');
  });
});
