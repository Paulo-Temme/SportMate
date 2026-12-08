// Plätze als Kreise: belegte gefüllt, freie mit „+“, Rest als „+n“, daneben „3/8“ (F-54).
import type { PlaceDots } from '@/lib/events/event-card-details';
import styles from './card.module.css';

/**
 * Zeigt die Belegung als Kreise mit Text. Für Screenreader zählt nur die Beschriftung „3 von 8 Plätzen belegt“.
 * Eingaben: Aufteilung aus `buildPlaceDots`. Rückgabe: Kreise und Text.
 * Feature: F-54
 */
export function PlaceDotsView({ dots, taken, capacity }: { dots: PlaceDots; taken: number; capacity: number }) {
  return (
    <span className={styles.people}>
      <span className={styles.dots} role="img" aria-label={`${taken} von ${capacity} Plätzen belegt`}>
        {Array.from({ length: dots.filled }, (_, index) => (
          <span key={`f${index}`} className={styles.dot} data-dot="filled" />
        ))}
        {Array.from({ length: dots.open }, (_, index) => (
          <span key={`o${index}`} className={styles.dot} data-dot="open">
            +
          </span>
        ))}
        {dots.more > 0 && (
          <span className={styles.dot} data-dot="more">
            +{dots.more}
          </span>
        )}
      </span>
      <span className="tabular" aria-hidden="true">
        {dots.label}
      </span>
    </span>
  );
}
