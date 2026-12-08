'use client';
// Betreiberbereich, Abschnitt „Anfragen“: offene zuerst, Bestätigen oder Ablehnen; zeigt nur Name und Kontakt der verantwortlichen Person (F-35, NFR-7).
import { Check, X } from 'lucide-react';
import { useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { useVenueQuery } from '@/hooks/use-venue-query';
import { describeActionFailure } from '@/lib/events/failure-message';
import { formatEventSchedule } from '@/lib/events/event-presentation';
import { describeBookingStatus } from '@/lib/venues/booking-status';
import type { BookingDecision, OperatorRequestView } from '@/lib/venues/venue-model';
import { formatEuro } from '@/lib/venues/venue-presentation';
import styles from './venues.module.css';

function sortOpenFirst(requests: OperatorRequestView[]): OperatorRequestView[] {
  return [...requests].sort((first, second) => Number(first.status !== 'requested') - Number(second.status !== 'requested'));
}

function RequestRow({ request, busy, onDecide }: { request: OperatorRequestView; busy: boolean; onDecide: (decision: BookingDecision) => void }) {
  return (
    <li className={styles.row} data-testid="operator-request">
      <div className={styles.rowHead}>
        <span className={styles.rowTitle}>{request.venueName}</span>
        <span className={styles.status} data-status={request.status}>
          {describeBookingStatus(request.status)}
        </span>
      </div>
      <p className={styles.meta}>{formatEventSchedule(request.startsAt, request.endsAt)}</p>
      <p className={styles.meta}>
        {request.sport && `${request.sport} · `}{request.groupSize} Personen · Richtpreis {formatEuro(request.guidePriceCents)}
      </p>
      <p className={styles.meta}>
        Verantwortlich: {request.responsibleName} · {request.contact}
      </p>
      {request.status === 'requested' && (
        <div className={styles.actions}>
          <button type="button" className={styles.primary} disabled={busy} onClick={() => onDecide('confirm')}>
            <Check size={16} aria-hidden="true" />
            Bestätigen
          </button>
          <button type="button" className={styles.secondary} disabled={busy} onClick={() => onDecide('decline')}>
            <X size={16} aria-hidden="true" />
            Ablehnen
          </button>
        </div>
      )}
    </li>
  );
}

/**
 * Liste der Anfragen zu eigenen Hallen mit Entscheidung.
 * Rückgabe: Abschnitt „Anfragen“ mit Lade-, Fehler- und Leerzustand.
 * Feature: F-35
 */
export function OperatorRequests() {
  const { venues, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const state = useVenueQuery((repository) => repository.listOperatorRequests(), 'betreiber-anfragen');
  const [pendingId, setPendingId] = useState<string | null>(null);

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
    <section className={styles.section} aria-labelledby="anfragen-titel">
      <h2 id="anfragen-titel" className={styles.sectionTitle}>
        Anfragen
      </h2>
      <p className={styles.meta}>Verbindlich wird eine Anfrage erst mit deiner Bestätigung. Eine Zeit kann nur einmal bestätigt werden.</p>
      {state.status === 'loading' && <div className={styles.skeleton} aria-busy="true" aria-label="Anfragen werden geladen" />}
      {state.status === 'error' && <p role="alert">Die Anfragen konnten nicht geladen werden. Bitte versuche es erneut.</p>}
      {state.status === 'ready' && state.value.length === 0 && <p className={styles.empty}>Keine Anfragen.</p>}
      {state.status === 'ready' && state.value.length > 0 && (
        <ul className={styles.list}>
          {sortOpenFirst(state.value).map((request) => (
            <RequestRow key={request.id} request={request} busy={pendingId === request.id} onDecide={(decision) => void decide(request, decision)} />
          ))}
        </ul>
      )}
    </section>
  );
}
