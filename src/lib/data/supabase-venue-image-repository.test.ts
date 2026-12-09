import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { SupabaseVenueImageRepository } from './supabase-venue-image-repository';

type QueryResult = { data: unknown; error: { message: string; code?: string } | null };

const venueId = '6f1d0c1e-0000-4000-8000-000000000001';

/** Abfrage-Ersatz: jede Kettenmethode liefert sich selbst und merkt sich den Aufruf, `await` liefert das vorgegebene Ergebnis. */
function createQuery(result: QueryResult) {
  const calls: Array<[string, unknown[]]> = [];
  const query: Record<string, unknown> = {};
  for (const name of ['select', 'insert', 'update', 'delete', 'eq', 'order']) {
    query[name] = (...args: unknown[]) => {
      calls.push([name, args]);
      return query;
    };
  }
  query.single = async () => result;
  query.maybeSingle = async () => result;
  query.then = (resolve: (value: QueryResult) => unknown) => Promise.resolve(result).then(resolve);
  return { query, calls };
}

/**
 * Kleiner Ersatz für den Supabase-Client ohne Netz. `tables` liefert je Tabelle die Ergebnisse der Aufrufe in Reihenfolge;
 * `venues` ist die Prüfung „gehört die Halle mir“ (Bedienhilfe vor dem Schreiben).
 */
function createFakeClient(options: { userId?: string; operatorId?: string | null; tables?: Record<string, QueryResult[]>; uploadError?: { message: string; statusCode?: string } } = {}) {
  const session = options.userId ? { user: { id: options.userId } } : null;
  const queues: Record<string, QueryResult[]> = {
    venues: [{ data: options.operatorId === null ? null : { operator_id: options.operatorId ?? 'konto-sam' }, error: null }],
    ...options.tables,
  };
  const tableCalls: Array<{ table: string; calls: Array<[string, unknown[]]> }> = [];
  const from = vi.fn((table: string) => {
    const queue = queues[table] ?? [];
    const result = queue.length > 1 ? (queue.shift() as QueryResult) : (queue[0] ?? { data: [], error: null });
    const { query, calls } = createQuery(result);
    tableCalls.push({ table, calls });
    return query;
  });
  const bucket = {
    upload: vi.fn(async () => ({ data: options.uploadError ? null : { path: 'x' }, error: options.uploadError ?? null })),
    remove: vi.fn(async () => ({ data: [], error: null })),
    getPublicUrl: vi.fn((path: string) => ({ data: { publicUrl: `https://speicher.test/venue-images/${path}` } })),
  };
  const storage = { from: vi.fn(() => bucket) };
  const auth = { getSession: vi.fn(async () => ({ data: { session }, error: null })) };
  const client = { from, storage, auth } as unknown as SupabaseClient;
  return { client, from, storage, bucket, tableCalls };
}

function row(id: string, position: number, isCover = false) {
  return { id, venue_id: venueId, path: `${venueId}/${id}.png`, position, is_cover: isCover };
}

function pngFile(): File {
  return new File([new Uint8Array(10)], 'halle.png', { type: 'image/png' });
}

