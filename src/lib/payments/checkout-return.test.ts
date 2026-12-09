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

describe('F-67 AK9 und AK10: Rückkehr mit Aufteilung (Anteil 2500)', () => {
  const tomResult = { sessionId: 'cs_test_tom', paid: true, amountCents: 2500, bookingId: 'demo-anfrage-lea', payerId: 'tom' };

  it('F-67 AK9: Toms Session ist für die angemeldete Lea fremd, nichts wird verbucht', () => {
    expect(evaluateCheckoutReturn(tomResult, 'lea', 2500)).toEqual({ kind: 'reject', message: 'Diese Zahlung gehört zu einem anderen Konto.' });
  });

  it('F-67 AK10: paid für tom, aber 1000 statt 2500, wird abgelehnt', () => {
    expect(evaluateCheckoutReturn({ ...tomResult, amountCents: 1000 }, 'tom', 2500)).toEqual({
      kind: 'reject',
      message: 'Der gezahlte Betrag passt nicht zu deinem Anteil.',
    });
  });

  it('F-67 AK5: passende Zahlung von tom wird mit payerId tom verbucht', () => {
    expect(evaluateCheckoutReturn(tomResult, 'tom', 2500)).toEqual({
      kind: 'record',
      payment: { checkoutSessionId: 'cs_test_tom', bookingId: 'demo-anfrage-lea', payerId: 'tom', amountCents: 2500 },
    });
  });
});
