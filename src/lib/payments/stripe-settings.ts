// Stub, F-64: liest später aus der Umgebung, ob Bezahlen eingeschaltet ist.

/** Einstellungen zu Stripe. Stub, F-64. */
export type StripeSettings = { enabled: boolean; secretKey: string | null };

/** Stub, F-64. */
export function readStripeSettings(environment: { STRIPE_SECRET_KEY?: string }): StripeSettings {
  void environment;
  return { enabled: false, secretKey: null };
}
