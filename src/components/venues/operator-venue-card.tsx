'use client';
// Hallenkarte im Betreiberbereich: Name, Adresse, Kapazität, Richtpreis, offene Anfragen, Bearbeiten, Bilder und Belegung (F-55, F-43, F-49, F-61).
import { Building2, CalendarDays, Images, MapPin, Pencil, Users } from 'lucide-react';
import Link from 'next/link';
import { CardBadges } from '@/components/card/card-badges';
import styles from '@/components/card/card.module.css';
import type { Venue } from '@/lib/venues/venue-model';
import { describeHourlyPriceShort } from '@/lib/venues/venue-presentation';

function describeOpenRequests(count: number): string {
  if (count === 0) return 'Keine offenen Anfragen';
  return count === 1 ? '1 offene Anfrage' : `${count} offene Anfragen`;
}

/**
 * Zeigt eine eigene Halle als Karte.
 * Eingaben: Halle, Anzahl offener Anfragen für diese Halle. Rückgabe: `<article>`.
 * Feature: F-55
 */
export function OperatorVenueCard({ venue, openRequests }: { venue: Venue; openRequests: number }) {
  const id = encodeURIComponent(venue.id);
  return (
    <article className={styles.card}>
      <div className={styles.main}>
        <div className={styles.headline}>
          <span className={styles.icon} aria-hidden="true">
            <Building2 size={26} />
          </span>
          <div className={styles.headlineText}>
            <h3 className={styles.title}>
              <Link href={`/hallen/${id}`} className={styles.titleLink}>
                {venue.name}
              </Link>
            </h3>
            <p className={styles.when}>{venue.sports.join(' · ')}</p>
          </div>
        </div>
        <CardBadges badges={[{ label: describeOpenRequests(openRequests), tone: openRequests > 0 ? 'warn' : 'neutral' }]} />
        <p className={styles.facts}>
          <span className={styles.fact}>
            <Users size={15} aria-hidden="true" />
            {venue.capacity} Personen
          </span>
        </p>
        <div className={styles.actions}>
          <Link href={`/betreiber/halle?id=${id}`} className={styles.action} aria-label={`${venue.name} bearbeiten`}>
            <Pencil size={15} aria-hidden="true" />
            Bearbeiten
          </Link>
          <Link href={`/betreiber/halle?id=${id}#bilder-titel`} className={styles.action} aria-label={`Bilder von ${venue.name} pflegen`}>
            <Images size={15} aria-hidden="true" />
            Bilder
          </Link>
          <Link href={`/hallen/${id}#belegung-titel`} className={styles.action} data-tone="primary" aria-label={`Belegung ansehen: ${venue.name}`}>
            <CalendarDays size={15} aria-hidden="true" />
            Belegung ansehen
          </Link>
        </div>
      </div>
      <div className={styles.footer}>
        <div className={styles.place}>
          <MapPin size={18} aria-hidden="true" />
          <span className={styles.placeText}>
            <span className={styles.placeName}>{venue.address}</span>
          </span>
        </div>
        <p className={styles.price}>{describeHourlyPriceShort(venue.pricePerHourCents)}</p>
      </div>
    </article>
  );
}
