'use client';
// Umschalter „Treffen | Hallen“ über der Liste in Entdecken; die aktive Wahl gleitet mit (F-37 AK1).
import { motion, useReducedMotion } from 'motion/react';
import styles from './discover-area-tabs.module.css';

/** Bereich von Entdecken. */
export type DiscoverArea = 'treffen' | 'hallen';

const areas: Array<{ id: DiscoverArea; label: string }> = [
  { id: 'treffen', label: 'Treffen' },
  { id: 'hallen', label: 'Hallen' },
];

/**
 * Zwei Reiter als Tablist; per Tastatur mit Tab und Leertaste bedienbar.
 * Eingaben: aktiver Bereich, Callback. Rückgabe: `role="tablist"`.
 * Feature: F-37
 */
export function DiscoverAreaTabs({ area, onChange }: { area: DiscoverArea; onChange: (area: DiscoverArea) => void }) {
  const reduceMotion = useReducedMotion();
  return (
    <div className={styles.tabs} role="tablist" aria-label="Bereich">
      {areas.map((option) => (
        <button key={option.id} type="button" role="tab" aria-selected={area === option.id} className={styles.tab} onClick={() => onChange(option.id)}>
          {area === option.id && (
            <motion.span
              layoutId="discover-area"
              className={styles.indicator}
              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 40 }}
            />
          )}
          <span className={styles.label}>{option.label}</span>
        </button>
      ))}
    </div>
  );
}
