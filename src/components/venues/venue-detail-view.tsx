'use client';
// Seite einer Halle: Kartenausschnitt, Kopf mit Fakten, „Auf einen Blick“ (Ausstattung, Hallenregeln), Belegungskalender und Anfrage (F-39, F-33, F-34, F-49).
import { ArrowLeft, Clock, Euro, MapPin, UserRound, Users } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { SportIcon } from '@/components/event/sport-icon';
import { useVenueQuery } from '@/hooks/use-venue-query';
import type { Venue } from '@/lib/venues/venue-model';
import { describeHourlyPrice, describeOpeningHours, listHouseRules } from '@/lib/venues/venue-presentation';
import { BookingRequestSection } from './booking-request-form';
import { OccupancyCalendar } from './occupancy-calendar';
import { VenueLocationMap } from './venue-location-map';
import styles from './venues.module.css';

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className={styles.fact}>
      <dt className={styles.factIcon}>
        {icon}
        <span className="visually-hidden">{label}</span>
      </dt>
      <dd>{children}</dd>
    </div>
  );
}

function VenueFacts({ venue }: { venue: Venue }) {
  return (
    <dl className={styles.facts}>
      <Fact icon={<MapPin size={18} aria-hidden="true" />} label="Adresse">
        {venue.address}
      </Fact>
      <Fact icon={<Users size={18} aria-hidden="true" />} label="Kapazität">
        bis {venue.capacity} Personen
      </Fact>
      <Fact icon={<Euro size={18} aria-hidden="true" />} label="Richtpreis">
        {describeHourlyPrice(venue.pricePerHourCents)}
      </Fact>
      <Fact icon={<Clock size={18} aria-hidden="true" />} label="Zeitfenster">
        {describeOpeningHours(venue.openingHours).map((line) => (
          <span key={line} className={styles.line}>
            {line}
          </span>
        ))}
      </Fact>
      <Fact icon={<UserRound size={18} aria-hidden="true" />} label="Betreiber">
        Betrieben von {venue.isViewerOperator ? 'dir' : venue.operatorName}
      </Fact>
    </dl>
  );
}

type OverviewListProps = { id: string; title: string; items: readonly string[]; listClassName: string; itemClassName?: string };

function OverviewList({ id, title, items, listClassName, itemClassName }: OverviewListProps) {
  return (
    <div className={styles.section}>
      <h3 id={id} className={styles.overviewTitle}>
        {title}
      </h3>
      {items.length === 0 ? (
        <p className={styles.meta}>Keine Angabe</p>
      ) : (
        <ul aria-labelledby={id} className={listClassName}>
          {items.map((item, index) => (
            <li key={`${index}-${item}`} className={itemClassName}>
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Abschnitt „Auf einen Blick“ mit den Listen Ausstattung und Hallenregeln; leere Listen zeigen „Keine Angabe“.
 * Eingaben: Halle. Rückgabe: Abschnitt (h2) mit zwei Unterabschnitten (h3). Feature: F-39
 */
export function VenueOverview({ venue }: { venue: Venue }) {
  return (
    <section className={styles.section} aria-labelledby="auf-einen-blick-titel">
      <h2 id="auf-einen-blick-titel" className={styles.sectionTitle}>
        Auf einen Blick
      </h2>
      <div className={styles.overviewLists}>
        <OverviewList id="ausstattung-titel" title="Ausstattung" items={venue.equipment} listClassName={styles.equipmentList} itemClassName={styles.tag} />
        <OverviewList id="hallenregeln-titel" title="Hallenregeln" items={listHouseRules(venue.houseRules)} listClassName={styles.ruleList} />
      </div>
    </section>
  );
}

/**
 * Kopf und Fakten einer Halle.
 * Eingaben: Halle. Rückgabe: Überschrift (h1), Sportarten und Faktenliste.
 * Feature: F-39
 */
export function VenueHeader({ venue }: { venue: Venue }) {
  return (
    <header className={styles.section}>
      <p className={styles.kicker}>
        {venue.sports.map((sport) => (
          <span key={sport} className={styles.tag}>
            <SportIcon sport={sport} size={14} />
            {sport}
          </span>
        ))}
        {venue.isDemo && <span className={styles.tag}>Testdaten</span>}
      </p>
      <h1 className={styles.title}>{venue.name}</h1>
      <VenueFacts venue={venue} />
      {venue.isViewerOperator && (
        <Link href={`/betreiber/halle?id=${encodeURIComponent(venue.id)}`} className={`${styles.secondary} ${styles.start}`}>
          Halle bearbeiten
        </Link>
      )}
    </header>
  );
}

/**
 * Seite `/hallen/[id]`. Lädt die Halle und zeigt Kartenausschnitt, Kopf, „Auf einen Blick“, Belegung und Anfrage.
 * Eingaben: Kennung. Rückgabe: Ansicht mit Lade-, Fehler- und „nicht gefunden“-Zustand.
 * Feature: F-39
 */
export function VenueDetailView({ venueId }: { venueId: string }) {
  const state = useVenueQuery((repository) => repository.getVenue(venueId), `halle:${venueId}`);
  const back = (
    <Link href="/entdecken?bereich=hallen" className={`${styles.quiet} ${styles.start} ${styles.back}`}>
      <ArrowLeft size={18} aria-hidden="true" />
      Alle Hallen
    </Link>
  );
  if (state.status === 'loading') return <div className={styles.skeleton} aria-busy="true" aria-label="Halle wird geladen" />;
  if (state.status === 'error' || !state.value) {
    return (
      <div className={styles.view}>
        {back}
        <h1 className={styles.title}>{state.status === 'error' ? 'Halle konnte nicht geladen werden' : 'Halle nicht gefunden'}</h1>
      </div>
    );
  }
  return (
    <div className={styles.venueView}>
      {back}
      <div className={styles.venueLayout}>
        <VenueLocationMap venue={state.value} className={styles.sideColumn} />
        <div className={styles.venueMain}>
          <VenueHeader venue={state.value} />
          <VenueOverview venue={state.value} />
          <OccupancyCalendar venue={state.value} />
          <BookingRequestSection venue={state.value} />
        </div>
      </div>
    </div>
  );
}

/**
 * Liest die Kennung aus der Route `/hallen/[id]` und zeigt die Halle.
 * Rückgabe: `VenueDetailView`. Feature: F-39
 */
export function VenueDetailRoute() {
  const params = useParams<{ id: string }>();
  return <VenueDetailView venueId={decodeURIComponent(params.id)} />;
}
