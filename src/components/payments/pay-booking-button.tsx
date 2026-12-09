'use client';
// Zahlbereich einer bestätigten Buchung unter „Meine Anfragen“: Knopf „Halle bezahlen“, Hinweise und Stand „Bezahlt“ (F-64).
import { useEffect, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import styles from '@/components/venues/venues.module.css';
import { formatEventSchedule } from '@/lib/events/event-presentation';
import { PaymentError } from '@/lib/payments/payment-error';
import { paymentMessages } from '@/lib/payments/payment-messages';
import type { PaymentRecord } from '@/lib/payments/payment-model';
import { checkPaymentAllowed } from '@/lib/payments/payment-rules';
import { bookingMessages } from '@/lib/venues/booking-status';
import type { BookingRequest } from '@/lib/venues/venue-model';
import { formatEuro } from '@/lib/venues/venue-presentation';

/**
 * Hinweis nach Abbruch auf der Stripe-Seite (`/meine-anfragen?zahlung=abgebrochen`).
 * Rückgabe: Hinweis mit `role="status"`. Feature: F-64 AK26
 */
export function PaymentCancelledNotice() {
  return <p role="status">Zahlung abgebrochen – es wurde nichts abgebucht.</p>;
}

function usePaymentRecords(bookingId: string): PaymentRecord[] | null {
  const { payments, dataVersion } = useAppServices();
  const [records, setRecords] = useState<PaymentRecord[] | null>(null);

  useEffect(() => {
    let active = true;
    payments
      ?.listPayments(bookingId)
      .then((list) => active && setRecords(list))
      .catch(() => active && setRecords(null));
    return () => {
      active = false;
    };
  }, [payments, bookingId, dataVersion]);

  return records;
}

/**
 * Zahlbereich einer Buchung. Zeigt nichts für Buchungen, die nicht bestätigt sind. Sonst: „Bezahlt: 50 €“, den Knopf
 * „Halle bezahlen: 50 € (Testmodus)“ oder den Grund, warum nicht bezahlt werden kann (z. B. noch kein Endpreis).
 * Nur rendern, wenn Bezahlen angeboten wird (`usePaymentOffered`).
 * Eingaben: Buchung der angemeldeten Person, aktueller Zeitpunkt. Fehlerfälle: Fehler beim Starten erscheinen mit `role="alert"` unter dem Knopf.
 * Feature: F-64 AK23 bis AK25
 */
export function PayBookingSection({ request, now }: { request: BookingRequest; now: Date }) {
  const { checkout, user } = useAppServices();
  const records = usePaymentRecords(request.id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user || records === null || request.status !== 'confirmed') return null;
  if (records.length > 0) {
    const paidCents = records.reduce((sum, payment) => sum + payment.amountCents, 0);
    return <p className={styles.meta}>{`Bezahlt: ${formatEuro(paidCents)}`}</p>;
  }
  const allowance = checkPaymentAllowed({ booking: request, payments: records, viewerId: user.id }, now);
  if (!allowance.allowed) return allowance.reason === bookingMessages.started ? null : <p className={styles.meta}>{allowance.reason}</p>;

  const startPayment = async () => {
    setBusy(true);
    setError(null);
    try {
      const description = `${request.venueName}, ${formatEventSchedule(request.startsAt, request.endsAt)}`;
      const url = await checkout.startCheckout({ bookingId: request.id, payerId: user.id, amountCents: allowance.amountCents, description });
      window.location.assign(url);
    } catch (failure) {
      setError(failure instanceof PaymentError ? failure.message : paymentMessages.unavailable);
      setBusy(false);
    }
  };

  return (
    <div className={styles.actions}>
      <button type="button" className={styles.primary} onClick={startPayment} disabled={busy} aria-busy={busy}>
        {busy ? 'Weiter zu Stripe …' : `Halle bezahlen: ${formatEuro(allowance.amountCents)} (Testmodus)`}
      </button>
      <p className={styles.meta}>Testzahlung über Stripe – es wird kein echtes Geld abgebucht.</p>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
