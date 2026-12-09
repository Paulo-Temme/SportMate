'use client';
// Rückkehrseite von Stripe: prüft die Zahlung beim Server, verbucht sie lokal und zeigt das Ergebnis (F-64).
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAppServices, type AppServicesValue } from '@/components/app/app-services';
import styles from '@/components/venues/venues.module.css';
import { evaluateCheckoutReturn } from '@/lib/payments/checkout-return';
import { isCheckoutSessionId } from '@/lib/payments/checkout-request';
import { calculateAppAmount } from '@/lib/payments/payment-plan';
import { PaymentError } from '@/lib/payments/payment-error';
import { paymentMessages } from '@/lib/payments/payment-messages';
import { formatEuro } from '@/lib/venues/venue-presentation';

type ReturnState = { kind: 'checking' } | { kind: 'paid'; amountCents: number } | { kind: 'failed'; message: string };

const failed = (message: string): ReturnState => ({ kind: 'failed', message });

/** Prüft die Session, vergleicht sie mit der eigenen Buchung und verbucht sie. Wirft nie; Fehler werden zu `failed`. */
async function settleReturn(sessionId: string | null, userId: string, services: Pick<AppServicesValue, 'checkout' | 'venues' | 'payments'>): Promise<ReturnState> {
  if (!isCheckoutSessionId(sessionId)) return failed(paymentMessages.sessionNotFound);
  if (!services.payments) return failed(paymentMessages.unavailable);
  try {
    const result = await services.checkout.fetchSession(sessionId);
    const requests = await services.venues.listMyRequests();
    const finalCents = requests.find((request) => request.id === result.bookingId)?.finalPriceCents;
    if (finalCents === undefined || finalCents === null) return failed(paymentMessages.sessionNotFound);
    const shares = await services.payments.listShares(result.bookingId);
    const shareCents = shares.length === 0 ? finalCents : shares.find((share) => share.userId === userId)?.amountCents;
    if (shareCents === undefined) return failed(paymentMessages.foreignSession);
    const plan = await services.payments.getPaymentPlan(result.bookingId);
    const decision = evaluateCheckoutReturn(result, userId, calculateAppAmount(shareCents, plan).appCents);
    if (decision.kind === 'reject') return failed(decision.message);
    await services.payments.recordPayment(decision.payment);
    return { kind: 'paid', amountCents: decision.payment.amountCents };
  } catch (error) {
    return failed(error instanceof PaymentError ? error.message : paymentMessages.unavailable);
  }
}

function describeReturn(state: ReturnState): { text: string; busy: boolean; alert: boolean } {
  if (state.kind === 'checking') return { text: 'Zahlung wird geprüft …', busy: true, alert: false };
  if (state.kind === 'paid') return { text: `Bezahlt: ${formatEuro(state.amountCents)}`, busy: false, alert: false };
  return { text: state.message, busy: false, alert: true };
}

/**
 * Seite `/zahlung/rueckkehr?session_id=…`. Gäste sehen den Weg zur Anmeldung mit Rücksprung; angemeldete Personen sehen
 * „Zahlung wird geprüft …“, dann „Bezahlt: 50 €“ oder den Grund der Ablehnung. Immer mit Link „Zu meinen Anfragen“.
 * Fehlerfälle: ungültige Kennung, fremdes Konto, nicht bezahlt, falscher Betrag, Server nicht erreichbar (jeweils feste deutsche Meldung).
 * Feature: F-64 AK25, AK27
 */
export function CheckoutReturnView() {
  const { user, authReady, checkout, venues, payments } = useAppServices();
  const sessionId = useSearchParams().get('session_id');
  const [state, setState] = useState<ReturnState>({ kind: 'checking' });
  const heading = useRef<HTMLHeadingElement>(null);
  const userId = user?.id ?? null;

  useEffect(() => heading.current?.focus(), []);

  useEffect(() => {
    if (userId === null) return;
    let active = true;
    settleReturn(sessionId, userId, { checkout, venues, payments }).then((next) => active && setState(next));
    return () => {
      active = false;
    };
  }, [sessionId, userId, checkout, venues, payments]);

  const shown = describeReturn(state);
  const returnPath = `/zahlung/rueckkehr?session_id=${encodeURIComponent(sessionId ?? '')}`;
  return (
    <div className={styles.view}>
      <h1 className={styles.title} ref={heading} tabIndex={-1}>
        Zahlung
      </h1>
      {!authReady ? (
        <p aria-busy="true">Zahlung wird geprüft …</p>
      ) : userId === null ? (
        <p>
          Melde dich an, um die Zahlung zuzuordnen. <Link href={`/anmelden?weiter=${encodeURIComponent(returnPath)}`}>Anmelden</Link>
        </p>
      ) : (
        <p role={shown.alert ? 'alert' : 'status'} aria-busy={shown.busy}>
          {shown.text}
        </p>
      )}
      <Link href="/meine-anfragen" className={styles.primary}>
        Zu meinen Anfragen
      </Link>
    </div>
  );
}
