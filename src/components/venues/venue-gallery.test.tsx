// @vitest-environment jsdom
// Komponententest der Bildergalerie auf „Halle anfragen“: Titelbild zuerst, Pfeile, Tastatur, Wischen, Zähler, Alt-Text, leerer Zustand (F-61 AK3, AK4).
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VenueImage } from '@/lib/venues/venue-images';
import { weekdays, type Venue } from '@/lib/venues/venue-model';
import { VenueGallery } from './venue-gallery';

let images: VenueImage[] = [];

vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({ venueImages: { listImages: () => Promise.resolve(images) }, dataVersion: 0, user: null }),
}));

afterEach(cleanup);

const venue: Venue = {
  id: 'demo-halle',
  operatorId: 'nora',
  operatorName: 'Nora',
  isDemo: true,
  isViewerOperator: false,
  name: 'Halle Demo (Testdaten)',
  address: 'Teststraße 1, 24937 Flensburg',
  latitude: 54.78,
  longitude: 9.43,
  sports: ['Volleyball'],
  equipment: [],
  capacity: 30,
  pricePerHourCents: 2500,
  cancellationTerms: 'Kostenlos bis 24 Stunden vorher.',
  houseRules: '',
  openingHours: weekdays.map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '22:00' })),
};

// Das Repository liefert bereits geordnet (Titelbild zuerst, `sortVenueImages`).
function threeImages(): VenueImage[] {
  return [
    { id: 'titel', venueId: 'demo-halle', url: 'blob:titel', position: 2, isCover: true },
    { id: 'a', venueId: 'demo-halle', url: 'blob:a', position: 0, isCover: false },
    { id: 'b', venueId: 'demo-halle', url: 'blob:b', position: 1, isCover: false },
  ];
}

function shownImage(): HTMLImageElement {
  return screen.getByRole('img') as HTMLImageElement;
}

describe('VenueGallery', () => {
  it('F-61 AK4: ohne Bilder steht der neutrale Hinweis „Noch keine Bilder“, keine Pfeile', async () => {
    images = [];
    render(<VenueGallery venue={venue} />);
    expect(await screen.findByText('Noch keine Bilder')).toBeTruthy();
    expect(screen.getByRole('complementary', { name: 'Bilder der Halle' })).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('F-61 AK3: zeigt zuerst das Titelbild mit Alt-Text „Hallenname, Bild 1“ und Zähler „1 / 3“', async () => {
    images = threeImages();
    render(<VenueGallery venue={venue} />);
    expect(await screen.findByAltText('Halle Demo (Testdaten), Bild 1')).toBeTruthy();
    expect(shownImage().getAttribute('src')).toBe('blob:titel');
    expect(screen.getByTestId('gallery-counter').textContent).toBe('1 / 3');
  });

  it('F-61 AK3: Pfeil-Buttons blättern vor und zurück, am Ende geht es vorn weiter', async () => {
    images = threeImages();
    render(<VenueGallery venue={venue} />);
    await screen.findByAltText('Halle Demo (Testdaten), Bild 1');
    fireEvent.click(screen.getByRole('button', { name: 'Nächstes Bild' }));
    expect(screen.getByTestId('gallery-counter').textContent).toBe('2 / 3');
    expect(shownImage().getAttribute('src')).toBe('blob:a');
    expect(shownImage().getAttribute('alt')).toBe('Halle Demo (Testdaten), Bild 2');
    fireEvent.click(screen.getByRole('button', { name: 'Vorheriges Bild' }));
    fireEvent.click(screen.getByRole('button', { name: 'Vorheriges Bild' }));
    expect(screen.getByTestId('gallery-counter').textContent).toBe('3 / 3');
    expect(shownImage().getAttribute('src')).toBe('blob:b');
  });

  it('F-61 AK3: Pfeiltasten blättern, wenn die Galerie den Fokus hat', async () => {
    images = threeImages();
    render(<VenueGallery venue={venue} />);
    await screen.findByAltText('Halle Demo (Testdaten), Bild 1');
    const gallery = screen.getByRole('group', { name: 'Bilder von Halle Demo (Testdaten)' });
    expect(gallery.getAttribute('tabindex')).toBe('0');
    fireEvent.keyDown(gallery, { key: 'ArrowRight' });
    expect(screen.getByTestId('gallery-counter').textContent).toBe('2 / 3');
    fireEvent.keyDown(gallery, { key: 'ArrowLeft' });
    fireEvent.keyDown(gallery, { key: 'ArrowLeft' });
    expect(screen.getByTestId('gallery-counter').textContent).toBe('3 / 3');
    fireEvent.keyDown(gallery, { key: 'Enter' });
    expect(screen.getByTestId('gallery-counter').textContent).toBe('3 / 3');
  });

  it('F-61 AK3: Wischen nach links blättert vor, nach rechts zurück; kurze Bewegungen blättern nicht', async () => {
    images = threeImages();
    render(<VenueGallery venue={venue} />);
    await screen.findByAltText('Halle Demo (Testdaten), Bild 1');
    const gallery = screen.getByRole('group', { name: 'Bilder von Halle Demo (Testdaten)' });
    fireEvent.pointerDown(gallery, { clientX: 200 });
    fireEvent.pointerUp(gallery, { clientX: 100 });
    expect(screen.getByTestId('gallery-counter').textContent).toBe('2 / 3');
    fireEvent.pointerDown(gallery, { clientX: 100 });
    fireEvent.pointerUp(gallery, { clientX: 220 });
    expect(screen.getByTestId('gallery-counter').textContent).toBe('1 / 3');
    fireEvent.pointerDown(gallery, { clientX: 100 });
    fireEvent.pointerUp(gallery, { clientX: 110 });
    expect(screen.getByTestId('gallery-counter').textContent).toBe('1 / 3');
  });

  it('F-61 AK3: ein einzelnes Bild zeigt „1 / 1“ und keine Pfeile', async () => {
    images = [{ id: 'nur', venueId: 'demo-halle', url: 'blob:nur', position: 0, isCover: false }];
    render(<VenueGallery venue={venue} />);
    expect(await screen.findByAltText('Halle Demo (Testdaten), Bild 1')).toBeTruthy();
    expect(screen.getByTestId('gallery-counter').textContent).toBe('1 / 1');
    expect(screen.queryByRole('button', { name: 'Nächstes Bild' })).toBeNull();
  });
});
