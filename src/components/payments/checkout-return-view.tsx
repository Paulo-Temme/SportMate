'use client';
// Rückkehrseite von Stripe: prüft die Zahlung beim Server, verbucht sie lokal und zeigt das Ergebnis (F-64, F-79).
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { settleReturn, type ReturnState } from '@/components/payments/settle-return';
import styles from '@/components/venues/venues.module.css';
import { formatEuro } from '@/lib/venues/venue-presentation';

function describeReturn(state: ReturnState): { text: string; busy: boolean; alert: boolean } {
  if (state.kind === 'checking') return { text: 'Zahlung wird geprüft …', busy: true, alert: false };
  if (state.kind === 'paid') return { text: `Bezahlt: ${formatEuro(state.amountCents)}`, busy: false, alert: false };
  return { text: state.message, busy: false, alert: true };
}

/**
 * Seite `/zahlung/rueckkehr?session_id=…`. Gäste sehen den Weg zur Anmeldung mit Rücksprung; angemeldete Personen sehen
 * „Zahlung wird geprüft …“, dann „Bezahlt: 50 €“ oder den Grund der Ablehnung. Immer mit Link „Zu meinen Anfragen“.
 * Fehlerfälle: ungültige Kennung, fremdes Konto, nicht bezahlt, falscher Betrag, Server nicht erreichbar (jeweils feste deutsche Meldung).
 * Feature: F-64 AK25, AK27, F-79 AK4
 */
export function CheckoutReturnView() {
  const { user, authReady, checkout, venues, payments } = useAppServices();
  const sessionId = useSearchParams().get('session_id');
  const [state, setState] = useState<ReturnState>({ kind: 'checking' });
  const heading = useRef<HTMLHeadingElement>(null);
  const userId = user?.id ?? null;

  useEffect(() => heading.current?.focus(), []);

  useEffect(() => {
    if (userId === null) return;
    let active = true;
    settleReturn(sessionId, userId, { checkout, venues, payments }).then((next) => active && setState(next));
    return () => {
      active = false;
    };
  }, [sessionId, userId, checkout, venues, payments]);

  const shown = describeReturn(state);
  const returnPath = `/zahlung/rueckkehr?session_id=${encodeURIComponent(sessionId ?? '')}`;
  return (
    <div className={styles.view}>
      <h1 className={styles.title} ref={heading} tabIndex={-1}>
        Zahlung
      </h1>
      {!authReady ? (
        <p aria-busy="true">Zahlung wird geprüft …</p>
      ) : userId === null ? (
        <p>
          Melde dich an, um die Zahlung zuzuordnen. <Link href={`/anmelden?weiter=${encodeURIComponent(returnPath)}`}>Anmelden</Link>
        </p>
      ) : (
        <p role={shown.alert ? 'alert' : 'status'} aria-busy={shown.busy}>
          {shown.text}
        </p>
      )}
      {state.kind !== 'checking' && state.backTo === 'events' ? (
        <Link href="/meine-treffen" className={styles.primary}>
          Zu meinen Treffen
        </Link>
      ) : (
        <Link href="/meine-anfragen" className={styles.primary}>
          Zu meinen Anfragen
        </Link>
      )}
    </div>
  );
}
