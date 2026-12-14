import { describe, expect, it } from 'vitest';
import { buildBooking } from '../../../tests/fixtures/sample-venues';
import { checkPaymentAllowed } from './payment-rules';
import type { PaymentRecord } from './payment-model';

// Jetzt = 10.12.2026, 12:00 Uhr Berliner Zeit. Demo-Buchung demo-anfrage-lea: 11.12.2026 18:00–20:00, bestätigt, Endpreis 5000.
const now = new Date('2026-12-10T11:00:00Z');
const leaBooking = buildBooking({
  id: 'demo-anfrage-lea',
  status: 'confirmed',
  requesterId: 'lea',
  startsAt: '2026-12-11T17:00:00.000Z',
  endsAt: '2026-12-11T19:00:00.000Z',
  guidePriceCents: 5000,
  finalPriceCents: 5000,
});
const leaPayment: PaymentRecord = { checkoutSessionId: 'cs_test_a1', bookingId: 'demo-anfrage-lea', payerId: 'lea', amountCents: 5000 };

function check(overrides: Partial<typeof leaBooking>, viewerId = 'lea', payments: PaymentRecord[] = [], at: Date = now) {
  return checkPaymentAllowed({ booking: { ...leaBooking, ...overrides }, payments, viewerId }, at);
}

describe('F-64 AK5: Zahlung erlaubt', () => {
  it('F-64 AK5: Lea darf den Endpreis 5000 zahlen', () => {
    expect(check({})).toEqual({ allowed: true, amountCents: 5000 });
  });

  it('F-64 AK5: bei Endpreis 4500 und Richtpreis 5000 zahlt sie 4500', () => {
    expect(check({ finalPriceCents: 4500, guidePriceCents: 5000 })).toEqual({ allowed: true, amountCents: 4500 });
  });
});

describe('F-64 AK6 bis AK10: Fehlerfälle', () => {
  it('F-64 AK6: ohne Endpreis nicht erlaubt', () => {
    expect(check({ finalPriceCents: null })).toEqual({ allowed: false, reason: 'Der Betreiber hat noch keinen Endpreis festgelegt.' });
  });

  it('F-64 AK7: angefragte Buchung erst nach Bestätigung', () => {
    expect(check({ status: 'requested' })).toEqual({ allowed: false, reason: 'Bezahlen ist erst nach der Bestätigung durch den Betreiber möglich.' });
  });

  it.each(['declined', 'cancelled'] as const)('F-64 AK7: Status %s ist abgeschlossen', (status) => {
    expect(check({ status })).toEqual({ allowed: false, reason: 'Diese Anfrage ist bereits abgeschlossen.' });
  });

  it('F-64 AK8: Tom ist nicht die anfragende Person', () => {
    expect(check({}, 'tom')).toEqual({ allowed: false, reason: 'Nur die anfragende Person kann diese Buchung bezahlen.' });
  });

  it('F-64 AK9: bereits bezahlt (Zahlung über 5000 zu demo-anfrage-lea)', () => {
    expect(check({}, 'lea', [leaPayment])).toEqual({ allowed: false, reason: 'Diese Buchung ist bereits bezahlt.' });
  });

  it('F-64 AK9: eine Zahlung zu einer anderen Buchung sperrt nicht', () => {
    expect(check({}, 'lea', [{ ...leaPayment, bookingId: 'andere-buchung' }])).toEqual({ allowed: true, amountCents: 5000 });
  });

  it('F-64 AK10: ab Beginn (11.12. 18:00) „Der Termin hat bereits begonnen.“', () => {
    expect(check({}, 'lea', [], new Date('2026-12-11T17:00:00Z'))).toEqual({ allowed: false, reason: 'Der Termin hat bereits begonnen.' });
  });

  it('F-64 AK10: eine Minute vor Beginn ist Bezahlen noch erlaubt', () => {
    expect(check({}, 'lea', [], new Date('2026-12-11T16:59:00Z'))).toEqual({ allowed: true, amountCents: 5000 });
  });
});

describe('F-64 AK11: Randwerte der Stripe-Grenzen', () => {
  it('F-64 AK11: Endpreis 0 ist „Kostenlos – nichts zu bezahlen.“', () => {
    expect(check({ finalPriceCents: 0 })).toEqual({ allowed: false, reason: 'Kostenlos – nichts zu bezahlen.' });
  });

  it('F-64 AK11: 49 Cent liegen unter der Stripe-Grenze', () => {
    expect(check({ finalPriceCents: 49 })).toEqual({ allowed: false, reason: 'Beträge unter 0,50 € lassen sich nicht online bezahlen.' });
  });

  it('F-64 AK11: 50 Cent sind erlaubt', () => {
    expect(check({ finalPriceCents: 50 })).toEqual({ allowed: true, amountCents: 50 });
  });

  it('F-64 AK11: 99 999 999 Cent sind erlaubt', () => {
    expect(check({ finalPriceCents: 99_999_999 })).toEqual({ allowed: true, amountCents: 99_999_999 });
  });

  it('F-64 AK11: 100 000 000 Cent liegen über der Stripe-Grenze', () => {
    expect(check({ finalPriceCents: 100_000_000 })).toEqual({ allowed: false, reason: 'Beträge über 999.999,99 € lassen sich nicht online bezahlen.' });
  });
});

