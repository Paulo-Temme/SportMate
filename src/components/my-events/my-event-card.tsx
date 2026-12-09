'use client';
// Karte unter "Meine Treffen": Schilder, Termin, Titel, Niveau und Dauer, Plätze, Organisator, Ort und Aktion, ohne Preis (F-54, F-18, F-23, F-13).
import { MapPin, RotateCcw, Signal } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { CardBadges } from '@/components/card/card-badges';
import styles from '@/components/card/card.module.css';
import { PlaceDotsView } from '@/components/card/place-dots';
import { SportIcon } from '@/components/event/sport-icon';
import { buildPlaceDots, describeLevelAndDuration, formatCardSchedule } from '@/lib/events/event-card-details';
import type { SportEvent } from '@/lib/events/event-model';
import { describeMyEventBadges, isPastEvent } from '@/lib/events/my-events-overview';

type MyEventCardProps = {
  event: SportEvent;
  now: Date;
  busy: boolean;
  onLeave: (event: SportEvent) => void;
  onCancel: (event: SportEvent) => void;
  /** Zusätzliche Zeile unter den Schildern, z. B. der eigene Hallenanteil (F-67). */
  note?: ReactNode;
};

function EventPlace({ event }: { event: SportEvent }) {
  const name = event.locationName.trim() || event.meetingPoint;
  return (
    <div className={styles.place}>
      <MapPin size={18} aria-hidden="true" />
      <span className={styles.placeText}>
        <span className={styles.placeName}>{name}</span>
        {name !== event.meetingPoint && <span className={styles.placeDetail}>{event.meetingPoint}</span>}
      </span>
    </div>
  );
}

/**
 * Zeigt ein eigenes Treffen als Karte. Begonnene oder abgesagte Treffen sind blasser und haben keine Absage-Aktion;
 * vergangene Treffen tragen „Nochmal organisieren“ (F-56).
 * Eingaben: Treffen, Zeitpunkt, ob eine Aktion läuft, Callbacks für Rückzug und Absage (öffnen den Bestätigungsdialog).
 * Rückgabe: `<article>` mit `data-testid="my-event"`.
 * Feature: F-54, F-24, F-56, F-67
 */
export function MyEventCard({ event, now, busy, onLeave, onCancel, note }: MyEventCardProps) {
  const open = event.status !== 'cancelled' && new Date(event.startsAt) > now;
  const dots = buildPlaceDots(event);
  const organizing = event.isViewerOrganizer;
  const past = isPastEvent(event, now);
  return (
    <article className={styles.card} data-testid="my-event" data-event-id={event.id} data-muted={!open}>
      <div className={styles.main}>
        <div className={styles.headline}>
          <span className={styles.icon} aria-hidden="true">
            <SportIcon sport={event.sport} size={26} />
          </span>
          <div className={styles.headlineText}>
            <p className={styles.when}>{formatCardSchedule(event.startsAt)}</p>
            <h3 className={styles.title}>
              <Link href={`/treffen/${event.id}`} className={styles.titleLink}>
                {event.title}
              </Link>
            </h3>
          </div>
        </div>
        <CardBadges badges={describeMyEventBadges(event)} />
        {note}
        <p className={styles.facts}>
          <span className={styles.fact}>
            <Signal size={15} aria-hidden="true" />
            {describeLevelAndDuration(event)}
          </span>
        </p>
        <div className={styles.row}>
          {dots && <PlaceDotsView dots={dots} taken={event.participantCount} capacity={event.capacity} />}
          {!organizing && (
            <p className={styles.person}>
              <span className={styles.personLabel}>Organisiert von</span>
              <span className={styles.personName}>{event.organizerName}</span>
            </p>
          )}
        </div>
        {open && (
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.action}
              data-tone={organizing ? 'danger' : 'neutral'}
              disabled={busy}
              onClick={() => (organizing ? onCancel(event) : onLeave(event))}
            >
              {organizing ? 'Absagen' : 'Zurückziehen'}
              <span className="visually-hidden">: {event.title}</span>
            </button>
          </div>
        )}
        {past && (
          <div className={styles.actions}>
            <Link href={`/erstellen?vorlage=${encodeURIComponent(event.id)}`} className={styles.action} data-tone="primary">
              <RotateCcw size={15} aria-hidden="true" />
              Nochmal organisieren<span className="visually-hidden">: {event.title}</span>
            </Link>
          </div>
        )}
      </div>
      <div className={styles.footer}>
        <EventPlace event={event} />
      </div>
    </article>
  );
}
