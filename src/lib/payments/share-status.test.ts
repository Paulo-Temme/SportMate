import { describe, expect, it } from 'vitest';
import { describeShareStatus } from './share-status';

describe('F-65 AK7: describeShareStatus', () => {
  it('F-65 AK7: Anzahlung 20 %, Anteil 5000, 1000 gezahlt ergibt deposit_paid', () => {
    expect(describeShareStatus({ shareCents: 5000, plan: { mode: 'deposit', depositPercent: 20 }, paidCents: 1000 })).toEqual({
      state: 'deposit_paid',
      text: 'Anzahlung bezahlt: 10 € · Rest 40 € vor Ort',
    });
  });

  it('F-65 AK7: Anzahlung 20 % ohne Zahlung ergibt open', () => {
    expect(describeShareStatus({ shareCents: 5000, plan: { mode: 'deposit', depositPercent: 20 }, paidCents: 0 })).toEqual({
      state: 'open',
      text: 'Offen: Anzahlung 10 € · Rest 40 € vor Ort',
    });
  });

  it('F-65 AK7: Plan „voll“ mit 5000 bezahlt ergibt paid „Bezahlt: 50 €“', () => {
    expect(describeShareStatus({ shareCents: 5000, plan: { mode: 'full' }, paidCents: 5000 })).toEqual({ state: 'paid', text: 'Bezahlt: 50 €' });
  });

  it('F-65 AK7: Plan „voll“ ohne Zahlung ist open', () => {
    expect(describeShareStatus({ shareCents: 5000, plan: { mode: 'full' }, paidCents: 0 }).state).toBe('open');
  });

  it('F-65 AK7: Anteil 0 ist nothing_due', () => {
    expect(describeShareStatus({ shareCents: 0, plan: { mode: 'full' }, paidCents: 0 }).state).toBe('nothing_due');
  });

  it('F-66 AK8: Alex mit Anteil 0 hat nothing_due und den Text „Nichts zu zahlen“', () => {
    expect(describeShareStatus({ shareCents: 0, plan: { mode: 'full' }, paidCents: 0 })).toEqual({ state: 'nothing_due', text: 'Nichts zu zahlen' });
  });
});
