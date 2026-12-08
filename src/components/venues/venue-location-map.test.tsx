// @vitest-environment jsdom
// Komponententest des Kartenausschnitts: ohne WebGL (jsdom) erscheint die Ersatzfläche mit Nadel und Adresse (F-39 AK9).
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { weekdays, type Venue } from '@/lib/venues/venue-model';
import { VenueLocationMap } from './venue-location-map';

afterEach(cleanup);

const venue: Venue = {
  id: 'demo-halle',
  operatorId: '',
  operatorName: 'Nora',
  isDemo: true,
  isViewerOperator: false,
  name: 'Halle Demo (Testdaten)',
  address: 'Teststraße 1, 24937 Flensburg (Testdaten)',
  latitude: 54.7881,
  longitude: 9.4283,
  sports: ['Volleyball'],
  equipment: [],
  capacity: 30,
  pricePerHourCents: 2500,
  cancellationTerms: '',
  houseRules: '',
  openingHours: weekdays.map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '22:00' })),
};

describe('VenueLocationMap', () => {
  it('F-39 AK9: zeigt „Lage der Halle“ als Bereich mit genau einer Nadel, der Adresse und der Ersatzfläche „Karte offline“', () => {
    render(<VenueLocationMap venue={venue} />);
    const area = screen.getByRole('complementary', { name: 'Lage der Halle' });
    const pins = within(area).getAllByTestId('map-venue');
    expect(pins).toHaveLength(1);
    expect(pins[0].getAttribute('data-venue-id')).toBe('demo-halle');
    expect(within(area).getByLabelText('Halle Halle Demo (Testdaten)')).toBeTruthy();
    expect(within(area).getByText('Teststraße 1, 24937 Flensburg (Testdaten)')).toBeTruthy();
    expect(within(area).getByText('Karte offline')).toBeTruthy();
  });

  it('F-39 AK9 (REV-02, Q1): die Kartenquelle steht als Text „Karte: © OpenFreeMap, © OpenStreetMap“ im Bereich, auch in der Ersatzfläche', () => {
    render(<VenueLocationMap venue={venue} />);
    const area = screen.getByRole('complementary', { name: 'Lage der Halle' });
    expect(within(area).getByText('Karte: © OpenFreeMap, © OpenStreetMap')).toBeTruthy();
  });
});
