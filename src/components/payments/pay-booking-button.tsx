'use client';
// Zahlbereich einer bestätigten Buchung unter „Meine Anfragen“: Knopf „Halle bezahlen“, Hinweise und Stand „Bezahlt“ (F-64).
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAppServices, type AppServicesValue } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { describePayLabel, PayButton } from '@/components/payments/pay-button';
import { PendingPayment } from '@/components/payments/pending-payment';
import { useStartPayment } from '@/components/payments/use-start-payment';
import { FriendSplitForm } from '@/components/payments/friend-split-form';
import { CostSplitDialog } from '@/components/payments/cost-split-dialog';
import styles from '@/components/venues/venues.module.css';
import payStyles from '@/components/payments/payments.module.css';
import { emptyFilters, type SportEvent } from '@/lib/events/event-model';
import { formatEventSchedule } from '@/lib/events/event-presentation';
import { PaymentPlanChoice } from '@/components/payments/payment-plan-choice';
import { paymentMessages } from '@/lib/payments/payment-messages';
import { describeSplitDrift } from '@/lib/payments/cost-split';
import type { PaymentRecord, PaymentShare } from '@/lib/payments/payment-model';
import type { PaymentPlan } from '@/lib/payments/payment-plan';
import { checkPaymentAllowed } from '@/lib/payments/payment-rules';
import { checkShareChange } from '@/lib/payments/share-change';
import { describeShareProgress, findViewerShare, isFullyPaid, summarizeShareProgress } from '@/lib/payments/share-progress';
import { PaymentRowsList } from '@/components/payments/payment-rows-list';
import { buildPaymentRows } from '@/lib/payments/payment-rows';
import { describeShareStatus } from '@/lib/payments/share-status';
import { bookingMessages } from '@/lib/venues/booking-status';
import type { BookingRequest } from '@/lib/venues/venue-model';

/**
 * Hinweis nach Abbruch auf der Stripe-Seite (`/meine-anfragen?zahlung=abgebrochen`).
 * Rückgabe: Hinweis mit `role="status"`. Feature: F-64 AK26, F-79 AK9
 */
export function PaymentCancelledNotice() {
  useDropAbortedIntent();
  return <p role="status">Zahlung abgebrochen – es wurde nichts abgebucht.</p>;
}

