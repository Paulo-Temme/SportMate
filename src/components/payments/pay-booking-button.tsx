'use client';
// Zahlbereich einer bestätigten Buchung unter „Meine Anfragen“: Knopf „Halle bezahlen“, Hinweise und Stand „Bezahlt“ (F-64).
import { useEffect, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import styles from '@/components/venues/venues.module.css';
import { formatEventSchedule } from '@/lib/events/event-presentation';
import { PaymentPlanChoice } from '@/components/payments/payment-plan-choice';
import { PaymentError } from '@/lib/payments/payment-error';
import { paymentMessages } from '@/lib/payments/payment-messages';
import type { PaymentRecord } from '@/lib/payments/payment-model';
import { calculateAppAmount, type PaymentPlan } from '@/lib/payments/payment-plan';
import { checkPaymentAllowed } from '@/lib/payments/payment-rules';
import { describeShareStatus } from '@/lib/payments/share-status';
import { bookingMessages } from '@/lib/venues/booking-status';
import type { BookingRequest } from '@/lib/venues/venue-model';
import { formatEuro } from '@/lib/venues/venue-presentation';

/**
 * Hinweis nach Abbruch auf der Stripe-Seite (`/meine-anfragen?zahlung=abgebrochen`).
 * Rückgabe: Hinweis mit `role="status"`. Feature: F-64 AK26
 */
export function PaymentCancelledNotice() {
  return <p role="status">Zahlung abgebrochen – es wurde nichts abgebucht.</p>;
}

type PaymentState = { records: PaymentRecord[]; plan: PaymentPlan };

function usePaymentState(bookingId: string): [PaymentState | null, (plan: PaymentPlan) => void] {
  const { payments, dataVersion } = useAppServices();
  const [state, setState] = useState<PaymentState | null>(null);

  useEffect(() => {
    let active = true;
    if (payments) {
      Promise.all([payments.listPayments(bookingId), payments.getPaymentPlan(bookingId)])
        .then(([records, plan]) => active && setState({ records, plan }))
        .catch(() => active && setState(null));
    }
    return () => {
      active = false;
    };
  }, [payments, bookingId, dataVersion]);

  const setPlan = (plan: PaymentPlan) => setState((current) => current && { ...current, plan });
  return [state, setPlan];
}

function describePlan(plan: PaymentPlan): string {
  return plan.mode === 'deposit' ? `Zahlungsart: Anzahlung ${plan.depositPercent} %` : 'Zahlungsart: Voller Betrag';
}

function PayButton(props: { plan: PaymentPlan; shareCents: number; amountCents: number; busy: boolean; onPay: () => void }) {
  const { plan, shareCents, amountCents, busy, onPay } = props;
  const label = plan.mode === 'deposit' ? 'Anzahlung bezahlen' : 'Halle bezahlen';
  return (
    <>
      <button type="button" className={styles.primary} onClick={onPay} disabled={busy} aria-busy={busy}>
        {busy ? 'Weiter zu Stripe …' : `${label}: ${formatEuro(amountCents)} (Testmodus)`}
      </button>
      {plan.mode === 'deposit' && <p className={styles.meta}>{`Rest ${formatEuro(calculateAppAmount(shareCents, plan).onSiteCents)} vor Ort`}</p>}
      <p className={styles.meta}>Testzahlung über Stripe – es wird kein echtes Geld abgebucht.</p>
    </>
  );
}

/**
 * Zahlbereich einer Buchung. Zeigt nichts für Buchungen, die nicht bestätigt sind. Sonst: „Bezahlt: 50 €“, den Knopf
 * „Halle bezahlen: 50 € (Testmodus)“ oder den Grund, warum nicht bezahlt werden kann (z. B. noch kein Endpreis).
 * Nur rendern, wenn Bezahlen angeboten wird (`usePaymentOffered`).
 * Eingaben: Buchung der angemeldeten Person, aktueller Zeitpunkt. Fehlerfälle: Fehler beim Starten erscheinen mit `role="alert"` unter dem Knopf.
 * Feature: F-64 AK23 bis AK25
 */
export function PayBookingSection({ request, now }: { request: BookingRequest; now: Date }) {
  const { checkout, payments, user } = useAppServices();
  const [paymentState, setPlan] = usePaymentState(request.id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user || !payments || paymentState === null || request.status !== 'confirmed') return null;
  const { records, plan } = paymentState;
  if (records.length > 0) {
    const paidCents = records.reduce((sum, payment) => sum + payment.amountCents, 0);
    const status = describeShareStatus({ shareCents: request.finalPriceCents ?? paidCents, plan, paidCents });
    return (
      <>
        <p className={styles.meta}>{describePlan(plan)}</p>
        <p className={styles.meta}>{status.text}</p>
      </>
    );
  }
  const allowance = checkPaymentAllowed({ booking: request, payments: records, viewerId: user.id, plan }, now);
  if (!allowance.allowed && (plan.mode === 'full' || allowance.reason === bookingMessages.started)) {
    return allowance.reason === bookingMessages.started ? null : <p className={styles.meta}>{allowance.reason}</p>;
  }

  const savePlan = async (chosen: PaymentPlan) => {
    setPlan(await payments.savePaymentPlan(request.id, chosen));
  };

  const startPayment = async () => {
    if (!allowance.allowed) return;
    setBusy(true);
    setError(null);
    try {
      const description = `${request.venueName}, ${formatEventSchedule(request.startsAt, request.endsAt)}`;
      const url = await checkout.startCheckout({ bookingId: request.id, payerId: user.id, amountCents: allowance.amountCents, description });
      window.location.assign(url);
    } catch (failure) {
      setError(failure instanceof PaymentError ? failure.message : paymentMessages.unavailable);
      setBusy(false);
    }
  };

  return (
    <div className={styles.actions}>
      <PaymentPlanChoice key={JSON.stringify(plan)} plan={plan} shareCents={request.finalPriceCents ?? 0} onSave={savePlan} />
      {allowance.allowed ? (
        <PayButton plan={plan} shareCents={request.finalPriceCents ?? 0} amountCents={allowance.amountCents} busy={busy} onPay={startPayment} />
      ) : (
        <p className={styles.meta}>{allowance.reason}</p>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
