'use client';
// Seite einer Halle: Name, Adresse, Sportarten, Kapazität, Richtpreis, Zeitfenster, Ausstattung, Belegungskalender und Anfrage (F-39, F-33, F-34, F-49).
import { ArrowLeft, Clock, Euro, MapPin, UserRound, Users } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { SportIcon } from '@/components/event/sport-icon';
import { useVenueQuery } from '@/hooks/use-venue-query';
import type { Venue } from '@/lib/venues/venue-model';
import { describeHourlyPrice, describeOpeningHours } from '@/lib/venues/venue-presentation';
import { BookingRequestSection } from './booking-request-form';
import { OccupancyCalendar } from './occupancy-calendar';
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

function EquipmentSection({ equipment }: { equipment: readonly string[] }) {
  if (equipment.length === 0) return null;
  return (
    <section className={styles.section} aria-labelledby="ausstattung-titel">
      <h2 id="ausstattung-titel" className={styles.sectionTitle}>
        Ausstattung
      </h2>
      <ul className={styles.equipmentList}>
        {equipment.map((item) => (
          <li key={item} className={styles.tag}>
            {item}
          </li>
        ))}
      </ul>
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
 * Seite `/hallen/[id]`. Lädt die Halle und zeigt Kopf und Fakten.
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
    <div className={styles.view}>
      {back}
      <VenueHeader venue={state.value} />
      <EquipmentSection equipment={state.value.equipment} />
      <OccupancyCalendar venue={state.value} />
      <BookingRequestSection venue={state.value} />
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
