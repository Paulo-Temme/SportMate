// Beschreibt den Zahlungsstand eines Anteils mit Zustand und Anzeigetext (F-65).
import { formatEuro } from '../venues/venue-presentation';
import { paymentMessages } from './payment-messages';
import type { BookingStatus } from '../venues/venue-model';
import { calculateAppAmount, type PaymentPlan } from './payment-plan';

/** Zustand eines Anteils mit Text für die Anzeige. */
export type ShareStatus = { state: 'open' | 'deposit_paid' | 'paid' | 'nothing_due'; text: string };

/**
 * Beschreibt, wie weit ein Anteil bezahlt ist. Der Rest vor Ort gilt nie als bezahlt.
 * Eingaben: Anteil in Cent, Zahlungsart, in der App gezahlte Summe in Cent, optional Status der Buchung (offener Anteil einer stornierten Buchung: „nichts zu zahlen“).
 * Rückgabe: `nothing_due` (Anteil 0), `paid` (voll bezahlt), `deposit_paid` (Anzahlung bezahlt) oder `open`. Fehlerfälle: wirft nie.
 * Feature: F-65 AK7, F-67 AK8
 */
export function describeShareStatus(input: { shareCents: number; plan: PaymentPlan; paidCents: number; bookingStatus?: BookingStatus }): ShareStatus {
  const { shareCents, plan, paidCents } = input;
  if (shareCents === 0) return { state: 'nothing_due', text: paymentMessages.nothingDue };
  const { appCents, onSiteCents } = calculateAppAmount(shareCents, plan);
  if (paidCents < appCents && input.bookingStatus === 'cancelled') return { state: 'nothing_due', text: paymentMessages.bookingCancelledNothingDue };
  const isDeposit = plan.mode === 'deposit';
  const rest = `${formatEuro(appCents)} · Rest ${formatEuro(onSiteCents)} vor Ort`;
  if (paidCents < appCents) return { state: 'open', text: isDeposit ? `Offen: Anzahlung ${rest}` : `Offen: ${formatEuro(appCents)}` };
  if (isDeposit) return { state: 'deposit_paid', text: `Anzahlung bezahlt: ${rest}` };
  return { state: 'paid', text: `Bezahlt: ${formatEuro(paidCents)}` };
}

/**
 * Textzeile zum eigenen Hallenanteil für „Meine Treffen“ und das Treffen-Detail, z. B. „Dein Hallenanteil: 25 € offen“.
 * Eingaben: Status des Anteils, Anteil in Cent, Zahlungsart. Rückgabe: Text. Fehlerfälle: wirft nie.
 * Feature: F-67 AK11
 */
export function describeOwnShare(status: ShareStatus, shareCents: number, plan: PaymentPlan): string {
  const { appCents, onSiteCents } = calculateAppAmount(shareCents, plan);
  if (status.state === 'paid') return 'Dein Hallenanteil: bezahlt';
  if (status.state === 'open') {
    return plan.mode === 'deposit'
      ? `Dein Hallenanteil: Anzahlung ${formatEuro(appCents)} offen · Rest ${formatEuro(onSiteCents)} vor Ort`
      : `Dein Hallenanteil: ${formatEuro(appCents)} offen`;
  }
  return `Dein Hallenanteil: ${status.text.charAt(0).toLowerCase()}${status.text.slice(1)}`;
}
