import { describe, expect, it } from 'vitest';
import { createMemoryStorage } from './key-value-storage';
import { LocalSession } from './local-session';
import { LocalVenueRepository } from './local-venue-repository';

// Jetzt = 07.12.2026, 10:00 Uhr Berliner Zeit. Demodaten für morgen (08.12.) in „Halle Demo (Testdaten)“:
// Lea bestätigt 18:00–20:00, Tom angefragt 20:00–22:00, Kim angefragt 19:00–21:00.
const now = new Date('2026-12-07T09:00:00Z');
const people = {
  nora: { id: 'nora', displayName: 'Nora', email: null },
  lea: { id: 'lea', displayName: 'Lea', email: null },
  tom: { id: 'tom', displayName: 'Tom', email: null },
  sam: { id: 'sam', displayName: 'Sam', email: null },
};

function setup() {
  const session = new LocalSession();
  const repository = new LocalVenueRepository({ storage: createMemoryStorage(), session, now: () => now });
  const as = (person: keyof typeof people) => session.setUser(people[person]);
  return { repository, as };
}

async function findRequestId(repository: LocalVenueRepository, responsibleName: string): Promise<string> {
  const found = (await repository.listOperatorRequests()).find((request) => request.responsibleName === responsibleName);
  if (!found) throw new Error(`Demoanfrage von ${responsibleName} fehlt`);
  return found.id;
}

describe('F-35: Entscheidungen im Demo-Modus', () => {
  it('F-35 AK1: Demodaten enthalten Leas bestätigte und Toms angefragte Buchung für morgen', async () => {
    const { repository, as } = setup();
    as('nora');
    const requests = await repository.listOperatorRequests();
    expect(requests.map((request) => [request.responsibleName, request.status, request.startsAt])).toEqual(
      expect.arrayContaining([
        ['Lea', 'confirmed', '2026-12-08T17:00:00.000Z'],
        ['Tom', 'requested', '2026-12-08T19:00:00.000Z'],
        ['Kim', 'requested', '2026-12-08T18:00:00.000Z'],
      ]),
    );
  });

  it('F-35 AK1: Nora bestätigt Toms Anfrage, Tom sieht sie als bestätigt', async () => {
    const { repository, as } = setup();
    as('nora');
    const tomId = await findRequestId(repository, 'Tom');
    expect(await repository.decideRequest(tomId, 'confirm')).toMatchObject({ id: tomId, status: 'confirmed' });
    as('tom');
    expect((await repository.listMyRequests()).find((request) => request.id === tomId)?.status).toBe('confirmed');
  });

  it('F-35 AK2: Nora lehnt Kims Anfrage ab', async () => {
    const { repository, as } = setup();
    as('nora');
    const kimId = await findRequestId(repository, 'Kim');
    expect((await repository.decideRequest(kimId, 'decline')).status).toBe('declined');
  });

  it('F-35 AK3: Kims überlappende Anfrage lässt sich nicht bestätigen und bleibt angefragt', async () => {
    const { repository, as } = setup();
    as('nora');
    const kimId = await findRequestId(repository, 'Kim');
    await expect(repository.decideRequest(kimId, 'confirm')).rejects.toThrow('In dieser Zeit ist die Halle bereits bestätigt vergeben.');
    expect((await repository.listOperatorRequests()).find((request) => request.id === kimId)?.status).toBe('requested');
  });

  it('F-35 AK4: Sam ist nicht Betreiber dieser Halle und sieht keine Anfragen dazu', async () => {
    const { repository, as } = setup();
    as('nora');
    const tomId = await findRequestId(repository, 'Tom');
    as('sam');
    expect(await repository.listOperatorRequests()).toEqual([]);
    await expect(repository.decideRequest(tomId, 'confirm')).rejects.toThrow('Nur der Betreiber dieser Halle darf Anfragen bestätigen oder ablehnen.');
    await expect(repository.decideRequest('gibt-es-nicht', 'confirm')).rejects.toThrow('Diese Anfrage gibt es nicht.');
  });

  it('F-35 AK5: Lea storniert ihre bestätigte Buchung, danach lässt sich Kims Anfrage bestätigen', async () => {
    const { repository, as } = setup();
    as('nora');
    const kimId = await findRequestId(repository, 'Kim');
    as('lea');
    const leaBooking = (await repository.listMyRequests()).find((request) => request.status === 'confirmed');
    expect(leaBooking).toBeDefined();
    as('tom');
    await expect(repository.cancelRequest(leaBooking!.id)).rejects.toThrow('Nur die anfragende Person darf die Anfrage stornieren.');
    as('lea');
    expect((await repository.cancelRequest(leaBooking!.id)).status).toBe('cancelled');
    await expect(repository.cancelRequest(leaBooking!.id)).rejects.toThrow('Diese Anfrage ist bereits abgeschlossen.');
    as('nora');
    expect((await repository.decideRequest(kimId, 'confirm')).status).toBe('confirmed');
  });

  it('F-35 Q2: die Sicht der Betreiberin enthält keine Konto-Kennung (NFR-7)', async () => {
    const { repository, as } = setup();
    as('nora');
    for (const request of await repository.listOperatorRequests()) expect(request).not.toHaveProperty('requesterId');
  });
});
