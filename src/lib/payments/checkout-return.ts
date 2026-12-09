// Stub, F-64: wertet später die Rückkehr von Stripe aus.
import type { CheckoutSessionResult, PaymentRecord } from './payment-model';

/** Stub, F-64. */
export function evaluateCheckoutReturn(
  result: CheckoutSessionResult,
  viewerId: string,
  expectedCents: number,
): { kind: 'record'; payment: PaymentRecord } | { kind: 'reject'; message: string } {
  void result;
  void viewerId;
  void expectedCents;
  return { kind: 'reject', message: '' };
}
