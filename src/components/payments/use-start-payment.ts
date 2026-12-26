'use client';
// Startet eine Stripe-Zahlung über den CheckoutClient und sperrt sie an einer Stelle, solange eine Zahlung läuft (F-64, F-67, F-79).
import { useEffect, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { settleReturn } from '@/components/payments/settle-return';
import { findPendingIntent, findSessionIdInUrl, type CheckoutIntent } from '@/lib/payments/checkout-intent';
import { PaymentError } from '@/lib/payments/payment-error';
import { paymentMessages } from '@/lib/payments/payment-messages';
import type { BookingInfo, CheckoutRequest } from '@/lib/payments/payment-model';

/** Lädt die Merkzettel; leer ohne Zahlungsspeicher, ohne Merkzettel-Unterstützung und bei Fehlern. Lädt bei jeder Datenänderung neu. */
function useCheckoutIntents(): CheckoutIntent[] {
  const { payments, dataVersion } = useAppServices();
  const [intents, setIntents] = useState<CheckoutIntent[]>([]);

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => payments?.listIntents?.() ?? [])
      .then((loaded) => active && setIntents(loaded))
      .catch(() => active && setIntents([]));
    return () => {
      active = false;
    };
  }, [payments, dataVersion]);

  return intents;
}

/** Meldungen, bei denen die Session für immer erledigt ist: der Merkzettel darf gelöscht werden. */
const finishedReasons: readonly string[] = [paymentMessages.notCompleted, paymentMessages.sessionNotFound];

type StartPayment = {
  busy: boolean;
  error: string | null;
  /** Merkzettel der laufenden Zahlung für diese Person und Buchung, sonst `null`. Gehört an `checkPaymentAllowed` bzw. `checkSharePayable`. */
  pendingIntent: CheckoutIntent | null;
  start: (request: CheckoutRequest, details: Pick<BookingInfo, 'venueName' | 'startsAt' | 'endsAt'>) => Promise<void>;
  /** „Zahlung prüfen“: verbucht bezahlte Sessions, löscht den Merkzettel bei unbezahlten oder unbekannten. */
  verify: () => Promise<void>;
};

/**
 * Liefert für einen Zahlknopf `start`, `busy`, `error`, `pendingIntent` und `verify`.
 * `start(request, details)` ruft `POST /api/stripe/checkout` auf, speichert den Merkzettel und öffnet dann die Stripe-Seite im selben Tab.
 * Läuft für Person und Buchung schon eine Zahlung, startet es nichts und meldet „Zahlung läuft noch.“.
 * Eingaben: Buchung und zahlende Person dieses Knopfs. Fehlerfälle: `PaymentError` (Meldung der Route) oder die feste Meldung
 * „Bezahlen ist gerade nicht möglich …“ erscheint in `error`, der Knopf ist wieder bedienbar; schlägt das Anlegen fehl, wird nichts gespeichert.
 * Feature: F-64, F-67, F-79 AK3, AK7, AK8
 */
export function useStartPayment(bookingId: string, payerId: string): StartPayment {
  const { checkout, payments, venues, notifyDataChanged } = useAppServices();
  const intents = useCheckoutIntents();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingIntent = findPendingIntent(intents, bookingId, payerId, new Date());

  const start: StartPayment['start'] = async (request, details) => {
    if (pendingIntent) return setError(paymentMessages.checkoutPending);
    setBusy(true);
    setError(null);
    try {
      const url = await checkout.startCheckout(request);
      const sessionId = findSessionIdInUrl(url);
      const { bookingId: requestedBookingId, payerId: requestedPayerId, amountCents } = request;
      const intent = { sessionId: sessionId ?? '', bookingId: requestedBookingId, payerId: requestedPayerId, amountCents, ...details, createdAt: new Date().toISOString() };
      if (sessionId) await payments?.saveIntent?.(intent);
      window.location.assign(url);
    } catch (failure) {
      setError(failure instanceof PaymentError ? failure.message : paymentMessages.unavailable);
      setBusy(false);
    }
  };

  const verify = async () => {
    if (!pendingIntent) return;
    setBusy(true);
    setError(null);
    const result = await settleReturn(pendingIntent.sessionId, payerId, { checkout, venues, payments });
    if (result.kind === 'failed') {
      if (finishedReasons.includes(result.message)) await payments?.removeIntent?.(pendingIntent.sessionId);
      else setError(result.message);
    }
    setBusy(false);
    notifyDataChanged();
  };

  return { busy, error, pendingIntent, start, verify };
}
