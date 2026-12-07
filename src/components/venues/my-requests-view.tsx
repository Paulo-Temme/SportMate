'use client';
// „Meine Anfragen“: eigene Hallenanfragen mit Termin, Personen, Richtpreis und Status (F-33).
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useVenueQuery } from '@/hooks/use-venue-query';
import { formatEventSchedule } from '@/lib/events/event-presentation';
import { describeBookingStatus } from '@/lib/venues/booking-status';
import type { BookingRequest } from '@/lib/venues/venue-model';
import { formatEuro } from '@/lib/venues/venue-presentation';
import styles from './venues.module.css';

/**
 * Eine Anfrage als Listenzeile. Zusätzliche Aktionen (z. B. Stornieren) kommen als Kinder.
 * Eingaben: Anfrage, Index für gestaffeltes Einblenden, Aktionen. Rückgabe: `<li>`.
 * Feature: F-33
 */
export function BookingRequestRow({ request, index, children }: { request: BookingRequest; index: number; children?: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.li
      className={styles.row}
      data-testid="booking-request"
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: reduceMotion ? 0 : index * 0.04 }}
    >
      <div className={styles.rowHead}>
        <Link href={`/hallen/${encodeURIComponent(request.venueId)}`} className={styles.rowTitle}>
          {request.venueName}
        </Link>
        <span className={styles.status} data-status={request.status}>
          {describeBookingStatus(request.status)}
        </span>
      </div>
      <p className={styles.meta}>{formatEventSchedule(request.startsAt, request.endsAt)}</p>
      <p className={styles.meta}>
        {request.sport} · {request.groupSize} Personen · Richtpreis {formatEuro(request.guidePriceCents)}
      </p>
      {children}
    </motion.li>
  );
}

function RequestList() {
  const state = useVenueQuery((repository) => repository.listMyRequests(), 'meine-anfragen');
  if (state.status === 'loading') return <div className={styles.skeleton} aria-busy="true" aria-label="Anfragen werden geladen" />;
  if (state.status === 'error') return <p role="alert">Deine Anfragen konnten nicht geladen werden. Bitte versuche es erneut.</p>;
  if (state.value.length === 0) {
    return (
      <div className={styles.empty}>
        <p>Noch keine Anfragen.</p>
        <Link href="/entdecken?bereich=hallen" className={styles.primary}>
          Hallen ansehen
        </Link>
      </div>
    );
  }
  return (
    <ul className={styles.list}>
      {state.value.map((request, index) => (
        <BookingRequestRow key={request.id} request={request} index={index} />
      ))}
    </ul>
  );
}

/**
 * Seite `/meine-anfragen`.
 * Rückgabe: Überschrift und Liste; Gäste sehen den Weg zur Anmeldung.
 * Feature: F-33
 */
export function MyRequestsView() {
  const { user, authReady } = useAppServices();
  return (
    <div className={styles.view}>
      <div>
        <h1 className={styles.title}>Meine Anfragen</h1>
        <p className={styles.lead}>Angefragt heißt: noch nicht gebucht. Verbindlich ist nur, was der Betreiber bestätigt.</p>
      </div>
      {!authReady ? (
        <div className={styles.skeleton} aria-busy="true" />
      ) : user ? (
        <RequestList />
      ) : (
        <div className={styles.empty}>
          <p>Melde dich an, um deine Anfragen zu sehen.</p>
          <Link href="/anmelden?weiter=%2Fmeine-anfragen" className={styles.primary}>
            Anmelden
          </Link>
        </div>
      )}
    </div>
  );
}
