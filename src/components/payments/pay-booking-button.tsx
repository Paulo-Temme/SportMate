'use client';
// Zahlbereich einer bestätigten Buchung unter „Meine Anfragen“: Knopf „Halle bezahlen“, Hinweise und Stand „Bezahlt“ (F-64).
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAppServices, type AppServicesValue } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { CostSplitDialog } from '@/components/payments/cost-split-dialog';
import styles from '@/components/venues/venues.module.css';
import { emptyFilters, type SportEvent } from '@/lib/events/event-model';
import { formatEventSchedule } from '@/lib/events/event-presentation';
import { PaymentPlanChoice } from '@/components/payments/payment-plan-choice';
import { PaymentError } from '@/lib/payments/payment-error';
import { paymentMessages } from '@/lib/payments/payment-messages';
import { describeSplitDrift } from '@/lib/payments/cost-split';
import type { PaymentRecord, PaymentShare } from '@/lib/payments/payment-model';
import { calculateAppAmount, type PaymentPlan } from '@/lib/payments/payment-plan';
import { checkPaymentAllowed } from '@/lib/payments/payment-rules';
import { checkShareChange } from '@/lib/payments/share-change';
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

type PaymentState = {
  records: PaymentRecord[];
  plan: PaymentPlan;
  shares: PaymentShare[];
  linkedEvents: SportEvent[];
  /** Heutige Teilnehmende des gekoppelten Treffens, nur geladen, wenn schon aufgeteilt ist (F-66 AK21). */
  participantIds: string[] | null;
};

async function loadPaymentState(services: Pick<AppServicesValue, 'events' | 'payments'>, bookingId: string): Promise<PaymentState | null> {
  const { events, payments } = services;
  if (!payments) return null;
  const [records, plan, shares, ownEvents] = await Promise.all([
    payments.listPayments(bookingId),
    payments.getPaymentPlan(bookingId),
    payments.listShares(bookingId),
    events.listEvents({ ...emptyFilters, mine: true }),
  ]);
  const linkedEvents = ownEvents.filter((event) => event.bookingId === bookingId);
  const participants = shares.length > 0 && linkedEvents.length === 1 ? await events.listParticipants(linkedEvents[0].id).catch(() => null) : null;
  return { records, plan, shares, linkedEvents, participantIds: participants && participants.map((entry) => entry.userId) };
}

function usePaymentState(bookingId: string): [PaymentState | null, (change: Partial<PaymentState>) => void] {
  const { events, payments, dataVersion } = useAppServices();
  const [state, setState] = useState<PaymentState | null>(null);

  useEffect(() => {
    let active = true;
    loadPaymentState({ events, payments }, bookingId)
      .then((loaded) => active && setState(loaded))
      .catch(() => active && setState(null));
    return () => {
      active = false;
    };
  }, [events, payments, bookingId, dataVersion]);

  return [state, (change) => setState((current) => current && { ...current, ...change })];
}

function describePlan(plan: PaymentPlan): string {
  return plan.mode === 'deposit' ? `Zahlungsart: Anzahlung ${plan.depositPercent} %` : 'Zahlungsart: Voller Betrag';
}

function describePayLabel(plan: PaymentPlan, isSplit: boolean): string {
  if (plan.mode === 'deposit') return 'Anzahlung bezahlen';
  return isSplit ? 'Anteil bezahlen' : 'Halle bezahlen';
}

type PayButtonProps = { label: string; plan: PaymentPlan; shareCents: number; amountCents: number; busy: boolean; onPay: () => void };

