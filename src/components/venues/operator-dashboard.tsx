'use client';
// Betreiberbereich: Übersichtskacheln, eigene Hallen und Anfragen als Karten (F-55); ohne Rolle „Kein Zugriff“, im Demo-Modus mit Weg zum Demo-Umschalter (F-42).
import { Building2, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import cardStyles from '@/components/card/card.module.css';
import { useVenueQuery } from '@/hooks/use-venue-query';
import { countOpenRequestsByVenue, summarizeOperatorOverview } from '@/lib/venues/operator-overview';
import { venueAccessMessages } from '@/lib/venues/venue-error';
import type { OperatorRequestView, Venue } from '@/lib/venues/venue-model';
import styles from './venues.module.css';
import operatorStyles from './operator.module.css';
import { OperatorOverviewTiles } from './operator-overview-tiles';
import { OperatorRequests } from './operator-requests';
import { OperatorVenueCard } from './operator-venue-card';

type OperatorData = { isOperator: boolean; venues: Venue[]; requests: OperatorRequestView[] };

type OperatorSource = { isOperator(): Promise<boolean>; listOwnVenues(): Promise<Venue[]>; listOperatorRequests(): Promise<OperatorRequestView[]> };

async function loadOperatorData(repository: OperatorSource): Promise<OperatorData> {
  const isOperator = await repository.isOperator();
  if (!isOperator) return { isOperator, venues: [], requests: [] };
  const [venues, requests] = await Promise.all([repository.listOwnVenues(), repository.listOperatorRequests()]);
  return { isOperator, venues, requests };
}

function AddVenueLink() {
  return (
    <Link href="/betreiber/halle" className={operatorStyles.addButton}>
      <Plus size={18} aria-hidden="true" />
      Halle anlegen
    </Link>
  );
}

function OwnVenues({ venues, requests }: { venues: Venue[]; requests: OperatorRequestView[] }) {
  const openByVenue = countOpenRequestsByVenue(requests);
  return (
    <section id="deine-hallen" className={operatorStyles.section} aria-labelledby="deine-hallen-titel">
      <div className={operatorStyles.sectionHeader}>
        <h2 id="deine-hallen-titel" className={operatorStyles.sectionTitle}>
          Deine Hallen
        </h2>
        {venues.length > 0 && <AddVenueLink />}
      </div>
      {venues.length === 0 ? (
        <div className={operatorStyles.emptyCard}>
          <p className={operatorStyles.emptyTitle}>Noch keine Halle angelegt</p>
          <p className={operatorStyles.hint}>Leg deine erste Halle an, damit Gruppen sie anfragen können.</p>
          <AddVenueLink />
        </div>
      ) : (
        <ul className={cardStyles.grid}>
          {venues.map((venue) => (
            <li key={venue.id}>
              <OperatorVenueCard venue={venue} openRequests={openByVenue.get(venue.id) ?? 0} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function OperatorContent({ data }: { data: OperatorData }) {
  const [now] = useState(() => new Date());
  return (
    <>
      <OperatorOverviewTiles overview={summarizeOperatorOverview(data.venues.length, data.requests, now)} />
      <OwnVenues venues={data.venues} requests={data.requests} />
      <OperatorRequests requests={data.requests} />
    </>
  );
}

/**
 * Inhalt der Seite `/betreiber`: Kacheln, Hallen und Anfragen als Karten.
 * Rückgabe: Betreiberbereich; Gäste und Personen ohne Rolle sehen einen Hinweis.
 * Feature: F-42, F-55
 */
export function OperatorDashboard() {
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
        <OperatorContent data={state.value} />
      ) : null}
    </div>
  );
}
