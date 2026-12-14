// Karte einer bestätigten Hallenbuchung unter "Meine Treffen" mit Hallenname, Termin und Schildern (F-83).
import { MapPin } from 'lucide-react';
import { CardBadges } from '@/components/card/card-badges';
import styles from '@/components/card/card.module.css';
import type { BookingEntry } from '@/lib/events/booking-entries';
import { formatCardSchedule } from '@/lib/events/event-card-details';

/**
 * Zeigt eine Hallenbuchung als Karte.
 * Eingaben: Eintrag. Rückgabe: `<article>` mit `data-testid="booking-entry"`. Fehlerfälle: keine.
 * Feature: F-83 AK5
 */
export function BookingEntryCard({ entry }: { entry: BookingEntry }) {
  return (
    <article className={styles.card} data-testid="booking-entry" data-booking-id={entry.bookingId}>
      <div className={styles.main}>
        <p className={styles.when}>{formatCardSchedule(entry.startsAt)}</p>
        <CardBadges badges={entry.badges} />
        <div className={styles.place}>
          <MapPin size={18} aria-hidden="true" />
          <span className={styles.placeName}>{entry.venueName}</span>
        </div>
      </div>
    </article>
  );
}
