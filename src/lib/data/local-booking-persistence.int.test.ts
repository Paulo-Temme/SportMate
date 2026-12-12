// Integrationstest F-81 AK1-AK4: Anfragen überstehen das Neuladen (gemeinsamer dauerhafter Speicher), Hallen und Treffen nicht.
import { describe, expect, it } from 'vitest';
import { accessFromServices, createConfirmedBooking, createRequestedBooking } from '../../../tests/fixtures/confirmed-booking';
import { validBookingInput, validVenueInput } from '../../../tests/fixtures/sample-venues';
import { buildLocalServices } from './data-services';
import { createMemoryStorage } from './key-value-storage';

const requestsKey = 'sportmate.booking-requests.v1';

/** Neuladen: neue Dienste, neuer Arbeitsspeicher, derselbe dauerhafte Speicher. */
function build(persistent = createMemoryStorage()) {
  return { persistent, services: buildLocalServices({ events: createMemoryStorage(), persistent }) };
}

describe('F-81 AK1: bestätigte Anfrage überlebt das Neuladen', () => {
  it('F-81 AK1: Tom und die Betreiberin sehen dieselbe bestätigte Anfrage mit Endpreis', async () => {
    const first = build();
    const { booking } = await createConfirmedBooking(accessFromServices(first.services), { requesterId: 'tom', finalPriceCents: 7000 });
    const reloaded = build(first.persistent).services;
    expect(await reloaded.venues.listMyRequests()).toEqual([booking]);
    expect((await reloaded.venues.listMyRequests())[0]).toMatchObject({ status: 'confirmed', finalPriceCents: 7000 });
    await reloaded.auth.signInAsDemo('nora');
    expect((await reloaded.venues.listOperatorRequests()).map((entry) => entry.id)).toEqual([booking.id]);
  });
});

describe('F-81 AK2: Stornieren, Ablehnen und Hallenlöschen werden gespeichert', () => {
  it('F-81 AK2: stornierte Anfrage bleibt storniert', async () => {
    const first = build();
    const { booking } = await createConfirmedBooking(accessFromServices(first.services), { requesterId: 'tom' });
    await first.services.venues.cancelRequest(booking.id);
    const mine = await build(first.persistent).services.venues.listMyRequests();
    expect(mine.find((entry) => entry.id === booking.id)?.status).toBe('cancelled');
  });

  it('F-81 AK2: abgelehnte Anfrage bleibt abgelehnt', async () => {
    const first = build();
    const requested = await createRequestedBooking(accessFromServices(first.services), { requesterId: 'tom' });
    await first.services.auth.signInAsDemo('nora');
    await first.services.venues.decideRequest(requested.id, 'decline');
    const reloaded = build(first.persistent).services;
    await reloaded.auth.signInAsDemo('tom');
    expect((await reloaded.venues.listMyRequests())[0]).toMatchObject({ id: requested.id, status: 'declined' });
  });

  it('F-81 AK2: beim Löschen der Halle stornierte Anfrage trägt den Grund auch nach dem Neuladen', async () => {
    const first = build();
    const { booking } = await createConfirmedBooking(accessFromServices(first.services), { requesterId: 'tom' });
    await first.services.auth.signInAsDemo('nora');
    await first.services.venues.deleteVenue?.(booking.venueId);
    const reloaded = build(first.persistent).services;
    await reloaded.auth.signInAsDemo('tom');
    expect((await reloaded.venues.listMyRequests())[0]).toMatchObject({ status: 'cancelled', cancelReason: 'venue_deleted' });
  });
});

describe('F-81 AK3: beschädigter Speicher', () => {
  it.each(['{kaputt', '{"a":1}', '"text"', '42'])('F-81 AK3: %s ergibt eine leere Liste, die nächste Anfrage überschreibt sauber', async (stored) => {
    const { persistent, services } = build();
    persistent.setItem(requestsKey, stored);
    await services.auth.signInAsDemo('tom');
    expect(await services.venues.listMyRequests()).toEqual([]);
    const created = await createRequestedBooking(accessFromServices(services), { requesterId: 'tom' });
    expect((await build(persistent).services.venues.listMyRequests()).map((entry) => entry.id)).toEqual([created.id]);
    expect(Array.isArray(JSON.parse(persistent.getItem(requestsKey) ?? ''))).toBe(true);
  });
});

describe('F-81 AK4: Anfrage zu einer Halle, die es nach dem Neuladen nicht mehr gibt', () => {
  it('F-81 AK4: Tom sieht sie mit Hallenname, nichts wirft, die Betreiberliste bleibt leer', async () => {
    const first = build();
    await first.services.auth.signInAsDemo('nora');
    const venue = await first.services.venues.saveVenue(validVenueInput);
    await first.services.auth.signInAsDemo('tom');
    const request = await first.services.venues.requestBooking({ ...validBookingInput, venueId: venue.id, startsAt: '2027-01-11T17:00:00.000Z', endsAt: '2027-01-11T19:00:00.000Z' });
    const reloaded = build(first.persistent).services;
    expect(await reloaded.venues.getVenue(venue.id)).toBeNull();
    expect(await reloaded.venues.listMyRequests()).toEqual([request]);
    expect((await reloaded.venues.listMyRequests())[0]?.venueName).toBe(validVenueInput.name);
    await expect(reloaded.payments?.listPayments(request.id)).resolves.toEqual([]);
    await reloaded.auth.signInAsDemo('nora');
    expect(await reloaded.venues.listOperatorRequests()).toEqual([]);
  });
});
