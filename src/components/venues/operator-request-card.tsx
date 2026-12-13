'use client';
// Anfragekarte im Betreiberbereich: Status-Schild, Halle, Termin mit Dauer, Gruppe, verantwortliche Person mit Kontakt,
// Richtpreis, Zahlungsstand (F-70); Bestätigen oder Ablehnen bei offenen Anfragen. Nur Felder aus OperatorRequestView (F-55, F-35, NFR-7).
import { CalendarClock, Check, Users, X } from 'lucide-react';
import styles from '@/components/card/card.module.css';
import { SportIcon } from '@/components/event/sport-icon';
import { formatCardSchedule } from '@/lib/events/event-card-details';
import { formatTimeRange } from '@/lib/events/event-presentation';
import { describeVenuePayment } from '@/lib/payments/payment-rows';
import { describePaymentTone } from '@/lib/payments/booking-payment-state';
import { describeRequestBadge } from '@/lib/venues/operator-overview';
import type { BookingDecision, OperatorRequestView } from '@/lib/venues/venue-model';
import { formatEuro } from '@/lib/venues/venue-presentation';

type OperatorRequestCardProps = { request: OperatorRequestView; busy: boolean; onDecide: (decision: BookingDecision) => void };

function describeGroup(request: OperatorRequestView): string {
  const people = `${request.groupSize} ${request.groupSize === 1 ? 'Person' : 'Personen'}`;
  return request.sport ? `${request.sport} · ${people}` : people;
}

/**
 * Zeigt eine Anfrage zu einer eigenen Halle als Karte. Das Schild zeigt kurz den Status, Screenreader hören den ausführlichen Text.
 * Eingaben: Anfrage, ob eine Entscheidung läuft, Callback für Bestätigen/Ablehnen. Rückgabe: `<article data-testid="operator-request">`.
 * Feature: F-55
 */
export function OperatorRequestCard({ request, busy, onDecide }: OperatorRequestCardProps) {
  const badge = describeRequestBadge(request.status);
  const open = request.status === 'requested';
  return (
    <article className={styles.card} data-testid="operator-request" data-muted={request.status === 'declined' || request.status === 'cancelled'}>
      <div className={styles.main}>
        <div className={styles.headline}>
          <span className={styles.icon} aria-hidden="true">
            {request.sport ? <SportIcon sport={request.sport} size={26} /> : <CalendarClock size={26} />}
          </span>
          <div className={styles.headlineText}>
            <p className={styles.when}>{formatCardSchedule(request.startsAt)}</p>
            <h3 className={styles.title}>{request.venueName}</h3>
          </div>
        </div>
        <ul className={styles.badges}>
          <li className={styles.badge} data-tone={badge.tone}>
            <span aria-hidden="true">{badge.label}</span>
            <span className="visually-hidden">{badge.description}</span>
          </li>
          {request.paymentState && (
            <li className={styles.badge} data-tone={describePaymentTone(request.paymentState.state)} data-testid="payment-state">
              {request.paymentState.text}
            </li>
          )}
          {request.paymentState && 'amountText' in request.paymentState && (
            <li className={styles.badge} data-tone={describePaymentTone(request.paymentState.state)} data-testid="payment-amount">
              {request.paymentState.amountText}
            </li>
          )}
        </ul>
        <p className={styles.facts}>
          <span className={styles.fact}>
            <CalendarClock size={15} aria-hidden="true" />
            {formatTimeRange(request.startsAt, request.endsAt)}
          </span>
          <span className={styles.fact}>
            <Users size={15} aria-hidden="true" />
            {describeGroup(request)}
          </span>
        </p>
        {request.payments && request.payments.length > 0 && (
          <ul className={styles.payments} aria-label="Zahlungen">
            {request.payments.map((payment, index) => (
              <li key={index} className={styles.payment}>
                {describeVenuePayment(payment)}
              </li>
            ))}
          </ul>
        )}
        {open && (
          <div className={styles.actions}>
            <button type="button" className={styles.action} disabled={busy} onClick={() => onDecide('decline')}>
              <X size={15} aria-hidden="true" />
              Ablehnen
            </button>
            <button type="button" className={styles.action} data-tone="primary" disabled={busy} onClick={() => onDecide('confirm')}>
              <Check size={15} aria-hidden="true" />
              Bestätigen
            </button>
          </div>
        )}
      </div>
      <div className={styles.footer}>
        <div className={styles.place}>
          <span className={styles.placeText}>
            <span className={styles.placeDetail}>Verantwortlich</span>
            <span className={styles.placeName}>{request.responsibleName}</span>
            <span className={styles.placeDetail}>{request.contact}</span>
          </span>
        </div>
        <p className={styles.priceRow}>
          <span className={styles.priceLabel}>Richtpreis</span> <span className={styles.priceValue}>{formatEuro(request.guidePriceCents)}</span>
        </p>
        {request.finalPriceCents !== null && (
          <p className={styles.priceRow}>
            <span className={styles.priceLabel}>Endpreis</span> <span className={styles.priceValue}>{formatEuro(request.finalPriceCents)}</span>
          </p>
        )}
      </div>
    </article>
  );
}
