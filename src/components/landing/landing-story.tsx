'use client';
// Scroll-Story "Wählen. Finden. Mitspielen.": drei Schritte ziehen am stehenden Handy vorbei, dessen Bildschirm mitwechselt (F-31).
import { ArrowLeft } from 'lucide-react';
import { LayoutGroup } from 'motion/react';
import Link from 'next/link';
import { useId, useMemo, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { DiscoverAreaTabs } from '@/components/discover/discover-area-tabs';
import { SearchBar } from '@/components/discover/search-bar';
import { SportChips } from '@/components/discover/sport-chips';
import { DetailAction } from '@/components/event/detail-action';
import { EventCard } from '@/components/event/event-card';
import { EventDetailSummary } from '@/components/event/event-detail';
import { MarkerPillFace } from '@/components/map/marker-pill';
import type { EventListState } from '@/hooks/use-event-list';
import { buildDiscoverHref } from '@/lib/events/discover-link';
import {
  emptyFilters,
  otherSportsFilter,
  sports,
  type EventFilters,
  type EventSport,
  type SportEvent,
  type SportFilterValue,
} from '@/lib/events/event-model';
import { formatEventTime } from '@/lib/events/event-presentation';
import { sportEmoji } from '@/lib/events/sport-emoji';
import { selectNextEvents } from '@/lib/events/upcoming-highlights';
import { findMarkerBounds } from '@/lib/map/marker-grouping';
import { placeInPreview } from '@/lib/map/preview-frame';
import pillStyles from '@/components/map/marker-pill.module.css';
import { useScrollStory } from './use-scroll-story';
import styles from './landing-story.module.css';

const storySteps = [
  { number: 1, title: 'Sport wählen', text: 'Ein Tipp auf deine Sportart, und du siehst, was in der Nähe los ist.' },
  { number: 2, title: 'Treffen finden', text: 'Ort, Uhrzeit und freie Plätze siehst du, bevor du zusagst.' },
  { number: 3, title: 'Mitspielen', text: 'Ein Tipp auf „Bin dabei“. Sobald genug zusammen sind, findet das Treffen statt.' },
];

// Rein dekorative Sport-Symbole im Hintergrund; --depth steuert die Stärke des Parallax.
const floatingSymbols = [
  { symbol: '⚽', left: '4%', top: '6%', depth: 60 },
  { symbol: '🏐', left: '88%', top: '24%', depth: 110 },
  { symbol: '🏀', left: '8%', top: '62%', depth: 90 },
  { symbol: '🏃', left: '84%', top: '82%', depth: 140 },
];

type StoryData = {
  /** Gezeigtes Treffen: das nächste, dem man beitreten kann und das danach stattfindet; sonst das nächste. */
  featured: SportEvent | undefined;
  /** Nächste Treffen der Sportart des gezeigten Treffens (Liste in Schritt 1, Marker in Schritt 2). */
  sportEvents: SportEvent[];
  sport: EventSport;
  now: Date;
};

const noop = () => {};
const subscribeNever = () => noop;

function wouldTakePlace(event: SportEvent): boolean {
  return !event.isViewerOrganizer && event.participantCount < event.capacity && event.participantCount + 1 >= event.minParticipants;
}

function buildStoryData(upcoming: EventListState, now: Date): StoryData {
  const next = upcoming.status === 'ready' ? selectNextEvents(upcoming.events, now, 50) : [];
  const featured = next.find(wouldTakePlace) ?? next[0];
  const sport = featured?.sport ?? sports[0];
  const sameSport = next.filter((event) => event.sport === sport).slice(0, 3);
  const sportEvents = featured && !sameSport.includes(featured) ? [featured, ...sameSport.slice(0, 2)] : sameSport;
  return { featured, sportEvents, sport, now };
}

// Zustand nach der eigenen Zusage: ein Platz mehr belegt, sofern man nicht ohnehin schon dabei ist.
function asJoined(event: SportEvent): SportEvent {
  if (event.isViewerParticipant) return event;
  return { ...event, isViewerParticipant: true, participantCount: event.participantCount + 1 };
}

// Kartenfläche wie die Ersatzkarte in Entdecken, mit denselben Marker-Pillen.
function MapPlane({ events, selectedId }: { events: SportEvent[]; selectedId?: string }) {
  const bounds = events.length > 0 ? findMarkerBounds(events) : null;
  return (
    <div className={styles.mapPlane}>
      {bounds &&
        events.map((event) => {
          const position = placeInPreview(event, bounds);
          return (
            <div
              key={event.id}
              className={`${styles.mapMarker} ${pillStyles.host}`}
              style={{ left: `${position.x * 100}%`, top: `${position.y * 100}%` }}
            >
              <span className={pillStyles.marker} data-state={event.id === selectedId ? 'selected' : 'default'}>
                <MarkerPillFace sport={event.sport} timeLabel={formatEventTime(event.startsAt)} />
              </span>
            </div>
          );
        })}
    </div>
  );
}

function toChipValue(sport: EventSport): SportFilterValue {
  return sports.find((fixed) => fixed === sport) ?? otherSportsFilter;
}

function DiscoverControls({ sport }: { sport: EventSport }) {
  const filters: EventFilters = { ...emptyFilters, sports: [toChipValue(sport)] };
  return (
    <div className={styles.appControls}>
      <SearchBar filters={filters} onChange={noop} onOpenFilters={noop} />
      <SportChips filters={filters} onChange={noop} />
    </div>
  );
}

function SportScreen({ sportEvents, sport, now }: StoryData) {
  return (
    <>
      <MapPlane events={sportEvents} />
      <DiscoverControls sport={sport} />
      <div className={styles.appSheet} data-height="tall">
        <span className={styles.appGrip} />
        <DiscoverAreaTabs area="treffen" onChange={noop} />
        <p className={styles.appCount}>{sportEvents.length > 0 ? `${sportEvents.length} Treffen` : 'Keine kommenden Treffen'}</p>
        {sportEvents.map((event) => (
          <EventCard key={event.id} event={event} selected={false} onSelect={noop} onJoin={noop} now={now} testId="story-event-card" />
        ))}
      </div>
    </>
  );
}

function MeetupScreen({ featured, sportEvents, sport, now }: StoryData) {
  return (
    <>
      <MapPlane events={sportEvents} selectedId={featured?.id} />
      <DiscoverControls sport={sport} />
      <div className={styles.appSheet} data-height="low">
        <span className={styles.appGrip} />
        {featured ? (
          <EventCard event={featured} selected onSelect={noop} onJoin={noop} now={now} testId="story-event-card" />
        ) : (
          <div className={styles.placeholder}>
            <strong>Dein nächstes Treffen</strong>
            <span>Uhrzeit, Ort und freie Plätze stehen hier.</span>
          </div>
        )}
      </div>
    </>
  );
}

function JoinedScreen({ featured, sportEvents, now }: StoryData) {
  return (
    <>
      <MapPlane events={sportEvents} selectedId={featured?.id} />
      <div className={styles.appSheet} data-height="full">
        <span className={styles.appGrip} />
        <p className={styles.appBack}>
          <ArrowLeft size={18} aria-hidden="true" />
          Alle Treffen
        </p>
        {featured ? (
          <EventDetailSummary
            event={asJoined(featured)}
            now={now}
            action={<DetailAction event={asJoined(featured)} now={now} busy={false} onJoin={noop} onLeave={noop} onCancel={noop} />}
          />
        ) : (
          <div className={styles.placeholder}>
            <strong>Du bist dabei</strong>
            <span>Findet statt</span>
          </div>
        )}
      </div>
    </>
  );
}

// Bildschirm eines Schritts in echter App-Breite (390 px), per CSS in den Rahmen verkleinert; nicht bedienbar.
// Eigene LayoutGroup, damit die gleitenden Reiter mehrerer Bildschirme sich nicht gegenseitig animieren.
// Erst im Browser gezeigt: die Bausteine hängen von reduzierter Bewegung und Uhrzeit ab (kein Hydration-Unterschied).
function StepScreen({ step, data }: { step: number; data: StoryData }) {
  const groupId = useId();
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  return (
    <div className={styles.screen} data-testid={`story-screen-${step}`}>
      <div className={styles.app} inert>
        {hydrated && (
          <LayoutGroup id={groupId}>
            {step === 1 && <SportScreen {...data} />}
            {step === 2 && <MeetupScreen {...data} />}
            {step === 3 && <JoinedScreen {...data} />}
          </LayoutGroup>
        )}
      </div>
    </div>
  );
}

function SportLinks() {
  return (
    <ul className={styles.sportLinks} aria-label="Sportarten">
      {sports.map((sport) => (
        <li key={sport}>
          <Link href={buildDiscoverHref(sport)} className={styles.sportLink}>
            <span aria-hidden="true">{sportEmoji(sport)}</span> {sport}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Scroll-Story der Startseite: ab 1024 px ein stehendes Handy zwischen den Schritten, mobil Schritte mit Mini-Bildschirm.
 * Eingaben: Ladezustand der kommenden Treffen (die Bildschirme zeigen echte Treffen in App-Optik), optional fester Bezugszeitpunkt (Tests).
 * Rückgabe: `<section id="so-funktionierts">`; Schritt 1 trägt den Anker `sportarten` und verlinkt jede Sportart.
 * Feature: F-31 (AK2, AK4)
 */
export function LandingStory({ upcoming, now: fixedNow }: { upcoming: EventListState; now?: Date }) {
  const [now] = useState(() => fixedNow ?? new Date());
  const { ref, activeStep } = useScrollStory<HTMLElement>();
  const data = useMemo(() => buildStoryData(upcoming, now), [upcoming, now]);

  return (
    <section ref={ref} id="so-funktionierts" className={styles.story} aria-labelledby="story-titel">
      {floatingSymbols.map((item) => (
        <span
          key={item.symbol}
          className={styles.float}
          aria-hidden="true"
          style={{ left: item.left, top: item.top, '--depth': item.depth } as CSSProperties}
        >
          {item.symbol}
        </span>
      ))}
      <p className={styles.eyebrow}>So funktioniert&apos;s</p>
      <h2 id="story-titel" className={styles.title}>
        Wählen. Finden. Mitspielen.
      </h2>
      <div className={styles.stage}>
        <ol className={styles.steps}>
          {storySteps.map((step) => (
            <li
              key={step.number}
              id={step.number === 1 ? 'sportarten' : undefined}
              data-step={step.number}
              aria-current={activeStep === step.number ? 'step' : undefined}
              className={styles.step}
            >
              <p className={styles.stepLabel}>Schritt {step.number}</p>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepText}>{step.text}</p>
              {step.number === 1 && <SportLinks />}
              <div className={styles.miniScreen} aria-hidden="true">
                <StepScreen step={step.number} data={data} />
              </div>
            </li>
          ))}
        </ol>
        <div className={styles.phoneColumn} aria-hidden="true">
          <div className={styles.phone} data-testid="story-phone" data-step={activeStep}>
            <div className={styles.progress}>
              {storySteps.map((step) => (
                <i key={step.number} className={step.number <= activeStep ? styles.progressOn : undefined} />
              ))}
            </div>
            <div className={styles.phoneScreen}>
              <StepScreen key={activeStep} step={activeStep} data={data} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
