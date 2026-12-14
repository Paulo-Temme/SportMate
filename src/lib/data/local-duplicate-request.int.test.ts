import { describe, expect, it } from 'vitest';
import { validBookingInput } from '../../../tests/fixtures/sample-venues';
import { bookingInputMessages } from '../venues/booking-validation';
import { VenueError } from '../venues/venue-error';
import { buildLocalServices } from './data-services';
import { createMemoryStorage } from './key-value-storage';

const venueId = 'demo-halle-betreiber';
const request = { ...validBookingInput, venueId, startsAt: '2027-01-12T17:00:00.000Z', endsAt: '2027-01-12T19:00:00.000Z' };

describe('F-75: doppelte Anfrage im lokalen Modus (Integration)', () => {
  it('F-75 AK3: dieselbe Anfrage zweimal wird abgelehnt, nach Ablehnen durch die Betreiberin ist sie wieder erlaubt', async () => {
    const services = buildLocalServices({ events: createMemoryStorage(), persistent: createMemoryStorage() });
    await services.auth.signInAsDemo('tom');
    const before = (await services.venues.listMyRequests()).length;
    const first = await services.venues.requestBooking(request);
    const second = services.venues.requestBooking(request);
    await expect(second).rejects.toBeInstanceOf(VenueError);
    await expect(second).rejects.toThrow('Diese Anfrage hast du schon gestellt.');
    expect(bookingInputMessages.duplicateRequest).toBe('Diese Anfrage hast du schon gestellt.');
    expect(await services.venues.listMyRequests()).toHaveLength(before + 1);

    await services.auth.signInAsDemo('hallenbetreiber');
    await services.venues.decideRequest(first.id, 'decline');
    await services.auth.signInAsDemo('tom');
    await services.venues.requestBooking(request);
    expect(await services.venues.listMyRequests()).toHaveLength(before + 2);
  });
});
