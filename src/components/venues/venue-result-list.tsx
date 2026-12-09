'use client';
// Hallen-Liste im Sheet von Entdecken: Name, Straße, Richtpreis; Klick klappt die Halle mit Belegungskalender auf (F-37).
import { Building2, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { VenueQueryState } from '@/hooks/use-venue-query';
import type { Venue } from '@/lib/venues/venue-model';
import { describeHourlyPriceShort } from '@/lib/venues/venue-presentation';
import { OccupancyCalendar } from './occupancy-calendar';
import styles from './venue-result-list.module.css';

type VenueResultListProps = {
  state: VenueQueryState<Venue[]>;
  /** Kennung der offenen Halle oder null. */
  openId: string | null;
  onToggle: (venueId: string) => void;
  onClose: () => void;
};

function VenueDetails({ venue, regionId }: { venue: Venue; regionId: string }) {
  return (
    <div className={styles.details} id={regionId}>
      <OccupancyCalendar venue={venue} />
      <p className={styles.detailLine}>bis {venue.capacity} Personen</p>
      <p className={styles.detailLine}>Betrieben von {venue.operatorName}</p>
      <Link href={`/hallen/${encodeURIComponent(venue.id)}`} className={styles.primary}>
        Halle anfragen
      </Link>
    </div>
  );
}

function VenueRow({ venue, open, onToggle }: { venue: Venue; open: boolean; onToggle: (venueId: string) => void }) {
  const reduceMotion = useReducedMotion();
  const rowRef = useRef<HTMLButtonElement>(null);
  const regionId = `venue-details-${venue.id}`;

  // Öffnet sich die Zeile (auch über die Karte), wird sie in den sichtbaren Bereich der Liste gescrollt.
  useEffect(() => {
    if (open) rowRef.current?.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [open, reduceMotion]);

  return (
    <>
      <button type="button" ref={rowRef} className={styles.card} data-testid="venue-card" aria-expanded={open} aria-controls={regionId} onClick={() => onToggle(venue.id)}>
        <span className={styles.icon} aria-hidden="true">
          <Building2 size={18} />
        </span>
        <span className={styles.body}>
          <span className={styles.name}>{venue.name}</span>
          <span className={styles.meta}>{venue.address}</span>
        </span>
        <span className={styles.price}>{describeHourlyPriceShort(venue.pricePerHourCents)}</span>
        <ChevronDown size={18} aria-hidden="true" className={styles.chevron} data-open={open} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="details"
            className={styles.reveal}
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <VenueDetails venue={venue} regionId={regionId} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// Schließt die offene Zeile bei Klick außerhalb der Liste und bei Escape; Hallen-Marker (sie schalten selbst um),
// das Fenster über der Halle auf der Karte (F-62) und der Griff des Sheets (er ändert nur dessen Höhe) zählen nicht als außen.
function useCloseOnOutside(listRef: React.RefObject<HTMLUListElement | null>, active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[data-venue-id], [data-venue-popup], [data-sheet-handle]') || listRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      // BUG-05 / F-37 AK2h: Liegt der Fokus in der offenen Zeile, würde er mit den ausgehängten Details auf `body` fallen;
      // er geht vorher auf die Zeilen-Schaltfläche. Fokus außerhalb der Zeile bleibt unverändert.
      const row = listRef.current?.querySelector<HTMLElement>('button[aria-expanded="true"]');
      if (row?.closest('li')?.contains(document.activeElement)) row.focus();
      onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [listRef, active, onClose]);
}

/**
 * Liste aller Hallen mit Lade-, Fehler- und Leerzustand; höchstens eine Zeile ist aufgeklappt.
 * Eingaben: Ladezustand der Hallen, Kennung der offenen Halle, Callbacks zum Umschalten und Schließen.
 * Rückgabe: Liste von Zeilen-Schaltflächen mit `aria-expanded`; die offene Zeile zeigt Kalender, Personen, Betreiberin und den Link zu `/hallen/<id>`.
 * Feature: F-37
 */
export function VenueResultList({ state, openId, onToggle, onClose }: VenueResultListProps) {
  const reduceMotion = useReducedMotion();
  const listRef = useRef<HTMLUListElement>(null);
  useCloseOnOutside(listRef, openId !== null, onClose);
  if (state.status === 'loading') return <div className={styles.skeleton} aria-busy="true" aria-label="Hallen werden geladen" />;
  if (state.status === 'error') return <p className={styles.message} role="alert">Die Hallen konnten nicht geladen werden. Bitte versuche es erneut.</p>;
  if (state.value.length === 0) return <p className={styles.message}>Noch keine Hallen eingetragen.</p>;
  return (
    <ul className={styles.list} ref={listRef}>
      {state.value.map((venue, index) => (
        <motion.li
          key={venue.id}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: reduceMotion ? 0 : index * 0.04 }}
        >
          <VenueRow venue={venue} open={venue.id === openId} onToggle={onToggle} />
        </motion.li>
      ))}
    </ul>
  );
}
