'use client';
// Profil: Kennzahlen "Treffen dabei", "organisiert", "Sportarten" im Kopf und Link zu "Meine Treffen" (F-24, F-01, F-03 AK7).
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useEventList } from '@/hooks/use-event-list';
import { emptyFilters } from '@/lib/events/event-model';
import { splitViewerEvents } from '@/lib/events/viewer-events';
import { CountUp } from './count-up';
import heroStyles from './profile-hero.module.css';

const mineFilters = { ...emptyFilters, mine: true };

function Stat({ value, label, testId }: { value: number | null; label: string; testId: string }) {
  return (
    <div className={heroStyles.stat}>
      <dt className={heroStyles.statLabel}>{label}</dt>
      <dd className={`${heroStyles.statValue} tabular`} data-testid={testId}>
        {value === null ? '–' : <CountUp value={value} />}
      </dd>
    </div>
  );
}

/**
 * Zeigt, bei wie vielen Treffen die Person dabei ist, wie viele sie organisiert und wie viele Sportarten im Profil stehen,
 * dazu den Link zu "Meine Treffen". Gestaltet für die dunkle Kopfkachel.
 * Eingaben: Anzahl der Sportarten im Profil. Rückgabe: Region „Deine Treffen“ mit drei Zahlen (Treffen beim Laden oder
 * Fehler "–") und Link.
 * Feature: F-24, F-03 AK7
 */
export function ProfileStats({ sportsCount }: { sportsCount: number }) {
  const list = useEventList(mineFilters, 'chronological');
  const split = list.status === 'ready' ? splitViewerEvents(list.events) : null;
  return (
    <section className={heroStyles.summary} aria-label="Deine Treffen">
      <dl className={heroStyles.stats}>
        <Stat value={split ? split.participating.length : null} label="Treffen dabei" testId="count-participating" />
        <Stat value={split ? split.organizing.length : null} label="organisiert" testId="count-organizing" />
        <Stat value={sportsCount} label="Sportarten" testId="count-sports" />
      </dl>
      <Link href="/meine-treffen" className={heroStyles.summaryLink}>
        Deine Treffen ansehen
        <ChevronRight size={18} aria-hidden="true" />
      </Link>
    </section>
  );
}
