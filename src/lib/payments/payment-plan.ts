// Zahlungsart einer Buchung (voll oder Anzahlung) und der Rechenweg der Anzahlung in ganzen Cent (F-65).
import type { BookingRequest } from '../venues/venue-model';
import { paymentMessages } from './payment-messages';
import { paymentLimits, type PaymentRecord } from './payment-model';

/** Zahlungsart einer Buchung: voller Betrag oder Anzahlung in Prozent. */
export type PaymentPlan = { mode: 'full' } | { mode: 'deposit'; depositPercent: number };

const percentMin = 1;
const percentMax = 99;

/**
 * Teilt einen Anteil in den Betrag, der in der App gezahlt wird, und den Rest vor Ort. Rechnet nur mit ganzen Zahlen:
 * Anteil = 100·q + r, App-Betrag = q·Prozent + gerundet(r·Prozent / 100). So gibt es keinen Überlauf und keine Gleitkomma-Brüche;
 * Halbwerte werden aufgerundet (kaufmännisch).
 * Eingaben: Anteil in Cent (ganze Zahl ≥ 0), geprüfte Zahlungsart. Rückgabe: `appCents` und `onSiteCents`, zusammen genau der Anteil.
 * Fehlerfälle: wirft nie; die Eingaben müssen vorher mit `findPaymentPlanError` geprüft sein.
 * Feature: F-65 AK1, AK2, AK4a
 */
export function calculateAppAmount(shareCents: number, plan: PaymentPlan): { appCents: number; onSiteCents: number } {
  if (plan.mode === 'full') return { appCents: shareCents, onSiteCents: 0 };
  const wholeEuros = Math.floor(shareCents / 100);
  const restCents = shareCents % 100;
  const appCents = wholeEuros * plan.depositPercent + Math.floor((restCents * plan.depositPercent + 50) / 100);
  return { appCents, onSiteCents: shareCents - appCents };
}

/**
 * Prüft die Zahlungsart: Prozent als ganze Zahl von 1 bis 99, und jeder Anteil über 0 Cent muss als Anzahlung mindestens
 * 50 Cent ergeben (Stripe-Grenze).
 * Eingaben: Zahlungsart, Anteile in Cent. Rückgabe: erste Meldung oder `null`. Fehlerfälle: wirft nie.
 * Feature: F-65 AK3, AK4
 */
export function findPaymentPlanError(plan: PaymentPlan, shareCents: readonly number[]): string | null {
  if (plan.mode === 'full') return null;
  const { depositPercent } = plan;
  if (!Number.isInteger(depositPercent) || depositPercent < percentMin || depositPercent > percentMax) return paymentMessages.invalidPercent;
  const tooSmall = shareCents.some((share) => share > 0 && calculateAppAmount(share, plan).appCents < paymentLimits.minPayableCents);
  return tooSmall ? paymentMessages.depositBelowMinimum : null;
}

/**
 * Prüft, ob die betrachtende Person die Zahlungsart ändern darf: nur die anfragende Person, nur vor der ersten Zahlung.
 * Eingaben: Buchung, verbuchte Zahlungen, Konto der betrachtenden Person. Rückgabe: Meldung oder `null`. Fehlerfälle: wirft nie.
 * Feature: F-65 AK5, AK6
 */
export function checkPaymentPlanChange(input: { booking: BookingRequest; payments: readonly PaymentRecord[]; viewerId: string }): string | null {
  const { booking, payments, viewerId } = input;
  if (booking.requesterId !== viewerId) return paymentMessages.planNotRequester;
  return payments.some((payment) => payment.bookingId === booking.id) ? paymentMessages.planLocked : null;
}
