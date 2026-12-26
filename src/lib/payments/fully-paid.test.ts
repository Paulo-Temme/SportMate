// Tests zu „Komplett bezahlt“ (F-73 AK1).
import { describe, expect, it } from 'vitest';
import type { PaymentRecord, PaymentShare } from './payment-model';
import { isFullyPaid } from './share-progress';

const pay = (payerId: string, amountCents: number): PaymentRecord => ({ checkoutSessionId: `cs_${payerId}_${amountCents}`, bookingId: 'b1', payerId, amountCents });
const share = (userId: string, amountCents: number): PaymentShare => ({ userId, displayName: userId, amountCents });
const twoShares = [share('lea', 2500), share('tom', 2500)];

describe('F-73 AK1: isFullyPaid', () => {
  it('F-73 AK1: 2 × 2500, beide bezahlt, ist komplett bezahlt', () => {
    expect(isFullyPaid(twoShares, [pay('lea', 2500), pay('tom', 2500)], { mode: 'full' })).toBe(true);
  });

  it('F-73 AK1: einer hat nur 1000 von 2500 bezahlt, ist nicht komplett bezahlt', () => {
    expect(isFullyPaid(twoShares, [pay('lea', 2500), pay('tom', 1000)], { mode: 'full' })).toBe(false);
  });

  it('F-73 AK1: bei Anzahlung 20 % genügen 500 je Person', () => {
    expect(isFullyPaid(twoShares, [pay('lea', 500), pay('tom', 500)], { mode: 'deposit', depositPercent: 20 })).toBe(true);
  });

  it('F-73 AK1: Anteile mit 0 Cent zählen nicht', () => {
    expect(isFullyPaid([share('lea', 5000), share('tom', 0)], [pay('lea', 5000)], { mode: 'full' })).toBe(true);
  });

  it('F-73 AK1: ohne Anteile ist es falsch', () => {
    expect(isFullyPaid([], [], { mode: 'full' })).toBe(false);
  });

  it('F-73 AK1: nur Anteile mit 0 Cent ist falsch', () => {
    expect(isFullyPaid([share('lea', 0)], [], { mode: 'full' })).toBe(false);
  });

  it('F-73 AK1: eine fehlende Zahlung einer Person macht es falsch', () => {
    expect(isFullyPaid(twoShares, [pay('lea', 2500)], { mode: 'full' })).toBe(false);
  });
});
