import { describe, expect, it } from 'vitest';
import { createConfirmedBooking, createRequestedBooking, type FixtureAccess } from '../../../tests/fixtures/confirmed-booking';
import { createMemoryStorage } from './key-value-storage';
import { LocalSession } from './local-session';
import { LocalVenueRepository } from './local-venue-repository';

// Jetzt = 07.12.2026, 10:00 Uhr Berliner Zeit. Selbst angelegt für 09.12. (F-80): Lea bestätigt 18–20, Tom angefragt 20–22, Kim angefragt 19–21.
const now = new Date('2026-12-07T09:00:00Z');
const from = '2026-12-08T23:00:00.000Z';
const to = '2026-12-09T23:00:00.000Z';

async function setup() {
  const session = new LocalSession();
  const repository = new LocalVenueRepository({ storage: createMemoryStorage(), session, now: () => now });
  const people: Record<string, { id: string; displayName: string; email: null }> = {
    nora: { id: 'nora', displayName: 'Nora', email: null },
    lea: { id: 'lea', displayName: 'Lea', email: null },
    tom: { id: 'tom', displayName: 'Tom', email: null },
    kim: { id: 'kim', displayName: 'Kim', email: null },
  };
  const access: FixtureAccess = { venues: repository, signIn: (personId) => session.setUser(people[personId]) };
  const lea = await createConfirmedBooking(access, { now, startsAt: '2026-12-09T17:00:00.000Z', endsAt: '2026-12-09T19:00:00.000Z' });
  await createRequestedBooking(access, { now, requesterId: 'tom', sport: 'Volleyball', groupSize: 6, startsAt: '2026-12-09T19:00:00.000Z', endsAt: '2026-12-09T21:00:00.000Z' });
  await createRequestedBooking(access, { now, requesterId: 'kim', sport: 'Basketball', groupSize: 10, startsAt: '2026-12-09T18:00:00.000Z', endsAt: '2026-12-09T20:00:00.000Z' });
  session.setUser(null);
  return { session, repository, leaBookingId: lea.booking.id };
}

describe('F-49 AK4: Belegung je Sicht im Demo-Modus', () => {
  it.each([
    ['Gast', null],
    ['Lea', { id: 'lea', displayName: 'Lea', email: null }],
    ['Tom', { id: 'tom', displayName: 'Tom', email: null }],
  ])('F-49 AK4: %s sieht nur die bestätigte Zeitspanne ohne Personendaten', async (_label, user) => {
    const { session, repository } = await setup();
    session.setUser(user);
    expect(await repository.listOccupancy('demo-halle', from, to)).toEqual([
      { startsAt: '2026-12-09T17:00:00.000Z', endsAt: '2026-12-09T19:00:00.000Z', status: 'confirmed' },
    ]);
  });

  it('F-49 AK4: Nora sieht angefragte und bestätigte Zeiten mit Kurzangabe', async () => {
    const { session, repository } = await setup();
    session.setUser({ id: 'nora', displayName: 'Nora', email: null });
    const blocks = await repository.listOccupancy('demo-halle', from, to);
    expect(blocks).toEqual(
      expect.arrayContaining([
        { startsAt: '2026-12-09T17:00:00.000Z', endsAt: '2026-12-09T19:00:00.000Z', status: 'confirmed', detail: 'Lea · 8 Personen · Badminton' },
        { startsAt: '2026-12-09T19:00:00.000Z', endsAt: '2026-12-09T21:00:00.000Z', status: 'requested', detail: 'Tom · 6 Personen · Volleyball' },
      ]),
    );
    expect(blocks).toHaveLength(3);
  });

  it('F-49 AK4: Zeitraum begrenzt die Blöcke, stornierte Buchungen fehlen', async () => {
    const { session, repository, leaBookingId } = await setup();
    expect(await repository.listOccupancy('demo-halle', '2026-12-10T00:00:00.000Z', '2026-12-11T00:00:00.000Z')).toEqual([]);
    session.setUser({ id: 'lea', displayName: 'Lea', email: null });
    await repository.cancelRequest(leaBookingId);
    expect(await repository.listOccupancy('demo-halle', from, to)).toEqual([]);
  });
});
