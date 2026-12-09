'use client';
// Betreiberbereich, Abschnitt „Anfragen“: offene zuerst als Karten, Bestätigen oder Ablehnen; zeigt nur Name und Kontakt der verantwortlichen Person (F-35, F-55, NFR-7).
import { useEffect, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import cardStyles from '@/components/card/card.module.css';
import { describeActionFailure } from '@/lib/events/failure-message';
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

/**
 * Anfragen zu eigenen Hallen als Karten mit Entscheidung. Ohne offene Anfragen steht ein ruhiger Hinweis.
 * Eingaben: Anfragen (lädt der Betreiberbereich). Rückgabe: Abschnitt „Anfragen“ mit Sprungziel `#anfragen`.
 * Ist Bezahlen angeboten, fragt „Bestätigen“ zuerst den Endpreis ab (F-71).
 * Feature: F-35, F-55, F-71
 */
export function OperatorRequests({ requests }: { requests: readonly OperatorRequestView[] }) {
  const { venues, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const offersPayment = useOffersPayment();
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
