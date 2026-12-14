'use client';
// „Meine Anfragen“: eigene Hallenanfragen mit Termin, Personen, Richtpreis, Endpreis und Status; Stornieren mit Bestätigung (F-33, F-40), bei eingeschaltetem Bezahlen mit Zahlbereich (F-64).
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { ConfirmDialog } from '@/components/event/confirm-dialog';
import { InvitationCards, useInvitations } from '@/components/payments/invitation-cards';
import { PayBookingSection, PaymentCancelledNotice } from '@/components/payments/pay-booking-button';
import { usePaymentOffered } from '@/components/payments/use-payment-offered';
import { useVenueQuery } from '@/hooks/use-venue-query';
import { formatEventSchedule } from '@/lib/events/event-presentation';
import { describeActionFailure } from '@/lib/events/failure-message';
import { describeFinalPrice } from '@/lib/payments/final-price';
import { describeBookingStatus } from '@/lib/venues/booking-status';
import type { BookingRequest } from '@/lib/venues/venue-model';
import { formatEuro } from '@/lib/venues/venue-presentation';
import styles from './venues.module.css';

/** Hinweis auf Erstattung, wenn zur Buchung einer gelöschten Halle schon gezahlt wurde (F-77). */
function RefundNotice({ bookingId }: { bookingId: string }) {
  const { payments, dataVersion } = useAppServices();
  const [paid, setPaid] = useState(false);
  useEffect(() => {
    let active = true;
    payments
      ?.listPayments(bookingId)
      .then((records) => active && setPaid(records.length > 0))
      .catch(() => active && setPaid(false));
    return () => {
      active = false;
    };
  }, [payments, bookingId, dataVersion]);
  return paid ? <p className={styles.meta}>Bereits gezahlte Beträge bitte im Stripe-Dashboard erstatten (Testmodus).</p> : null;
}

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
          {describeBookingStatus(request.status, request.cancelReason)}
        </span>
      </div>
      <p className={styles.meta}>{formatEventSchedule(request.startsAt, request.endsAt)}</p>
      <p className={styles.meta}>
        {request.sport && `${request.sport} · `}{request.groupSize} Personen · Richtpreis {formatEuro(request.guidePriceCents)}
        {request.finalPriceCents !== null && ` · ${describeFinalPrice(request.finalPriceCents)}`}
      </p>
      {request.cancelReason === 'venue_deleted' && <RefundNotice bookingId={request.id} />}
      {children}
    </motion.li>
  );
}

function canCancel(request: BookingRequest, now: Date): boolean {
  return (request.status === 'requested' || request.status === 'confirmed') && Date.parse(request.startsAt) > now.getTime();
}

function RequestList() {
  const { venues, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const state = useVenueQuery((repository) => repository.listMyRequests(), 'meine-anfragen');
  const [pending, setPending] = useState<BookingRequest | null>(null);
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => new Date());
  const paymentOffered = usePaymentOffered();
  const invitations = useInvitations(paymentOffered);
  const paymentCancelled = useSearchParams().get('zahlung') === 'abgebrochen';

  const cancel = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      await venues.cancelRequest(pending.id);
      showToast('Anfrage storniert');
      notifyDataChanged();
    } catch (error) {
      showToast(describeActionFailure(error), 'error');
    } finally {
      setBusy(false);
      setPending(null);
    }
  };

  if (state.status === 'loading') return <div className={styles.skeleton} aria-busy="true" aria-label="Anfragen werden geladen" />;
  if (state.status === 'error') return <p role="alert">Deine Anfragen konnten nicht geladen werden. Bitte versuche es erneut.</p>;
  if (state.value.length === 0 && invitations.length === 0) {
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
    <>
      {paymentOffered && paymentCancelled && <PaymentCancelledNotice />}
      <InvitationCards invitations={invitations} />
      <ul className={styles.list}>
        {state.value.map((request, index) => (
          <BookingRequestRow key={request.id} request={request} index={index}>
            {canCancel(request, now) && (
              <div className={styles.actions}>
                <button type="button" className={styles.secondary} onClick={() => setPending(request)}>
                  Stornieren
                </button>
              </div>
            )}
            {paymentOffered && <PayBookingSection request={request} now={now} />}
          </BookingRequestRow>
        ))}
      </ul>
      <ConfirmDialog
        open={pending !== null}
        title="Anfrage stornieren?"
        description={`Die Anfrage für „${pending?.venueName ?? ''}“ wird storniert. Die Zeit ist danach wieder frei. Es gelten die Stornobedingungen der Halle.`}
        confirmLabel="Stornieren"
        busy={busy}
        onConfirm={cancel}
        onCancel={() => setPending(null)}
      />
    </>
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
