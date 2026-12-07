'use client';
// Hallen-Liste im Sheet von Entdecken: Name, Adresse, Sportarten, Richtpreis je Stunde; Klick öffnet die Halle (F-37).
import { Building2, ChevronRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import type { VenueQueryState } from '@/hooks/use-venue-query';
import type { Venue } from '@/lib/venues/venue-model';
import { describeHourlyPrice } from '@/lib/venues/venue-presentation';
import styles from './venue-result-list.module.css';

/**
 * Liste aller Hallen mit Lade-, Fehler- und Leerzustand.
 * Eingaben: Ladezustand der Hallen. Rückgabe: Liste von Links zu `/hallen/<id>`.
 * Feature: F-37
 */
export function VenueResultList({ state }: { state: VenueQueryState<Venue[]> }) {
  const reduceMotion = useReducedMotion();
  if (state.status === 'loading') return <div className={styles.skeleton} aria-busy="true" aria-label="Hallen werden geladen" />;
  if (state.status === 'error') return <p className={styles.message} role="alert">Die Hallen konnten nicht geladen werden. Bitte versuche es erneut.</p>;
  if (state.value.length === 0) return <p className={styles.message}>Noch keine Hallen eingetragen.</p>;
  return (
    <ul className={styles.list}>
      {state.value.map((venue, index) => (
        <motion.li
          key={venue.id}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: reduceMotion ? 0 : index * 0.04 }}
        >
          <Link href={`/hallen/${encodeURIComponent(venue.id)}`} className={styles.card} data-testid="venue-card">
            <span className={styles.icon} aria-hidden="true">
              <Building2 size={18} />
            </span>
            <span className={styles.body}>
              <span className={styles.name}>{venue.name}</span>
              <span className={styles.meta}>{venue.address}</span>
              <span className={styles.meta}>
                {venue.sports.join(', ')} · {describeHourlyPrice(venue.pricePerHourCents)}
              </span>
            </span>
            <ChevronRight size={18} aria-hidden="true" className={styles.chevron} />
          </Link>
        </motion.li>
      ))}
    </ul>
  );
}