describe('F-61 Hallenbilder über Supabase (ohne Netz)', () => {
  it('F-61 AK3/AK5: liest Bilder öffentlich, baut die öffentliche URL und stellt das Titelbild nach vorn', async () => {
    const { client, storage, tableCalls } = createFakeClient({ tables: { venue_images: [{ data: [row('a', 0), row('b', 1, true)], error: null }] } });
    const images = await new SupabaseVenueImageRepository(client).listImages(venueId);
    expect(images).toEqual([
      { id: 'b', venueId, url: `https://speicher.test/venue-images/${venueId}/b.png`, position: 1, isCover: true },
      { id: 'a', venueId, url: `https://speicher.test/venue-images/${venueId}/a.png`, position: 0, isCover: false },
    ]);
    expect(storage.from).toHaveBeenCalledWith('venue-images');
    expect(tableCalls[0].calls).toContainEqual(['eq', ['venue_id', venueId]]);
  });

  it('F-61 AK1: lädt unter <venue_id>/<kennung>.<endung> mit Typ hoch und legt die Zeile hinten an', async () => {
    const { client, bucket, tableCalls } = createFakeClient({
      userId: 'konto-sam',
      tables: { venue_images: [{ data: [row('a', 0), row('b', 3)], error: null }, { data: row('neu', 4), error: null }] },
    });
    const created = await new SupabaseVenueImageRepository(client, () => 'neu').uploadImage(venueId, pngFile());
    expect(bucket.upload).toHaveBeenCalledWith(`${venueId}/neu.png`, expect.any(File), { contentType: 'image/png', upsert: false });
    const insert = tableCalls.find((entry) => entry.table === 'venue_images' && entry.calls.some(([name]) => name === 'insert'));
    expect(insert?.calls).toContainEqual(['insert', [{ venue_id: venueId, path: `${venueId}/neu.png`, position: 4, is_cover: false }]]);
    expect(created.id).toBe('neu');
    expect(created.url).toBe(`https://speicher.test/venue-images/${venueId}/neu.png`);
  });

  it('F-61 AK5: Gäste werden abgewiesen, bevor etwas hochgeladen wird', async () => {
    const { client, bucket } = createFakeClient();
    await expect(new SupabaseVenueImageRepository(client).uploadImage(venueId, pngFile())).rejects.toThrow('Bitte zuerst anmelden.');
    expect(bucket.upload).not.toHaveBeenCalled();
  });

  it('F-61 AK5: fremde Konten werden abgewiesen (Bedienhilfe; die Grenze sind RLS und Storage-Policies)', async () => {
    const { client, bucket } = createFakeClient({ userId: 'konto-lea', operatorId: 'konto-sam' });
    const repository = new SupabaseVenueImageRepository(client);
    await expect(repository.uploadImage(venueId, pngFile())).rejects.toThrow('Nur der Betreiber dieser Halle darf ihre Bilder ändern.');
    await expect(repository.deleteImage(venueId, 'a')).rejects.toThrow('Nur der Betreiber dieser Halle darf ihre Bilder ändern.');
    await expect(repository.setCoverImage(venueId, 'a')).rejects.toThrow('Nur der Betreiber dieser Halle darf ihre Bilder ändern.');
    expect(bucket.upload).not.toHaveBeenCalled();
    expect(bucket.remove).not.toHaveBeenCalled();
  });

  it('F-61 AK5: unbekannte Halle wird gemeldet', async () => {
    const { client } = createFakeClient({ userId: 'konto-sam', operatorId: null });
    await expect(new SupabaseVenueImageRepository(client).uploadImage(venueId, pngFile())).rejects.toThrow('Diese Halle gibt es nicht.');
  });

  it('F-61 AK1: bei 8 Bildern wird nicht hochgeladen, bei falschem Typ auch nicht', async () => {
    const eight = Array.from({ length: 8 }, (_, index) => row(`b${index}`, index));
    const { client, bucket } = createFakeClient({ userId: 'konto-sam', tables: { venue_images: [{ data: eight, error: null }] } });
    const repository = new SupabaseVenueImageRepository(client);
    await expect(repository.uploadImage(venueId, pngFile())).rejects.toThrow('Höchstens 8 Bilder je Halle.');
    await expect(repository.uploadImage(venueId, new File(['x'], 'a.gif', { type: 'image/gif' }))).rejects.toThrow('Nur Bilder im Format JPEG, PNG oder WebP.');
    expect(bucket.upload).not.toHaveBeenCalled();
  });

  it('F-61 AK5: lehnt die Datenbank die Zeile ab (RLS 42501), wird die Datei wieder entfernt und die Meldung übersetzt', async () => {
    const { client, bucket } = createFakeClient({
      userId: 'konto-sam',
      tables: { venue_images: [{ data: [], error: null }, { data: null, error: { message: 'new row violates row-level security policy', code: '42501' } }] },
    });
    await expect(new SupabaseVenueImageRepository(client, () => 'neu').uploadImage(venueId, pngFile())).rejects.toThrow(
      'Nur der Betreiber dieser Halle darf ihre Bilder ändern.',
    );
    expect(bucket.remove).toHaveBeenCalledWith([`${venueId}/neu.png`]);
  });

  it('F-61 AK1: Trigger-Code TOO_MANY_IMAGES wird übersetzt', async () => {
    const { client } = createFakeClient({
      userId: 'konto-sam',
      tables: { venue_images: [{ data: [], error: null }, { data: null, error: { message: 'TOO_MANY_IMAGES', code: 'P0001' } }] },
    });
    await expect(new SupabaseVenueImageRepository(client).uploadImage(venueId, pngFile())).rejects.toThrow('Höchstens 8 Bilder je Halle.');
  });

  it('F-61 AK5: lehnt der Speicher das Hochladen ab (403), kommt die Rechte-Meldung, und es wird keine Zeile angelegt', async () => {
    const { client, tableCalls } = createFakeClient({ userId: 'konto-sam', uploadError: { message: 'new row violates row-level security policy', statusCode: '403' } });
    await expect(new SupabaseVenueImageRepository(client).uploadImage(venueId, pngFile())).rejects.toThrow('Nur der Betreiber dieser Halle darf ihre Bilder ändern.');
    expect(tableCalls.some((entry) => entry.calls.some(([name]) => name === 'insert'))).toBe(false);
  });

  it('F-61 AK1: Löschen entfernt Zeile und Datei; unbekanntes Bild wird gemeldet', async () => {
    const { client, bucket, tableCalls } = createFakeClient({ userId: 'konto-sam', tables: { venue_images: [{ data: [{ path: `${venueId}/a.png` }], error: null }] } });
    await new SupabaseVenueImageRepository(client).deleteImage(venueId, 'a');
    const deletion = tableCalls.find((entry) => entry.calls.some(([name]) => name === 'delete'));
    expect(deletion?.calls).toContainEqual(['eq', ['id', 'a']]);
    expect(deletion?.calls).toContainEqual(['eq', ['venue_id', venueId]]);
    expect(bucket.remove).toHaveBeenCalledWith([`${venueId}/a.png`]);

    const empty = createFakeClient({ userId: 'konto-sam', tables: { venue_images: [{ data: [], error: null }] } });
    await expect(new SupabaseVenueImageRepository(empty.client).deleteImage(venueId, 'x')).rejects.toThrow('Dieses Bild gibt es nicht.');
    expect(empty.bucket.remove).not.toHaveBeenCalled();
  });

  it('F-61 AK2: Titelbild setzt erst alle zurück, dann das gewählte; unbekanntes Bild wird gemeldet', async () => {
    const { client, tableCalls } = createFakeClient({
      userId: 'konto-sam',
      tables: { venue_images: [{ data: null, error: null }, { data: [{ id: 'b' }], error: null }] },
    });
    await new SupabaseVenueImageRepository(client).setCoverImage(venueId, 'b');
    const updates = tableCalls.filter((entry) => entry.calls.some(([name]) => name === 'update'));
    expect(updates.map((entry) => entry.calls.find(([name]) => name === 'update')?.[1])).toEqual([[{ is_cover: false }], [{ is_cover: true }]]);
    expect(updates[0].calls).toContainEqual(['eq', ['venue_id', venueId]]);
    expect(updates[1].calls).toContainEqual(['eq', ['id', 'b']]);

    const missing = createFakeClient({ userId: 'konto-sam', tables: { venue_images: [{ data: null, error: null }, { data: [], error: null }] } });
    await expect(new SupabaseVenueImageRepository(missing.client).setCoverImage(venueId, 'x')).rejects.toThrow('Dieses Bild gibt es nicht.');
  });
});
