// Zahlungszeilen „wer hat was wann bezahlt“ für Organisation, Eingeladene und Betreiber (F-78).
import { formatEventDateTime } from '../events/event-presentation';
import { formatEuro } from '../venues/venue-presentation';
import type { PaymentRecord, PaymentShare, VenuePayment } from './payment-model';
import type { PaymentPlan } from './payment-plan';
import { describeShareStatus } from './share-status';

/** Eine Zeile der Zahlungsliste einer Aufteilung. */
export type PaymentRow = { name: string; shareCents: number; paidCents: number; state: 'open' | 'deposit_paid' | 'paid'; paidAtText: string };

const unknownTime = 'Zeitpunkt unbekannt';
const stateLabels: Record<PaymentRow['state'], string> = { open: 'Offen', deposit_paid: 'Anzahlung bezahlt', paid: 'Bezahlt' };

/**
 * Beschreibt einen Zahlzeitpunkt in Berliner Zeit, z. B. „12.12.2026, 18:32“.
 * Eingaben: ISO-Zeitpunkt oder nichts. Rückgabe: Text; ohne oder mit ungültigem Wert „Zeitpunkt unbekannt“. Fehlerfälle: wirft nie.
 * Feature: F-78 AK2, AK7
 */
export function describePaymentTime(iso?: string | null): string {
  if (!iso || Number.isNaN(Date.parse(iso))) return unknownTime;
  return formatEventDateTime(iso);
}

function findLatestTime(payments: readonly PaymentRecord[]): string | undefined {
  const times = payments.flatMap((payment) => (payment.paidAt && !Number.isNaN(Date.parse(payment.paidAt)) ? [payment.paidAt] : []));
  return times.sort((first, second) => Date.parse(second) - Date.parse(first))[0];
}

function buildRow(share: PaymentShare, payments: readonly PaymentRecord[], plan: PaymentPlan): PaymentRow {
  const own = payments.filter((payment) => payment.payerId === share.userId);
  const paidCents = own.reduce((sum, payment) => sum + payment.amountCents, 0);
  const { state } = describeShareStatus({ shareCents: share.amountCents, plan, paidCents });
  const rowState = state === 'nothing_due' ? 'open' : state;
  const paidAtText = own.length === 0 ? '' : describePaymentTime(findLatestTime(own));
  return { name: share.displayName, shareCents: share.amountCents, paidCents, state: rowState, paidAtText };
}

/**
 * Baut je Anteil über 0 Cent eine Zeile mit Stand und spätestem Zahlzeitpunkt.
 * Eingaben: Anteile, verbuchte Zahlungen der Buchung, Zahlungsart. Rückgabe: Zeilen in der Reihenfolge der Anteile.
 * Fehlerfälle: wirft nie; Zahlungen ohne Zeitpunkt (Altdaten) ergeben „Zeitpunkt unbekannt“.
 * Feature: F-78 AK3, AK7
 */
export function buildPaymentRows(shares: readonly PaymentShare[], payments: readonly PaymentRecord[], plan: PaymentPlan): PaymentRow[] {
  return shares.filter((share) => share.amountCents > 0).map((share) => buildRow(share, payments, plan));
}

/**
 * Beschreibt eine Zeile als Text, z. B. „Lea · 25 € · Bezahlt · 12.12.2026, 18:32“; offene Zeilen ohne Zeitpunkt.
 * Eingaben: Zeile, ob der Name erscheint (Eingeladene sehen nur die eigene Zeile ohne Namen). Rückgabe: Text. Fehlerfälle: wirft nie.
 * Feature: F-78 AK4, AK5
 */
export function describePaymentRow(row: PaymentRow, showName: boolean): string {
  const parts = [formatEuro(row.shareCents), stateLabels[row.state], row.paidAtText];
  return [...(showName ? [row.name] : []), ...parts.filter((part) => part !== '')].join(' · ');
}

/**
 * Beschreibt eine Zahlung für die Betreiberansicht, z. B. „Tom · 25 € · 12.12.2026, 18:32“. Nie Kennung oder E-Mail (NFR-7).
 * Eingaben: Zahlung mit optionalem Namen und Zeitpunkt. Rückgabe: Text; ohne Name „Unbekannt“. Fehlerfälle: wirft nie.
 * Feature: F-78 AK6, AK7
 */
export function describeVenuePayment(payment: VenuePayment): string {
  return `${payment.payerName ?? 'Unbekannt'} · ${formatEuro(payment.amountCents)} · ${describePaymentTime(payment.paidAt)}`;
}
