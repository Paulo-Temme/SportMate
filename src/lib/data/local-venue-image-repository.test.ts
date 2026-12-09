import { describe, expect, it, vi } from 'vitest';
import type { Venue } from '../venues/venue-model';
import { LocalSession } from './local-session';
import { LocalVenueImageRepository } from './local-venue-image-repository';

const nora = { id: 'nora', displayName: 'Nora', email: null };
const lea = { id: 'lea', displayName: 'Lea', email: null };

function buildVenue(id: string, operatorId: string, viewerId: string | null): Venue {
  return {
    id,
    operatorId,
    operatorName: 'Nora',
    isDemo: true,
    isViewerOperator: viewerId !== null && viewerId === operatorId,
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
    openingHours: [],
  };
}

function pngFile(name: string, size = 10): File {
  return new File([new Uint8Array(size)], name, { type: 'image/png' });
}

function setup() {
  const session = new LocalSession();
  const revokeUrl = vi.fn();
  let counter = 0;
  const repository = new LocalVenueImageRepository({
    session,
    findVenue: async (venueId) => (venueId === 'demo-halle' ? buildVenue(venueId, 'nora', session.getUser()?.id ?? null) : null),
    createUrl: (file) => `blob:test/${file.name}`,
    revokeUrl,
    createId: () => `bild-${++counter}`,
  });
  return { session, repository, revokeUrl };
}

describe('F-61 Hallenbilder im Demo-Modus', () => {
  it('F-61 AK4: ohne Upload hat eine Halle keine Bilder (keine erfundenen Fotos)', async () => {
    const { repository } = setup();
    expect(await repository.listImages('demo-halle')).toEqual([]);
  });

  it('F-61 AK1: die Betreiberin lädt Bilder hoch; sie stehen in Hochladereihenfolge mit Object-URL', async () => {
    const { session, repository } = setup();
    session.setUser(nora);
    const first = await repository.uploadImage('demo-halle', pngFile('eins.png'));
    await repository.uploadImage('demo-halle', pngFile('zwei.png'));
    expect(first).toEqual({ id: 'bild-1', venueId: 'demo-halle', url: 'blob:test/eins.png', position: 0, isCover: false });
    const images = await repository.listImages('demo-halle');
    expect(images.map((entry) => [entry.id, entry.url, entry.position])).toEqual([
      ['bild-1', 'blob:test/eins.png', 0],
      ['bild-2', 'blob:test/zwei.png', 1],
    ]);
  });

  it('F-61 AK1: ungültige Dateien und das neunte Bild werden abgelehnt', async () => {
    const { session, repository } = setup();
    session.setUser(nora);
    await expect(repository.uploadImage('demo-halle', new File(['x'], 'a.gif', { type: 'image/gif' }))).rejects.toThrow('Nur Bilder im Format JPEG, PNG oder WebP.');
    await expect(repository.uploadImage('demo-halle', pngFile('gross.png', 5 * 1024 * 1024 + 1))).rejects.toThrow('Ein Bild darf höchstens 5 MB groß sein.');
    for (let index = 0; index < 8; index += 1) await repository.uploadImage('demo-halle', pngFile(`b${index}.png`));
    await expect(repository.uploadImage('demo-halle', pngFile('neun.png'))).rejects.toThrow('Höchstens 8 Bilder je Halle.');
    expect(await repository.listImages('demo-halle')).toHaveLength(8);
  });

  it('F-61 AK1: Löschen entfernt das Bild und gibt die Object-URL frei', async () => {
    const { session, repository, revokeUrl } = setup();
    session.setUser(nora);
    const first = await repository.uploadImage('demo-halle', pngFile('eins.png'));
    await repository.uploadImage('demo-halle', pngFile('zwei.png'));
    await repository.deleteImage('demo-halle', first.id);
    expect((await repository.listImages('demo-halle')).map((entry) => entry.id)).toEqual(['bild-2']);
    expect(revokeUrl).toHaveBeenCalledWith('blob:test/eins.png');
    await expect(repository.deleteImage('demo-halle', first.id)).rejects.toThrow('Dieses Bild gibt es nicht.');
  });

  it('F-61 AK2: Titelbild festlegen stellt es nach vorn; nur eines ist Titelbild', async () => {
    const { session, repository } = setup();
    session.setUser(nora);
    await repository.uploadImage('demo-halle', pngFile('eins.png'));
    await repository.uploadImage('demo-halle', pngFile('zwei.png'));
    await repository.uploadImage('demo-halle', pngFile('drei.png'));
    await repository.setCoverImage('demo-halle', 'bild-3');
    await repository.setCoverImage('demo-halle', 'bild-2');
    const images = await repository.listImages('demo-halle');
    expect(images.map((entry) => entry.id)).toEqual(['bild-2', 'bild-1', 'bild-3']);
    expect(images.filter((entry) => entry.isCover).map((entry) => entry.id)).toEqual(['bild-2']);
    await expect(repository.setCoverImage('demo-halle', 'gibt-es-nicht')).rejects.toThrow('Dieses Bild gibt es nicht.');
  });

  it('F-61 AK2: wird das Titelbild gelöscht, ist das erste übrige vorn', async () => {
    const { session, repository } = setup();
    session.setUser(nora);
    await repository.uploadImage('demo-halle', pngFile('eins.png'));
    await repository.uploadImage('demo-halle', pngFile('zwei.png'));
    await repository.uploadImage('demo-halle', pngFile('drei.png'));
    await repository.setCoverImage('demo-halle', 'bild-3');
    await repository.deleteImage('demo-halle', 'bild-3');
    expect((await repository.listImages('demo-halle')).map((entry) => entry.id)).toEqual(['bild-1', 'bild-2']);
  });

  it('F-61 AK5: Gäste und fremde Konten dürfen nichts ändern, aber alle sehen die Bilder', async () => {
    const { session, repository } = setup();
    session.setUser(nora);
    const first = await repository.uploadImage('demo-halle', pngFile('eins.png'));

    session.setUser(null);
    await expect(repository.uploadImage('demo-halle', pngFile('gast.png'))).rejects.toThrow('Bitte zuerst anmelden.');
    await expect(repository.deleteImage('demo-halle', first.id)).rejects.toThrow('Bitte zuerst anmelden.');
    expect(await repository.listImages('demo-halle')).toHaveLength(1);

    session.setUser(lea);
    await expect(repository.uploadImage('demo-halle', pngFile('lea.png'))).rejects.toThrow('Nur der Betreiber dieser Halle darf ihre Bilder ändern.');
    await expect(repository.deleteImage('demo-halle', first.id)).rejects.toThrow('Nur der Betreiber dieser Halle darf ihre Bilder ändern.');
    await expect(repository.setCoverImage('demo-halle', first.id)).rejects.toThrow('Nur der Betreiber dieser Halle darf ihre Bilder ändern.');
    expect((await repository.listImages('demo-halle')).map((entry) => entry.id)).toEqual([first.id]);
  });

  it('F-61 AK5: unbekannte Halle wird gemeldet', async () => {
    const { session, repository } = setup();
    session.setUser(nora);
    await expect(repository.uploadImage('unbekannt', pngFile('eins.png'))).rejects.toThrow('Diese Halle gibt es nicht.');
  });

  it('F-61 AK1: Bilder verschiedener Hallen bleiben getrennt', async () => {
    const { session, repository } = setup();
    session.setUser(nora);
    await repository.uploadImage('demo-halle', pngFile('eins.png'));
    expect(await repository.listImages('demo-halle-nord')).toEqual([]);
  });
});
