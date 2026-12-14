// Liest aus der Server-Umgebung, ob Bezahlen eingeschaltet ist: nur ein Stripe-Testschlüssel schaltet ein (F-64).

/** Einstellungen zu Stripe. `secretKey` ist nur bei `enabled` gesetzt und verlässt nie den Server. */
export type StripeSettings = { enabled: boolean; secretKey: string | null };

const testKeyPrefix = 'sk_test_';

/**
 * Entscheidet, ob Bezahlen eingeschaltet ist. Live-Schlüssel (`sk_live_`) und eingeschränkte Schlüssel (`rk_`) gelten als aus.
 * Eingaben: Umgebung mit optionalem `STRIPE_SECRET_KEY`. Rückgabe: Einstellungen, aus = `{ enabled: false, secretKey: null }`.
 * Fehlerfälle: wirft nie.
 * Feature: F-64 AK1
 */
export function readStripeSettings(environment: { STRIPE_SECRET_KEY?: string }): StripeSettings {
  const key = environment.STRIPE_SECRET_KEY;
  const isTestKey = typeof key === 'string' && key.startsWith(testKeyPrefix) && key.length > testKeyPrefix.length;
  return isTestKey ? { enabled: true, secretKey: key } : { enabled: false, secretKey: null };
}
