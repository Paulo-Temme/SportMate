// Schilder oben auf einer Karte, z. B. „Angemeldet“ oder „Offen“ (F-54, F-55).
import styles from './card.module.css';

/** Ein Schild mit Farbton. */
export type CardBadgeItem = { label: string; tone: 'ok' | 'neutral' | 'danger' | 'info' | 'warn' };

/**
 * Zeigt die Schilder einer Karte als Liste; sichtbar stehen sie oben, im DOM nach Zeit und Titel.
 * Eingaben: Schilder. Rückgabe: Liste.
 * Feature: F-54
 */
export function CardBadges({ badges }: { badges: readonly CardBadgeItem[] }) {
  return (
    <ul className={styles.badges}>
      {badges.map((badge) => (
        <li key={badge.label} className={styles.badge} data-tone={badge.tone}>
          {badge.label}
        </li>
      ))}
    </ul>
  );
}
