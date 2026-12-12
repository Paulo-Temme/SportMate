import { describe, expect, it } from 'vitest';
import { toOperatorRequestView } from './operator-view';
import type { BookingRequest } from './venue-model';

const request: BookingRequest = {
  id: 'demo-anfrage-lea',
  venueId: 'demo-halle',
  venueName: 'Halle Demo (Testdaten)',
  requesterId: 'lea',
  sport: 'Volleyball',
  startsAt: '2026-12-10T17:00:00.000Z',
  endsAt: '2026-12-10T19:00:00.000Z',
  groupSize: 10,
  responsibleName: 'Lea',
  contact: 'lea@example.org',
  guidePriceCents: 5000,
  status: 'confirmed',
  decidedAt: '2026-12-09T10:00:00.000Z',
  finalPriceCents: 5000,
};

describe('F-70 AK6: Sicht der Betreiberin mit Zahlungsstand (NFR-7)', () => {
  it('F-70 AK6: enthält paymentState und keine Konto-Kennungen oder Namen der Zahlenden', () => {
    const view = toOperatorRequestView(request, { state: 'partial', text: 'Zahlung: teilweise' });
    expect(view.paymentState).toEqual({ state: 'partial', text: 'Zahlung: teilweise' });
    const keys = Object.keys(view);
    for (const forbidden of ['payerId', 'requesterId', 'checkoutSessionId', 'stripeEventId']) expect(keys).not.toContain(forbidden);
    const text = JSON.stringify(view);
    expect(text).not.toContain('tom');
    expect(text).not.toContain('"lea"');
  });

  it('F-70 AK6: ohne Zahlungsstand fehlt das Feld paymentState', () => {
    expect(Object.keys(toOperatorRequestView(request))).not.toContain('paymentState');
  });
});
