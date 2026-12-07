'use client';
// Betreiberbereich: eigene Hallen mit Link zum Bearbeiten; ohne Rolle „Kein Zugriff“, im Demo-Modus mit Weg zum Demo-Umschalter (F-42).
import { Building2, Pencil, Plus } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useVenueQuery } from '@/hooks/use-venue-query';
import { venueAccessMessages } from '@/lib/venues/venue-error';
import type { Venue } from '@/lib/venues/venue-model';
import { describeHourlyPrice } from '@/lib/venues/venue-presentation';
import styles from './venues.module.css';

type OperatorData = { isOperator: boolean; venues: Venue[] };

async function loadOperatorData(repository: { isOperator(): Promise<boolean>; listOwnVenues(): Promise<Venue[]> }): Promise<OperatorData> {
  const [isOperator, venues] = await Promise.all([repository.isOperator(), repository.listOwnVenues()]);
  return { isOperator, venues };
}

function OwnVenues({ venues }: { venues: Venue[] }) {
  return (
    <section className={styles.section} aria-labelledby="deine-hallen">
      <div className={styles.sectionHeader}>
        <h2 id="deine-hallen" className={styles.sectionTitle}>
          Deine Hallen
        </h2>
        <Link href="/betreiber/halle" className={styles.secondary}>
          <Plus size={18} aria-hidden="true" />
          Halle anlegen
        </Link>
      </div>
      {venues.length === 0 ? (
        <p className={styles.empty}>Noch keine Halle angelegt.</p>
      ) : (
        <ul className={styles.list}>
          {venues.map((venue) => (
            <li key={venue.id} className={styles.row}>
              <div className={styles.rowHead}>
                <Link href={`/hallen/${encodeURIComponent(venue.id)}`} className={styles.rowTitle}>
                  {venue.name}
                </Link>
                <Link
                  href={`/betreiber/halle?id=${encodeURIComponent(venue.id)}`}
                  className={styles.quiet}
                  aria-label={`${venue.name} bearbeiten`}
                >
                  <Pencil size={16} aria-hidden="true" />
                  Bearbeiten
                </Link>
              </div>
              <p className={styles.meta}>
                {venue.address} · {venue.capacity} Personen · {describeHourlyPrice(venue.pricePerHourCents)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * Inhalt der Seite `/betreiber`. Weitere Abschnitte (Anfragen) kommen als Kinder dazu.
 * Eingaben: zusätzliche Abschnitte. Rückgabe: Betreiberbereich; Gäste und Personen ohne Rolle sehen einen Hinweis.
 * Feature: F-42
 */
export function OperatorDashboard({ children }: { children?: ReactNode }) {
  const { user, authReady, venues } = useAppServices();
  const canToggleDemoRole = typeof venues.setDemoOperatorRole === 'function';
  const state = useVenueQuery(loadOperatorData, 'betreiber');

  if (!authReady || (user && state.status === 'loading'))
    return <div className={styles.skeleton} aria-busy="true" aria-label="Betreiberbereich wird geladen" />;
  return (
    <div className={styles.view}>
      <div>
        <p className={styles.kicker}>
          <Building2 size={16} aria-hidden="true" />
          Buchungspilot · Testbetrieb
        </p>
        <h1 className={styles.title}>Betreiberbereich</h1>
      </div>
      {!user ? (
        <div className={styles.empty}>
          <p>{venueAccessMessages.authRequired}</p>
          <Link href="/anmelden?weiter=%2Fbetreiber" className={styles.primary}>
            Anmelden
          </Link>
        </div>
      ) : state.status === 'error' ? (
        <p role="alert">Der Betreiberbereich konnte nicht geladen werden. Bitte versuche es erneut.</p>
      ) : state.status === 'ready' && !state.value.isOperator ? (
        <div className={styles.empty}>
          <p>{venueAccessMessages.operatorRoleRequired}</p>
          {canToggleDemoRole && (
            <Link href="/profil" className={styles.primary}>
              Demo-Umschalter im Profil
            </Link>
          )}
        </div>
      ) : state.status === 'ready' ? (
        <>
          <OwnVenues venues={state.value.venues} />
          {children}
        </>
      ) : null}
    </div>
  );
}
