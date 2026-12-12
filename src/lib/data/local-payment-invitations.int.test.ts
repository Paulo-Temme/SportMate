// Integrationstest: Einladungen mit Buchungs-Kurzinfo im lokalen Zahlungsspeicher (F-73 AK3).
import { describe, expect, it } from 'vitest';
import { accessFromServices, createConfirmedBooking } from '../../../tests/fixtures/confirmed-booking';
import { buildLocalServices } from './data-services';
import { createMemoryStorage } from './key-value-storage';

const invitation = { venueName: 'Halle Demo (Testdaten)', startsAt: '2099-12-11T17:00:00.000Z', endsAt: '2099-12-11T19:00:00.000Z', organizerName: 'Lea' };
const shares = [
  { userId: 'lea', displayName: 'Lea', amountCents: 2500 },
  { userId: 'tom', displayName: 'Tom', amountCents: 2500 },
];

/** Dienste mit selbst angelegter, bestätigter Buchung von Lea (Endpreis 5000). */
async function setupBooking() {
  const services = buildLocalServices({ events: createMemoryStorage(), persistent: createMemoryStorage() });
  const { booking } = await createConfirmedBooking(accessFromServices(services));
  return { services, bookingId: booking.id };
}

async function setup() {
  const { services, bookingId } = await setupBooking();
  await services.payments?.saveShares(bookingId, shares, invitation);
  return { services, bookingId };
}

describe('F-73 AK3: Einladungen speichern und lesen', () => {
  it('F-73 AK3: Lea speichert ohne gekoppeltes Treffen, Tom sieht genau eine Einladung mit Hallenname und Organisatorin Lea', async () => {
    const { services, bookingId } = await setup();
    expect(await services.payments?.listShares(bookingId)).toEqual(shares);
    await services.auth.signInAsDemo('tom');
    expect(await services.payments?.listSharesForViewer()).toEqual([{ bookingId: bookingId, share: shares[1], booking: invitation }]);
  });

  it('F-73 AK3: Alex ohne Anteil bekommt eine leere Liste', async () => {
    const { services } = await setup();
    await services.auth.signInAsDemo('alex');
    expect(await services.payments?.listSharesForViewer()).toEqual([]);
  });

  it('F-73 AK3: die organisierende Person bekommt keine Einladung zur eigenen Buchung', async () => {
    const { services } = await setup();
    expect(await services.payments?.listSharesForViewer()).toEqual([]);
  });

  it('F-73 AK7: eine Aufteilung mit falscher Summe wird abgelehnt und nichts gespeichert', async () => {
    const { services, bookingId } = await setupBooking();
    const wrong = shares.map((entry) => ({ ...entry, amountCents: 1000 }));
    await expect(services.payments?.saveShares(bookingId, wrong, invitation)).rejects.toThrow('Die Anteile ergeben 20 €, die Buchung kostet 50 €. Es fehlen 30 €.');
    expect(await services.payments?.listShares(bookingId)).toEqual([]);
  });

  it('F-73 AK3: Tom darf nicht für Leas Buchung einladen', async () => {
    const { services, bookingId } = await setupBooking();
    await services.auth.signInAsDemo('tom');
    await expect(services.payments?.saveShares(bookingId, shares, invitation)).rejects.toThrow('Nur die organisierende Person teilt die Kosten auf.');
  });
});
