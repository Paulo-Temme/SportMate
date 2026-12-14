'use client';
// Betreiberbereich, Abschnitt „Anfragen“: offene zuerst als Karten, Bestätigen oder Ablehnen; zeigt nur Name und Kontakt der verantwortlichen Person (F-35, F-55, NFR-7).
import { useEffect, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import cardStyles from '@/components/card/card.module.css';
import { describeActionFailure } from '@/lib/events/failure-message';
import type { BookingPaymentState } from '@/lib/payments/booking-payment-state';
import { describeBookingPaymentAmount, describeBookingPaymentState, unknownPaymentState } from '@/lib/payments/booking-payment-state';
import type { BookingDecision, OperatorRequestView } from '@/lib/venues/venue-model';
import styles from './operator.module.css';
import { FinalPriceDialog } from './final-price-dialog';
import { OperatorRequestCard } from './operator-request-card';

function sortOpenFirst(requests: readonly OperatorRequestView[]): OperatorRequestView[] {
  return [...requests].sort((first, second) => Number(first.status !== 'requested') - Number(second.status !== 'requested'));
}

/** Ob beim Bestätigen ein Endpreis abgefragt wird: nur im Demo-Modus und wenn der Server Bezahlen anbietet (F-71). */
function useOffersPayment(): boolean {
  const { checkout, mode } = useAppServices();
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    let active = true;
    void checkout.isEnabled().then((value) => active && setEnabled(value));
    return () => {
      active = false;
    };
  }, [checkout]);
  return mode === 'local' && enabled;
}

/** Gibt den alten Stand zurück, wenn der neue gleich ist, damit kein unnötiges Neuzeichnen entsteht. */
function keepIfEqual<Value>(previous: Value, next: Value): Value {
  return JSON.stringify(previous) === JSON.stringify(next) ? previous : next;
}

function describePaymentWithAmount(targetCents: number | null, paidCents: number): BookingPaymentState | undefined {
  const state = describeBookingPaymentState(targetCents, paidCents);
  const amountText = describeBookingPaymentAmount(targetCents, paidCents);
  return state && amountText ? { ...state, amountText } : undefined;
}

type PaymentView = Pick<OperatorRequestView, 'paymentState' | 'payments'>;

/** Lädt den Zahlungsstand der bestätigten Buchungen je Halle und hängt ihn an die Anfragen; bei Ladefehler „unbekannt“ (F-70). */
function usePaymentStates(requests: readonly OperatorRequestView[], offersPayment: boolean): OperatorRequestView[] {
  const { payments } = useAppServices();
  const [states, setStates] = useState<Record<string, PaymentView>>({});
  const venueKey = [...new Set(requests.filter((request) => request.status === 'confirmed').map((request) => request.venueId))].join('|');
  useEffect(() => {
    if (!offersPayment || !payments || venueKey === '') return;
    let active = true;
    const loadVenue = async (venueId: string): Promise<Record<string, PaymentView>> => {
      try {
        const summaries = await payments.listPaymentStatesForVenue(venueId);
        return Object.fromEntries(summaries.map((entry) => [entry.bookingId, { paymentState: describePaymentWithAmount(entry.targetCents, entry.paidCents), payments: entry.payments }]));
      } catch {
        return Object.fromEntries(requests.filter((request) => request.venueId === venueId).map((request) => [request.id, { paymentState: unknownPaymentState }]));
      }
    };
    void Promise.all(venueKey.split('|').map(loadVenue)).then((loaded) => active && setStates((previous) => keepIfEqual(previous, Object.assign({}, ...loaded))));
    return () => {
      active = false;
    };
  }, [payments, offersPayment, venueKey, requests]);
  if (!offersPayment || !payments) return [...requests];
  return requests.map((request) => (request.status === 'confirmed' && states[request.id] ? { ...request, ...states[request.id] } : request));
}

/**
 * Anfragen zu eigenen Hallen als Karten mit Entscheidung. Ohne offene Anfragen steht ein ruhiger Hinweis.
 * Eingaben: Anfragen (lädt der Betreiberbereich). Rückgabe: Abschnitt „Anfragen“ mit Sprungziel `#anfragen`.
 * Ist Bezahlen angeboten, fragt „Bestätigen“ zuerst den Endpreis ab (F-71).
 * Bei Bezahlen zeigen bestätigte Karten den Zahlungsstand (F-70).
 * Feature: F-35, F-55, F-70, F-71
 */
export function OperatorRequests({ requests: loadedRequests }: { requests: readonly OperatorRequestView[] }) {
  const { venues, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const offersPayment = useOffersPayment();
  const requests = usePaymentStates(loadedRequests, offersPayment);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [pricing, setPricing] = useState<OperatorRequestView | null>(null);
  const hasOpen = requests.some((request) => request.status === 'requested');

  const decide = async (request: OperatorRequestView, decision: BookingDecision, finalPriceCents?: number) => {
    setPendingId(request.id);
    try {
      await venues.decideRequest(request.id, decision, finalPriceCents);
      showToast(decision === 'confirm' ? 'Anfrage bestätigt' : 'Anfrage abgelehnt');
      notifyDataChanged();
    } catch (error) {
      showToast(describeActionFailure(error), 'error');
    } finally {
      setPendingId(null);
      setPricing(null);
    }
  };

  const handleDecision = (request: OperatorRequestView, decision: BookingDecision) => {
    if (decision === 'confirm' && offersPayment) setPricing(request);
    else void decide(request, decision);
  };

  return (
    <section id="anfragen" className={styles.section} aria-labelledby="anfragen-titel">
      <h2 id="anfragen-titel" className={styles.sectionTitle}>
        Anfragen
      </h2>
      <p className={styles.hint}>Verbindlich wird eine Anfrage erst mit deiner Bestätigung. Eine Zeit kann nur einmal bestätigt werden.</p>
      {!hasOpen && <p className={styles.quietNote}>Keine offenen Anfragen.</p>}
      {requests.length > 0 && (
        <ul className={cardStyles.grid}>
          {sortOpenFirst(requests).map((request) => (
            <li key={request.id}>
              <OperatorRequestCard request={request} busy={pendingId === request.id} onDecide={(decision) => handleDecision(request, decision)} />
            </li>
          ))}
        </ul>
      )}
      {pricing && (
        <FinalPriceDialog
          guidePriceCents={pricing.guidePriceCents}
          busy={pendingId === pricing.id}
          onConfirm={(cents) => void decide(pricing, 'confirm', cents)}
          onCancel={() => setPricing(null)}
        />
      )}
    </section>
  );
}
