// @vitest-environment jsdom
// Komponententest der Hallenseite: Abschnitt „Auf einen Blick“ mit Listen und Reihenfolge der Abschnitte (F-39 AK7);
// Bildergalerie statt Standortkarte in der Seitenspalte (F-61 AK3, AK4).
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { weekdays, type Venue } from '@/lib/venues/venue-model';
import { VenueDetailView } from './venue-detail-view';

let currentVenue: Venue;

// Nur der Datenzugriff wird ersetzt; die Hallenseite selbst läuft echt.
vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    venues: { getVenue: () => Promise.resolve(currentVenue), listOccupancy: () => Promise.resolve([]) },
    venueImages: { listImages: () => Promise.resolve([]) },
    dataVersion: 0,
    authReady: true,
    user: null,
    notifyDataChanged: () => {},
  }),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: () => {} }), useParams: () => ({ id: 'x' }) }));

afterEach(cleanup);

function buildVenue(overrides: Partial<Venue>): Venue {
  return {
    id: 'halle-demo',
    operatorId: '',
    operatorName: 'Nora',
    isDemo: true,
    isViewerOperator: false,
    name: 'Halle Demo (Testdaten)',
    address: 'Teststraße 1, 10115 Berlin',
    latitude: 52.5,
    longitude: 13.4,
    sports: ['Volleyball'],
    equipment: [],
    capacity: 12,
    pricePerHourCents: 2500,
    cancellationTerms: 'Kostenlos bis 24 Stunden vorher.',
    houseRules: '',
    openingHours: weekdays.map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '22:00' })),
    ...overrides,
  };
}

const demoVenue = buildVenue({
  equipment: ['Volleyballnetz', 'Badmintonfelder', 'Basketballkörbe', 'Umkleiden', 'Duschen'],
  houseRules: 'Nur Hallenschuhe mit heller Sohle. Halle nach der Nutzung besenrein verlassen. (Testdaten)',
});

function itemsOf(listName: string): string[] {
  return within(screen.getByRole('list', { name: listName }))
    .getAllByRole('listitem')
    .map((item) => item.textContent ?? '');
}

describe('VenueDetailView', () => {
  it('F-39 AK7: „Auf einen Blick“ (h2) enthält „Ausstattung“ (h3) mit fünf Punkten und „Hallenregeln“ (h3) mit zwei Punkten', async () => {
    currentVenue = demoVenue;
    render(<VenueDetailView venueId="halle-demo" />);
    expect(await screen.findByRole('heading', { level: 2, name: 'Auf einen Blick' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Ausstattung' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Hallenregeln' })).toBeTruthy();
    expect(itemsOf('Ausstattung')).toEqual(['Volleyballnetz', 'Badmintonfelder', 'Basketballkörbe', 'Umkleiden', 'Duschen']);
    expect(itemsOf('Hallenregeln')).toEqual(['Nur Hallenschuhe mit heller Sohle.', 'Halle nach der Nutzung besenrein verlassen. (Testdaten)']);
  });

  it('F-39 AK7: Reihenfolge der Abschnitte ist Kopf, „Auf einen Blick“, „Belegung“, „Halle anfragen“', async () => {
    currentVenue = demoVenue;
    render(<VenueDetailView venueId="halle-demo" />);
    await screen.findByRole('heading', { level: 2, name: 'Auf einen Blick' });
    const headings = screen.getAllByRole('heading').map((heading) => `${heading.tagName.toLowerCase()} ${heading.textContent}`);
    const wanted = ['h1 Halle Demo (Testdaten)', 'h2 Auf einen Blick', 'h2 Belegung', 'h2 Halle anfragen'];
    expect(headings.filter((heading) => wanted.includes(heading))).toEqual(wanted);
  });

  it('F-39 AK7: ohne Ausstattung und ohne Regeln steht in beiden Listen „Keine Angabe“', async () => {
    currentVenue = buildVenue({ equipment: [], houseRules: '' });
    render(<VenueDetailView venueId="halle-leer" />);
    await screen.findByRole('heading', { level: 2, name: 'Auf einen Blick' });
    const overview = screen.getByRole('heading', { level: 2, name: 'Auf einen Blick' }).closest('section');
    expect(overview).not.toBeNull();
    expect(within(overview as HTMLElement).getAllByText('Keine Angabe')).toHaveLength(2);
  });

  it('F-61 AK3: rechts steht die Bildergalerie statt der Standortkarte „Lage der Halle“', async () => {
    currentVenue = demoVenue;
    render(<VenueDetailView venueId="halle-demo" />);
    const gallery = await screen.findByRole('complementary', { name: 'Bilder der Halle' });
    expect(screen.queryByRole('complementary', { name: 'Lage der Halle' })).toBeNull();
    expect(await within(gallery).findByText('Noch keine Bilder')).toBeTruthy();
  });
});
