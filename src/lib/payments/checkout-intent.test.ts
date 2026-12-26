// Unit-Tests des Merkzettels: Sperre „Zahlung läuft“ (F-79 AK1) und Session-Kennung aus der Stripe-Adresse (F-79 AK8).
import { describe, expect, it } from 'vitest';
import { findSessionIdInUrl, isCheckoutPending, type CheckoutIntent } from './checkout-intent';

const intent: CheckoutIntent = {
  sessionId: 'cs_test_a1',
  bookingId: 'demo-anfrage-lea',
  payerId: 'lea',
  amountCents: 5000,
  venueName: 'Halle Demo (Testdaten)',
  startsAt: '2099-12-11T17:00:00.000Z',
  endsAt: '2099-12-11T19:00:00.000Z',
  createdAt: '2026-12-12T12:00:00.000Z',
};

describe('F-79 AK1: isCheckoutPending', () => {
  it('F-79 AK1: wahr bei 29 Minuten 59 Sekunden Alter', () => {
    expect(isCheckoutPending([intent], 'demo-anfrage-lea', 'lea', new Date('2026-12-12T12:29:59.000Z'))).toBe(true);
  });

  it('F-79 AK1: falsch bei genau 30 Minuten', () => {
    expect(isCheckoutPending([intent], 'demo-anfrage-lea', 'lea', new Date('2026-12-12T12:30:00.000Z'))).toBe(false);
  });

  it('F-79 AK1: falsch bei älterem Merkzettel', () => {
    expect(isCheckoutPending([intent], 'demo-anfrage-lea', 'lea', new Date('2026-12-12T15:00:00.000Z'))).toBe(false);
  });

  it('F-79 AK1: falsch bei anderer Buchung', () => {
    expect(isCheckoutPending([intent], 'andere-buchung', 'lea', new Date('2026-12-12T12:05:00.000Z'))).toBe(false);
  });

  it('F-79 AK1: falsch bei anderer Person', () => {
    expect(isCheckoutPending([intent], 'demo-anfrage-lea', 'tom', new Date('2026-12-12T12:05:00.000Z'))).toBe(false);
  });

  it('F-79 AK1: falsch bei leerer Liste', () => {
    expect(isCheckoutPending([], 'demo-anfrage-lea', 'lea', new Date('2026-12-12T12:05:00.000Z'))).toBe(false);
  });

  it('F-79 AK1: wahr, wenn nur einer von mehreren Merkzetteln passt und frisch ist', () => {
    const old = { ...intent, sessionId: 'cs_test_alt', createdAt: '2026-12-12T09:00:00.000Z' };
    expect(isCheckoutPending([old, intent], 'demo-anfrage-lea', 'lea', new Date('2026-12-12T12:05:00.000Z'))).toBe(true);
  });
});

describe('F-79 AK8: findSessionIdInUrl', () => {
  it('F-79 AK8: findet die Kennung im Pfad der Stripe-Adresse', () => {
    expect(findSessionIdInUrl('https://checkout.stripe.com/c/pay/cs_test_a1B2c3#fidkdWxO')).toBe('cs_test_a1B2c3');
  });

  it('F-79 AK8: findet die Kennung im Suchparameter der Rückkehradresse', () => {
    expect(findSessionIdInUrl('/zahlung/rueckkehr?session_id=cs_test_e2e')).toBe('cs_test_e2e');
  });

  it('F-79 AK8: ohne Kennung ergibt es null', () => {
    expect(findSessionIdInUrl('')).toBeNull();
    expect(findSessionIdInUrl('https://example.org/zahlung')).toBeNull();
  });
});
