'use client';
// Dunkles Laufband unter dem Hero: die nächsten echten Treffen laufen endlos von rechts nach links (F-31).
import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import type { EventListState } from '@/hooks/use-event-list';
import type { SportEvent } from '@/lib/events/event-model';
import { describeDayLabel, formatEventTime } from '@/lib/events/event-presentation';
import { sportEmoji } from '@/lib/events/sport-emoji';
import { describeFreeSpots, selectNextEvents } from '@/lib/events/upcoming-highlights';
import styles from './landing-ticker.module.css';

/** Höchstzahl der Treffen im Laufband. */
const tickerLimit = 8;
/** Sekunden je Eintrag: gleiches Tempo unabhängig von der Anzahl. */
const secondsPerEntry = 6;

type TickerCopyProps = { events: SportEvent[]; now: Date; hidden?: boolean };

// Eine Kopie der Einträge; die zweite ist nur für die nahtlose Schleife da und für Screenreader und Tastatur verborgen.
function TickerCopy({ events, now, hidden = false }: TickerCopyProps) {
  return (
    <ul className={styles.tickerCopy} aria-hidden={hidden || undefined}>
      {events.map((event) => {
        const spots = describeFreeSpots(event);
        return (
          <li key={event.id}>
            <Link href={`/treffen/${encodeURIComponent(event.id)}`} className={styles.tickerItem} tabIndex={hidden ? -1 : undefined}>
              <span aria-hidden="true">{sportEmoji(event.sport)}</span>
              <span className={styles.tickerTime}>
                {describeDayLabel(event.startsAt, now)} {formatEventTime(event.startsAt)}
              </span>
              <span>{event.title}</span>
              {spots && <span className={styles.tickerSpots}>· {spots}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Laufband mit den nächsten kommenden Treffen; hält bei Hover und Fokus an, steht bei reduzierter Bewegung.
 * Eingaben: Ladezustand der kommenden Treffen, optional fester Bezugszeitpunkt (Tests).
 * Rückgabe: `<section>` "Nächste Treffen" oder nichts, solange keine kommenden Treffen geladen sind.
 * Feature: F-31 (AK1, AK4)
 */
export function LandingTicker({ upcoming, now: fixedNow }: { upcoming: EventListState; now?: Date }) {
  const [now] = useState(() => fixedNow ?? new Date());
  if (upcoming.status !== 'ready') return null;
  const events = selectNextEvents(upcoming.events, now, tickerLimit);
  if (events.length === 0) return null;
  const duration = { '--ticker-duration': `${events.length * secondsPerEntry}s` } as CSSProperties;
  return (
    <section className={styles.ticker} aria-label="Nächste Treffen">
      <div className={styles.tickerTrack} style={duration}>
        <TickerCopy events={events} now={now} />
        <TickerCopy events={events} now={now} hidden />
      </div>
    </section>
  );
}
