// Stub, F-65: beschreibt den Zahlungsstand eines Anteils.
import type { PaymentPlan } from './payment-plan';

/** Zustand eines Anteils. */
export type ShareStatus = { state: 'open' | 'deposit_paid' | 'paid' | 'nothing_due'; text: string };

/** Stub, F-65. */
export function describeShareStatus(input: { shareCents: number; plan: PaymentPlan; paidCents: number }): ShareStatus {
  void input;
  return { state: 'open', text: '' };
}
