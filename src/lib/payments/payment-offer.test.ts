import { describe, expect, it } from 'vitest';
import { isPaymentOffered } from './payment-offer';

describe('F-64 AK3/AK4: isPaymentOffered', () => {
  it('F-64 AK3: Demo-Modus mit Stripe an bietet Bezahlen an', () => {
    expect(isPaymentOffered({ mode: 'local', stripeEnabled: true })).toBe(true);
  });

  it('F-64 AK3: Demo-Modus mit Stripe aus bietet Bezahlen nicht an', () => {
    expect(isPaymentOffered({ mode: 'local', stripeEnabled: false })).toBe(false);
  });

  it('F-64 AK4: Supabase-Modus bietet Bezahlen auch bei Stripe an nicht an', () => {
    expect(isPaymentOffered({ mode: 'supabase', stripeEnabled: true })).toBe(false);
    expect(isPaymentOffered({ mode: 'supabase', stripeEnabled: false })).toBe(false);
  });
});
