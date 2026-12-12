import { describe, expect, it } from 'vitest';
import type { PaymentRecord, PaymentShare } from './payment-model';
import { buildPaymentRows, describePaymentRow, describePaymentTime, describeVenuePayment } from './payment-rows';

const shares: PaymentShare[] = [
  { userId: 'lea', displayName: 'Lea', amountCents: 2500 },
  { userId: 'tom', displayName: 'Tom', amountCents: 2500 },
];
const full = { mode: 'full' } as const;
const leaPaid: PaymentRecord = { checkoutSessionId: 'cs_test_a', bookingId: 'b', payerId: 'lea', amountCents: 2500, paidAt: '2026-12-12T17:32:00.000Z', payerName: 'Lea' };

describe('F-78 AK2: Zeitpunkt in Berliner Zeit', () => {
  it('F-78 AK2: Winterzeit ergibt „12.12.2026, 18:32“', () => {
    expect(describePaymentTime('2026-12-12T17:32:00.000Z')).toBe('12.12.2026, 18:32');
  });
  it('F-78 AK2: Sommerzeit ergibt „13.07.2026, 14:05“', () => {
    expect(describePaymentTime('2026-07-13T12:05:00Z')).toBe('13.07.2026, 14:05');
  });
  it.each([[undefined], [null], [''], ['kein-datum']])('F-78 AK2: %s ergibt „Zeitpunkt unbekannt“ ohne Ausnahme', (value) => {
    expect(describePaymentTime(value)).toBe('Zeitpunkt unbekannt');
  });
});

describe('F-78 AK3: Zeilen je Anteil', () => {
  it('F-78 AK3: Lea bezahlt, Tom offen ergibt zwei Zeilen', () => {
    expect(buildPaymentRows(shares, [leaPaid], full)).toEqual([
      { name: 'Lea', shareCents: 2500, paidCents: 2500, state: 'paid', paidAtText: '12.12.2026, 18:32' },
      { name: 'Tom', shareCents: 2500, paidCents: 0, state: 'open', paidAtText: '' },
    ]);
  });
  it('F-78 AK3: mehrere Zahlungen werden summiert, der späteste Zeitpunkt zählt', () => {
    const payments = [
      { ...leaPaid, paidAt: '2026-12-12T10:00:00.000Z', amountCents: 1000 },
      { ...leaPaid, checkoutSessionId: 'cs_test_b', paidAt: '2026-12-12T17:32:00.000Z', amountCents: 1500 },
    ];
    const [lea] = buildPaymentRows(shares, payments, full);
    expect(lea).toMatchObject({ paidCents: 2500, state: 'paid', paidAtText: '12.12.2026, 18:32' });
  });
  it('F-78 AK3: bei Anzahlung gilt „deposit_paid“, Anteile mit 0 Cent entfallen', () => {
    const rows = buildPaymentRows([...shares, { userId: 'kim', displayName: 'Kim', amountCents: 0 }], [{ ...leaPaid, amountCents: 750 }], { mode: 'deposit', depositPercent: 30 });
    expect(rows.map((row) => [row.name, row.state])).toEqual([['Lea', 'deposit_paid'], ['Tom', 'open']]);
  });
  it('F-78 AK4: Zeilentext mit und ohne Namen', () => {
    const [lea, tom] = buildPaymentRows(shares, [leaPaid], full);
    expect(describePaymentRow(lea, true)).toBe('Lea · 25 € · Bezahlt · 12.12.2026, 18:32');
    expect(describePaymentRow(tom, true)).toBe('Tom · 25 € · Offen');
    expect(describePaymentRow(lea, false)).toBe('25 € · Bezahlt · 12.12.2026, 18:32');
  });
});

describe('F-78 AK7: Altdaten ohne Name und Zeitpunkt', () => {
  it('F-78 AK7: Zahlung ohne paidAt ergibt „Zeitpunkt unbekannt“ ohne Ausnahme', () => {
    const old: PaymentRecord = { checkoutSessionId: 'cs_test_old', bookingId: 'b', payerId: 'lea', amountCents: 2500 };
    const [lea] = buildPaymentRows(shares, [old], full);
    expect(lea.paidAtText).toBe('Zeitpunkt unbekannt');
  });
  it('F-78 AK7: Betreiberzeile ohne Name und Zeitpunkt ergibt „Unbekannt“', () => {
    expect(describeVenuePayment({ amountCents: 2500 })).toBe('Unbekannt · 25 € · Zeitpunkt unbekannt');
    expect(describeVenuePayment({ payerName: 'Tom', amountCents: 2500, paidAt: '2026-12-12T17:32:00.000Z' })).toBe('Tom · 25 € · 12.12.2026, 18:32');
  });
});
