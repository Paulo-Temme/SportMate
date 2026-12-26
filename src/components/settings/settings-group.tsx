// Einstellungsgruppe: Überschrift und eine Karte mit gleich hohen Zeilen für Links, Knöpfe und Schalter (F-03 AK12).
import type { ReactNode } from 'react';
import styles from './settings-group.module.css';

/**
 * Rahmen einer Gruppe im Profil. Die Zeilen kommen als Kinder und nutzen die Klassen aus `settings-group.module.css`.
 * Eingaben: Kennung der Überschrift, Überschrift, Zeilen. Rückgabe: Abschnitt mit Namen. Fehler: keine.
 * Feature: F-03 AK12
 */
export function SettingsGroup({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className={styles.group} aria-labelledby={id}>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      <div className={styles.rows}>{children}</div>
    </section>
  );
}
