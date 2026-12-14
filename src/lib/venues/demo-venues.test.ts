import { describe, expect, it } from 'vitest';
import { demoPeople } from '../events/demo-people';
import { createDemoVenues, demoOperatorIds } from './demo-venues';

describe('F-72: Demo-Konto Hallenbetreiber (Unit)', () => {
  it('F-72 AK1: Demo-Personen enthalten hallenbetreiber, die bisherigen sieben bleiben', () => {
    expect(demoPeople.hallenbetreiber).toBe('Hallenbetreiber');
    expect(Object.keys(demoPeople)).toEqual(expect.arrayContaining(['lea', 'tom', 'alex', 'kim', 'sam', 'nora', 'emi']));
    expect(Object.keys(demoPeople)).toHaveLength(8);
  });

  it('F-72 AK2: Demo-Betreiberkennungen enthalten nora und hallenbetreiber', () => {
    expect([...demoOperatorIds]).toEqual(['nora', 'hallenbetreiber']);
  });

  it('F-72 AK3: genau eine neue Halle gehört hallenbetreiber, Noras Hallen bleiben', () => {
    const venues = createDemoVenues();
    const own = venues.filter((venue) => venue.operatorId === 'hallenbetreiber');
    expect(own.map((venue) => venue.name)).toEqual(['Sporthalle Hallenbetreiber (Testdaten)']);
    expect(venues.filter((venue) => venue.operatorId === 'nora').map((venue) => venue.name)).toEqual([
      'Halle Demo (Testdaten)',
      'Sporthalle Nord (Testdaten)',
    ]);
  });
});
