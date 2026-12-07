'use client';
// Belegungsraster auf der Hallen-Seite: nächste 7 Tage als Tage × Stunden, blätterbar; Gruppen sehen frei/belegt, die Betreiberin Anfragen mit Details (F-49, F-33 AK4).
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { useVenueQuery } from '@/hooks/use-venue-query';
import { toBerlinDay } from '@/lib/events/event-search';
import { addDays, toBerlinIso } from '@/lib/venues/berlin-clock';
import { buildOccupancyDays, describeDayRange, describeSegmentState, type OccupancyPerspective } from '@/lib/venues/occupancy-calendar';
import { buildOccupancyGrid, type GridCellState, type GridRow, type OccupancyGrid } from '@/lib/venues/occupancy-grid';
import type { Venue } from '@/lib/venues/venue-model';
import { availabilityNotice } from '@/lib/venues/venue-presentation';
import styles from './occupancy-calendar.module.css';

const dayCount = 7;

const legendStates: Readonly<Record<OccupancyPerspective, readonly GridCellState[]>> = {
  public: ['free', 'occupied', 'closed'],
  operator: ['free', 'occupied', 'closed', 'requested', 'confirmed'],
};

function describeState(state: GridCellState): string {
  return state === 'closed' ? 'Geschlossen' : describeSegmentState(state);
}

function Legend({ perspective }: { perspective: OccupancyPerspective }) {
  return (
    <ul className={styles.legend} data-testid="occupancy-legend">
      {legendStates[perspective].map((state) => (
        <li key={state} className={styles.legendItem}>
          <span className={styles.tone} data-state={state} aria-hidden="true" />
          {describeState(state)}
        </li>
      ))}
    </ul>
  );
}

function GridRowView({ row }: { row: GridRow }) {
  return (
    <tr>
      <th scope="row" className={styles.dayHeader}>
        {row.label}
      </th>
      {row.cells.map((cell) => (
        <td key={cell.hour} className={styles.cell}>
          <span className={styles.visuallyHidden}>{cell.label}</span>
          <span className={styles.halves} aria-hidden="true">
            {cell.halves.map((half) => (
              <span key={half.start} className={styles.tone} data-state={half.state} />
            ))}
          </span>
        </td>
      ))}
    </tr>
  );
}

function GridTable({ grid }: { grid: OccupancyGrid }) {
  return (
    <div className={styles.scroll} data-testid="occupancy-scroll">
      <table className={styles.table}>
        <caption className={styles.visuallyHidden}>Belegung nach Tag und Stunde</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.cornerHeader}>
              <span className={styles.visuallyHidden}>Tag</span>
            </th>
            {grid.hours.map((hour) => (
              <th key={hour} scope="col" className={styles.hourHeader}>
                {hour}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.rows.map((row) => (
            <GridRowView key={row.day} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GridPanel({ grid }: { grid: OccupancyGrid }) {
  return grid.empty ? <p className={styles.empty}>Keine Öffnungszeiten in diesen 7 Tagen</p> : <GridTable grid={grid} />;
}

/**
 * Raster der nächsten 7 Tage (Tage × Stunden) mit Blättern. Die Sicht ergibt sich aus `venue.isViewerOperator`.
 * Eingaben: Halle. Rückgabe: Abschnitt „Belegung“ mit Legende, Raster, Lade- und Fehlerzustand und dem Hinweis zur Verfügbarkeit.
 * Feature: F-49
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
          <span className={styles.range} data-testid="occupancy-range">
            {describeDayRange(startDay, dayCount)}
          </span>
          <button type="button" className={styles.pageButton} aria-label="Nächste 7 Tage" onClick={() => setStartDay(addDays(startDay, dayCount))}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      {perspective === 'operator' && <p className={styles.hint}>Deine Sicht als Betreiber: mit angefragten Zeiten und verantwortlicher Person.</p>}
      <Legend perspective={perspective} />
      {state.status === 'loading' && <div className={styles.skeleton} aria-busy="true" aria-label="Belegung wird geladen" />}
      {state.status === 'error' && <p role="alert">Belegung konnte nicht geladen werden.</p>}
      <AnimatePresence mode="wait" initial={false}>
        {state.status === 'ready' && (
          <motion.div
            key={startDay}
            className={styles.panel}
            initial={reduceMotion ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <GridPanel grid={buildOccupancyGrid(buildOccupancyDays(venue, state.value, startDay, perspective, dayCount))} />
          </motion.div>
        )}
      </AnimatePresence>
      <p className={styles.notice}>{availabilityNotice}</p>
    </section>
  );
}
