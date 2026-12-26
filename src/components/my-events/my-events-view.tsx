'use client';
// "Meine Treffen": Kachel "Nächstes Treffen", Reiter "Ich nehme teil", "Ich organisiere" und "Vergangen",
// Rückzug und Absage mit Bestätigung, Vorschläge im Leerzustand (F-24, F-54, F-18, F-23).
import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { ConfirmDialog } from '@/components/event/confirm-dialog';
import cardStyles from '@/components/card/card.module.css';
import { SharePaymentPanel } from '@/components/payments/share-payment-panel';
import { type EventListState, useEventList } from '@/hooks/use-event-list';
import { useParticipation } from '@/hooks/use-participation';
import { emptyFilters, type SportEvent } from '@/lib/events/event-model';
import { findNextEvent, selectTabEvents, type MyEventsTab as Tab } from '@/lib/events/my-events-overview';
import { BookingEntryCard } from './booking-entry-card';
import { MyEventCard } from './my-event-card';
import styles from './my-events-view.module.css';
import { useBookingEntries } from './use-booking-entries';
import { NextEventTile } from './next-event-tile';
import { SuggestedEvents } from './suggested-events';

type Pending = { action: 'leave' | 'cancel'; event: SportEvent } | null;

const mineFilters = { ...emptyFilters, mine: true };

function GuestPrompt() {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>Melde dich an, um deine Treffen zu sehen.</p>
      <Link href="/anmelden?weiter=%2Fmeine-treffen" className={styles.primary}>
        Anmelden
      </Link>
    </div>
  );
}

const emptyTexts: Record<Tab, { text: string; href: string; action: string }> = {
  participating: { text: 'Wenn du bei einem Treffen mitmachst, steht es hier.', href: '/entdecken', action: 'Zur Übersicht' },
  organizing: { text: 'Treffen, die du erstellst, stehen hier.', href: '/erstellen', action: 'Treffen erstellen' },
  past: { text: 'Vorbei ist noch nichts. Hier kannst du später ein Treffen nochmal organisieren.', href: '/entdecken', action: 'Zur Übersicht' },
};

function EmptyTab({ tab }: { tab: Tab }) {
  const empty = emptyTexts[tab];
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>Noch keine Treffen</p>
      <p className={styles.emptyText}>{empty.text}</p>
      <Link href={empty.href} className={styles.primary}>
        {empty.action}
      </Link>
      {tab === 'participating' && <SuggestedEvents />}
    </div>
  );
}

function MyEventList({ tab, list, now }: { tab: Tab; list: EventListState; now: Date }) {
  const participation = useParticipation();
  const [pending, setPending] = useState<Pending>(null);
  const items = useMemo(() => selectTabEvents(list.events, tab, now), [list.events, tab, now]);
  const allBookings = useBookingEntries(list.events, now);
  const bookings = tab === 'participating' ? allBookings : [];

  const confirm = async () => {
    if (!pending) return;
    if (pending.action === 'leave') await participation.leave(pending.event);
    else await participation.cancel(pending.event);
    setPending(null);
  };

  if (list.status === 'loading') return <div className={styles.skeleton} aria-busy="true" aria-label="Treffen werden geladen" />;
  if (list.status === 'error') return <p role="alert">Deine Treffen konnten nicht geladen werden. Bitte versuche es erneut.</p>;
  if (items.length === 0 && bookings.length === 0) return <EmptyTab tab={tab} />;
  return (
    <>
      <ul className={cardStyles.grid}>
        {bookings.map((entry) => (
          <li key={entry.bookingId}>
            <BookingEntryCard entry={entry} />
          </li>
        ))}
        {items.map((event) => (
          <li key={event.id}>
            <MyEventCard
              event={event}
              now={now}
              busy={participation.pendingId === event.id}
              onLeave={(target) => setPending({ action: 'leave', event: target })}
              onCancel={(target) => setPending({ action: 'cancel', event: target })}
              note={event.bookingId ? <SharePaymentPanel event={event} variant="card" /> : undefined}
            />
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={pending?.action === 'leave'}
        title="Teilnahme zurückziehen?"
        description={`Dein Platz bei „${pending?.event.title ?? ''}“ wird wieder frei.`}
        confirmLabel="Zurückziehen"
        busy={Boolean(participation.pendingId)}
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      />
      <ConfirmDialog
        open={pending?.action === 'cancel'}
        title="Treffen absagen?"
        description={`Alle Teilnehmenden sehen „${pending?.event.title ?? ''}“ danach als abgesagt. Das lässt sich nicht rückgängig machen.`}
        confirmLabel="Treffen absagen"
        busy={Boolean(participation.pendingId)}
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      />
    </>
  );
}

const tabs: Array<{ id: Tab; label: string }> = [
  { id: 'participating', label: 'Ich nehme teil' },
  { id: 'organizing', label: 'Ich organisiere' },
  { id: 'past', label: 'Vergangen' },
];

function SignedInView() {
  const reduceMotion = useReducedMotion();
  const [tab, setTab] = useState<Tab>('participating');
  const list = useEventList(mineFilters, 'chronological');
  const [now] = useState(() => new Date());
  const next = useMemo(() => findNextEvent(list.events, now), [list.events, now]);
  return (
    <>
      {next && <NextEventTile event={next} now={now} />}
      <div className={styles.tabs} role="tablist" aria-label="Meine Treffen">
        {tabs.map((option) => (
          <button
            key={option.id}
            type="button"
            role="tab"
            id={`reiter-${option.id}`}
            aria-selected={tab === option.id}
            aria-controls="meine-treffen-liste"
            className={styles.tab}
            onClick={() => setTab(option.id)}
          >
            {option.label}
            {tab === option.id && (
              <motion.span
                layoutId="my-events-tab"
                className={styles.tabLine}
                transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
          </button>
        ))}
      </div>
      <div id="meine-treffen-liste" role="tabpanel" aria-labelledby={`reiter-${tab}`}>
        <MyEventList tab={tab} list={list} now={now} />
      </div>
    </>
  );
}

/**
 * Seite "Meine Treffen": Kachel „Nächstes Treffen“ und drei Reiter mit Karten.
 * Rückgabe: Kachel, Reiter und Karten; Gäste sehen einen Hinweis zur Anmeldung.
 * Feature: F-24, F-54, F-56
 */
export function MyEventsView() {
  const { user, authReady } = useAppServices();
  return (
    <div className={styles.view}>
      <h1 className={styles.title}>Meine Treffen</h1>
      {!authReady ? <div className={styles.skeleton} aria-busy="true" /> : !user ? <GuestPrompt /> : <SignedInView />}
    </div>
  );
}
