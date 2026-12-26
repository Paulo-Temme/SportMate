// Vertrag zum Zahlungsanbieter, nur auf dem Server benutzt (F-64).
import type { CheckoutSessionInput, CheckoutSessionResult } from '../payments/payment-model';

/** Legt Checkout-Sessions an und prüft sie. Technische Fehler sind `Error`. */
export interface CheckoutGateway {
  /** Legt eine Session an und liefert ihre Kennung und die Adresse der Zahlungsseite. */
  createSession(input: CheckoutSessionInput): Promise<{ id: string; url: string }>;
  /** Prüft eine Session; `null`, wenn sie unbekannt ist. */
  getSession(sessionId: string): Promise<CheckoutSessionResult | null>;
}
