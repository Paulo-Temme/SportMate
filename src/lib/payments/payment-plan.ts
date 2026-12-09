// Stub, F-65: Zahlungsart (voll oder Anzahlung) und Rechenweg der Anzahlung.
import type { BookingRequest } from '../venues/venue-model';
import type { PaymentRecord } from './payment-model';

/** Zahlungsart einer Buchung: voller Betrag oder Anzahlung in Prozent. */
export type PaymentPlan = { mode: 'full' } | { mode: 'deposit'; depositPercent: number };

/** Stub, F-65. */
export function calculateAppAmount(shareCents: number, plan: PaymentPlan): { appCents: number; onSiteCents: number } {
  void plan;
  return { appCents: shareCents, onSiteCents: 0 };
}

/** Stub, F-65. */
export function findPaymentPlanError(plan: PaymentPlan, shareCents: readonly number[]): string | null {
  void plan;
  void shareCents;
  return null;
}

/** Stub, F-65. */
export function checkPaymentPlanChange(input: { booking: BookingRequest; payments: readonly PaymentRecord[]; viewerId: string }): string | null {
  void input;
  return null;
}
