// Regeln, wer eine bestätigte Hallenbuchung wie viel bezahlen darf (F-64).
import type { CheckoutIntent } from './checkout-intent';
import { bookingMessages } from '../venues/booking-status';
import type { BookingRequest } from '../venues/venue-model';
import { finalPriceMessages } from './final-price';
import { paymentMessages } from './payment-messages';
import { paymentLimits, type PaymentRecord, type PaymentShare } from './payment-model';
import { calculateAppAmount, type PaymentPlan } from './payment-plan';
import { findViewerShare } from './share-progress';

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

/** Zahlungen, die für die betrachtende Person zählen: ohne Aufteilung alle der Buchung, mit Aufteilung nur die eigenen. */
function findOwnPayments(booking: BookingRequest, payments: readonly PaymentRecord[], viewerId: string, isSplit: boolean): PaymentRecord[] {
  return payments.filter((payment) => payment.bookingId === booking.id && (!isSplit || payment.payerId === viewerId));
}

function findBookingBlock(booking: BookingRequest, ownPayments: readonly PaymentRecord[], isViewerPayer: boolean, isSplit: boolean, now: Date): string | null {
  if (booking.status === 'requested') return paymentMessages.notConfirmed;
  if (booking.status !== 'confirmed') return bookingMessages.closed;
  if (!isViewerPayer) return isSplit ? paymentMessages.noShare : paymentMessages.notRequester;
  if (ownPayments.length > 0) return isSplit ? paymentMessages.shareAlreadyPaid : paymentMessages.alreadyPaid;
  return Date.parse(booking.startsAt) <= now.getTime() ? bookingMessages.started : null;
}

/**
 * Prüft, ob die betrachtende Person die Buchung jetzt bezahlen darf, und nennt den App-Betrag (Endpreis der Betreiberin bzw. der eigene Anteil, bei Anzahlung nur deren Teil).
 * Eingaben: Buchung, bereits verbuchte Zahlungen, Konto der betrachtenden Person, Zahlungsart (Standard: voll), Anteile (leer = nicht aufgeteilt), optional Merkzettel einer laufenden Zahlung, aktueller Zeitpunkt.
 * Rückgabe: `{ allowed: true, amountCents }` oder `{ allowed: false, reason }` mit deutscher Meldung.
 * Fehlerfälle: wirft nie; ungültige Beträge ergeben „Dieser Betrag ist ungültig.“
 * Feature: F-64 AK5 bis AK11a, F-65 AK7, AK8, F-66 AK16, F-67 AK5 bis AK8, F-79 AK3
 */
export function checkPaymentAllowed(
  input: { booking: BookingRequest; payments: readonly PaymentRecord[]; viewerId: string; plan?: PaymentPlan; shares?: readonly PaymentShare[]; pendingIntent?: CheckoutIntent | null },
  now: Date,
): PaymentAllowance {
  const { booking, viewerId, shares = [] } = input;
  const isSplit = shares.length > 0;
  const ownShare = findViewerShare(shares, viewerId);
  const isViewerPayer = isSplit ? ownShare !== null : booking.requesterId === viewerId;
  const blocked = findBookingBlock(booking, findOwnPayments(booking, input.payments, viewerId, isSplit), isViewerPayer, isSplit, now);
  if (blocked !== null) return { allowed: false, reason: blocked };
  const shareCents = ownShare ? ownShare.amountCents : booking.finalPriceCents;
  if (shareCents === null) return { allowed: false, reason: finalPriceMessages.missing };
  return checkSharePayable(shareCents, input.plan ?? { mode: 'full' }, input.pendingIntent);
}

/**
 * Prüft den Betrag, den eine Person für ihren Anteil in der App zahlt (App-Betrag nach Plan, Grenzen von Stripe).
 * Eingaben: Anteil in Cent, Zahlungsart, optional der Merkzettel einer laufenden Zahlung (dann „Zahlung läuft noch.“). Rückgabe: `{ allowed: true, amountCents }` oder der Grund. Fehlerfälle: wirft nie.
 * Feature: F-64 AK11, F-67 AK5, F-79 AK3
 */
export function checkSharePayable(shareCents: number, plan: PaymentPlan, pendingIntent?: CheckoutIntent | null): PaymentAllowance {
  if (!isCentAmount(shareCents)) return { allowed: false, reason: paymentMessages.invalidAmount };
  const { appCents } = calculateAppAmount(shareCents, plan);
  const amountError = findPayableAmountError(appCents);
  if (amountError !== null) return { allowed: false, reason: amountError };
  return pendingIntent ? { allowed: false, reason: paymentMessages.checkoutPending } : { allowed: true, amountCents: appCents };
}
