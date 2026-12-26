import { describe, expect, it } from 'vitest';
import { buildBooking } from '../../../tests/fixtures/sample-venues';
import { calculateAppAmount, checkPaymentPlanChange, findPaymentPlanError, type PaymentPlan } from './payment-plan';
import type { PaymentRecord } from './payment-model';

const deposit = (depositPercent: number): PaymentPlan => ({ mode: 'deposit', depositPercent });
const percentMessage = 'Bitte eine Anzahlung zwischen 1 und 99 % angeben.';

describe('F-65 AK1 und AK2: calculateAppAmount', () => {
  it('F-65 AK1: Plan „voll“ bei 5000 Cent ergibt alles in der App', () => {
    expect(calculateAppAmount(5000, { mode: 'full' })).toEqual({ appCents: 5000, onSiteCents: 0 });
  });

  it('F-65 AK2: 20 % von 5000 sind 1000, Rest 4000', () => {
    expect(calculateAppAmount(5000, deposit(20))).toEqual({ appCents: 1000, onSiteCents: 4000 });
  });

  it('F-65 AK2: 20 % von 3334 sind 666,8 und werden auf 667 gerundet, Rest 2667', () => {
    expect(calculateAppAmount(3334, deposit(20))).toEqual({ appCents: 667, onSiteCents: 2667 });
  });

  it('F-65 AK2: 50 % von 3333 sind 1666,5 und werden auf 1667 aufgerundet, Rest 1666', () => {
    expect(calculateAppAmount(3333, deposit(50))).toEqual({ appCents: 1667, onSiteCents: 1666 });
  });

  it('F-65 AK2: 50 % von 3331 sind 1665,5 und werden auf 1666 aufgerundet (Halbwerte immer auf)', () => {
    expect(calculateAppAmount(3331, deposit(50))).toEqual({ appCents: 1666, onSiteCents: 1665 });
  });

  it('F-65 AK2: 20 % von 3332 sind 666,4 und werden auf 666 abgerundet', () => {
    expect(calculateAppAmount(3332, deposit(20))).toEqual({ appCents: 666, onSiteCents: 2666 });
  });

  it('F-65 AK2: Anteil 0 ergibt 0 und 0', () => {
    expect(calculateAppAmount(0, deposit(20))).toEqual({ appCents: 0, onSiteCents: 0 });
  });

  it.each([1, 99])('F-65 AK3: bei %i %% bleibt die Summe der Teile der Anteil', (percent) => {
    const { appCents, onSiteCents } = calculateAppAmount(12_345, deposit(percent));
    expect(appCents + onSiteCents).toBe(12_345);
  });
});

describe('F-65 AK4a: große Beträge ohne Überlauf', () => {
  it('F-65 AK4a: Number.MAX_SAFE_INTEGER bei 20 % rechnet exakt in ganzen Zahlen', () => {
    const result = calculateAppAmount(9_007_199_254_740_991, deposit(20));
    expect(result).toEqual({ appCents: 1_801_439_850_948_198, onSiteCents: 7_205_759_403_792_793 });
    expect(Number.isSafeInteger(result.appCents)).toBe(true);
    expect(result.appCents + result.onSiteCents).toBe(9_007_199_254_740_991);
  });

  it('F-65 AK4a: 250 000 000 Cent bei 20 % ergeben 50 000 000 und 200 000 000', () => {
    expect(calculateAppAmount(250_000_000, deposit(20))).toEqual({ appCents: 50_000_000, onSiteCents: 200_000_000 });
  });

  it('F-65 AK4a: Number.MAX_SAFE_INTEGER bei 99 % bleibt eine sichere ganze Zahl', () => {
    const { appCents, onSiteCents } = calculateAppAmount(9_007_199_254_740_991, deposit(99));
    expect(Number.isSafeInteger(appCents)).toBe(true);
    expect(appCents + onSiteCents).toBe(9_007_199_254_740_991);
  });
});

describe('F-65 AK3 und AK4: findPaymentPlanError', () => {
  it.each([1, 99])('F-65 AK3: %i %% sind gültig', (percent) => {
    expect(findPaymentPlanError(deposit(percent), [10_000])).toBeNull();
  });

  it.each([0, 100, 20.5, -5, Number.NaN])('F-65 AK3: %s %% sind ungültig', (percent) => {
    expect(findPaymentPlanError(deposit(percent), [10_000])).toBe(percentMessage);
  });

  it('F-65 AK3: der Plan „voll“ hat keinen Fehler', () => {
    expect(findPaymentPlanError({ mode: 'full' }, [5000])).toBeNull();
  });

  it('F-65 AK4: 1 % von 4000 Cent sind 40 Cent und lassen sich nicht online bezahlen', () => {
    expect(findPaymentPlanError(deposit(1), [4000])).toBe('Die Anzahlung liegt unter 0,50 € und lässt sich nicht online bezahlen.');
  });

  it('F-65 AK4: 2 % von 4000 Cent sind 80 Cent und gültig', () => {
    expect(findPaymentPlanError(deposit(2), [4000])).toBeNull();
  });

  it('F-65 AK4: Anteile mit 0 Cent werden übergangen, ein zu kleiner anderer Anteil nicht', () => {
    expect(findPaymentPlanError(deposit(1), [0, 10_000])).toBeNull();
    expect(findPaymentPlanError(deposit(1), [0, 4000])).toBe('Die Anzahlung liegt unter 0,50 € und lässt sich nicht online bezahlen.');
  });
});

describe('F-65 AK5 und AK6: checkPaymentPlanChange', () => {
  const booking = buildBooking({ id: 'demo-anfrage-lea', status: 'confirmed', requesterId: 'lea', finalPriceCents: 5000 });
  const payment: PaymentRecord = { checkoutSessionId: 'cs_test_a1', bookingId: 'demo-anfrage-lea', payerId: 'lea', amountCents: 1000 };

  it('F-65 AK5: ohne Zahlung darf die anfragende Person den Plan ändern', () => {
    expect(checkPaymentPlanChange({ booking, payments: [], viewerId: 'lea' })).toBeNull();
  });

  it('F-65 AK5: nach der ersten Zahlung lässt sich der Plan nicht mehr ändern', () => {
    expect(checkPaymentPlanChange({ booking, payments: [payment], viewerId: 'lea' })).toBe('Die Zahlungsart lässt sich nach der ersten Zahlung nicht mehr ändern.');
  });

  it('F-65 AK5: eine Zahlung zu einer anderen Buchung sperrt nicht', () => {
    expect(checkPaymentPlanChange({ booking, payments: [{ ...payment, bookingId: 'andere' }], viewerId: 'lea' })).toBeNull();
  });

  it('F-65 AK6: Tom ist nicht die anfragende Person', () => {
    expect(checkPaymentPlanChange({ booking, payments: [], viewerId: 'tom' })).toBe('Nur die organisierende Person legt die Zahlungsart fest.');
  });
});
