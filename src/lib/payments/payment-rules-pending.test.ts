// Unit-Test der Sperre „Zahlung läuft noch.“ in der Zahlregel (F-79 AK3).
import { describe, expect, it } from 'vitest';
import type { BookingRequest } from '../venues/venue-model';
import type { CheckoutIntent } from './checkout-intent';
import { checkPaymentAllowed, checkSharePayable } from './payment-rules';

const booking: BookingRequest = {
  id: 'demo-anfrage-lea',
  venueId: 'halle-demo',
  venueName: 'Halle Demo (Testdaten)',
  sport: 'Badminton',
  startsAt: '2099-12-11T17:00:00.000Z',
  endsAt: '2099-12-11T19:00:00.000Z',
  groupSize: 8,
  responsibleName: 'Lea',
  contact: 'lea@example.org',
  guidePriceCents: 5000,
  status: 'confirmed',
  requesterId: 'lea',
  decidedAt: '2099-12-01T10:00:00.000Z',
  finalPriceCents: 5000,
};
const pendingIntent: CheckoutIntent = {
  sessionId: 'cs_test_a1',
  bookingId: 'demo-anfrage-lea',
  payerId: 'lea',
  amountCents: 5000,
  venueName: 'Halle Demo (Testdaten)',
  startsAt: booking.startsAt,
  endsAt: booking.endsAt,
  createdAt: '2026-12-12T12:00:00.000Z',
};
const now = new Date('2026-12-12T12:05:00.000Z');

describe('F-79 AK3: checkPaymentAllowed mit laufender Zahlung', () => {
  it('F-79 AK3: lehnt mit „Zahlung läuft noch.“ ab, wenn ein Merkzettel übergeben ist', () => {
    const result = checkPaymentAllowed({ booking, payments: [], viewerId: 'lea', pendingIntent }, now);
    expect(result).toEqual({ allowed: false, reason: 'Zahlung läuft noch.' });
  });

  it('F-79 AK3: ohne Merkzettel bleibt alles beim Alten', () => {
    expect(checkPaymentAllowed({ booking, payments: [], viewerId: 'lea' }, now)).toEqual({ allowed: true, amountCents: 5000 });
    expect(checkPaymentAllowed({ booking, payments: [], viewerId: 'lea', pendingIntent: null }, now)).toEqual({ allowed: true, amountCents: 5000 });
  });

  it('F-79 AK3: eine verbuchte Zahlung hat Vorrang vor dem Merkzettel', () => {
    const payments = [{ checkoutSessionId: 'cs_test_a0', bookingId: booking.id, payerId: 'lea', amountCents: 5000 }];
    expect(checkPaymentAllowed({ booking, payments, viewerId: 'lea', pendingIntent }, now)).toEqual({ allowed: false, reason: 'Diese Buchung ist bereits bezahlt.' });
  });

  it('F-79 AK3: auch der Anteil (Einladung, Treffen) wird mit Merkzettel gesperrt', () => {
    expect(checkSharePayable(2500, { mode: 'full' }, pendingIntent)).toEqual({ allowed: false, reason: 'Zahlung läuft noch.' });
    expect(checkSharePayable(2500, { mode: 'full' })).toEqual({ allowed: true, amountCents: 2500 });
  });
});
