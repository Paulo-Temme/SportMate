'use client';
// Betreiberbereich, Abschnitt „Anfragen“: offene zuerst als Karten, Bestätigen oder Ablehnen; zeigt nur Name und Kontakt der verantwortlichen Person (F-35, F-55, NFR-7).
import { useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import cardStyles from '@/components/card/card.module.css';
import { describeActionFailure } from '@/lib/events/failure-message';
import type { BookingDecision, OperatorRequestView } from '@/lib/venues/venue-model';
import styles from './operator.module.css';
import { OperatorRequestCard } from './operator-request-card';

function sortOpenFirst(requests: readonly OperatorRequestView[]): OperatorRequestView[] {
  return [...requests].sort((first, second) => Number(first.status !== 'requested') - Number(second.status !== 'requested'));
}

/**
 * Anfragen zu eigenen Hallen als Karten mit Entscheidung. Ohne offene Anfragen steht ein ruhiger Hinweis.
 * Eingaben: Anfragen (lädt der Betreiberbereich). Rückgabe: Abschnitt „Anfragen“ mit Sprungziel `#anfragen`.
 * Feature: F-35, F-55
 */
export function OperatorRequests({ requests }: { requests: readonly OperatorRequestView[] }) {
  const { venues, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const hasOpen = requests.some((request) => request.status === 'requested');

  const decide = async (request: OperatorRequestView, decision: BookingDecision) => {
    setPendingId(request.id);
    try {
      await venues.decideRequest(request.id, decision);
      showToast(decision === 'confirm' ? 'Anfrage bestätigt' : 'Anfrage abgelehnt');
      notifyDataChanged();
    } catch (error) {
      showToast(describeActionFailure(error), 'error');
    } finally {
      setPendingId(null);
    }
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
              <OperatorRequestCard request={request} busy={pendingId === request.id} onDecide={(decision) => void decide(request, decision)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
