import { describe, expect, it } from 'vitest';
import { accessFromServices, createConfirmedBooking } from '../../../tests/fixtures/confirmed-booking';
import { validBookingInput } from '../../../tests/fixtures/sample-venues';
import { VenueError } from '../venues/venue-error';
import { buildLocalServices } from './data-services';
import { createMemoryStorage } from './key-value-storage';

const ownVenueId = 'demo-halle-betreiber';
const request = { ...validBookingInput, venueId: ownVenueId, startsAt: '2027-01-12T17:00:00.000Z', endsAt: '2027-01-12T19:00:00.000Z' };

function setup() {
  return buildLocalServices({ events: createMemoryStorage(), persistent: createMemoryStorage() });
}

async function expectDeleteRejected(services: ReturnType<typeof setup>, venueId: string, message: string) {
  const attempt = services.venues.deleteVenue?.(venueId);
  await expect(attempt).rejects.toBeInstanceOf(VenueError);
  await expect(attempt).rejects.toThrow(message);
}

describe('F-77: Halle löschen im lokalen Modus (Integration)', () => {
  it('F-77 AK1: die eigene Halle ohne Anfragen ist danach weder in listVenues noch in listOwnVenues', async () => {
    const services = setup();
    await services.auth.signInAsDemo('hallenbetreiber');
    await services.venues.deleteVenue?.(ownVenueId);
    expect((await services.venues.listVenues()).map((venue) => venue.id)).not.toContain(ownVenueId);
    expect((await services.venues.listOwnVenues()).map((venue) => venue.id)).not.toContain(ownVenueId);
  });

  it('F-77 AK2: offene Anfragen werden storniert mit Grund, die abgelehnte bleibt, Tom sieht Hallenname und Grund', async () => {
    const services = setup();
    await services.auth.signInAsDemo('tom');
    const day = (date: string) => ({ ...request, startsAt: `${date}T17:00:00.000Z`, endsAt: `${date}T19:00:00.000Z` });
    const open = await services.venues.requestBooking(day('2027-01-12'));
    const confirmed = await services.venues.requestBooking(day('2027-01-13'));
    const declined = await services.venues.requestBooking(day('2027-01-14'));
    await services.auth.signInAsDemo('hallenbetreiber');
    await services.venues.decideRequest(confirmed.id, 'confirm', 6000);
    await services.venues.decideRequest(declined.id, 'decline');
    await services.venues.deleteVenue?.(ownVenueId);
    await services.auth.signInAsDemo('tom');
    const mine = await services.venues.listMyRequests();
    const byId = (id: string) => mine.find((entry) => entry.id === id);
    expect(byId(open.id)).toMatchObject({ status: 'cancelled', cancelReason: 'venue_deleted', venueName: open.venueName });
    expect(byId(confirmed.id)).toMatchObject({ status: 'cancelled', cancelReason: 'venue_deleted' });
    expect(byId(declined.id)).toMatchObject({ status: 'declined' });
    expect(byId(declined.id)?.cancelReason).toBeUndefined();
  });

  it('F-77 AK2c: die Einladung zu einer Buchung der gelöschten Halle trägt den Grund', async () => {
    const services = setup();
    const info = { venueName: 'Halle Demo (Testdaten)', startsAt: '2099-12-11T17:00:00.000Z', endsAt: '2099-12-11T19:00:00.000Z', organizerName: 'Lea' };
    const { booking } = await createConfirmedBooking(accessFromServices(services));
    await services.payments?.saveShares(booking.id, [
      { userId: 'lea', displayName: 'Lea', amountCents: 2500 },
      { userId: 'tom', displayName: 'Tom', amountCents: 2500 },
    ], info);
    await services.auth.signInAsDemo('nora');
    await services.venues.deleteVenue?.('demo-halle');
    await services.auth.signInAsDemo('tom');
    expect(await services.payments?.listSharesForViewer()).toMatchObject([{ bookingId: booking.id, cancelReason: 'venue_deleted' }]);
  });

  it('F-77 AK3: fremde Halle, Gast und unbekannte Halle werden mit den vorhandenen Texten abgelehnt', async () => {
    const services = setup();
    await expectDeleteRejected(services, ownVenueId, 'Bitte zuerst anmelden.');
    await services.auth.signInAsDemo('hallenbetreiber');
    await expectDeleteRejected(services, 'demo-halle-nord', 'Nur der Betreiber dieser Halle darf sie löschen.');
    await expectDeleteRejected(services, 'gibt-es-nicht', 'Diese Halle gibt es nicht.');
    expect((await services.venues.listVenues()).map((venue) => venue.id)).toContain('demo-halle-nord');
  });

  it('F-77 AK4: die Demo-Halle von Nora ohne offene Anfragen ist löschbar', async () => {
    const services = setup();
    await services.auth.signInAsDemo('nora');
    await services.venues.deleteVenue?.('demo-halle-nord');
    expect((await services.venues.listVenues()).map((venue) => venue.id)).not.toContain('demo-halle-nord');
  });
});
