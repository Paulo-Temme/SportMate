// Regeln, wer eine bestätigte Hallenbuchung wie viel bezahlen darf (F-64).
import { bookingMessages } from '../venues/booking-status';
import type { BookingRequest } from '../venues/venue-model';
import { finalPriceMessages } from './final-price';
import { paymentMessages } from './payment-messages';
import { paymentLimits, type PaymentRecord, type PaymentShare } from './payment-model';
import { calculateAppAmount, type PaymentPlan } from './payment-plan';

/** Ergebnis der Prüfung: zahlbarer Betrag in Cent oder der Grund, warum nicht gezahlt werden darf. */
export type PaymentAllowance = { allowed: true; amountCents: number } | { allowed: false; reason: string };

function isCentAmount(cents: number): boolean {
  return Number.isInteger(cents) && cents >= 0 && cents <= paymentLimits.maxSafeCents;
}

/**
 * Prüft einen Betrag auf die technischen Grenzen von Stripe. SportMate hat keine eigene Ober- oder Untergrenze.
 * Eingaben: Betrag in Cent (auch beschädigte Werte). Rückgabe: Meldung oder `null`, wenn zahlbar. Fehlerfälle: wirft nie.
 * Feature: F-64 AK11, AK11a
 */
export function findPayableAmountError(cents: number): string | null {
  if (!isCentAmount(cents)) return paymentMessages.invalidAmount;
  if (cents === 0) return paymentMessages.free;
  if (cents < paymentLimits.minPayableCents) return paymentMessages.belowMinimum;
  return cents > paymentLimits.maxPayableCents ? paymentMessages.aboveMaximum : null;
}

function findBookingBlock(booking: BookingRequest, payments: readonly PaymentRecord[], viewerId: string, now: Date): string | null {
  if (booking.status === 'requested') return paymentMessages.notConfirmed;
  if (booking.status !== 'confirmed') return bookingMessages.closed;
  if (booking.requesterId !== viewerId) return paymentMessages.notRequester;
  if (payments.some((payment) => payment.bookingId === booking.id)) return paymentMessages.alreadyPaid;
  return Date.parse(booking.startsAt) <= now.getTime() ? bookingMessages.started : null;
}

/**
 * Prüft, ob die betrachtende Person die Buchung jetzt bezahlen darf, und nennt den App-Betrag (Endpreis der Betreiberin, bei Anzahlung nur deren Teil).
 * Eingaben: Buchung, bereits verbuchte Zahlungen, Konto der betrachtenden Person, Zahlungsart (Standard: voll), aktueller Zeitpunkt.
 * Rückgabe: `{ allowed: true, amountCents }` oder `{ allowed: false, reason }` mit deutscher Meldung.
 * Fehlerfälle: wirft nie; ungültige Beträge ergeben „Dieser Betrag ist ungültig.“
 * Feature: F-64 AK5 bis AK11a, F-65 AK7, AK8
 */
export function checkPaymentAllowed(input: { booking: BookingRequest; payments: readonly PaymentRecord[]; viewerId: string; plan?: PaymentPlan; shares?: readonly PaymentShare[] }, now: Date): PaymentAllowance {
  const { booking, payments, viewerId } = input;
  const blocked = findBookingBlock(booking, payments, viewerId, now);
  if (blocked !== null) return { allowed: false, reason: blocked };
  if (booking.finalPriceCents === null) return { allowed: false, reason: finalPriceMessages.missing };
  if (!isCentAmount(booking.finalPriceCents)) return { allowed: false, reason: paymentMessages.invalidAmount };
  const { appCents } = calculateAppAmount(booking.finalPriceCents, input.plan ?? { mode: 'full' });
  const amountError = findPayableAmountError(appCents);
  return amountError === null ? { allowed: true, amountCents: appCents } : { allowed: false, reason: amountError };
}
