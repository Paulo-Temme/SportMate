import { describe, expect, it } from 'vitest';
import { evaluateCheckoutReturn } from './checkout-return';

const paidResult = { sessionId: 'cs_test_a1', paid: true, amountCents: 5000, bookingId: 'demo-anfrage-lea', payerId: 'lea' };

describe('F-64 AK17 bis AK20: evaluateCheckoutReturn', () => {
  it('F-64 AK17: passende bezahlte Session wird verbucht', () => {
    expect(evaluateCheckoutReturn(paidResult, 'lea', 5000)).toEqual({
      kind: 'record',
      payment: { checkoutSessionId: 'cs_test_a1', bookingId: 'demo-anfrage-lea', payerId: 'lea', amountCents: 5000 },
    });
  });

  it('F-64 AK18: Session einer anderen Person (Tom) wird abgelehnt', () => {
    expect(evaluateCheckoutReturn(paidResult, 'tom', 5000)).toEqual({ kind: 'reject', message: 'Diese Zahlung gehört zu einem anderen Konto.' });
  });

  it('F-64 AK19: nicht bezahlte Session wird abgelehnt', () => {
    expect(evaluateCheckoutReturn({ ...paidResult, paid: false }, 'lea', 5000)).toEqual({ kind: 'reject', message: 'Die Zahlung ist noch nicht abgeschlossen.' });
  });

  it('F-64 AK20: gezahlte 1000 bei erwarteten 5000 werden abgelehnt', () => {
    expect(evaluateCheckoutReturn({ ...paidResult, amountCents: 1000 }, 'lea', 5000)).toEqual({
      kind: 'reject',
      message: 'Der gezahlte Betrag passt nicht zu deinem Anteil.',
    });
  });

  it('F-64 AK20: ein höherer gezahlter Betrag als erwartet wird ebenfalls abgelehnt', () => {
    expect(evaluateCheckoutReturn({ ...paidResult, amountCents: 5001 }, 'lea', 5000)).toMatchObject({ kind: 'reject' });
  });
});
