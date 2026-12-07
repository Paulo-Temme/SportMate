'use client';
// Belegungskalender auf der Hallen-Seite: nächste 7 Tage, blätterbar; Gruppen sehen frei/belegt, die Betreiberin Anfragen mit Details (F-37, F-33 AK4).
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { useVenueQuery } from '@/hooks/use-venue-query';
import { toBerlinDay } from '@/lib/events/event-search';
import { addDays, toBerlinIso } from '@/lib/venues/berlin-clock';
import { buildOccupancyDays, describeDayRange, describeSegmentState, type OccupancyDay } from '@/lib/venues/occupancy-calendar';
import type { Venue } from '@/lib/venues/venue-model';
import { availabilityNotice } from '@/lib/venues/venue-presentation';
import styles from './occupancy-calendar.module.css';

const dayCount = 7;

function DayRow({ day }: { day: OccupancyDay }) {
  return (
    <li className={styles.day}>
      <span className={styles.dayLabel}>{day.label}</span>
      {day.closed ? (
        <span className={styles.closed}>Geschlossen</span>
      ) : (
        <ul className={styles.segments}>
          {day.segments.map((segment) => (
            <li key={`${segment.start}-${segment.state}`} className={styles.segment} data-state={segment.state}>
              {segment.start}–{segment.end} {describeSegmentState(segment.state)}
              {segment.detail ? ` · ${segment.detail}` : ''}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * Kalender der nächsten 7 Tage mit Blättern. Die Sicht ergibt sich aus `venue.isViewerOperator`.
 * Eingaben: Halle. Rückgabe: Abschnitt „Belegung“ mit Lade- und Fehlerzustand und dem Hinweis zur Verfügbarkeit.
 * Feature: F-37
 */
export function OccupancyCalendar({ venue }: { venue: Venue }) {
  const reduceMotion = useReducedMotion();
  const [today] = useState(() => toBerlinDay(new Date()));
  const [startDay, setStartDay] = useState(today);
  const perspective = venue.isViewerOperator ? 'operator' : 'public';
  const state = useVenueQuery(
    (repository) => repository.listOccupancy(venue.id, toBerlinIso(startDay, '00:00'), toBerlinIso(addDays(startDay, dayCount), '00:00')),
    `belegung:${venue.id}:${startDay}`,
  );

  return (
    <section className={styles.calendar} aria-labelledby="belegung-titel">
      <div className={styles.header}>
        <h2 id="belegung-titel" className={styles.title}>
          Belegung
        </h2>
        <div className={styles.pager}>
          <button type="button" className={styles.pageButton} aria-label="Vorherige 7 Tage" disabled={startDay <= today} onClick={() => setStartDay(addDays(startDay, -dayCount))}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <span className={`${styles.range} tabular`} data-testid="occupancy-range">
            {describeDayRange(startDay, dayCount)}
          </span>
          <button type="button" className={styles.pageButton} aria-label="Nächste 7 Tage" onClick={() => setStartDay(addDays(startDay, dayCount))}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      {perspective === 'operator' && <p className={styles.hint}>Deine Sicht als Betreiber: mit angefragten Zeiten und verantwortlicher Person.</p>}
      {state.status === 'loading' && <div className={styles.skeleton} aria-busy="true" aria-label="Belegung wird geladen" />}
      {state.status === 'error' && <p role="alert">Belegung konnte nicht geladen werden.</p>}
      <AnimatePresence mode="wait" initial={false}>
        {state.status === 'ready' && (
          <motion.ul
            key={startDay}
            className={styles.days}
            initial={reduceMotion ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {buildOccupancyDays(venue, state.value, startDay, perspective, dayCount).map((day) => (
              <DayRow key={day.day} day={day} />
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      <p className={styles.notice}>{availabilityNotice}</p>
    </section>
  );
}
