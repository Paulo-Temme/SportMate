// Integration im Demo-Modus: Anmeldung (Demo-Person), Hallen und Anfragen teilen dieselbe Sitzung (F-36, F-33, F-35, F-37, F-38).
import { describe, expect, it } from 'vitest';
import { buildLocalServices } from '../../src/lib/data/data-services';
import { createMemoryStorage } from '../../src/lib/data/key-value-storage';
import { validVenueInput } from '../fixtures/sample-venues';

function createServices() {
  return buildLocalServices({ events: createMemoryStorage(), persistent: createMemoryStorage() });
}

describe('F-36: Halle anbieten über die Dienste des Demo-Modus', () => {
  it('F-36 AK2: Sam schaltet die Rolle ein, legt eine Halle an, sie ist für Gäste auffindbar', async () => {
    const services = createServices();
    await services.auth.signInAsDemo('sam');
    await services.venues.setOperator(true);
    const saved = await services.venues.saveVenue(validVenueInput);

    expect((await services.venues.listOwnVenues()).map((venue) => venue.id)).toEqual([saved.id]);
    await services.auth.signOut();
    expect((await services.venues.listVenues()).map((venue) => venue.name)).toContain('Testhalle Sam (Testdaten)');
    expect(await services.venues.getVenue(saved.id)).toMatchObject({ operatorName: 'Sam', isViewerOperator: false });
  });

  it('F-36 AK4: Nora sieht ihre beiden Demohallen als eigene', async () => {
    const services = createServices();
    await services.auth.signInAsDemo('nora');
    expect((await services.venues.listOwnVenues()).map((venue) => venue.name)).toEqual(['Halle Demo (Testdaten)', 'Sporthalle Nord (Testdaten)']);
  });
});
