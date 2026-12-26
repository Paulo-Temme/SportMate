// Integration im Demo-Modus: Anmeldung (Demo-Person), Hallen und Anfragen teilen dieselbe Sitzung (F-43, F-33, F-35, F-49, F-50).
import { describe, expect, it } from 'vitest';
import { buildLocalServices } from '../../src/lib/data/data-services';
import { createMemoryStorage } from '../../src/lib/data/key-value-storage';
import { validVenueInput } from '../fixtures/sample-venues';

function createServices() {
  return buildLocalServices({ events: createMemoryStorage(), persistent: createMemoryStorage() });
}

describe('F-42/F-43: Halle anbieten über die Dienste des Demo-Modus', () => {
  it('F-43 AK7: Sam schaltet die Demo-Rolle ein, legt eine Halle an, sie ist für Gäste auffindbar', async () => {
    const services = createServices();
    await services.auth.signInAsDemo('sam');
    if (!services.venues.setDemoOperatorRole) throw new Error('Demo-Umschalter fehlt');
    await services.venues.setDemoOperatorRole(true);
    const saved = await services.venues.saveVenue(validVenueInput);

    expect((await services.venues.listOwnVenues()).map((venue) => venue.id)).toEqual([saved.id]);
    await services.auth.signOut();
    expect((await services.venues.listVenues()).map((venue) => venue.name)).toContain('Testhalle Sam (Testdaten)');
    expect(await services.venues.getVenue(saved.id)).toMatchObject({ operatorName: 'Sam', isViewerOperator: false });
  });

  it('F-42 AK1: Nora sieht ihre beiden Demohallen als eigene', async () => {
    const services = createServices();
    await services.auth.signInAsDemo('nora');
    expect((await services.venues.listOwnVenues()).map((venue) => venue.name)).toEqual(['Halle Demo (Testdaten)', 'Sporthalle Nord (Testdaten)']);
  });
});

describe('F-35: Anfrage → Bestätigung → Stornierung über die Dienste des Demo-Modus', () => {
  it('F-35 AK1, F-40 AK3: Lea fragt an, Nora bestätigt, Lea sieht "confirmed" und storniert die bestätigte Buchung', async () => {
    const services = createServices();
    await services.auth.signInAsDemo('lea');
    const venue = (await services.venues.listVenues()).find((candidate) => candidate.name === 'Halle Demo (Testdaten)');
    expect(venue).toBeDefined();
    // Drei Tage nach heute, 10:00–11:00 Uhr Berliner Zeit: liegt sicher in der Zukunft und im Zeitfenster 08–22 Uhr.
    const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date(Date.now() + 3 * 86_400_000));
    const startsAt = new Date(`${day}T10:00:00+01:00`).toISOString();
    const endsAt = new Date(`${day}T11:00:00+01:00`).toISOString();
    const created = await services.venues.requestBooking({
      venueId: venue!.id,
      sport: 'Badminton',
      startsAt,
      endsAt,
      groupSize: 4,
      responsibleName: 'Lea',
      contact: 'lea@example.org',
      rulesAccepted: true,
    });

    await services.auth.signInAsDemo('nora');
    expect((await services.venues.decideRequest(created.id, 'confirm')).status).toBe('confirmed');

    await services.auth.signInAsDemo('lea');
    expect((await services.venues.listMyRequests()).find((request) => request.id === created.id)?.status).toBe('confirmed');
    expect((await services.venues.cancelRequest(created.id)).status).toBe('cancelled');
  });
});

describe('F-33 Fassung 2: Anfrage ohne Sportart, Person aus dem Konto, über die Dienste des Demo-Modus', () => {
  it('F-33 AK9: Lea fragt ohne Sportart an, Name und Kontakt kommen aus dem Konto, Nora sieht sie ohne Sportart', async () => {
    const services = createServices();
    await services.auth.signInAsDemo('lea');
    const venue = (await services.venues.listVenues()).find((candidate) => candidate.name === 'Halle Demo (Testdaten)');
    const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date(Date.now() + 3 * 86_400_000));
    const created = await services.venues.requestBooking({
      venueId: venue!.id,
      sport: null,
      startsAt: new Date(`${day}T10:00:00+01:00`).toISOString(),
      endsAt: new Date(`${day}T11:00:00+01:00`).toISOString(),
      groupSize: 4,
      responsibleName: 'ignoriert',
      contact: 'ignoriert@example.org',
      rulesAccepted: true,
    });
    expect(created).toMatchObject({ sport: null, responsibleName: 'Lea', contact: 'Demo-Konto ohne E-Mail', status: 'requested' });

    await services.auth.signInAsDemo('nora');
    const seen = (await services.venues.listOperatorRequests()).find((request) => request.id === created.id);
    expect(seen).toMatchObject({ sport: null, responsibleName: 'Lea', contact: 'Demo-Konto ohne E-Mail' });
    expect(seen).not.toHaveProperty('requesterId');
  });
});