function PayButton({ label, plan, shareCents, amountCents, busy, onPay }: PayButtonProps) {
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

/** Einstieg zum Aufteilen: Knopf, oder der Grund, warum es nicht geht (ohne gekoppeltes Treffen mit Link zum Erstellen). */
function SplitEntry({ blockedReason, onOpen }: { blockedReason: string | null; onOpen: () => void }) {
  if (blockedReason === null) {
    return (
      <button type="button" className={styles.secondary} onClick={onOpen}>
        Kosten aufteilen
      </button>
    );
  }
  return (
    <>
      <p className={styles.meta}>{blockedReason}</p>
      {blockedReason === paymentMessages.splitNoEvent && <Link href="/erstellen">Treffen erstellen</Link>}
    </>
  );
}

/** Zeile „Aufgeteilt auf n Personen“ mit Hinweis, wenn sich die Teilnehmerliste geändert hat. */
function SplitSummary({ state }: { state: PaymentState }) {
  const drift = state.participantIds === null ? null : describeSplitDrift(state.shares, state.participantIds);
  return (
    <>
      <p className={styles.meta}>{`Aufgeteilt auf ${state.shares.length} Personen`}</p>
      {drift && <p className={styles.meta}>{drift}</p>}
    </>
  );
}

/**
 * Zahlbereich einer Buchung. Zeigt nichts für Buchungen, die nicht bestätigt sind. Sonst: „Bezahlt: 50 €“, Zahlungsart,
 * Aufteilen auf die Teilnehmenden (F-66), den Knopf „Halle bezahlen: 50 € (Testmodus)“ bzw. „Anteil bezahlen“ oder den Grund,
 * warum nicht bezahlt werden kann (z. B. noch kein Endpreis). Nur rendern, wenn Bezahlen angeboten wird (`usePaymentOffered`).
 * Eingaben: Buchung der angemeldeten Person, aktueller Zeitpunkt. Fehlerfälle: Fehler beim Starten erscheinen mit `role="alert"` unter dem Knopf.
 * Feature: F-64 AK23 bis AK25, F-65 AK10, AK11, F-66 AK12, AK17, AK18, AK21
 */
export function PayBookingSection({ request, now }: { request: BookingRequest; now: Date }) {
  const { checkout, payments, user } = useAppServices();
  const showToast = useToast();
  const [paymentState, patchState] = usePaymentState(request.id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [splitOpen, setSplitOpen] = useState(false);

  if (!user || !payments || paymentState === null || request.status !== 'confirmed') return null;
  const { records, plan, shares, linkedEvents } = paymentState;
  const ownShare = shares.find((share) => share.userId === user.id);
  const shareCents = ownShare ? ownShare.amountCents : (request.finalPriceCents ?? 0);
  if (records.length > 0) {
    const paidCents = records.reduce((sum, payment) => sum + payment.amountCents, 0);
    const status = describeShareStatus({ shareCents: ownShare || request.finalPriceCents === null ? paidCents : shareCents, plan, paidCents });
    return (
      <>
        <p className={styles.meta}>{describePlan(plan)}</p>
        <p className={styles.meta}>{status.text}</p>
      </>
    );
  }
  const allowance = checkPaymentAllowed({ booking: request, payments: records, viewerId: user.id, plan, shares }, now);
  if (!allowance.allowed && (plan.mode === 'full' || allowance.reason === bookingMessages.started)) {
    return allowance.reason === bookingMessages.started ? null : <p className={styles.meta}>{allowance.reason}</p>;
  }

  const savePlan = async (chosen: PaymentPlan) => {
    patchState({ plan: await payments.savePaymentPlan(request.id, chosen) });
  };

  const saveShares = async (chosen: PaymentShare[]) => {
    const saved = await payments.saveShares(request.id, chosen);
    patchState({ shares: saved, participantIds: saved.map((share) => share.userId) });
    setSplitOpen(false);
    showToast('Kosten aufgeteilt');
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

  const splitBlock = shares.length > 0 ? null : checkShareChange({ booking: request, payments: records, viewerId: user.id, linkedEvents });
  return (
    <div className={styles.actions}>
      {shares.length > 0 ? <SplitSummary state={paymentState} /> : <SplitEntry blockedReason={splitBlock} onOpen={() => setSplitOpen(true)} />}
      <PaymentPlanChoice key={JSON.stringify(plan)} plan={plan} shareCents={shareCents} onSave={savePlan} />
      {allowance.allowed ? (
        <PayButton label={describePayLabel(plan, shares.length > 0)} plan={plan} shareCents={shareCents} amountCents={allowance.amountCents} busy={busy} onPay={startPayment} />
      ) : (
        <p className={styles.meta}>{allowance.reason}</p>
      )}
      {error && <p role="alert">{error}</p>}
      {splitOpen && linkedEvents.length === 1 && request.finalPriceCents !== null && (
        <CostSplitDialog targetCents={request.finalPriceCents} eventId={linkedEvents[0].id} plan={plan} onSave={saveShares} onClose={() => setSplitOpen(false)} />
      )}
    </div>
  );
}
