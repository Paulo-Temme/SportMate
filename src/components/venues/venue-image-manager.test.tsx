// @vitest-environment jsdom
// Komponententest „Bilder“ im Betreiberbereich: hochladen, Fehler je Datei, löschen, Titelbild festlegen (F-61 AK1, AK2).
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { VenueImage } from '@/lib/venues/venue-images';
import type { Venue } from '@/lib/venues/venue-model';
import { VenueImageManager } from './venue-image-manager';

let images: VenueImage[] = [];
const uploadImage = vi.fn(async (venueId: string, file: File) => {
  const created: VenueImage = { id: file.name, venueId, url: `blob:${file.name}`, position: images.length, isCover: false };
  images = [...images, created];
  return created;
});
const deleteImage = vi.fn(async (_venueId: string, imageId: string) => {
  images = images.filter((image) => image.id !== imageId);
});
const setCoverImage = vi.fn(async () => undefined);
const showToast = vi.fn();
let dataVersion = 0;

vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({
    venueImages: { listImages: () => Promise.resolve(images), uploadImage, deleteImage, setCoverImage },
    dataVersion,
    user: { id: 'nora', displayName: 'Nora', email: null },
    notifyDataChanged: () => {
      dataVersion += 1;
    },
  }),
}));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => showToast }));

beforeEach(() => {
  images = [];
  dataVersion = 0;
  vi.clearAllMocks();
});
afterEach(cleanup);

const venue = { id: 'demo-halle', name: 'Halle Demo (Testdaten)', isViewerOperator: true } as Venue;

function png(name: string, size = 10): File {
  return new File([new Uint8Array(size)], name, { type: 'image/png' });
}

describe('VenueImageManager', () => {
  it('F-61 AK1: Abschnitt „Bilder“ mit Dateiwahl für JPEG, PNG, WebP (mehrere) und Anzahl „0 von 8 Bildern“', async () => {
    render(<VenueImageManager venue={venue} />);
    expect(await screen.findByText('0 von 8 Bildern')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Bilder' })).toBeTruthy();
    const input = screen.getByLabelText('Bilder hinzufügen') as HTMLInputElement;
    expect(input.type).toBe('file');
    expect(input.accept).toBe('image/jpeg,image/png,image/webp');
    expect(input.multiple).toBe(true);
    expect(screen.getByRole('link', { name: 'Hallenseite ansehen' }).getAttribute('href')).toBe('/hallen/demo-halle');
  });

  it('F-61 AK1: gültige Dateien werden hochgeladen, ungültige mit Meldung und Dateiname abgelehnt', async () => {
    render(<VenueImageManager venue={venue} />);
    const input = await screen.findByLabelText('Bilder hinzufügen');
    fireEvent.change(input, { target: { files: [png('eins.png'), new File(['x'], 'animation.gif', { type: 'image/gif' }), png('gross.png', 5 * 1024 * 1024 + 1)] } });
    await waitFor(() => expect(uploadImage).toHaveBeenCalledTimes(1));
    expect(uploadImage).toHaveBeenCalledWith('demo-halle', expect.objectContaining({ name: 'eins.png' }));
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('animation.gif: Nur Bilder im Format JPEG, PNG oder WebP.');
    expect(alert.textContent).toContain('gross.png: Ein Bild darf höchstens 5 MB groß sein.');
  });

  it('F-61 AK1: über 8 Bilder hinaus wird nicht hochgeladen; bei 8 Bildern ist die Dateiwahl gesperrt', async () => {
    images = Array.from({ length: 7 }, (_, index) => ({ id: `b${index}`, venueId: 'demo-halle', url: `blob:b${index}`, position: index, isCover: false }));
    const { rerender } = render(<VenueImageManager venue={venue} />);
    const input = await screen.findByLabelText('Bilder hinzufügen');
    fireEvent.change(input, { target: { files: [png('acht.png'), png('neun.png')] } });
    await waitFor(() => expect(uploadImage).toHaveBeenCalledTimes(1));
    expect((await screen.findByRole('alert')).textContent).toContain('neun.png: Höchstens 8 Bilder je Halle.');
    rerender(<VenueImageManager venue={{ ...venue }} />);
    await waitFor(() => expect((screen.getByLabelText('Bilder hinzufügen') as HTMLInputElement).disabled).toBe(true));
  });

  it('F-61 AK2: das erste Bild trägt „Titelbild“; andere lassen sich als Titelbild festlegen', async () => {
    images = [
      { id: 'a', venueId: 'demo-halle', url: 'blob:a', position: 0, isCover: false },
      { id: 'b', venueId: 'demo-halle', url: 'blob:b', position: 1, isCover: false },
    ];
    render(<VenueImageManager venue={venue} />);
    expect(await screen.findByText('Titelbild')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Bild 1 als Titelbild festlegen' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Bild 2 als Titelbild festlegen' }));
    await waitFor(() => expect(setCoverImage).toHaveBeenCalledWith('demo-halle', 'b'));
    expect(screen.getAllByRole('img').map((image) => image.getAttribute('alt'))).toEqual(['Halle Demo (Testdaten), Bild 1', 'Halle Demo (Testdaten), Bild 2']);
  });

  it('F-61 AK1: Löschen ruft das Repository mit der Kennung des Bildes auf', async () => {
    images = [{ id: 'a', venueId: 'demo-halle', url: 'blob:a', position: 0, isCover: false }];
    render(<VenueImageManager venue={venue} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Bild 1 löschen' }));
    await waitFor(() => expect(deleteImage).toHaveBeenCalledWith('demo-halle', 'a'));
    expect(showToast).toHaveBeenCalledWith('Bild gelöscht');
  });
});
