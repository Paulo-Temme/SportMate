import { describe, expect, it } from 'vitest';
import { validBookingInput } from '../../../tests/fixtures/sample-venues';
import { createMemoryStorage } from './key-value-storage';
import { buildLocalServices } from './data-services';

const futureStart = { startsAt: '2027-01-12T17:00:00.000Z', endsAt: '2027-01-12T19:00:00.000Z' };

async function setupWithTomRequest() {
  const services = buildLocalServices({ events: createMemoryStorage(), persistent: createMemoryStorage() });
  const venueId = 'demo-halle-betreiber';
  await services.auth.signInAsDemo('tom');
  const request = await services.venues.requestBooking({ ...validBookingInput, ...futureStart, venueId, responsibleName: 'Tom' });
  await services.auth.signInAsDemo('hallenbetreiber');
  return { services, venueId, request };
}

describe('F-72: Demo-Konto Hallenbetreiber (Integration)', () => {
  it('F-72 AK4: hallenbetreiber ist Betreiber, sieht genau seine Halle und Toms Anfrage', async () => {
    const { services, venueId, request } = await setupWithTomRequest();
    expect(await services.venues.isOperator()).toBe(true);
    expect((await services.venues.listOwnVenues()).map((venue) => venue.id)).toEqual([venueId]);
    expect((await services.venues.listOperatorRequests()).map((entry) => entry.id)).toContain(request.id);
  });

  it('F-72 AK5: Bestätigung mit Endpreis ergibt confirmed mit Endpreis', async () => {
    const { services, request } = await setupWithTomRequest();
    const decided = await services.venues.decideRequest(request.id, 'confirm', 6000);
    expect(decided).toMatchObject({ status: 'confirmed', finalPriceCents: 6000 });
  });
});
