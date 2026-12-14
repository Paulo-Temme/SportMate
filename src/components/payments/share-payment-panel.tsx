'use client';
// Eigener Hallenanteil bei einem Treffen: Textzeile auf der Karte unter „Meine Treffen“, im Treffen-Detail zusätzlich Zahlknopf (F-67).
import { useEffect, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { PayButton } from '@/components/payments/pay-button';
import { PendingPayment } from '@/components/payments/pending-payment';
import { usePaymentOffered } from '@/components/payments/use-payment-offered';
import { useStartPayment } from '@/components/payments/use-start-payment';
import styles from '@/components/event/event-detail.module.css';
import { formatEventSchedule } from '@/lib/events/event-presentation';
import type { SportEvent } from '@/lib/events/event-model';
import type { PaymentRecord, PaymentShare } from '@/lib/payments/payment-model';
import type { PaymentPlan } from '@/lib/payments/payment-plan';
import { paymentMessages } from '@/lib/payments/payment-messages';
import { checkSharePayable } from '@/lib/payments/payment-rules';
import { findViewerShare } from '@/lib/payments/share-progress';
import { describeOwnShare, describeShareStatus } from '@/lib/payments/share-status';

type ShareData = { shares: PaymentShare[]; payments: PaymentRecord[]; plan: PaymentPlan };

/** Lädt Anteile, Zahlungen und Zahlungsart der Buchung; `null` bis zur Antwort, ohne Zahlungsspeicher oder bei Fehlern. */
function useShareData(bookingId: string | undefined): ShareData | null {
  const { payments, dataVersion } = useAppServices();
  const [data, setData] = useState<ShareData | null>(null);

  useEffect(() => {
    let active = true;
    if (payments && bookingId) {
      Promise.all([payments.listShares(bookingId), payments.listPayments(bookingId), payments.getPaymentPlan(bookingId)])
        .then(([shares, records, plan]) => active && setData({ shares, payments: records, plan }))
        .catch(() => active && setData(null));
    }
    return () => {
      active = false;
    };
  }, [payments, bookingId, dataVersion]);

  return data;
}

function DetailPayment({ event, share, data }: { event: SportEvent; share: PaymentShare; data: ShareData }) {
  const { user } = useAppServices();
  const payment = useStartPayment(event.bookingId ?? '', user?.id ?? '');
  const [now] = useState(() => new Date());
  const allowance = checkSharePayable(share.amountCents, data.plan, payment.pendingIntent);
  const paidOwn = data.payments.some((record) => record.payerId === user?.id);
  const open = event.status !== 'cancelled' && Date.parse(event.startsAt) > now.getTime();
  if (!user || !event.bookingId || paidOwn || !open) return null;
  const bookingId = event.bookingId;
  if (!allowance.allowed) {
    if (allowance.reason !== paymentMessages.checkoutPending) return null;
    return (
      <>
        <PendingPayment busy={payment.busy} onVerify={() => void payment.verify()} />
        {payment.error && <p role="alert">{payment.error}</p>}
      </>
    );
  }
  const description = `${event.title}, ${formatEventSchedule(event.startsAt, event.endsAt)}`;
  return (
    <>
      <PayButton
        label="Anteil bezahlen"
        plan={data.plan}
        shareCents={share.amountCents}
        amountCents={allowance.amountCents}
        busy={payment.busy}
        onPay={() =>
          payment.start(
            { bookingId, payerId: user.id, amountCents: allowance.amountCents, description },
            { venueName: event.locationName || event.title, startsAt: event.startsAt, endsAt: event.endsAt },
          )
        }
      />
      {payment.error && <p role="alert">{payment.error}</p>}
    </>
  );
}

/**
 * Zeigt den eigenen Hallenanteil eines Treffens, das an eine Buchung gekoppelt ist („Dein Hallenanteil: 25 € offen“).
 * Nichts, wenn Bezahlen nicht angeboten wird, die Buchung nicht aufgeteilt ist oder die Person keinen Anteil hat. Den Gesamtstand
 * „x von y bezahlt“ zeigt dieser Bereich nie (Datenschutz, Q1). Braucht nur Treffen, Anteile, Zahlungen und Zahlungsart, nicht die Buchung.
 * Eingaben: Treffen, `card` (nur Text) oder `detail` (Bereich „Hallenkosten“ mit Knopf). Fehlerfälle: Zahlfehler mit `role="alert"` unter dem Knopf.
 * Feature: F-67 AK11, F-79 AK6
 */
export function SharePaymentPanel({ event, variant }: { event: SportEvent; variant: 'card' | 'detail' }) {
  const { user } = useAppServices();
  const offered = usePaymentOffered();
  const data = useShareData(event.bookingId);
  const share = user && data ? findViewerShare(data.shares, user.id) : null;
  if (!offered || !user || !data || !share) return null;
  const paidCents = data.payments.filter((record) => record.payerId === user.id).reduce((sum, record) => sum + record.amountCents, 0);
  const line = describeOwnShare(describeShareStatus({ shareCents: share.amountCents, plan: data.plan, paidCents }), share.amountCents, data.plan);
  if (variant === 'card') return <p>{line}</p>;
  return (
    <section className={styles.section} aria-labelledby="hallenkosten">
      <h3 id="hallenkosten" className={styles.sectionTitle}>
        Hallenkosten
      </h3>
      <p className={styles.description}>{line}</p>
      <DetailPayment event={event} share={share} data={data} />
    </section>
  );
}
