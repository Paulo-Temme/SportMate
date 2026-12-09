// Stub, F-64: prüft später, wer wie viel für eine Buchung zahlen darf.
import type { BookingRequest } from '../venues/venue-model';
import type { PaymentRecord } from './payment-model';

/** Ergebnis der Prüfung. Stub, F-64. */
export type PaymentAllowance = { allowed: true; amountCents: number } | { allowed: false; reason: string };

/** Stub, F-64. */
export function checkPaymentAllowed(input: { booking: BookingRequest; payments: readonly PaymentRecord[]; viewerId: string }, now: Date): PaymentAllowance {
  void input;
  void now;
  return { allowed: false, reason: '' };
}
