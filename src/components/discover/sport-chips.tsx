'use client';
// Horizontal scrollbare Sportarten-Chips mit Mehrfachauswahl (ODER-Verknüpfung) und Chip „Weitere“ für eigene Sportarten (F-06, F-51).
import { motion, useReducedMotion } from 'motion/react';
import { SportIcon } from '@/components/event/sport-icon';
import { otherSportsFilter, sports, type EventFilters, type SportFilterValue } from '@/lib/events/event-model';
import styles from './sport-chips.module.css';

const chipValues: SportFilterValue[] = [...sports, otherSportsFilter];

type SportChipsProps = { filters: EventFilters; onChange: (filters: EventFilters) => void };

function toggleSport(selected: SportFilterValue[], sport: SportFilterValue): SportFilterValue[] {
  return selected.includes(sport) ? selected.filter((value) => value !== sport) : [...selected, sport];
}

/**
 * Chips je feste Sportart und „Weitere“ (alle eigenen Sportarten); gewählte Chips sind hervorgehoben (`aria-pressed`).
 * Eingaben: aktuelle Filter, Änderungs-Callback. Rückgabe: scrollbare Chip-Leiste.
 * Feature: F-06, F-51
 */
export function SportChips({ filters, onChange }: SportChipsProps) {
  const reduceMotion = useReducedMotion();
  return (
    <div className={styles.scroller} role="group" aria-label="Sportarten">
      {chipValues.map((sport) => {
        const active = filters.sports.includes(sport);
        return (
          <motion.button
            key={sport}
            type="button"
            className={styles.chip}
            aria-pressed={active}
            onClick={() => onChange({ ...filters, sports: toggleSport(filters.sports, sport) })}
            whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          >
            <SportIcon sport={sport} size={15} />
            {sport}
          </motion.button>
        );
      })}
    </div>
  );
}
