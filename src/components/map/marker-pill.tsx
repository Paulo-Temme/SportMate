'use client';
// Weiße Marker-Pille mit Sport-Icon und Uhrzeit bzw. Hallen-Marker mit Gebäude-Icon; ausgewählt in Akzentfarbe, ausgebucht gedämpft (F-08, F-37).
import { Building2 } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { SportIcon } from '@/components/event/sport-icon';
import type { EventSport } from '@/lib/events/event-model';
import type { MapMarkerItem } from './map-marker-item';
import styles from './marker-pill.module.css';

/**
 * Inhalt einer Marker-Pille (Pille mit Sport-Icon und Uhrzeit, darunter die Spitze), ohne Bedienelement drumherum.
 * Den Zustand (ausgewählt, ausgebucht) setzt das umgebende Element mit `styles.marker` und `data-state`.
 * Eingaben: Sportart, Uhrzeit bzw. Kurztext, ob Halle. Rückgabe: Pille und Spitze.
 * Feature: F-08, F-31, F-37
 */
// F-51: vorläufig, Umsetzung folgt (Typ für eigene Sportarten geöffnet).
export function MarkerPillFace({ sport, timeLabel, venue = false }: { sport: EventSport; timeLabel: string; venue?: boolean }) {
  return (
    <>
      <span className={styles.pill} data-part="pill">
        <span className={styles.icon}>{venue ? <Building2 size={14} aria-hidden="true" /> : <SportIcon sport={sport} size={14} />}</span>
        <span className={styles.time}>{timeLabel}</span>
      </span>
      <span className={styles.tip} aria-hidden="true" />
    </>
  );
}

type MarkerPillProps = { item: MapMarkerItem; onSelect: (id: string) => void };

/**
 * Zeigt einen Marker als Button. Klick wählt das Treffen bzw. die Halle aus.
 * Eingaben: Markerdaten, Auswahl-Callback. Rückgabe: Button-Element (mindestens 44 px Trefferfläche).
 * Feature: F-08
 */
export function MarkerPill({ item, onSelect }: MarkerPillProps) {
  const reduceMotion = useReducedMotion();
  const selected = item.state === 'selected';
  const venue = item.kind === 'venue';
  return (
    <motion.button
      type="button"
      className={styles.marker}
      data-state={item.state}
      data-kind={venue ? 'venue' : 'event'}
      data-testid={venue ? 'map-venue' : 'map-marker'}
      data-event-id={venue ? undefined : item.id}
      data-venue-id={venue ? item.id : undefined}
      aria-label={item.accessibleLabel}
      aria-pressed={selected}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(item.id);
      }}
      initial={false}
      animate={{ scale: selected ? 1.12 : 1, y: selected ? -4 : 0 }}
      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 520, damping: 22 }}
      whileTap={reduceMotion ? undefined : { scale: 0.94 }}
    >
      <MarkerPillFace sport={item.sport} timeLabel={item.timeLabel} venue={venue} />
    </motion.button>
  );
}
