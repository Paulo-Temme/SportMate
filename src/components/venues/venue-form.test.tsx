// @vitest-environment jsdom
// Komponententest Hallenformular: Bilder schon beim Anlegen, Abschnitt „Bilder“ direkt nach Name und Adresse (F-61 AK6, AK7).
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { VenueImage } from '@/lib/venues/venue-images';
import type { Venue } from '@/lib/venues/venue-model';
import { VenueFormPage } from './venue-form';

const savedVenue = {
  id: 'halle-neu-1',
  operatorId: 'nora',
  operatorName: 'Nora',
  isDemo: false,
  isViewerOperator: true,
  name: 'Testhalle (Testdaten)',
  address: 'Flensburg',
  latitude: 54.78,
  longitude: 9.43,
  sports: ['Volleyball'],
  equipment: [],
  capacity: 20,
  pricePerHourCents: 1200,
  cancellationTerms: '',
  houseRules: '',
  openingHours: [],
} as Venue;

let searchId: string | null = null;
const push = vi.fn();
const showToast = vi.fn();
const saveVenue = vi.fn(async () => savedVenue);
let failingUploads: string[] = [];
const uploadImage = vi.fn(async (venueId: string, file: File): Promise<VenueImage> => {
  if (failingUploads.includes(file.name)) throw new Error('Netzwerkfehler');
  return { id: file.name, venueId, url: `blob:${file.name}`, position: 0, isCover: false };
});

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => ({ get: () => searchId }),
}));
vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    venues: { saveVenue, getVenue: () => Promise.resolve(savedVenue) },
    venueImages: { listImages: () => Promise.resolve([]), uploadImage },
    dataVersion: 0,
    user: { id: 'nora', displayName: 'Nora', email: null },
    notifyDataChanged: () => undefined,
  }),
}));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => showToast }));
vi.mock('@/components/map/location-picker', () => ({ LocationPicker: () => <div>Kartenpunkt</div> }));
vi.mock('@/lib/venues/venue-validation', () => ({ findVenueInputError: () => null }));

beforeEach(() => {
  searchId = null;
  failingUploads = [];
  vi.clearAllMocks();
  URL.createObjectURL = vi.fn((file: Blob) => `blob:${(file as File).name}`);
  URL.revokeObjectURL = vi.fn();
});
afterEach(cleanup);

function png(name: string): File {
  return new File([new Uint8Array(10)], name, { type: 'image/png' });
}

function follows(first: HTMLElement, second: HTMLElement): boolean {
  return Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
}

describe('VenueFormPage', () => {
  it('F-61 AK7: beim Anlegen steht „Bilder“ direkt nach Name und Adresse, vor Sportarten und Speichern', () => {
    render(<VenueFormPage />);
    const heading = screen.getByRole('heading', { level: 2, name: 'Bilder' });
    expect(follows(screen.getByLabelText(/^Adresse/), heading)).toBe(true);
    expect(follows(heading, screen.getByText('Sportarten'))).toBe(true);
    expect(follows(heading, screen.getByRole('button', { name: 'Halle speichern' }))).toBe(true);
  });

  it('F-61 AK7: beim Bearbeiten steht „Bilder“ ebenfalls direkt nach Name und Adresse', async () => {
    searchId = 'halle-neu-1';
    render(<VenueFormPage />);
    const heading = await screen.findByRole('heading', { level: 2, name: 'Bilder' });
    expect(follows(screen.getByLabelText(/^Adresse/), heading)).toBe(true);
    expect(follows(heading, screen.getByText('Sportarten'))).toBe(true);
  });

  it('F-61 AK6: Bilder auswählen mit Vorschau, entfernen, Titelbild wählen; ungültige Dateien werden gemeldet', () => {
    render(<VenueFormPage />);
    fireEvent.change(screen.getByLabelText('Bilder hinzufügen'), { target: { files: [png('a.png'), png('b.png'), png('c.png'), new File(['x'], 'film.gif', { type: 'image/gif' })] } });
    expect(screen.getAllByRole('img').map((image) => image.getAttribute('alt'))).toEqual(['Vorschau 1', 'Vorschau 2', 'Vorschau 3']);
    expect(screen.getByRole('alert').textContent).toContain('film.gif: Nur Bilder im Format JPEG, PNG oder WebP.');
    expect(screen.getByText('3 von 8 Bildern')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Bild 3 als Titelbild festlegen' }));
    expect(screen.getByRole('button', { name: 'Bild 1 als Titelbild festlegen' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Bild 1 entfernen' }));
    expect(screen.getAllByRole('img')).toHaveLength(2);
    expect(screen.getByText('2 von 8 Bildern')).toBeTruthy();
  });

  it('F-61 AK6: nach dem Speichern werden die Bilder hochgeladen, das Titelbild zuerst', async () => {
    render(<VenueFormPage />);
    fireEvent.change(screen.getByLabelText('Bilder hinzufügen'), { target: { files: [png('a.png'), png('b.png')] } });
    fireEvent.click(screen.getByRole('button', { name: 'Bild 2 als Titelbild festlegen' }));
    expect(uploadImage).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Halle speichern' }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/betreiber'));
    expect(saveVenue).toHaveBeenCalledTimes(1);
    expect(uploadImage.mock.calls.map(([venueId, file]) => `${venueId}/${file.name}`)).toEqual(['halle-neu-1/b.png', 'halle-neu-1/a.png']);
    expect(showToast).toHaveBeenCalledWith('Halle gespeichert');
  });

  it('F-61 AK6: scheitert ein Bild, bleibt die Halle gespeichert, der Fehler wird gezeigt und es geht zum Bildabschnitt', async () => {
    failingUploads = ['b.png'];
    render(<VenueFormPage />);
    fireEvent.change(screen.getByLabelText('Bilder hinzufügen'), { target: { files: [png('a.png'), png('b.png')] } });
    fireEvent.click(screen.getByRole('button', { name: 'Halle speichern' }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/betreiber/halle?id=halle-neu-1#bilder-titel'));
    expect(uploadImage).toHaveBeenCalledTimes(2);
    expect(showToast).toHaveBeenCalledWith(expect.stringMatching(/^Halle gespeichert\. Nicht hochgeladen: b\.png: /), 'error');
  });
});
