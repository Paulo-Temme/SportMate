// Baut aus der Server-Umgebung die Abhängigkeiten der Stripe-Routen. Einzige Stelle, die `STRIPE_SECRET_KEY` liest (F-64).
import { StripeCheckoutGateway } from '@/lib/data/stripe-checkout-gateway';
import { readStripeSettings } from '@/lib/payments/stripe-settings';
import type { StripeDependencies } from './stripe-handlers';

/**
 * Liest `process.env.STRIPE_SECRET_KEY` bei jedem Aufruf (nicht beim Build) und legt das Gateway nur bei einem Testschlüssel an.
 * Rückgabe: Einstellungen und Gateway (`null`, wenn Bezahlen ausgeschaltet ist). Fehlerfälle: keine.
 * Feature: F-64
 */
export function buildStripeDependencies(): StripeDependencies {
  const settings = readStripeSettings({ STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY });
  return { settings, gateway: settings.secretKey === null ? null : new StripeCheckoutGateway(settings.secretKey) };
}
