import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { validVenueInput } from '../../../tests/fixtures/sample-venues';
import { SupabaseVenueRepository } from './supabase-venue-repository';
import type { VenueRepository } from './venue-repository';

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

describe('F-42/F-43: Hallen und Betreiberrolle über Supabase ohne Netz', () => {
  it('F-42 AK4: bietet keine Selbstvergabe der Betreiberrolle an und ruft keine Rollen-RPC auf', async () => {
    const { client, rpc } = createFakeClient({ userId: 'konto-sam' });
    const repository: VenueRepository = new SupabaseVenueRepository(client);
    expect(repository.setDemoOperatorRole).toBeUndefined();
    expect('setOperator' in repository).toBe(false);
    await repository.isOperator();
    expect(rpc).not.toHaveBeenCalled();
  });

  it('F-42 AK1: liest die Rolle aus dem eigenen Profil, Gäste haben keine', async () => {
    expect(await new SupabaseVenueRepository(createFakeClient().client).isOperator()).toBe(false);
    const { client } = createFakeClient({ userId: 'konto-sam', tables: { profiles: { data: { is_operator: true }, error: null } } });
    expect(await new SupabaseVenueRepository(client).isOperator()).toBe(true);
  });

  it('F-42 AK2: übersetzt NOT_OPERATOR_ROLE in die deutsche Meldung', async () => {
    const { client } = createFakeClient({ userId: 'konto-sam', rpcResult: { data: null, error: { message: 'NOT_OPERATOR_ROLE' } } });
    await expect(new SupabaseVenueRepository(client).saveVenue(validVenueInput)).rejects.toThrow('Kein Zugriff: Nur Konten mit Betreiberrolle dürfen Hallen anbieten. Die Rolle vergibt das Projektteam.');
  });

  it('F-43 AK6: übersetzt NOT_VENUE_OPERATOR und VENUE_NOT_FOUND', async () => {
    const foreign = createFakeClient({ userId: 'konto-sam', rpcResult: { data: null, error: { message: 'NOT_VENUE_OPERATOR' } } });
    await expect(new SupabaseVenueRepository(foreign.client).saveVenue(validVenueInput, venueRow.id)).rejects.toThrow(
      'Nur der Betreiber dieser Halle darf sie bearbeiten.',
    );
    const missing = createFakeClient({ userId: 'konto-sam', rpcResult: { data: null, error: { message: 'VENUE_NOT_FOUND' } } });
    await expect(new SupabaseVenueRepository(missing.client).saveVenue(validVenueInput, venueRow.id)).rejects.toThrow('Diese Halle gibt es nicht.');
  });

  it('F-43 AK2: prüft die Eingaben, bevor Supabase gefragt wird, und übersetzt Constraint-Fehler', async () => {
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

  it('F-43 AK7: speichert per save_venue und liest die Halle danach neu', async () => {
    const { client, rpc } = createFakeClient({
      userId: 'konto-sam',
      rpcResult: { data: { id: venueRow.id }, error: null },
      tables: { venues: { data: venueRow, error: null } },
    });
    const saved = await new SupabaseVenueRepository(client).saveVenue(validVenueInput);
    expect(rpc).toHaveBeenCalledWith('save_venue', expect.objectContaining({ p_venue_id: null, p_name: 'Testhalle Sam (Testdaten)' }));
    expect(saved).toMatchObject({ id: venueRow.id, name: 'Testhalle Sam (Testdaten)', isViewerOperator: true });
  });

  it('F-43 AK11: sendet die Ausstattung als p_equipment', async () => {
    const { client, rpc } = createFakeClient({
      userId: 'konto-sam',
      rpcResult: { data: { id: venueRow.id }, error: null },
      tables: { venues: { data: venueRow, error: null } },
    });
    await new SupabaseVenueRepository(client).saveVenue({ ...validVenueInput, equipment: ['Umkleiden', 'Kletterwand'] });
    expect(rpc).toHaveBeenCalledWith('save_venue', expect.objectContaining({ p_equipment: ['Umkleiden', 'Kletterwand'] }));
  });

  it('F-43 AK11: liest die Spalte equipment, fehlt sie, ist die Ausstattung leer', async () => {
    const withEquipment = { ...venueRow, equipment: ['Umkleiden', 'Kletterwand'] };
    const { client } = createFakeClient({ tables: { venues: { data: [withEquipment, venueRow], error: null } } });
    const venues = await new SupabaseVenueRepository(client).listVenues();
    expect(venues.map((venue) => venue.equipment)).toEqual([['Umkleiden', 'Kletterwand'], []]);
  });

  it('F-37 AK1: listet alle Hallen nach Namen und meldet Ladefehler verständlich', async () => {
    const { client, queries } = createFakeClient({ tables: { venues: { data: [venueRow], error: null } } });
    const venues = await new SupabaseVenueRepository(client).listVenues();
    expect(venues.map((venue) => venue.name)).toEqual(['Testhalle Sam (Testdaten)']);
    expect(queries.get('venues')?.order).toHaveBeenCalledWith('name');

    const broken = createFakeClient({ tables: { venues: { data: null, error: { message: 'boom' } } } });
    await expect(new SupabaseVenueRepository(broken.client).listVenues()).rejects.toThrow('Die Hallen konnten nicht geladen werden. Bitte später erneut versuchen.');
  });
});

// Montag in ferner Zukunft, damit der Test nicht von der echten Uhrzeit abhängt: 07.01.2030, 18:00–20:00 Uhr Berliner Zeit.
const mondayRequest = {
  venueId: venueRow.id,
  sport: 'Volleyball' as const,
  startsAt: '2030-01-07T17:00:00.000Z',
  endsAt: '2030-01-07T19:00:00.000Z',
  groupSize: 10,
  responsibleName: 'Lea',
  contact: 'lea@example.org',
  rulesAccepted: true,
};

const insertedBooking = {
  id: 'b1',
  venue_id: venueRow.id,
  requester_id: 'konto-lea',
  sport: 'Volleyball',
  starts_at: '2030-01-07T17:00:00+00:00',
  ends_at: '2030-01-07T19:00:00+00:00',
  group_size: 10,
  responsible_name: 'Lea',
  contact: 'lea@example.org',
  guide_price_cents: 6000,
  status: 'requested',
  decided_at: null,
};

describe('F-33: Hallenanfrage über Supabase ohne Netz', () => {
  it('F-33 AK1: sendet die Anfrage per request_booking und liefert sie mit Hallennamen', async () => {
    const { client, rpc } = createFakeClient({
      userId: 'konto-lea',
      rpcResult: { data: insertedBooking, error: null },
      tables: { venues: { data: venueRow, error: null } },
    });
    const created = await new SupabaseVenueRepository(client).requestBooking(mondayRequest);
    expect(rpc).toHaveBeenCalledWith('request_booking', expect.objectContaining({ p_venue_id: venueRow.id, p_rules_accepted: true, p_group_size: 10 }));
    expect(created).toMatchObject({ id: 'b1', venueName: 'Testhalle Sam (Testdaten)', status: 'requested' });
  });

  it('F-33 AK9: sendet weder Name noch Kontakt, p_sport mit gewählter Sportart', async () => {
    const { client, rpc } = createFakeClient({
      userId: 'konto-lea',
      rpcResult: { data: insertedBooking, error: null },
      tables: { venues: { data: venueRow, error: null } },
    });
    await new SupabaseVenueRepository(client).requestBooking({ ...mondayRequest, responsibleName: 'Mallory', contact: 'mallory@example.org' });
    const params = (rpc.mock.calls as unknown as unknown[][])[0]?.[1] as Record<string, unknown>;
    expect(Object.keys(params)).not.toContain('p_responsible_name');
    expect(Object.keys(params)).not.toContain('p_contact');
    expect(params.p_sport).toBe('Volleyball');
  });

  it('F-33 AK9: ohne Sportart fehlt p_sport im Aufruf, die gespeicherte Anfrage wird mit sport: null gelesen', async () => {
    const { client, rpc } = createFakeClient({
      userId: 'konto-lea',
      rpcResult: { data: { ...insertedBooking, sport: null }, error: null },
      tables: { venues: { data: venueRow, error: null } },
    });
    const created = await new SupabaseVenueRepository(client).requestBooking({ ...mondayRequest, sport: null });
    const params = (rpc.mock.calls as unknown as unknown[][])[0]?.[1] as Record<string, unknown>;
    expect(Object.keys(params)).not.toContain('p_sport');
    expect(created.sport).toBeNull();
  });

  it('F-33 AK9: listet eine Anfrage ohne Sportart mit sport: null (eigene und Betreibersicht)', async () => {
    const row = { ...insertedBooking, sport: null, venue: { name: 'Testhalle Sam (Testdaten)' } };
    const mine = createFakeClient({ userId: 'konto-lea', tables: { booking_requests: { data: [row], error: null } } });
    expect((await new SupabaseVenueRepository(mine.client).listMyRequests())[0]?.sport).toBeNull();
  });

  it('F-33 AK6: Gäste werden vor dem Senden abgelehnt', async () => {
    const { client, rpc } = createFakeClient({ tables: { venues: { data: venueRow, error: null } } });
    await expect(new SupabaseVenueRepository(client).requestBooking(mondayRequest)).rejects.toThrow('Bitte zuerst anmelden.');
    expect(rpc).not.toHaveBeenCalled();
  });

  it('F-33 AK2: prüft Ende vor Beginn, bevor Supabase gefragt wird', async () => {
    const { client, rpc } = createFakeClient({ userId: 'konto-lea', tables: { venues: { data: venueRow, error: null } } });
    await expect(
      new SupabaseVenueRepository(client).requestBooking({ ...mondayRequest, endsAt: '2030-01-07T16:00:00.000Z' }),
    ).rejects.toThrow('Das Ende muss nach dem Beginn liegen.');
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each([
    ['RULES_NOT_ACCEPTED', 'Bitte bestätige, dass du Hallenregeln und Stornobedingungen gelesen hast.'],
    ['OUTSIDE_OPENING_HOURS', 'Die Halle ist zu dieser Zeit nicht buchbar. Bitte ein Zeitfenster aus den Öffnungszeiten wählen.'],
    ['SPORT_NOT_OFFERED', 'Diese Sportart bietet die Halle nicht an.'],
    ['START_IN_PAST', 'Der Termin muss in der Zukunft liegen.'],
    ['VENUE_NOT_FOUND', 'Diese Halle gibt es nicht.'],
  ])('F-33 AK5: übersetzt %s', async (code, message) => {
    const { client } = createFakeClient({
      userId: 'konto-lea',
      rpcResult: { data: null, error: { message: code } },
      tables: { venues: { data: venueRow, error: null } },
    });
    await expect(new SupabaseVenueRepository(client).requestBooking(mondayRequest)).rejects.toThrow(message);
  });

  it('F-33 AK1: listet eigene Anfragen, Gäste bekommen eine leere Liste', async () => {
    expect(await new SupabaseVenueRepository(createFakeClient().client).listMyRequests()).toEqual([]);
    const { client, queries } = createFakeClient({
      userId: 'konto-lea',
      tables: { booking_requests: { data: [{ ...insertedBooking, venue: { name: 'Testhalle Sam (Testdaten)' } }], error: null } },
    });
    const mine = await new SupabaseVenueRepository(client).listMyRequests();
    expect(mine.map((request) => request.venueName)).toEqual(['Testhalle Sam (Testdaten)']);
    expect(queries.get('booking_requests')?.eq).toHaveBeenCalledWith('requester_id', 'konto-lea');
  });
});

describe('F-35: Entscheidung und Stornierung über Supabase ohne Netz', () => {
  const decidedRow = { ...insertedBooking, status: 'confirmed', decided_at: '2026-12-07T09:00:00+00:00', venue: { name: 'Testhalle Sam (Testdaten)' } };

  it('F-35 AK1: bestätigt per decide_booking_request und liefert die Sicht der Betreiberin ohne Konto-Kennung', async () => {
    const { client, rpc } = createFakeClient({ userId: 'konto-sam', rpcResult: { data: decidedRow, error: null } });
    const decided = await new SupabaseVenueRepository(client).decideRequest('b1', 'confirm');
    expect(rpc).toHaveBeenCalledWith('decide_booking_request', { p_request_id: 'b1', p_decision: 'confirm' });
    expect(decided).toMatchObject({ id: 'b1', status: 'confirmed', venueName: 'Testhalle Sam (Testdaten)' });
    expect(decided).not.toHaveProperty('requesterId');
  });

  it('F-71 AK9: bestätigen mit Endpreis 4500 sendet keinen Endpreis an die RPC, gelesene Anfragen haben finalPriceCents null', async () => {
    const { client, rpc } = createFakeClient({ userId: 'konto-sam', rpcResult: { data: decidedRow, error: null } });
    const decided = await new SupabaseVenueRepository(client).decideRequest('b1', 'confirm', 4500);
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith('decide_booking_request', { p_request_id: 'b1', p_decision: 'confirm' });
    expect(decided.finalPriceCents).toBeNull();
    const { client: readClient } = createFakeClient({
      userId: 'konto-lea',
      tables: { booking_requests: { data: [decidedRow], error: null } },
    });
    const mine = await new SupabaseVenueRepository(readClient).listMyRequests();
    expect(mine.map((request) => request.finalPriceCents)).toEqual([null]);
  });

  it.each([
    ['BOOKING_CONFLICT', 'In dieser Zeit ist die Halle bereits bestätigt vergeben.'],
    ['REQUEST_DECIDED', 'Diese Anfrage wurde bereits entschieden.'],
    ['NOT_VENUE_OPERATOR', 'Nur der Betreiber dieser Halle darf Anfragen bestätigen oder ablehnen.'],
    ['BOOKING_STARTED', 'Der Termin hat bereits begonnen.'],
    ['REQUEST_NOT_FOUND', 'Diese Anfrage gibt es nicht.'],
  ])('F-35 AK4/AK7: übersetzt %s beim Entscheiden', async (code, message) => {
    const { client } = createFakeClient({ userId: 'konto-sam', rpcResult: { data: null, error: { message: code } } });
    await expect(new SupabaseVenueRepository(client).decideRequest('b1', 'confirm')).rejects.toThrow(message);
  });

  it.each([
    ['NOT_REQUESTER', 'Nur die anfragende Person darf die Anfrage stornieren.'],
    ['REQUEST_CLOSED', 'Diese Anfrage ist bereits abgeschlossen.'],
    ['BOOKING_STARTED', 'Der Termin hat bereits begonnen.'],
  ])('F-40 AK2/AK3: übersetzt %s beim Stornieren', async (code, message) => {
    const { client } = createFakeClient({ userId: 'konto-lea', rpcResult: { data: null, error: { message: code } } });
    await expect(new SupabaseVenueRepository(client).cancelRequest('b1')).rejects.toThrow(message);
  });

  it('F-40 AK2/AK3: storniert per cancel_booking_request', async () => {
    const { client, rpc } = createFakeClient({ userId: 'konto-lea', rpcResult: { data: { ...decidedRow, status: 'cancelled' }, error: null } });
    expect((await new SupabaseVenueRepository(client).cancelRequest('b1')).status).toBe('cancelled');
    expect(rpc).toHaveBeenCalledWith('cancel_booking_request', { p_request_id: 'b1' });
  });

  it('F-35 AK1: listet Anfragen zu eigenen Hallen ohne Konto-Kennung; ohne eigene Hallen leer', async () => {
    const { client, queries } = createFakeClient({
      userId: 'konto-sam',
      tables: { venues: { data: [venueRow], error: null }, booking_requests: { data: [decidedRow], error: null } },
    });
    const requests = await new SupabaseVenueRepository(client).listOperatorRequests();
    expect(requests).toHaveLength(1);
    expect(requests[0]).not.toHaveProperty('requesterId');
    expect(queries.get('booking_requests')?.in).toHaveBeenCalledWith('venue_id', [venueRow.id]);

    const none = createFakeClient({ userId: 'konto-lea', tables: { venues: { data: [], error: null } } });
    expect(await new SupabaseVenueRepository(none.client).listOperatorRequests()).toEqual([]);
  });

  it('F-35 AK7: Gäste können nicht entscheiden oder stornieren', async () => {
    const { client, rpc } = createFakeClient();
    await expect(new SupabaseVenueRepository(client).decideRequest('b1', 'confirm')).rejects.toThrow('Bitte zuerst anmelden.');
    await expect(new SupabaseVenueRepository(client).cancelRequest('b1')).rejects.toThrow('Bitte zuerst anmelden.');
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe('F-49 AK4: Belegung über Supabase ohne Netz', () => {
  it('F-49 AK4: Gruppen bekommen nur Zeitspannen bestätigter Buchungen über list_venue_occupancy', async () => {
    const { client, rpc } = createFakeClient({
      userId: 'konto-lea',
      rpcResult: { data: [{ starts_at: '2030-01-07T17:00:00+00:00', ends_at: '2030-01-07T19:00:00+00:00' }], error: null },
      tables: { venues: { data: { ...venueRow, operator_id: 'konto-sam' }, error: null } },
    });
    const blocks = await new SupabaseVenueRepository(client).listOccupancy(venueRow.id, '2030-01-07T00:00:00.000Z', '2030-01-14T00:00:00.000Z');
    expect(rpc).toHaveBeenCalledWith('list_venue_occupancy', { p_venue_id: venueRow.id, p_from: '2030-01-07T00:00:00.000Z', p_to: '2030-01-14T00:00:00.000Z' });
    expect(blocks).toEqual([{ startsAt: '2030-01-07T17:00:00.000Z', endsAt: '2030-01-07T19:00:00.000Z', status: 'confirmed' }]);
  });

  it('F-49 AK4: die Betreiberin liest angefragte und bestätigte Anfragen ihrer Halle mit Kurzangabe', async () => {
    const { client, rpc } = createFakeClient({
      userId: 'konto-sam',
      tables: { venues: { data: venueRow, error: null }, booking_requests: { data: [{ ...insertedBooking, venue: { name: 'x' } }], error: null } },
    });
    const blocks = await new SupabaseVenueRepository(client).listOccupancy(venueRow.id, '2030-01-07T00:00:00.000Z', '2030-01-14T00:00:00.000Z');
    expect(rpc).not.toHaveBeenCalled();
    expect(blocks).toEqual([
      { startsAt: '2030-01-07T17:00:00.000Z', endsAt: '2030-01-07T19:00:00.000Z', status: 'requested', detail: 'Lea · 10 Personen · Volleyball' },
    ]);
  });
});
