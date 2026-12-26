'use client';
// „Meine Anfragen“: eigene Hallenanfragen als Karten in „Kommend“ und „Frühere“ mit Termin, Status, Personen, Richtpreis und Endpreis; Stornieren mit Bestätigung (F-33, F-40), bei eingeschaltetem Bezahlen mit Zahlbereich (F-64).
import { Ban, CalendarSearch, CircleCheck, CircleX, Clock, Users } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import cardStyles from '@/components/card/card.module.css';
import { ConfirmDialog } from '@/components/event/confirm-dialog';
import { SportIcon } from '@/components/event/sport-icon';
import { InvitationCards, useInvitations } from '@/components/payments/invitation-cards';
import { PayBookingSection, PaymentCancelledNotice } from '@/components/payments/pay-booking-button';
import { usePaymentOffered } from '@/components/payments/use-payment-offered';
import { useVenueQuery } from '@/hooks/use-venue-query';
import { formatTimeRange, splitEventDay } from '@/lib/events/event-presentation';
import { describeActionFailure } from '@/lib/events/failure-message';
import { describeFinalPrice } from '@/lib/payments/final-price';
import { describeBookingStatus } from '@/lib/venues/booking-status';
import { groupRequests } from '@/lib/venues/request-groups';
import type { BookingRequest, BookingStatus } from '@/lib/venues/venue-model';
import { formatEuro } from '@/lib/venues/venue-presentation';
import requestStyles from './my-requests.module.css';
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

const statusIcons: Readonly<Record<BookingStatus, typeof Clock>> = { requested: Clock, confirmed: CircleCheck, declined: CircleX, cancelled: Ban };

function StatusBadge({ request }: { request: BookingRequest }) {
  const Icon = statusIcons[request.status];
  return (
    <p className={requestStyles.status} data-status={request.status}>
      <Icon size={15} aria-hidden="true" />
      <span>{describeBookingStatus(request.status, request.cancelReason)}</span>
    </p>
  );
}

/** Termin als Kachel mit Tag und daneben die Uhrzeit; vorgelesen „Do, 10.12., 18:00–20:00 Uhr · 2 Std.“. */
function Schedule({ request }: { request: BookingRequest }) {
  const day = splitEventDay(request.startsAt);
  return (
    <p className={requestStyles.schedule}>
      <span className={requestStyles.day}>
        <span className={requestStyles.weekday}>
          {day.weekday}
          <span className="visually-hidden">, </span>
        </span>
        <span className={requestStyles.date}>
          {day.date}
          <span className="visually-hidden">, </span>
        </span>
      </span>
      <span className={requestStyles.time}>{formatTimeRange(request.startsAt, request.endsAt)}</span>
    </p>
  );
}

function RequestPrice({ request }: { request: BookingRequest }) {
  const hasFinalPrice = request.finalPriceCents !== null;
  return (
    <p className={requestStyles.price}>
      <span className={hasFinalPrice ? undefined : requestStyles.priceMain}>Richtpreis {formatEuro(request.guidePriceCents)}</span>
      {hasFinalPrice && (
        <>
          <span className="visually-hidden"> · </span>
          <span className={requestStyles.priceMain}>{describeFinalPrice(request.finalPriceCents)}</span>
        </>
      )}
    </p>
  );
}

type BookingRequestRowProps = { request: BookingRequest; index: number; quiet?: boolean; children?: ReactNode };

/**
 * Eine Anfrage als Karte. Zusätzliche Aktionen (z. B. Stornieren) kommen als Kinder.
 * Eingaben: Anfrage, Index für gestaffeltes Einblenden, `quiet` für frühere Anfragen, Aktionen. Rückgabe: `<li>`.
 * Feature: F-33, F-40 AK6
 */
export function BookingRequestRow({ request, index, quiet = false, children }: BookingRequestRowProps) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.li
      className={quiet ? `${cardStyles.card} ${requestStyles.quiet}` : cardStyles.card}
      data-muted={quiet}
      data-testid="booking-request"
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: reduceMotion ? 0 : index * 0.04 }}
    >
      <div className={cardStyles.main}>
        <StatusBadge request={request} />
        <div className={requestStyles.top}>
          <Schedule request={request} />
          <h3 className={requestStyles.venue}>
            <Link href={`/hallen/${encodeURIComponent(request.venueId)}`} className={cardStyles.titleLink}>
              {request.venueName}
            </Link>
          </h3>
        </div>
        <div className={requestStyles.summary}>
          <p className={cardStyles.facts}>
            {request.sport && (
              <span className={cardStyles.fact}>
                <SportIcon sport={request.sport} size={15} />
                <span>{request.sport}</span>
              </span>
            )}
            <span className={cardStyles.fact}>
              <Users size={15} aria-hidden="true" />
              <span>{request.groupSize} Personen</span>
            </span>
          </p>
          <RequestPrice request={request} />
        </div>
        {request.cancelReason === 'venue_deleted' && <RefundNotice bookingId={request.id} />}
        {children}
      </div>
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
      <div className={requestStyles.empty}>
        <span className={requestStyles.emptyIcon} aria-hidden="true">
          <CalendarSearch size={26} />
        </span>
        <p className={requestStyles.emptyTitle}>Noch keine Anfragen.</p>
        <p className={requestStyles.emptyText}>Such dir eine Halle aus und frag eine Zeit an. Hier siehst du dann, ob der Betreiber zusagt.</p>
        <Link href="/entdecken?bereich=hallen" className={styles.primary}>
          Hallen ansehen
        </Link>
      </div>
    );
  }
  const { upcoming, earlier } = groupRequests(state.value, now);
  const groups = [
    { id: 'anfragen-kommend', title: 'Kommend', quiet: false, requests: upcoming },
    { id: 'anfragen-frueher', title: 'Frühere', quiet: true, requests: earlier },
  ].filter((group) => group.requests.length > 0);
  return (
    <>
      {paymentOffered && paymentCancelled && <PaymentCancelledNotice />}
      <InvitationCards invitations={invitations} />
      {groups.map(({ id, title, quiet, requests }) => (
        <section key={id} className={requestStyles.group} aria-labelledby={id}>
          <h2 id={id} className={requestStyles.groupTitle}>
            {title}
          </h2>
          <ul className={requestStyles.list}>
            {requests.map((request, index) => (
              <BookingRequestRow key={request.id} request={request} index={index} quiet={quiet}>
                {paymentOffered && <PayBookingSection request={request} now={now} />}
                {canCancel(request, now) && (
                  <div className={cardStyles.actions}>
                    <button type="button" className={styles.secondary} onClick={() => setPending(request)}>
                      Stornieren
                    </button>
                  </div>
                )}
              </BookingRequestRow>
            ))}
          </ul>
        </section>
      ))}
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
 * Rückgabe: Überschrift und Karten; Gäste sehen den Weg zur Anmeldung.
 * Feature: F-33, F-40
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
