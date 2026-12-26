'use client';
// Einladungen unter „Meine Anfragen“: Karte mit eigenem Anteil, Zahlknopf, Stand „Bezahlt“ und „Komplett bezahlt“ (F-73).
import { useEffect, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import cardStyles from '@/components/card/card.module.css';
import { PayButton } from '@/components/payments/pay-button';
import { PendingPayment } from '@/components/payments/pending-payment';
import { useStartPayment } from '@/components/payments/use-start-payment';
import payStyles from '@/components/payments/payments.module.css';
import styles from '@/components/venues/venues.module.css';
import { formatEventSchedule } from '@/lib/events/event-presentation';
import type { PaymentRecord, PaymentShare, ShareInvitation } from '@/lib/payments/payment-model';
import type { PaymentPlan } from '@/lib/payments/payment-plan';
import { paymentMessages } from '@/lib/payments/payment-messages';
import { checkSharePayable } from '@/lib/payments/payment-rules';
import { isFullyPaid } from '@/lib/payments/share-progress';
import { PaymentRowsList } from '@/components/payments/payment-rows-list';
import { buildPaymentRows } from '@/lib/payments/payment-rows';
import { describeShareStatus } from '@/lib/payments/share-status';
import { describeBookingStatus } from '@/lib/venues/booking-status';
import { formatEuro } from '@/lib/venues/venue-presentation';

/**
 * Lädt die Einladungen der angemeldeten Person; leer ohne Zahlungsspeicher, solange `enabled` falsch ist und bei Fehlern.
 * Eingaben: ob Bezahlen angeboten wird. Rückgabe: Einladungen. Fehlerfälle: wirft nie.
 * Feature: F-73 AK5
 */
export function useInvitations(enabled: boolean): ShareInvitation[] {
  const { payments, dataVersion, user } = useAppServices();
  const [invitations, setInvitations] = useState<ShareInvitation[]>([]);

  useEffect(() => {
    let active = true;
    if (enabled && payments && user) {
      Promise.resolve()
        .then(() => payments.listSharesForViewer())
        .then((loaded) => active && setInvitations(loaded))
        .catch(() => active && setInvitations([]));
    }
    return () => {
      active = false;
    };
  }, [enabled, payments, user, dataVersion]);

  return invitations;
}

type InvitationState = { shares: PaymentShare[]; records: PaymentRecord[]; plan: PaymentPlan };

function useInvitationState(bookingId: string): InvitationState | null {
  const { payments, dataVersion } = useAppServices();
  const [state, setState] = useState<InvitationState | null>(null);

  useEffect(() => {
    let active = true;
    if (payments) {
      Promise.all([payments.listShares(bookingId), payments.listPayments(bookingId), payments.getPaymentPlan(bookingId)])
        .then(([shares, records, plan]) => active && setState({ shares, records, plan }))
        .catch(() => active && setState(null));
    }
    return () => {
      active = false;
    };
  }, [payments, bookingId, dataVersion]);

  return state;
}

function InvitationCard({ invitation }: { invitation: ShareInvitation }) {
  const { user } = useAppServices();
  const payment = useStartPayment(invitation.bookingId, user?.id ?? '');
  const [now] = useState(() => new Date());
  const state = useInvitationState(invitation.bookingId);
  const { bookingId, share, booking } = invitation;
  if (!user || !state) return null;
  const paidCents = state.records.filter((record) => record.payerId === user.id).reduce((sum, record) => sum + record.amountCents, 0);
  const status = describeShareStatus({ shareCents: share.amountCents, plan: state.plan, paidCents });
  const allowance = checkSharePayable(share.amountCents, state.plan, payment.pendingIntent);
  const isOpen = invitation.cancelReason === undefined && paidCents === 0 && Date.parse(booking.startsAt) > now.getTime();
  const description = `${booking.venueName}, ${formatEventSchedule(booking.startsAt, booking.endsAt)}`;
  return (
    <li className={`${cardStyles.card} ${payStyles.invitation}`} data-testid="booking-invitation">
      <p className={styles.rowTitle}>{`Einladung von ${booking.organizerName} · ${booking.venueName} · Dein Anteil ${formatEuro(share.amountCents)}`}</p>
      <p className={styles.meta}>{formatEventSchedule(booking.startsAt, booking.endsAt)}</p>
      {invitation.cancelReason && <p className={styles.meta}>{describeBookingStatus('cancelled', invitation.cancelReason)}</p>}
      {paidCents > 0 && <p className={styles.meta}>{status.text}</p>}
      {isFullyPaid(state.shares, state.records, state.plan) && <p className={styles.meta}>Komplett bezahlt</p>}
      <PaymentRowsList rows={buildPaymentRows([share], state.records, state.plan)} showNames={false} />
      {isOpen && !allowance.allowed && allowance.reason === paymentMessages.checkoutPending && (
        <PendingPayment busy={payment.busy} onVerify={() => void payment.verify()} />
      )}
      {isOpen && allowance.allowed && (
        <PayButton
          label="Jetzt bezahlen"
          plan={state.plan}
          shareCents={share.amountCents}
          amountCents={allowance.amountCents}
          busy={payment.busy}
          onPay={() =>
            payment.start(
              { bookingId, payerId: user.id, amountCents: allowance.amountCents, description },
              { venueName: booking.venueName, startsAt: booking.startsAt, endsAt: booking.endsAt },
            )
          }
        />
      )}
      {payment.error && <p role="alert">{payment.error}</p>}
    </li>
  );
}

/**
 * Liste der Einladungen. Eingaben: Einladungen der angemeldeten Person. Rückgabe: Liste oder nichts.
 * Datenschutz: zeigt nur Buchungs-Kurzinfo und den eigenen Anteil (NFR-7). Fehlerfälle: Zahlfehler mit `role="alert"` an der Karte.
 * Feature: F-73 AK5, AK6, F-79 AK6
 */
export function InvitationCards({ invitations }: { invitations: ShareInvitation[] }) {
  if (invitations.length === 0) return null;
  return (
    <ul className={payStyles.invitations}>
      {invitations.map((invitation) => (
        <InvitationCard key={invitation.bookingId} invitation={invitation} />
      ))}
    </ul>
  );
}