/** Löscht nach dem Abbruch einmal den jüngsten Merkzettel der angemeldeten Person (die Abbruch-Adresse nennt die Session nicht) und meldet die Änderung. */
function useDropAbortedIntent(): void {
  const { payments, user, notifyDataChanged } = useAppServices();
  const done = useRef(false);
  const userId = user?.id;
  useEffect(() => {
    if (done.current || !payments?.listIntents || !userId) return;
    done.current = true;
    payments
      .listIntents()
      .then(async (intents) => {
        const own = intents.filter((intent) => intent.payerId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        if (own.length === 0) return;
        await payments.removeIntent?.(own[0].sessionId);
        notifyDataChanged();
      })
      .catch(() => undefined);
  }, [payments, userId, notifyDataChanged]);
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
  const participants =
    shares.length > 0 && linkedEvents.length === 1 ? await events.listParticipants(linkedEvents[0].id).catch(() => null) : null;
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

/** Zeile „1 von 2 bezahlt“, bei allen bezahlt zusätzlich „Komplett bezahlt“ (F-73). */
function SplitProgress({ shares, records, plan }: { shares: PaymentShare[]; records: PaymentRecord[]; plan: PaymentPlan }) {
  return (
    <>
      <p className={styles.meta}>{describeShareProgress(summarizeShareProgress(shares, records, plan))}</p>
      {isFullyPaid(shares, records, plan) && <p className={styles.meta}>Komplett bezahlt</p>}
      <PaymentRowsList rows={buildPaymentRows(shares, records, plan)} showNames />
    </>
  );
}

/** Wahl im Bereich „Verbindlich buchen“: allein zahlen oder mit Freunden (F-73). */
function PayModeChoice({ mode, onChange }: { mode: 'alone' | 'friends'; onChange: (mode: 'alone' | 'friends') => void }) {
  return (
    <div className={payStyles.step}>
      <h3 className={styles.rowTitle}>Verbindlich buchen</h3>
      <p className={styles.meta}>Wie möchtest du zahlen?</p>
      <div role="radiogroup" aria-label="Verbindlich buchen" className={payStyles.choices}>
        <label className={payStyles.choice}>
          <input type="radio" name="verbindlich-buchen" checked={mode === 'alone'} onChange={() => onChange('alone')} />
          Allein zahlen
        </label>
        <label className={payStyles.choice}>
          <input type="radio" name="verbindlich-buchen" checked={mode === 'friends'} onChange={() => onChange('friends')} />
          Mit Freunden
        </label>
      </div>
    </div>
  );
}

/** Knopf „Jetzt bezahlen“, der den Bereich „Verbindlich buchen“ auf- und zuklappt (F-74). */
function PayEntry({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button type="button" className={`${styles.primary} ${payStyles.main}`} aria-expanded={open} onClick={onToggle}>
      Jetzt bezahlen
    </button>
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
 * Feature: F-64 AK23 bis AK25, F-65 AK10, AK11, F-66 AK12, AK17, AK18, AK21, F-73 AK4, AK6, AK7, F-74 AK2 bis AK4, F-79 AK6
 */
export function PayBookingSection({ request, now }: { request: BookingRequest; now: Date }) {
  const { payments, user } = useAppServices();
  const showToast = useToast();
  const [paymentState, patchState] = usePaymentState(request.id);
  const payment = useStartPayment(request.id, user?.id ?? '');
  const [splitOpen, setSplitOpen] = useState(false);
  const [payMode, setPayMode] = useState<'alone' | 'friends'>('alone');
  const [payOpen, setPayOpen] = useState(false);

  if (!user || !payments || paymentState === null || request.status !== 'confirmed') return null;
  const { records, plan, shares, linkedEvents } = paymentState;
  const isSplit = shares.length > 0;
  const ownShare = findViewerShare(shares, user.id);
  const shareCents = ownShare ? ownShare.amountCents : (request.finalPriceCents ?? 0);
  const ownRecords = isSplit ? records.filter((record) => record.payerId === user.id) : records;
  const progress = isSplit ? <SplitProgress shares={shares} records={records} plan={plan} /> : null;
  if (ownRecords.length > 0) {
    const paidCents = ownRecords.reduce((sum, record) => sum + record.amountCents, 0);
    const status = describeShareStatus({ shareCents: ownShare ? shareCents : (request.finalPriceCents ?? paidCents), plan, paidCents });
    return (
      <>
        <p className={styles.meta}>{describePlan(plan)}</p>
        <p className={styles.meta}>{status.text}</p>
        {progress}
      </>
    );
  }
  const allowance = checkPaymentAllowed({ booking: request, payments: records, viewerId: user.id, plan, shares, pendingIntent: payment.pendingIntent }, now);
  if (!allowance.allowed && allowance.reason === paymentMessages.checkoutPending) {
    return (
      <div className={payStyles.card}>
        <PendingPayment busy={payment.busy} onVerify={() => void payment.verify()} />
        {payment.error && <p role="alert">{payment.error}</p>}
      </div>
    );
  }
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

  const saveFriendShares = async (chosen: PaymentShare[]) => {
    const saved = await payments.saveShares(request.id, chosen, {
      venueName: request.venueName,
      startsAt: request.startsAt,
      endsAt: request.endsAt,
      organizerName: user.displayName,
    });
    patchState({ shares: saved });
    showToast('Kosten aufgeteilt');
  };

  const startPayment = () => {
    if (!allowance.allowed) return;
    const description = `${request.venueName}, ${formatEventSchedule(request.startsAt, request.endsAt)}`;
    void payment.start(
      { bookingId: request.id, payerId: user.id, amountCents: allowance.amountCents, description },
      { venueName: request.venueName, startsAt: request.startsAt, endsAt: request.endsAt },
    );
  };

  const isChoosing = shares.length === 0 && records.length === 0;
  const entry = isChoosing ? <PayEntry open={payOpen} onToggle={() => setPayOpen(!payOpen)} /> : null;
  if (isChoosing && !payOpen) return <div className={payStyles.card}>{entry}</div>;
  if (isChoosing && payMode === 'friends' && request.finalPriceCents !== null) {
    return (
      <div className={payStyles.card}>
        {entry}
        <PayModeChoice mode={payMode} onChange={setPayMode} />
        <FriendSplitForm targetCents={request.finalPriceCents} organizerId={user.id} onSave={saveFriendShares} />
      </div>
    );
  }
  const splitBlock = shares.length > 0 ? null : checkShareChange({ booking: request, payments: records, viewerId: user.id, linkedEvents });
  return (
    <div className={payStyles.card}>
      {entry}
      {isChoosing && <PayModeChoice mode={payMode} onChange={setPayMode} />}
      {shares.length > 0 ? (
        <SplitSummary state={paymentState} />
      ) : (
        <SplitEntry blockedReason={splitBlock} onOpen={() => setSplitOpen(true)} />
      )}
      {records.length > 0 ? (
        <p className={styles.meta}>{describePlan(plan)}</p>
      ) : (
        <PaymentPlanChoice key={JSON.stringify(plan)} plan={plan} shareCents={shareCents} onSave={savePlan} />
      )}
      {progress}
      {allowance.allowed ? (
        <PayButton
          label={describePayLabel(plan, shares.length > 0)}
          plan={plan}
          shareCents={shareCents}
          amountCents={allowance.amountCents}
          busy={payment.busy}
          onPay={startPayment}
        />
      ) : (
        <p className={styles.meta}>{allowance.reason}</p>
      )}
      {payment.error && <p role="alert">{payment.error}</p>}
      {splitOpen && linkedEvents.length === 1 && request.finalPriceCents !== null && (
        <CostSplitDialog
          targetCents={request.finalPriceCents}
          eventId={linkedEvents[0].id}
          plan={plan}
          onSave={saveShares}
          onClose={() => setSplitOpen(false)}
        />
      )}
    </div>
  );
}
