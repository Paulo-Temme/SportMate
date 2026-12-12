// Zahlungszeilen „wer hat was wann bezahlt“ für Organisation, Eingeladene und Betreiber (F-78).
import type { PaymentRecord, PaymentShare, VenuePayment } from './payment-model';
import type { PaymentPlan } from './payment-plan';

/** Eine Zeile der Zahlungsliste einer Aufteilung. */
export type PaymentRow = { name: string; shareCents: number; paidCents: number; state: 'open' | 'deposit_paid' | 'paid'; paidAtText: string };

/** Stub, Umsetzung folgt. Feature: F-78 AK2 */
export function describePaymentTime(_iso?: string | null): string {
  return '';
}

/** Stub, Umsetzung folgt. Feature: F-78 AK3 */
export function buildPaymentRows(_shares: readonly PaymentShare[], _payments: readonly PaymentRecord[], _plan: PaymentPlan): PaymentRow[] {
  return [];
}

/** Stub, Umsetzung folgt. Feature: F-78 AK4 */
export function describePaymentRow(_row: PaymentRow, _showName: boolean): string {
  return '';
}

/** Stub, Umsetzung folgt. Feature: F-78 AK6 */
export function describeVenuePayment(_payment: VenuePayment): string {
  return '';
}
