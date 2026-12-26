// Abschnitt einer Rechtsseite mit Überschrift der Ebene 2 (F-44, F-45).
import { useId, type ReactNode } from 'react';
import styles from './legal.module.css';

/**
 * Benannter Abschnitt.
 * Eingaben: Überschrift, Inhalt. Rückgabe: `<section>`, nach der Überschrift benannt.
 * Feature: F-44, F-45
 */
export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.sectionTitle}>
        {title}
      </h2>
      {children}
    </section>
  );
}
