// Beschreibt den Zahlungsstand eines Anteils mit Zustand und Anzeigetext (F-65).
import { formatEuro } from '../venues/venue-presentation';
import { paymentMessages } from './payment-messages';
import type { BookingStatus } from '../venues/venue-model';
import { calculateAppAmount, type PaymentPlan } from './payment-plan';

/** Zustand eines Anteils mit Text für die Anzeige. */
export type ShareStatus = { state: 'open' | 'deposit_paid' | 'paid' | 'nothing_due'; text: string };

/**
 * Beschreibt, wie weit ein Anteil bezahlt ist. Der Rest vor Ort gilt nie als bezahlt.
 * Eingaben: Anteil in Cent, Zahlungsart, in der App gezahlte Summe in Cent.
 * Rückgabe: `nothing_due` (Anteil 0), `paid` (voll bezahlt), `deposit_paid` (Anzahlung bezahlt) oder `open`. Fehlerfälle: wirft nie.
 * Feature: F-65 AK7
 */
export function describeShareStatus(input: { shareCents: number; plan: PaymentPlan; paidCents: number; bookingStatus?: BookingStatus }): ShareStatus {
  const { shareCents, plan, paidCents } = input; // bookingStatus: Stub, F-67
  if (shareCents === 0) return { state: 'nothing_due', text: paymentMessages.nothingDue };
  const { appCents, onSiteCents } = calculateAppAmount(shareCents, plan);
  const isDeposit = plan.mode === 'deposit';
  const rest = `${formatEuro(appCents)} · Rest ${formatEuro(onSiteCents)} vor Ort`;
  if (paidCents < appCents) return { state: 'open', text: isDeposit ? `Offen: Anzahlung ${rest}` : `Offen: ${formatEuro(appCents)}` };
  if (isDeposit) return { state: 'deposit_paid', text: `Anzahlung bezahlt: ${rest}` };
  return { state: 'paid', text: `Bezahlt: ${formatEuro(paidCents)}` };
}
