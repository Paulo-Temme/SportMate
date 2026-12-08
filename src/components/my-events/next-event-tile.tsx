'use client';
// Kachel "Nächstes Treffen" über den Reitern: Titel, Zeit, Ort und Countdown (F-54).
import { CalendarClock, MapPin } from 'lucide-react';
import Link from 'next/link';
import { SportIcon } from '@/components/event/sport-icon';
import { formatCardSchedule } from '@/lib/events/event-card-details';
import type { SportEvent } from '@/lib/events/event-model';
import { describeCountdown } from '@/lib/events/my-events-overview';
import styles from './next-event-tile.module.css';

/**
 * Hebt das nächste eigene Treffen hervor.
 * Eingaben: nächstes Treffen (aus `findNextEvent`), aktueller Zeitpunkt. Rückgabe: Region „Nächstes Treffen“.
 * Feature: F-54
 */
export function NextEventTile({ event, now }: { event: SportEvent; now: Date }) {
  return (
    <section className={styles.tile} aria-labelledby="naechstes-treffen">
      <div className={styles.top}>
        <h2 id="naechstes-treffen" className={styles.label}>
          Nächstes Treffen
        </h2>
        <span className={styles.countdown}>{describeCountdown(event.startsAt, now)}</span>
      </div>
      <div className={styles.body}>
        <span className={styles.icon} aria-hidden="true">
          <SportIcon sport={event.sport} size={30} />
        </span>
        <div className={styles.text}>
          <p className={styles.fact}>
            <CalendarClock size={15} aria-hidden="true" />
            {formatCardSchedule(event.startsAt)}
          </p>
          <p className={styles.title}>
            <Link href={`/treffen/${event.id}`} className={styles.link}>
              {event.title}
            </Link>
          </p>
          <p className={styles.fact}>
            <MapPin size={15} aria-hidden="true" />
            {event.locationName.trim() || event.meetingPoint}
          </p>
        </div>
      </div>
    </section>
  );
}
