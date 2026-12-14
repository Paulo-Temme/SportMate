// Wertet die Rückkehr von Stripe aus: verbuchen oder ablehnen (F-64).
import { paymentMessages } from './payment-messages';
import type { CheckoutSessionResult, PaymentRecord } from './payment-model';

/** Entscheidung nach der Rückkehr: Zahlung zum Verbuchen oder Meldung zum Ablehnen. */
export type CheckoutReturnDecision = { kind: 'record'; payment: PaymentRecord } | { kind: 'reject'; message: string };

/**
 * Entscheidet, ob eine bei Stripe geprüfte Session verbucht wird. Verbucht wird nur, wenn sie der betrachtenden Person gehört,
 * bezahlt ist und genau den erwarteten Betrag trägt.
 * Eingaben: Ergebnis der Session-Prüfung, Konto der betrachtenden Person, erwarteter Betrag in Cent.
 * Rückgabe: `record` mit der Zahlung oder `reject` mit deutscher Meldung. Fehlerfälle: wirft nie.
 * Feature: F-64 AK17 bis AK20
 */
export function evaluateCheckoutReturn(result: CheckoutSessionResult, viewerId: string, expectedCents: number): CheckoutReturnDecision {
  if (result.payerId !== viewerId) return { kind: 'reject', message: paymentMessages.foreignSession };
  if (!result.paid) return { kind: 'reject', message: paymentMessages.notCompleted };
  if (result.amountCents !== expectedCents) return { kind: 'reject', message: paymentMessages.amountMismatch };
  const { sessionId, bookingId, payerId, amountCents } = result;
  return { kind: 'record', payment: { checkoutSessionId: sessionId, bookingId, payerId, amountCents } };
}
