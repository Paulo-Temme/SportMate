// @vitest-environment jsdom
// Komponententest Fenster über der Halle auf der Karte: Titelbild zuerst, Blättern, ohne Bilder Name und Hinweis (F-62 AK2, AK3).
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { VenueImage } from '@/lib/venues/venue-images';
import type { Venue } from '@/lib/venues/venue-model';
import { VenueMapPopup } from './venue-map-popup';

let images: VenueImage[] = [];

vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    venueImages: { listImages: () => Promise.resolve(images) },
    dataVersion: 0,
    user: null,
  }),
}));

beforeEach(() => {
  images = [];
});
afterEach(cleanup);

const venue = { id: 'halle-nord', name: 'Halle Nord (Testdaten)' } as Venue;

describe('VenueMapPopup', () => {
  it('F-62 AK2: zeigt Namen und Titelbild; man kann durch die Bilder blättern', async () => {
    images = [
      { id: 'titel', venueId: 'halle-nord', url: 'blob:titel', position: 1, isCover: true },
      { id: 'zwei', venueId: 'halle-nord', url: 'blob:zwei', position: 0, isCover: false },
    ];
    render(<VenueMapPopup venue={venue} />);
    expect(screen.getByRole('heading', { name: 'Halle Nord (Testdaten)' })).toBeTruthy();
    const first = await screen.findByRole('img', { name: 'Halle Nord (Testdaten), Bild 1' });
    expect(first.getAttribute('src')).toBe('blob:titel');
    expect(screen.getByTestId('gallery-counter').textContent).toBe('1 / 2');
    fireEvent.click(screen.getByRole('button', { name: 'Nächstes Bild' }));
    expect(screen.getByRole('img', { name: 'Halle Nord (Testdaten), Bild 2' }).getAttribute('src')).toBe('blob:zwei');
    expect(screen.getByTestId('gallery-counter').textContent).toBe('2 / 2');
  });

  it('F-62 AK3: ohne Bilder stehen Hallenname und „Noch keine Bilder“ im Fenster', async () => {
    render(<VenueMapPopup venue={venue} />);
    expect(await screen.findByText('Noch keine Bilder')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Halle Nord (Testdaten)' })).toBeTruthy();
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('F-62 AK2: das Fenster ist als Bereich der Halle gekennzeichnet (Klicks darin schließen die Details nicht)', () => {
    const { container } = render(<VenueMapPopup venue={venue} />);
    const popup = container.querySelector('[data-venue-popup]');
    expect(popup?.getAttribute('aria-label')).toBe('Halle Nord (Testdaten) auf der Karte');
  });
});
