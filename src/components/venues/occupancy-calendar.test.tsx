// @vitest-environment jsdom
// Komponententest des Belegungsrasters: Halle ohne Öffnungszeiten zeigt den Hinweistext statt der Tabelle (F-49 AK8/AK9, REV-08).
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VenueRepository } from '@/lib/data/venue-repository';
import { weekdays, type Venue } from '@/lib/venues/venue-model';
import { OccupancyCalendar } from './occupancy-calendar';

const venues: Pick<VenueRepository, 'listOccupancy'> = { listOccupancy: () => Promise.resolve([]) };

// Nur der Datenzugriff wird ersetzt: `useVenueQuery` liest `venues`, `dataVersion` und `user` aus den App-Diensten.
vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({ venues, dataVersion: 0, user: null }),
}));

afterEach(cleanup);

function buildVenue(openingHours: Venue['openingHours']): Venue {
  return {
    id: 'halle-ohne-zeiten',
    operatorId: '',
    operatorName: 'Nora',
    isDemo: true,
    isViewerOperator: false,
    name: 'Halle ohne Zeiten (Testdaten)',
    address: 'Teststraße 1, 10115 Berlin',
    latitude: 52.5,
    longitude: 13.4,
    sports: ['Volleyball'],
    equipment: [],
    capacity: 12,
    pricePerHourCents: 0,
    cancellationTerms: '',
    houseRules: '',
    openingHours,
  };
}

describe('OccupancyCalendar', () => {
  it('F-49 AK9: eine Halle ohne Öffnungszeiten zeigt "Keine Öffnungszeiten in diesen 7 Tagen" und keine Tabelle', async () => {
    render(<OccupancyCalendar venue={buildVenue([])} />);
    expect(await screen.findByText('Keine Öffnungszeiten in diesen 7 Tagen')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('F-49 AK9: eine Halle mit Öffnungszeiten zeigt die Tabelle mit 7 Tageszeilen und nicht den Hinweistext', async () => {
    render(<OccupancyCalendar venue={buildVenue(weekdays.map((weekday) => ({ weekday, opensAt: '16:00', closesAt: '22:00' })))} />);
    expect(await screen.findByRole('table')).toBeTruthy();
    expect(screen.getAllByRole('rowheader')).toHaveLength(7);
    expect(screen.queryByText('Keine Öffnungszeiten in diesen 7 Tagen')).toBeNull();
  });
});
