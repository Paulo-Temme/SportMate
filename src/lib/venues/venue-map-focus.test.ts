// Unit-Tests: Die aufgeklappte Halle steht auf der Karte im Fokus; ohne offene Halle keiner (F-62 AK1, AK4).
import { describe, expect, it } from 'vitest';
import type { Venue } from './venue-model';
import { findOpenVenue } from './venue-map-focus';

const nord = { id: 'nord', name: 'Halle Nord', latitude: 54.8, longitude: 9.4 } as Venue;
const sued = { id: 'sued', name: 'Halle Süd', latitude: 54.7, longitude: 9.5 } as Venue;

describe('findOpenVenue', () => {
  it('F-62 AK1: liefert die geöffnete Halle mit ihrem Standort', () => {
    expect(findOpenVenue([nord, sued], 'sued')).toBe(sued);
  });

  it('F-62 AK4: geschlossene Details oder unbekannte Halle ergeben keinen Fokus', () => {
    expect(findOpenVenue([nord, sued], null)).toBeNull();
    expect(findOpenVenue([nord, sued], 'gibt-es-nicht')).toBeNull();
    expect(findOpenVenue([], 'nord')).toBeNull();
  });
});
