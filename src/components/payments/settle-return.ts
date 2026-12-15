// Prüft eine Stripe-Session und verbucht sie, mit Merkzettel auch nach dem Neuladen; genutzt von der Rückkehrseite und „Zahlung prüfen“ (F-64, F-79).
import type { AppServicesValue } from '@/components/app/app-services';
import { evaluateCheckoutReturn } from '@/lib/payments/checkout-return';
import { isCheckoutSessionId } from '@/lib/payments/checkout-request';
import type { CheckoutIntent } from '@/lib/payments/checkout-intent';
import { PaymentError } from '@/lib/payments/payment-error';
import { paymentMessages } from '@/lib/payments/payment-messages';
import type { CheckoutSessionResult, PaymentShare } from '@/lib/payments/payment-model';
import { calculateAppAmount } from '@/lib/payments/payment-plan';
import { findViewerShare } from '@/lib/payments/share-progress';

/** Wohin der Link „Zu meinen …“ führt: anfragende Personen zu „Meine Anfragen“, Teilnehmende zu „Meine Treffen“. */
export type BackTo = 'requests' | 'events';
/** Ergebnis der Rückkehr: wird geprüft, bezahlt oder mit Grund abgelehnt. */
export type ReturnState = { kind: 'checking' } | { kind: 'paid'; amountCents: number; backTo: BackTo } | { kind: 'failed'; message: string; backTo: BackTo };

type SettleServices = Pick<AppServicesValue, 'checkout' | 'venues'> & { payments: NonNullable<AppServicesValue['payments']> };

const failed = (message: string, backTo: BackTo = 'requests'): ReturnState => ({ kind: 'failed', message, backTo });

/** Anteil, den die Person nach dieser Zahlung erwartet: eigener Anteil der Aufteilung, sonst der Endpreis der eigenen Buchung; `null`, wenn unbekannt. */
function findExpectedShare(shares: readonly PaymentShare[], userId: string, ownFinalCents: number | null): number | null {
  if (shares.length > 0) return findViewerShare(shares, userId)?.amountCents ?? null;
  return ownFinalCents;
}

/** Ziel des Rücklinks bei Zahlung mit Merkzettel: eigene Buchung → „Meine Anfragen“, nur Anteil einer fremden Buchung → „Meine Treffen“ (F-67 AK13). */
async function findIntentBackTo(bookingId: string, userId: string, services: SettleServices): Promise<BackTo> {
  const ownBooking = (await services.venues.listMyRequests()).some((request) => request.id === bookingId);
  if (ownBooking) return 'requests';
  const shares = await services.payments.listShares(bookingId);
  return findViewerShare(shares, userId) ? 'events' : 'requests';
}

/** Verbucht mit dem Merkzettel: Betrag, Buchung und Person kommen aus ihm, die Session muss dazu passen. */
async function settleWithIntent(result: CheckoutSessionResult, intent: CheckoutIntent, userId: string, services: SettleServices): Promise<ReturnState> {
  const { payments } = services;
  if (intent.payerId !== userId || intent.bookingId !== result.bookingId) return failed(paymentMessages.foreignSession);
  const decision = evaluateCheckoutReturn(result, userId, intent.amountCents);
  if (decision.kind === 'reject') return failed(decision.message);
  await payments.recordPayment(decision.payment);
  await payments.removeIntent?.(intent.sessionId);
  return { kind: 'paid', amountCents: decision.payment.amountCents, backTo: await findIntentBackTo(intent.bookingId, userId, services) };
}

/** Findet eine schon verbuchte Zahlung dieser Session (zweite Rückkehr, Neuladen der Rückkehrseite). */
async function findRecorded(result: CheckoutSessionResult, userId: string, payments: SettleServices['payments']): Promise<ReturnState | null> {
  const recorded = (await payments.listPayments(result.bookingId)).find((payment) => payment.checkoutSessionId === result.sessionId && payment.payerId === userId);
  return recorded ? { kind: 'paid', amountCents: recorded.amountCents, backTo: 'requests' } : null;
}

/** Verbucht ohne Merkzettel nur, wenn die Buchung oder die Aufteilung im Speicher den erwarteten Anteil nennt. */
async function settleWithBooking(result: CheckoutSessionResult, userId: string, services: SettleServices): Promise<ReturnState> {
  const ownBooking = (await services.venues.listMyRequests()).find((request) => request.id === result.bookingId);
  const backTo: BackTo = ownBooking ? 'requests' : 'events';
  const shares = await services.payments.listShares(result.bookingId);
  const shareCents = findExpectedShare(shares, userId, ownBooking?.finalPriceCents ?? null);
  if (shareCents === null) return failed(shares.length > 0 ? paymentMessages.foreignSession : paymentMessages.sessionNotFound, backTo);
  const plan = await services.payments.getPaymentPlan(result.bookingId);
  const decision = evaluateCheckoutReturn(result, userId, calculateAppAmount(shareCents, plan).appCents);
  if (decision.kind === 'reject') return failed(decision.message, backTo);
  await services.payments.recordPayment(decision.payment);
  return { kind: 'paid', amountCents: decision.payment.amountCents, backTo };
}

/**
 * Prüft die Session bei Stripe und verbucht sie. Mit Merkzettel gelten dessen Betrag, Buchung und Person (auch ohne Buchung im Speicher);
 * ohne Merkzettel der eigene Anteil aus Buchung oder Aufteilung. Nach dem Verbuchen ist der Merkzettel gelöscht; eine schon verbuchte Session wird nicht doppelt verbucht.
 * Eingaben: Session-Kennung, Konto der betrachtenden Person, Dienste. Rückgabe: `paid` oder `failed` mit deutscher Meldung. Fehlerfälle: wirft nie.
 * Feature: F-64 AK17 bis AK20, F-79 AK4, AK5
 */
export async function settleReturn(sessionId: string | null, userId: string, services: Pick<AppServicesValue, 'checkout' | 'venues' | 'payments'>): Promise<ReturnState> {
  if (!isCheckoutSessionId(sessionId)) return failed(paymentMessages.sessionNotFound);
  const { payments } = services;
  if (!payments) return failed(paymentMessages.unavailable);
  try {
    const result = await services.checkout.fetchSession(sessionId);
    const intent = ((await payments.listIntents?.()) ?? []).find((entry) => entry.sessionId === result.sessionId);
    if (intent) return await settleWithIntent(result, intent, userId, { ...services, payments });
    return (await findRecorded(result, userId, payments)) ?? (await settleWithBooking(result, userId, { ...services, payments }));
  } catch (error) {
    return failed(error instanceof PaymentError ? error.message : paymentMessages.unavailable);
  }
}
