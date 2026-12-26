// Unit-Tests: Statustext mit Grund und Zahlungsregel bei gelöschter Halle (F-77).
import { describe, expect, it } from 'vitest';
import { checkPaymentAllowed } from '../payments/payment-rules';
import { describeBookingStatus } from './booking-status';
import type { BookingRequest } from './venue-model';

describe('F-77 AK2b: describeBookingStatus mit Grund', () => {
  it('F-77 AK2b: storniert mit Grund venue_deleted nennt die gelöschte Halle', () => {
    expect(describeBookingStatus('cancelled', 'venue_deleted')).toBe('Storniert – Halle wurde gelöscht');
  });

  it('F-77 AK2b: storniert ohne Grund bleibt „Storniert“, andere Status ignorieren den Grund', () => {
    expect(describeBookingStatus('cancelled')).toBe('Storniert');
    expect(describeBookingStatus('confirmed', 'venue_deleted')).toBe('Bestätigt');
  });
});

describe('F-77 AK2c: Zahlungsregel bei gelöschter Halle', () => {
  const booking: BookingRequest = {
    id: 'anfrage-1',
    venueId: 'halle',
    venueName: 'Halle',
    sport: 'Badminton',
    startsAt: '2099-12-11T17:00:00.000Z',
    endsAt: '2099-12-11T19:00:00.000Z',
    groupSize: 8,
    responsibleName: 'Lea',
    contact: 'lea@example.org',
    guidePriceCents: 5000,
    status: 'cancelled',
    cancelReason: 'venue_deleted',
    requesterId: 'lea',
    decidedAt: null,
    finalPriceCents: 5000,
  };
  const shares = [
    { userId: 'lea', displayName: 'Lea', amountCents: 2500 },
    { userId: 'tom', displayName: 'Tom', amountCents: 2500 },
  ];
  const now = new Date('2099-01-01T00:00:00.000Z');

  it('F-77 AK2c: die anfragende Person und eine eingeladene Person dürfen nicht mehr zahlen', () => {
    const expected = { allowed: false, reason: 'Diese Anfrage ist bereits abgeschlossen.' };
    expect(checkPaymentAllowed({ booking, payments: [], viewerId: 'lea' }, now)).toEqual(expected);
    expect(checkPaymentAllowed({ booking, payments: [], viewerId: 'tom', shares }, now)).toEqual(expected);
  });
});
