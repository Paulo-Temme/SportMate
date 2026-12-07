import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { validVenueInput } from '../../../tests/fixtures/sample-venues';
import { SupabaseVenueRepository } from './supabase-venue-repository';

type QueryResult = { data: unknown; error: { message: string } | null };

/** Abfrage-Ersatz: jede Kettenmethode liefert sich selbst, `await` liefert das vorgegebene Ergebnis. */
function createQuery(result: QueryResult) {
  const query = {
    select: vi.fn(() => query),
    eq: vi.fn(() => query),
    in: vi.fn(() => query),
    order: vi.fn(() => query),
    gte: vi.fn(() => query),
    lt: vi.fn(() => query),
    maybeSingle: vi.fn(async () => result),
    then: (resolve: (value: QueryResult) => unknown) => Promise.resolve(result).then(resolve),
  };
  return query;
}

/** Kleiner Ersatz für den Supabase-Client ohne Netz. */
function createFakeClient(options: { userId?: string; rpcResult?: QueryResult; tables?: Record<string, QueryResult> } = {}) {
  const session = options.userId ? { user: { id: options.userId } } : null;
  const rpc = vi.fn(async () => options.rpcResult ?? { data: null, error: null });
  const queries = new Map<string, ReturnType<typeof createQuery>>();
  const from = vi.fn((table: string) => {
    const query = createQuery(options.tables?.[table] ?? { data: [], error: null });
    queries.set(table, query);
    return query;
  });
  const auth = { getSession: vi.fn(async () => ({ data: { session }, error: null })) };
  return { client: { rpc, from, auth } as unknown as SupabaseClient, rpc, from, queries };
}

const venueRow = {
  id: '6f1d0c1e-0000-4000-8000-000000000001',
  operator_id: 'konto-sam',
  operator_name: null,
  is_demo: false,
  name: 'Testhalle Sam (Testdaten)',
  address: 'Gutenbergstraße 1, 24941 Flensburg',
  latitude: 54.7801,
  longitude: 9.4402,
  sports: ['Volleyball'],
  capacity: 24,
  price_per_hour_cents: 3000,
  cancellation_terms: 'Kostenlos stornierbar bis 48 Stunden vorher.',
  house_rules: '',
  operator: { display_name: 'Sam' },
  venue_opening_hours: [{ weekday: 1, opens_at: '17:00:00', closes_at: '22:00:00' }],
};

describe('F-36: Hallen über Supabase ohne Netz', () => {
  it('F-36 AK1: setzt die Rolle per RPC und lehnt Gäste vorher ab', async () => {
    const guest = createFakeClient();
    await expect(new SupabaseVenueRepository(guest.client).setOperator(true)).rejects.toThrow('Bitte zuerst anmelden.');
    expect(guest.rpc).not.toHaveBeenCalled();

    const signedIn = createFakeClient({ userId: 'konto-sam' });
    await new SupabaseVenueRepository(signedIn.client).setOperator(true);
    expect(signedIn.rpc).toHaveBeenCalledWith('set_operator_role', { p_enabled: true });
  });

  it('F-36 AK1: liest die Rolle aus dem eigenen Profil, Gäste haben keine', async () => {
    expect(await new SupabaseVenueRepository(createFakeClient().client).isOperator()).toBe(false);
    const { client } = createFakeClient({ userId: 'konto-sam', tables: { profiles: { data: { is_operator: true }, error: null } } });
    expect(await new SupabaseVenueRepository(client).isOperator()).toBe(true);
  });

  it('F-36 AK1: übersetzt NOT_OPERATOR_ROLE in die deutsche Meldung', async () => {
    const { client } = createFakeClient({ userId: 'konto-sam', rpcResult: { data: null, error: { message: 'NOT_OPERATOR_ROLE' } } });
    await expect(new SupabaseVenueRepository(client).saveVenue(validVenueInput)).rejects.toThrow('Bitte zuerst im Profil die Rolle Betreiber wählen.');
  });

  it('F-36 AK4: übersetzt NOT_VENUE_OPERATOR und VENUE_NOT_FOUND', async () => {
    const foreign = createFakeClient({ userId: 'konto-sam', rpcResult: { data: null, error: { message: 'NOT_VENUE_OPERATOR' } } });
    await expect(new SupabaseVenueRepository(foreign.client).saveVenue(validVenueInput, venueRow.id)).rejects.toThrow(
      'Nur der Betreiber dieser Halle darf sie bearbeiten.',
    );
    const missing = createFakeClient({ userId: 'konto-sam', rpcResult: { data: null, error: { message: 'VENUE_NOT_FOUND' } } });
    await expect(new SupabaseVenueRepository(missing.client).saveVenue(validVenueInput, venueRow.id)).rejects.toThrow('Diese Halle gibt es nicht.');
  });

  it('F-36 AK3: prüft die Eingaben, bevor Supabase gefragt wird, und übersetzt Constraint-Fehler', async () => {
    const { client, rpc } = createFakeClient({ userId: 'konto-sam' });
    await expect(new SupabaseVenueRepository(client).saveVenue({ ...validVenueInput, sports: [] })).rejects.toThrow(
      'Bitte mindestens eine Sportart wählen.',
    );
    expect(rpc).not.toHaveBeenCalled();

    const constraint = createFakeClient({
      userId: 'konto-sam',
      rpcResult: { data: null, error: { message: 'INVALID_INPUT', details: 'venues_capacity_range' } as { message: string } },
    });
    await expect(new SupabaseVenueRepository(constraint.client).saveVenue(validVenueInput)).rejects.toMatchObject({
      message: 'Bitte 2 bis 200 Personen angeben.',
      field: 'capacity',
    });
  });

  it('F-36 AK2: speichert per save_venue und liest die Halle danach neu', async () => {
    const { client, rpc } = createFakeClient({
      userId: 'konto-sam',
      rpcResult: { data: { id: venueRow.id }, error: null },
      tables: { venues: { data: venueRow, error: null } },
    });
    const saved = await new SupabaseVenueRepository(client).saveVenue(validVenueInput);
    expect(rpc).toHaveBeenCalledWith('save_venue', expect.objectContaining({ p_venue_id: null, p_name: 'Testhalle Sam (Testdaten)' }));
    expect(saved).toMatchObject({ id: venueRow.id, name: 'Testhalle Sam (Testdaten)', isViewerOperator: true });
  });

  it('F-36 AK2: listet alle Hallen nach Namen und meldet Ladefehler verständlich', async () => {
    const { client, queries } = createFakeClient({ tables: { venues: { data: [venueRow], error: null } } });
    const venues = await new SupabaseVenueRepository(client).listVenues();
    expect(venues.map((venue) => venue.name)).toEqual(['Testhalle Sam (Testdaten)']);
    expect(queries.get('venues')?.order).toHaveBeenCalledWith('name');

    const broken = createFakeClient({ tables: { venues: { data: null, error: { message: 'boom' } } } });
    await expect(new SupabaseVenueRepository(broken.client).listVenues()).rejects.toThrow('Die Hallen konnten nicht geladen werden. Bitte später erneut versuchen.');
  });
});
