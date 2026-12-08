'use client';
// Vorschläge im Leerzustand von "Meine Treffen": bis zu drei kommende Treffen aus Entdecken mit "Mitmachen" (F-54).
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { SportIcon } from '@/components/event/sport-icon';
import { useEventList } from '@/hooks/use-event-list';
import { formatCardSchedule } from '@/lib/events/event-card-details';
import { emptyFilters } from '@/lib/events/event-model';
import { pickSuggestedEvents } from '@/lib/events/my-events-overview';
import styles from './suggested-events.module.css';

/**
 * Lädt alle sichtbaren Treffen und zeigt bis zu drei kommende als kleine Karten mit Link „Mitmachen“.
 * Rückgabe: Region „Vorschläge aus Entdecken“ oder nichts, wenn es keine Vorschläge gibt.
 * Feature: F-54
 */
export function SuggestedEvents() {
  const list = useEventList(emptyFilters, 'chronological');
  const [now] = useState(() => new Date());
  const suggestions = useMemo(() => pickSuggestedEvents(list.events, now), [list.events, now]);
  if (suggestions.length === 0) return null;
  return (
    <section className={styles.section} aria-labelledby="vorschlaege">
      <h2 id="vorschlaege" className={styles.heading}>
        Vorschläge aus Entdecken
      </h2>
      <ul className={styles.list}>
        {suggestions.map((event) => (
          <li key={event.id} className={styles.item}>
            <span className={styles.icon} aria-hidden="true">
              <SportIcon sport={event.sport} size={20} />
            </span>
            <span className={styles.text}>
              <span className={styles.when}>{formatCardSchedule(event.startsAt)}</span>
              <span className={styles.title}>{event.title}</span>
            </span>
            <Link href={`/treffen/${event.id}`} className={styles.join}>
              Mitmachen<span className="visually-hidden">: {event.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
