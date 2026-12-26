import { describe, expect, it } from 'vitest';
import { readStripeSettings } from './stripe-settings';

describe('F-64 AK1: readStripeSettings schaltet Bezahlen nur mit Test-Schlüssel ein', () => {
  it.each([
    ['nicht gesetzt', undefined],
    ['leer', ''],
    ['Live-Schlüssel', 'sk_live_abc'],
    ['eingeschränkter Schlüssel', 'rk_test_abc'],
  ])('F-64 AK1: %s ist ausgeschaltet und liefert keinen Schlüssel', (_label, key) => {
    expect(readStripeSettings({ STRIPE_SECRET_KEY: key })).toEqual({ enabled: false, secretKey: null });
  });

  it('F-64 AK1: Umgebung ganz ohne STRIPE_SECRET_KEY ist ausgeschaltet', () => {
    expect(readStripeSettings({}).enabled).toBe(false);
  });

  it('F-64 AK1: "sk_test_abc" schaltet Bezahlen ein', () => {
    expect(readStripeSettings({ STRIPE_SECRET_KEY: 'sk_test_abc' })).toEqual({ enabled: true, secretKey: 'sk_test_abc' });
  });
});