describe('F-64 AK11a: Überlauf', () => {
  it('F-64 AK11a: Number.MAX_SAFE_INTEGER meldet die Obergrenze-Meldung', () => {
    expect(check({ finalPriceCents: Number.MAX_SAFE_INTEGER })).toEqual({ allowed: false, reason: 'Beträge über 999.999,99 € lassen sich nicht online bezahlen.' });
  });

  it.each([9_007_199_254_740_992, Number.POSITIVE_INFINITY])('F-64 AK11a: %s ist „Dieser Betrag ist ungültig.“ und wirft nicht', (cents) => {
    expect(check({ finalPriceCents: cents })).toEqual({ allowed: false, reason: 'Dieser Betrag ist ungültig.' });
  });
});

describe('F-65 AK7 und AK8: checkPaymentAllowed mit Zahlungsart', () => {
  const deposit20 = { mode: 'deposit', depositPercent: 20 } as const;

  it('F-65 AK8: Anzahlung 20 % von 5000 ergibt den zahlbaren Betrag 1000', () => {
    expect(checkPaymentAllowed({ booking: leaBooking, payments: [], viewerId: 'lea', plan: deposit20 }, now)).toEqual({ allowed: true, amountCents: 1000 });
  });

  it('F-65 AK8: Anzahlung 20 % von 3334 ergibt 667 (kaufmännisch gerundet)', () => {
    expect(checkPaymentAllowed({ booking: { ...leaBooking, finalPriceCents: 3334 }, payments: [], viewerId: 'lea', plan: deposit20 }, now)).toEqual({
      allowed: true,
      amountCents: 667,
    });
  });

  it('F-65 AK8: ohne Plan gilt „voll“ und es bleibt beim Endpreis', () => {
    expect(checkPaymentAllowed({ booking: leaBooking, payments: [], viewerId: 'lea', plan: { mode: 'full' } }, now)).toEqual({ allowed: true, amountCents: 5000 });
  });

  it('F-65 AK8: eine Anzahlung unter 50 Cent (1 % von 4000) wird mit der Stripe-Grenze abgelehnt', () => {
    expect(
      checkPaymentAllowed({ booking: { ...leaBooking, finalPriceCents: 4000 }, payments: [], viewerId: 'lea', plan: { mode: 'deposit', depositPercent: 1 } }, now),
    ).toEqual({ allowed: false, reason: 'Beträge unter 0,50 € lassen sich nicht online bezahlen.' });
  });

  it('F-65 AK7: nach der Anzahlung über 1000 ist der App-Betrag erledigt: „Diese Buchung ist bereits bezahlt.“', () => {
    const paid: PaymentRecord = { ...leaPayment, amountCents: 1000 };
    expect(checkPaymentAllowed({ booking: leaBooking, payments: [paid], viewerId: 'lea', plan: deposit20 }, now)).toEqual({
      allowed: false,
      reason: 'Diese Buchung ist bereits bezahlt.',
    });
  });
});

describe('F-67 AK5 bis AK8: eigener Anteil bezahlen', () => {
  // Aufteilung wie im Szenario: lea 2500, tom 2500 (Demo-Treffen nur Lea und Tom).
  const split = [
    { userId: 'lea', displayName: 'Lea', amountCents: 2500 },
    { userId: 'tom', displayName: 'Tom', amountCents: 2500 },
  ];
  const tomPayment: PaymentRecord = { checkoutSessionId: 'cs_test_tom', bookingId: 'demo-anfrage-lea', payerId: 'tom', amountCents: 2500 };

  it('F-67 AK5: Tom ohne Zahlung darf seinen Anteil 2500 zahlen', () => {
    expect(checkPaymentAllowed({ booking: leaBooking, payments: [], viewerId: 'tom', shares: split }, now)).toEqual({ allowed: true, amountCents: 2500 });
  });

  it('F-67 AK6: nach Toms Zahlung ist für Tom „Dein Anteil ist bereits bezahlt.“, für Lea bleibt 2500 erlaubt', () => {
    expect(checkPaymentAllowed({ booking: leaBooking, payments: [tomPayment], viewerId: 'tom', shares: split }, now)).toEqual({
      allowed: false,
      reason: 'Dein Anteil ist bereits bezahlt.',
    });
    expect(checkPaymentAllowed({ booking: leaBooking, payments: [tomPayment], viewerId: 'lea', shares: split }, now)).toEqual({ allowed: true, amountCents: 2500 });
  });

  it('F-67 AK7: Kim ohne Anteil bekommt „Für dich ist kein Anteil an dieser Halle eingetragen.“', () => {
    expect(checkPaymentAllowed({ booking: leaBooking, payments: [], viewerId: 'kim', shares: split }, now)).toEqual({
      allowed: false,
      reason: 'Für dich ist kein Anteil an dieser Halle eingetragen.',
    });
  });

  it.each(['lea', 'tom'])('F-67 AK8: bei stornierter Buchung ist für %s „Diese Anfrage ist bereits abgeschlossen.“', (viewerId) => {
    expect(checkPaymentAllowed({ booking: { ...leaBooking, status: 'cancelled' }, payments: [], viewerId, shares: split }, now)).toEqual({
      allowed: false,
      reason: 'Diese Anfrage ist bereits abgeschlossen.',
    });
  });

  it('F-67 AK5: bei Anzahlung 20 % zahlt Tom 500 Cent seines Anteils', () => {
    expect(
      checkPaymentAllowed({ booking: leaBooking, payments: [], viewerId: 'tom', shares: split, plan: { mode: 'deposit', depositPercent: 20 } }, now),
    ).toEqual({ allowed: true, amountCents: 500 });
  });
});
