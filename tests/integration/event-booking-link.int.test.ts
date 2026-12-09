// Integration im Demo-Modus: Treffen mit bestätigter Hallenbuchung erstellen (Treffen- und Hallen-Speicher teilen die Sitzung) (F-50).
import { describe, expect, it } from 'vitest';
import { buildLocalServices } from '../../src/lib/data/data-services';
import { createMemoryStorage } from '../../src/lib/data/key-value-storage';
import { validInput } from '../fixtures/sample-events';

async function setupWithLeasBooking() {
  const services = buildLocalServices({ events: createMemoryStorage(), persistent: createMemoryStorage() });
  await services.auth.signInAsDemo('lea');
  const booking = (await services.venues.listMyRequests()).find((request) => request.status === 'confirmed');
  if (!booking) throw new Error('Demobuchung von Lea fehlt');
  return { services, booking };
}

/** Lea organisiert seit F-66 das Demo-Treffen an derselben Buchung (morgen 18–20); ein abgesagtes Treffen blockiert die Zeit nicht (F-53). */
async function cancelDemoMeeting(services: Awaited<ReturnType<typeof setupWithLeasBooking>>['services'], bookingId: string) {
  const demoMeeting = (await services.events.listEvents()).find((event) => event.bookingId === bookingId);
  if (!demoMeeting) throw new Error('Demo-Treffen an der Buchung fehlt');
  await services.events.cancelEvent(demoMeeting.id);
}

describe('F-50: Treffen mit gebuchter Halle im Demo-Modus', () => {
  it('F-50 AK4: Lea erstellt mit ihrer bestätigten Buchung ein Treffen, es trägt die Buchung', async () => {
    const { services, booking } = await setupWithLeasBooking();
    await cancelDemoMeeting(services, booking.id);
    const created = await services.events.createEvent({
      ...validInput,
      locationName: 'Halle Demo (Testdaten)',
      startsAt: booking.startsAt,
      endsAt: booking.endsAt,
      bookingId: booking.id,
    });
    expect(created.bookingId).toBe(booking.id);
    expect((await services.events.getEvent(created.id))?.bookingId).toBe(booking.id);
  });

  it('F-50 AK4: Treffen ohne Buchung haben keine', async () => {
    const { services } = await setupWithLeasBooking();
    const events = await services.events.listEvents();
    // Einzige Ausnahme: das feste Demo-Treffen an Leas Buchung (F-66 AK22).
    const withoutBooking = events.filter((event) => event.title !== 'Badminton in der Halle (Testdaten)');
    expect(withoutBooking.length).toBeGreaterThan(0);
    expect(withoutBooking.every((event) => event.bookingId === undefined)).toBe(true);
  });

  it('F-50 AK3: Treffen außerhalb der Buchungszeit oder mit fremder Buchung wird abgelehnt (Feld Beginn)', async () => {
    const { services, booking } = await setupWithLeasBooking();
    const outside = new Date(Date.parse(booking.endsAt) + 30 * 60_000).toISOString();
    await expect(services.events.createEvent({ ...validInput, startsAt: booking.startsAt, endsAt: outside, bookingId: booking.id })).rejects.toMatchObject({
      message: 'Das Treffen muss im Zeitraum der Hallenbuchung liegen.',
      field: 'startsAt',
    });
    await expect(services.events.createEvent({ ...validInput, startsAt: booking.startsAt, endsAt: booking.endsAt, bookingId: 'gibt-es-nicht' })).rejects.toThrow(
      'Diese Hallenbuchung gibt es nicht.',
    );
    await services.auth.signInAsDemo('tom');
    await expect(services.events.createEvent({ ...validInput, startsAt: booking.startsAt, endsAt: booking.endsAt, bookingId: booking.id })).rejects.toThrow(
      'Nur eigene Hallenbuchungen können verknüpft werden.',
    );
  });

  it('F-50 AK5: nach dem Stornieren der Buchung zeigt das Treffen keine gebuchte Halle mehr', async () => {
    const { services, booking } = await setupWithLeasBooking();
    await cancelDemoMeeting(services, booking.id);
    const created = await services.events.createEvent({ ...validInput, startsAt: booking.startsAt, endsAt: booking.endsAt, bookingId: booking.id });
    await services.venues.cancelRequest(booking.id);
    expect((await services.events.getEvent(created.id))?.bookingId).toBeUndefined();
  });
});
