import { describe, expect, it } from 'vitest';
import { validBookingInput } from '../../../tests/fixtures/sample-venues';
import { createMemoryStorage } from './key-value-storage';
import { LocalSession } from './local-session';
import { LocalVenueRepository } from './local-venue-repository';

// Jetzt = Montag, 07.12.2026, 10:00 Uhr Berliner Zeit; Demohalle „Halle Demo (Testdaten)“ täglich 08:00–22:00.
const now = new Date('2026-12-07T09:00:00Z');
const lea = { id: 'lea', displayName: 'Lea', email: null };
const input = { ...validBookingInput, venueId: 'demo-halle' };

function setup() {
  const session = new LocalSession();
  const repository = new LocalVenueRepository({ storage: createMemoryStorage(), session, now: () => now, createId: () => 'anfrage-neu' });
  return { session, repository };
}

describe('F-33: Hallenanfrage im Demo-Modus', () => {
  it('F-33 AK1: Lea fragt Halle Demo am 10.12.2026 18:00–20:00 an und sieht sie unter "Meine Anfragen" als angefragt', async () => {
    const { session, repository } = setup();
    session.setUser(lea);
    const before = await repository.listMyRequests();
    const created = await repository.requestBooking(input);
    expect(created).toMatchObject({ id: 'anfrage-neu', venueName: 'Halle Demo (Testdaten)', status: 'requested', requesterId: 'lea' });
    const mine = await repository.listMyRequests();
    expect(mine).toHaveLength(before.length + 1);
    expect(mine.find((request) => request.id === 'anfrage-neu')).toMatchObject({
      sport: 'Volleyball',
      groupSize: 10,
      responsibleName: 'Lea',
      contact: 'Demo-Konto ohne E-Mail',
      startsAt: '2026-12-10T17:00:00.000Z',
      endsAt: '2026-12-10T19:00:00.000Z',
    });
  });

  it('F-33 AK9: Name und Kontakt kommen aus dem Konto, auch wenn andere Werte übergeben werden', async () => {
    const { session, repository } = setup();
    session.setUser({ id: 'sam', displayName: 'Sam', email: 'sam@example.org' });
    const created = await repository.requestBooking({ ...input, responsibleName: 'Mallory', contact: 'mallory@example.org' });
    expect(created).toMatchObject({ responsibleName: 'Sam', contact: 'sam@example.org' });
    const stored = (await repository.listMyRequests()).find((request) => request.id === 'anfrage-neu');
    expect(stored).toMatchObject({ responsibleName: 'Sam', contact: 'sam@example.org' });
  });

  it('F-33 AK9: Demo-Konto Lea ohne E-Mail ergibt den Kontakt "Demo-Konto ohne E-Mail", die Betreiberin sieht Name und Kontakt', async () => {
    const { session, repository } = setup();
    session.setUser(lea);
    await repository.requestBooking({ ...input, responsibleName: 'Mallory', contact: 'mallory@example.org' });
    session.setUser({ id: 'nora', displayName: 'Nora', email: null });
    const seen = (await repository.listOperatorRequests()).find((request) => request.id === 'anfrage-neu');
    expect(seen).toMatchObject({ responsibleName: 'Lea', contact: 'Demo-Konto ohne E-Mail' });
  });

  it('F-33 AK9: eine Anfrage ohne Sportart wird mit sport: null gespeichert und gelesen', async () => {
    const { session, repository } = setup();
    session.setUser(lea);
    await repository.requestBooking({ ...input, sport: null });
    const stored = (await repository.listMyRequests()).find((request) => request.id === 'anfrage-neu');
    expect(stored?.sport).toBeNull();
  });

  it('F-33 AK2: Ende vor Beginn speichert nichts', async () => {
    const { session, repository } = setup();
    session.setUser(lea);
    const before = await repository.listMyRequests();
    await expect(repository.requestBooking({ ...input, endsAt: '2026-12-10T16:00:00.000Z' })).rejects.toThrow('Das Ende muss nach dem Beginn liegen.');
    expect(await repository.listMyRequests()).toEqual(before);
  });

  it('F-33 AK6: Gäste müssen sich anmelden und haben keine Anfragen', async () => {
    const { repository } = setup();
    await expect(repository.requestBooking(input)).rejects.toThrow('Bitte zuerst anmelden.');
    expect(await repository.listMyRequests()).toEqual([]);
  });

  it('F-33 AK5: unbekannte Halle wird abgelehnt', async () => {
    const { session, repository } = setup();
    session.setUser(lea);
    await expect(repository.requestBooking({ ...input, venueId: 'gibt-es-nicht' })).rejects.toThrow('Diese Halle gibt es nicht.');
  });

  it('F-34 AK2: ohne Häkchen wird nichts gespeichert', async () => {
    const { session, repository } = setup();
    session.setUser(lea);
    const before = await repository.listMyRequests();
    await expect(repository.requestBooking({ ...input, rulesAccepted: false })).rejects.toThrow(
      'Bitte bestätige, dass du Hallenregeln und Stornobedingungen gelesen hast.',
    );
    expect(await repository.listMyRequests()).toEqual(before);
  });

  it('F-34 AK4: gespeicherter Richtpreis 50 € für 2 Stunden', async () => {
    const { session, repository } = setup();
    session.setUser(lea);
    expect((await repository.requestBooking(input)).guidePriceCents).toBe(5000);
  });
});
