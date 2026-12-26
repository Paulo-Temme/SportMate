'use client';
// Belegungsraster auf der Hallen-Seite: nächste 7 Tage als Tage × Stunden, blätterbar; Gruppen sehen frei/belegt, die Betreiberin Anfragen mit Details (F-49, F-33 AK4).
// Kopfzeile mit „Belegung“ links und Legende rechts; das Raster passt ohne eigenes Scrollen in die Breite (F-39 Änderung).
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRef, useState, type MouseEvent } from 'react';
import { useVenueQuery } from '@/hooks/use-venue-query';
import { toBerlinDay } from '@/lib/events/event-search';
import { addDays, toBerlinIso } from '@/lib/venues/berlin-clock';
import { buildOccupancyDays, describeDayRange, type OccupancyPerspective } from '@/lib/venues/occupancy-calendar';
import { buildOccupancyGrid, describeGridState, emptyGridText, listOperatorEntries, noOperatorEntriesText, type GridCellState, type GridRow, type OccupancyGrid } from '@/lib/venues/occupancy-grid';
import type { Venue } from '@/lib/venues/venue-model';
import { availabilityNotice } from '@/lib/venues/venue-presentation';
import styles from './occupancy-calendar.module.css';

const dayCount = 7;

// Legendeneinträge je Sicht: Zustand und Wort. Betreiber sehen nie „belegt“, sondern „bestätigt“; beide tragen dasselbe Streifenmuster.
const legendItems: Readonly<Record<OccupancyPerspective, readonly { state: GridCellState; text: string }[]>> = {
  public: [
    { state: 'free', text: describeGridState('free') },
    { state: 'occupied', text: describeGridState('occupied') },
    { state: 'closed', text: describeGridState('closed') },
  ],
  operator: [
    { state: 'free', text: describeGridState('free') },
    { state: 'confirmed', text: `${describeGridState('occupied')} / ${describeGridState('confirmed')}` },
    { state: 'requested', text: describeGridState('requested') },
    { state: 'closed', text: describeGridState('closed') },
  ],
};

function Legend({ perspective }: { perspective: OccupancyPerspective }) {
  return (
    <ul className={styles.legend} data-testid="occupancy-legend">
      {legendItems[perspective].map(({ state, text }) => (
        <li key={state} className={styles.legendItem}>
          <span className={styles.tone} data-state={state} aria-hidden="true" />
          {text}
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
    <div className={styles.frame} data-testid="occupancy-frame">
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

function OperatorEntries({ entries }: { entries: readonly string[] }) {
  return (
    <section className={styles.entries} data-testid="operator-entries" aria-labelledby="belegung-liste-titel">
      <h3 id="belegung-liste-titel" className={styles.entriesTitle}>
        Anfragen und Buchungen in diesen 7 Tagen
      </h3>
      {entries.length === 0 ? (
        <p className={styles.empty}>{noOperatorEntriesText}</p>
      ) : (
        <ul className={styles.entryList}>
          {entries.map((entry, index) => (
            <li key={`${index}-${entry}`}>{entry}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

function GridPanel({ grid }: { grid: OccupancyGrid }) {
  return grid.empty ? <p className={styles.empty}>{emptyGridText}</p> : <GridTable grid={grid} />;
}

/**
 * Raster der nächsten 7 Tage (Tage × Stunden) mit Blättern. Die Sicht ergibt sich aus `venue.isViewerOperator`.
 * Eingaben: Halle. Rückgabe: Abschnitt „Belegung“ mit Kopfzeile (Titel, Legende), Blättern, Raster, Lade- und Fehlerzustand und dem Hinweis zur Verfügbarkeit.
 * Feature: F-49
 */
export function OccupancyCalendar({ venue }: { venue: Venue }) {
  const reduceMotion = useReducedMotion();
  const [today] = useState(() => toBerlinDay(new Date()));
  const [startDay, setStartDay] = useState(today);
  const [hasPaged, setHasPaged] = useState(false);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const perspective = venue.isViewerOperator ? 'operator' : 'public';
  const changeStartDay = (days: number) => {
    setHasPaged(true);
    setStartDay(addDays(startDay, days));
  };
  // Auf der ersten Woche wird „Vorherige 7 Tage“ gesperrt; hatte der Knopf den Fokus, geht dieser vorher auf „Nächste 7 Tage“ (BUG-06).
  const showPreviousDays = (event: MouseEvent<HTMLButtonElement>) => {
    const reachesFirstWeek = addDays(startDay, -dayCount) <= today;
    if (reachesFirstWeek && document.activeElement === event.currentTarget) nextButtonRef.current?.focus();
    changeStartDay(-dayCount);
  };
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
        <Legend perspective={perspective} />
      </div>
      <div className={styles.pager}>
        <button type="button" className={styles.pageButton} aria-label="Vorherige 7 Tage" disabled={startDay <= today} onClick={showPreviousDays}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <span className={styles.range} data-testid="occupancy-range">
          {describeDayRange(startDay, dayCount)}
        </span>
        <button ref={nextButtonRef} type="button" className={styles.pageButton} aria-label="Nächste 7 Tage" onClick={() => changeStartDay(dayCount)}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
      {perspective === 'operator' && <p className={styles.hint}>Deine Sicht als Betreiber: mit angefragten Zeiten und verantwortlicher Person.</p>}
      {state.status === 'loading' && <div className={styles.skeleton} aria-busy="true" aria-label="Belegung wird geladen" />}
      {state.status === 'error' && <p role="alert">Belegung konnte nicht geladen werden.</p>}
      <AnimatePresence mode="wait" initial={false}>
        {state.status === 'ready' && (
          <motion.div
            key={startDay}
            className={styles.panel}
            initial={reduceMotion || !hasPaged ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <GridPanel grid={buildOccupancyGrid(buildOccupancyDays(venue, state.value, startDay, perspective, dayCount))} />
            {perspective === 'operator' && <OperatorEntries entries={listOperatorEntries(state.value, startDay, dayCount)} />}
          </motion.div>
        )}
      </AnimatePresence>
      <p className={styles.notice}>{availabilityNotice}</p>
    </section>
  );
}
