'use client';
// Profil: Zähler "Treffen dabei", "organisiert" und "Sportarten" und Link zu "Meine Treffen" (F-24, F-01, F-03 AK7).
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useEventList } from '@/hooks/use-event-list';
import { emptyFilters } from '@/lib/events/event-model';
import { splitViewerEvents } from '@/lib/events/viewer-events';
import styles from './profile-view.module.css';

const mineFilters = { ...emptyFilters, mine: true };

function Stat({ value, label, testId }: { value: number | null; label: string; testId: string }) {
  return (
    <div className={styles.stat}>
      <dt className={styles.statLabel}>{label}</dt>
      <dd className={`${styles.statValue} tabular`} data-testid={testId}>
        {value ?? '–'}
      </dd>
    </div>
  );
}

/**
 * Zeigt, bei wie vielen Treffen die Person dabei ist, wie viele sie organisiert und wie viele Sportarten im Profil stehen.
 * Eingaben: Anzahl der Sportarten im Profil. Rückgabe: Abschnitt mit drei Zahlen (Treffen beim Laden oder Fehler "–")
 * und Link zu "Meine Treffen".
 * Feature: F-24, F-03 AK7
 */
export function ProfileSummary({ sportsCount = 0 }: { sportsCount?: number }) {
  const list = useEventList(mineFilters, 'chronological');
  const split = list.status === 'ready' ? splitViewerEvents(list.events) : null;
  return (
    <section className={styles.summary} aria-labelledby="deine-treffen">
      <h2 id="deine-treffen" className={styles.summaryTitle}>
        Deine Treffen
      </h2>
      <dl className={styles.stats}>
        <Stat value={split ? split.participating.length : null} label="Treffen dabei" testId="count-participating" />
        <Stat value={split ? split.organizing.length : null} label="organisiert" testId="count-organizing" />
        <Stat value={sportsCount} label="Sportarten" testId="count-sports" />
      </dl>
      <Link href="/meine-treffen" className={styles.summaryLink}>
        Deine Treffen ansehen
        <ChevronRight size={18} aria-hidden="true" />
      </Link>
    </section>
  );
}
