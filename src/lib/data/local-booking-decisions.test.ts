import { describe, expect, it } from 'vitest';
import { createConfirmedBooking, createRequestedBooking, type FixtureAccess } from '../../../tests/fixtures/confirmed-booking';
import { createMemoryStorage } from './key-value-storage';
import { LocalSession } from './local-session';
import { LocalVenueRepository } from './local-venue-repository';

// Jetzt = 07.12.2026, 10:00 Uhr Berliner Zeit. Selbst angelegt für übermorgen (09.12.) in „Halle Demo (Testdaten)“ (F-80):
// Lea bestätigt 18:00–20:00, Tom angefragt 20:00–22:00, Kim angefragt 19:00–21:00.
const now = new Date('2026-12-07T09:00:00Z');
const people = {
  nora: { id: 'nora', displayName: 'Nora', email: null },
  lea: { id: 'lea', displayName: 'Lea', email: null },
  tom: { id: 'tom', displayName: 'Tom', email: null },
  sam: { id: 'sam', displayName: 'Sam', email: null },
  kim: { id: 'kim', displayName: 'Kim', email: null },
};

async function setup() {
  const session = new LocalSession();
  const repository = new LocalVenueRepository({ storage: createMemoryStorage(), session, now: () => now });
  const as = (person: keyof typeof people) => session.setUser(people[person]);
  const access: FixtureAccess = { venues: repository, signIn: (personId) => as(personId as keyof typeof people) };
  const lea = await createConfirmedBooking(access, { now, startsAt: '2026-12-09T17:00:00.000Z', endsAt: '2026-12-09T19:00:00.000Z' });
  const tom = await createRequestedBooking(access, { now, requesterId: 'tom', sport: 'Volleyball', groupSize: 6, startsAt: '2026-12-09T19:00:00.000Z', endsAt: '2026-12-09T21:00:00.000Z' });
  const kim = await createRequestedBooking(access, { now, requesterId: 'kim', sport: 'Basketball', groupSize: 10, startsAt: '2026-12-09T18:00:00.000Z', endsAt: '2026-12-09T20:00:00.000Z' });
  return { repository, as, leaId: lea.booking.id, tomId: tom.id, kimId: kim.id };
}

describe('F-35: Entscheidungen im Demo-Modus', () => {
  it('F-35 AK1: Nora bestätigt Toms Anfrage, Tom sieht sie als bestätigt', async () => {
    const { repository, as, tomId } = await setup();
    as('nora');
    expect(await repository.decideRequest(tomId, 'confirm')).toMatchObject({ id: tomId, status: 'confirmed' });
    as('tom');
    expect((await repository.listMyRequests()).find((request) => request.id === tomId)?.status).toBe('confirmed');
  });

  it('F-35 AK2: Nora lehnt Kims Anfrage ab', async () => {
    const { repository, as, kimId } = await setup();
    as('nora');
    expect((await repository.decideRequest(kimId, 'decline')).status).toBe('declined');
  });

  it('F-35 AK4: Kims überlappende Anfrage lässt sich nicht bestätigen und bleibt angefragt', async () => {
    const { repository, as, kimId } = await setup();
    as('nora');
    await expect(repository.decideRequest(kimId, 'confirm')).rejects.toThrow('In dieser Zeit ist die Halle bereits bestätigt vergeben.');
    expect((await repository.listOperatorRequests()).find((request) => request.id === kimId)?.status).toBe('requested');
  });

  it('F-35 AK7: Sam ist nicht Betreiber dieser Halle und sieht keine Anfragen dazu', async () => {
    const { repository, as, tomId } = await setup();
    as('nora');
    as('sam');
    expect(await repository.listOperatorRequests()).toEqual([]);
    await expect(repository.decideRequest(tomId, 'confirm')).rejects.toThrow('Nur der Betreiber dieser Halle darf Anfragen bestätigen oder ablehnen.');
    await expect(repository.decideRequest('gibt-es-nicht', 'confirm')).rejects.toThrow('Diese Anfrage gibt es nicht.');
  });

  it('F-40 AK2: Lea storniert ihre bestätigte Buchung, danach lässt sich Kims Anfrage bestätigen', async () => {
    const { repository, as, leaId, kimId } = await setup();
    as('nora');
    as('lea');
    as('tom');
    await expect(repository.cancelRequest(leaId)).rejects.toThrow('Nur die anfragende Person darf die Anfrage stornieren.');
    as('lea');
    expect((await repository.cancelRequest(leaId)).status).toBe('cancelled');
    await expect(repository.cancelRequest(leaId)).rejects.toThrow('Diese Anfrage ist bereits abgeschlossen.');
    as('nora');
    expect((await repository.decideRequest(kimId, 'confirm')).status).toBe('confirmed');
  });

  it('F-35 Q2: die Sicht der Betreiberin enthält keine Konto-Kennung (NFR-7)', async () => {
    const { repository, as } = await setup();
    as('nora');
    for (const request of await repository.listOperatorRequests()) expect(request).not.toHaveProperty('requesterId');
  });
});

describe('F-71: Endpreis im Demo-Modus', () => {
  it('F-71 AK8: Nora bestätigt Toms Anfrage mit 4500, Betreiberliste und Toms Liste zeigen den Endpreis', async () => {
    const { repository, as, tomId } = await setup();
    as('nora');
    const decided = await repository.decideRequest(tomId, 'confirm', 4500);
    expect(decided).toMatchObject({ id: tomId, status: 'confirmed', finalPriceCents: 4500, guidePriceCents: 5000 });
    expect((await repository.listOperatorRequests()).find((request) => request.id === tomId)?.finalPriceCents).toBe(4500);
    as('tom');
    expect((await repository.listMyRequests()).find((request) => request.id === tomId)?.finalPriceCents).toBe(4500);
  });

  it('F-71 AK8: Bestätigen ohne Endpreis speichert null', async () => {
    const { repository, as, tomId } = await setup();
    as('nora');
    expect((await repository.decideRequest(tomId, 'confirm')).finalPriceCents).toBeNull();
  });

  it('F-71 AK8: Ablehnen mit übergebenem Endpreis 4500 speichert keinen Endpreis', async () => {
    const { repository, as, kimId } = await setup();
    as('nora');
    const declined = await repository.decideRequest(kimId, 'decline', 4500);
    expect(declined.status).toBe('declined');
    expect(declined.finalPriceCents).toBeNull();
    expect((await repository.listOperatorRequests()).find((request) => request.id === kimId)?.finalPriceCents).toBeNull();
  });

  it('F-71 AK5: ungültiger Endpreis -1 wirft die Meldung, die Anfrage bleibt angefragt', async () => {
    const { repository, as, tomId } = await setup();
    as('nora');
    await expect(repository.decideRequest(tomId, 'confirm', -1)).rejects.toThrow('Bitte einen Endpreis von 0 € oder mehr mit höchstens zwei Nachkommastellen angeben.');
    await expect(repository.decideRequest(tomId, 'confirm', 9_007_199_254_740_992)).rejects.toThrow('Dieser Betrag ist zu groß.');
    expect((await repository.listOperatorRequests()).find((request) => request.id === tomId)).toMatchObject({ status: 'requested', finalPriceCents: null });
  });
});
