'use client';
// Hallenkarte im Betreiberbereich: Name, Adresse, Kapazität, Richtpreis, offene Anfragen, Bearbeiten, Bilder und Belegung (F-55, F-43, F-49, F-61).
import { Building2, CalendarDays, Images, MapPin, Pencil, Trash2, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { CardBadges } from '@/components/card/card-badges';
import styles from '@/components/card/card.module.css';
import { connectionFailureMessage } from '@/lib/events/failure-message';
import type { Venue } from '@/lib/venues/venue-model';
import { describeHourlyPriceShort } from '@/lib/venues/venue-presentation';
import { DeleteVenueDialog } from './delete-venue-dialog';

function describeOpenRequests(count: number): string {
  if (count === 0) return 'Keine offenen Anfragen';
  return count === 1 ? '1 offene Anfrage' : `${count} offene Anfragen`;
}

/** Knopf „Halle löschen“ mit Rückfrage; nur da, wo das Repository `deleteVenue` anbietet (Demo-Modus, F-77). */
function DeleteVenueAction({ venue }: { venue: Venue }) {
  const { venues, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const deleteVenue = venues.deleteVenue?.bind(venues);
  if (!deleteVenue) return null;

  const close = () => {
    setOpen(false);
    setError(null);
  };
  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await deleteVenue(venue.id);
      showToast('Halle gelöscht');
      notifyDataChanged();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : connectionFailureMessage);
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" className={styles.action} data-tone="danger" onClick={() => setOpen(true)} aria-label={`Halle löschen: ${venue.name}`}>
        <Trash2 size={15} aria-hidden="true" />
        Halle löschen
      </button>
      {open && <DeleteVenueDialog venueName={venue.name} busy={busy} error={error} onConfirm={confirm} onCancel={close} />}
    </>
  );
}

/**
 * Zeigt eine eigene Halle als Karte.
 * Eingaben: Halle, Anzahl offener Anfragen für diese Halle. Rückgabe: `<article>`.
 * Feature: F-55, F-77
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
          <DeleteVenueAction venue={venue} />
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
