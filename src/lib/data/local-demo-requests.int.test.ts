// Integrationstest F-80 AK3: im lokalen Modus gibt es keine festen Anfragen; sie entstehen nur durch echte Aktionen.
import { describe, expect, it } from 'vitest';
import { accessFromServices, createRequestedBooking } from '../../../tests/fixtures/confirmed-booking';
import { buildLocalServices } from './data-services';
import { createMemoryStorage } from './key-value-storage';

function setup() {
  return buildLocalServices({ events: createMemoryStorage(), persistent: createMemoryStorage() });
}

describe('F-80 AK3: keine festen Anfragen im lokalen Modus', () => {
  it.each(['lea', 'tom'])('F-80 AK3: %s sieht in listMyRequests() keine Anfrage', async (personId) => {
    const services = setup();
    await services.auth.signInAsDemo(personId);
    expect(await services.venues.listMyRequests()).toEqual([]);
  });

  it.each(['nora', 'hallenbetreiber'])('F-80 AK3: %s sieht in listOperatorRequests() keine Anfrage', async (operatorId) => {
    const services = setup();
    await services.auth.signInAsDemo(operatorId);
    expect(await services.venues.listOperatorRequests()).toEqual([]);
  });

  it('F-80 AK3: eine echte Anfrage von Tom erscheint danach bei Nora und bei Tom, nicht bei Lea', async () => {
    const services = setup();
    const request = await createRequestedBooking(accessFromServices(services), { requesterId: 'tom' });
    expect((await services.venues.listMyRequests()).map((entry) => entry.id)).toEqual([request.id]);
    await services.auth.signInAsDemo('nora');
    expect((await services.venues.listOperatorRequests()).map((entry) => entry.id)).toEqual([request.id]);
    await services.auth.signInAsDemo('lea');
    expect(await services.venues.listMyRequests()).toEqual([]);
  });
});
