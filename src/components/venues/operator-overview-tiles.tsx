'use client';
// Kacheln oben im Betreiberbereich: offene Anfragen, Buchungen diese Woche, eigene Hallen; Klick springt zum Abschnitt (F-55).
import { Building2, CalendarCheck, Inbox } from 'lucide-react';
import type { OperatorOverview } from '@/lib/venues/operator-overview';
import styles from './operator.module.css';

/**
 * Zeigt die drei Kacheln als Sprunglinks.
 * Eingaben: Zahlen aus `summarizeOperatorOverview`. Rückgabe: Navigation mit drei Links.
 * Feature: F-55
 */
export function OperatorOverviewTiles({ overview }: { overview: OperatorOverview }) {
  const tiles = [
    { label: 'Offene Anfragen', value: overview.openRequests, href: '#anfragen', icon: Inbox, highlight: overview.openRequests > 0 },
    { label: 'Buchungen diese Woche', value: overview.bookingsThisWeek, href: '#anfragen', icon: CalendarCheck, highlight: false },
    { label: 'Deine Hallen', value: overview.venues, href: '#deine-hallen', icon: Building2, highlight: false },
  ];
  return (
    <nav aria-label="Übersicht" className={styles.tiles}>
      {tiles.map(({ label, value, href, icon: Icon, highlight }) => (
        <a key={label} href={href} className={styles.tile} data-highlight={highlight}>
          <Icon size={18} aria-hidden="true" className={styles.tileIcon} />
          <span className={`${styles.tileNumber} tabular`}>{value}</span>
          <span className={styles.tileLabel}>{label}</span>
        </a>
      ))}
    </nav>
  );
}
