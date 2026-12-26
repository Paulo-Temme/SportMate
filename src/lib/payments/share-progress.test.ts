import { describe, expect, it } from 'vitest';
import type { PaymentRecord, PaymentShare } from './payment-model';
import { describeShareProgress, findViewerShare, summarizeShareProgress } from './share-progress';
import { describeShareStatus } from './share-status';

const shares: PaymentShare[] = [
  { userId: 'lea', displayName: 'Lea', amountCents: 2500 },
  { userId: 'tom', displayName: 'Tom', amountCents: 2500 },
];
const full = { mode: 'full' } as const;

function payment(payerId: string, amountCents: number, sessionId = `cs_test_${payerId}`): PaymentRecord {
  return { checkoutSessionId: sessionId, bookingId: 'demo-anfrage-lea', payerId, amountCents };
}

describe('F-67 AK1 bis AK4: summarizeShareProgress und describeShareProgress', () => {
  it('F-67 AK1: ohne Zahlung steht es 0 von 2', () => {
    const progress = summarizeShareProgress(shares, [], full);
    expect(progress).toEqual({ paidCount: 0, totalCount: 2 });
    expect(describeShareProgress(progress)).toBe('0 von 2 bezahlt');
  });

  it('F-67 AK2: eine Zahlung von tom über 2500 ergibt „1 von 2 bezahlt“', () => {
    expect(describeShareProgress(summarizeShareProgress(shares, [payment('tom', 2500)], full))).toBe('1 von 2 bezahlt');
  });

  it('F-67 AK2: Zahlungen beider ergeben „2 von 2 bezahlt“', () => {
    expect(describeShareProgress(summarizeShareProgress(shares, [payment('lea', 2500), payment('tom', 2500)], full))).toBe('2 von 2 bezahlt');
  });

  it('F-67 AK2: eine zu kleine Zahlung (1000 von 2500) zählt nicht als bezahlt, mehrere Zahlungen derselben Person werden summiert', () => {
    expect(summarizeShareProgress(shares, [payment('tom', 1000)], full)).toEqual({ paidCount: 0, totalCount: 2 });
    expect(summarizeShareProgress(shares, [payment('tom', 1000, 'cs_test_t1'), payment('tom', 1500, 'cs_test_t2')], full)).toEqual({ paidCount: 1, totalCount: 2 });
  });

  it('F-67 AK2: Zahlungen von Personen ohne Anteil werden nicht gezählt', () => {
    expect(summarizeShareProgress(shares, [payment('kim', 2500)], full)).toEqual({ paidCount: 0, totalCount: 2 });
  });

  it('F-67 AK3: eigene Beträge lea 5000, tom 0 zählen nur Lea: „0 von 1 bezahlt“, Tom hat nothing_due', () => {
    const own: PaymentShare[] = [
      { userId: 'lea', displayName: 'Lea', amountCents: 5000 },
      { userId: 'tom', displayName: 'Tom', amountCents: 0 },
    ];
    expect(describeShareProgress(summarizeShareProgress(own, [], full))).toBe('0 von 1 bezahlt');
    expect(describeShareStatus({ shareCents: 0, plan: full, paidCents: 0 }).state).toBe('nothing_due');
  });

  it('F-67 AK4: Anzahlung 20 % (500 Cent je Person) und Zahlung von tom über 500 ergeben „1 von 2 bezahlt“', () => {
    const plan = { mode: 'deposit', depositPercent: 20 } as const;
    expect(describeShareProgress(summarizeShareProgress(shares, [payment('tom', 500)], plan))).toBe('1 von 2 bezahlt');
    expect(describeShareStatus({ shareCents: 2500, plan, paidCents: 500 })).toEqual({
      state: 'deposit_paid',
      text: 'Anzahlung bezahlt: 5 € · Rest 20 € vor Ort',
    });
  });

  it('F-67 AK4: bei Anzahlung zählt eine Zahlung unter dem App-Betrag (400 von 500) nicht', () => {
    expect(summarizeShareProgress(shares, [payment('tom', 400)], { mode: 'deposit', depositPercent: 20 })).toEqual({ paidCount: 0, totalCount: 2 });
  });
});

describe('F-67: findViewerShare', () => {
  it('F-67 AK5: findet den Anteil der betrachtenden Person', () => {
    expect(findViewerShare(shares, 'tom')).toEqual({ userId: 'tom', displayName: 'Tom', amountCents: 2500 });
  });

  it('F-67 AK7: ohne Anteil (kim) ist das Ergebnis null', () => {
    expect(findViewerShare(shares, 'kim')).toBeNull();
    expect(findViewerShare([], 'tom')).toBeNull();
  });
});
