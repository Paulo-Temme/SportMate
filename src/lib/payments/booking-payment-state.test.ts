import { describe, expect, it } from 'vitest';
import { describeBookingPaymentState } from './booking-payment-state';

describe('F-70 AK1 bis AK5: describeBookingPaymentState', () => {
  it('F-70 AK1: 5000 Ziel, 0 gezahlt ergibt open „Zahlung: offen“', () => {
    expect(describeBookingPaymentState(5000, 0)).toEqual({ state: 'open', text: 'Zahlung: offen' });
  });

  it('F-70 AK2: 2500 von 5000 ergibt partial „Zahlung: teilweise“', () => {
    expect(describeBookingPaymentState(5000, 2500)).toEqual({ state: 'partial', text: 'Zahlung: teilweise' });
  });

  it('F-70 AK2: 5000 von 5000 ergibt paid „Zahlung: bezahlt“', () => {
    expect(describeBookingPaymentState(5000, 5000)).toEqual({ state: 'paid', text: 'Zahlung: bezahlt' });
  });

  it('F-70 AK3: Anzahlung 20 % komplett gezahlt (500 + 500 = 1000 von 5000) bleibt partial', () => {
    expect(describeBookingPaymentState(5000, 1000)).toEqual({ state: 'partial', text: 'Zahlung: teilweise' });
  });

  it('F-70 AK4: Ziel 0 und Ziel null ergeben null (nichts anzeigen)', () => {
    expect(describeBookingPaymentState(0, 0)).toBeNull();
    expect(describeBookingPaymentState(null, 0)).toBeNull();
  });

  it('F-70 AK4: mehr als das Ziel gezahlt (5001) ist paid, 4999 ist partial', () => {
    expect(describeBookingPaymentState(5000, 5001)?.state).toBe('paid');
    expect(describeBookingPaymentState(5000, 4999)?.state).toBe('partial');
  });
});
