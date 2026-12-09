'use client';
// Scroll-Story "Wählen. Finden. Mitspielen.": drei Schritte ziehen am stehenden Handy vorbei, dessen Bildschirm mitwechselt (F-31).
import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import type { EventListState } from '@/hooks/use-event-list';
import { buildDiscoverHref } from '@/lib/events/discover-link';
import { sports, type SportEvent } from '@/lib/events/event-model';
import { describeDayLabel, formatEventTime } from '@/lib/events/event-presentation';
import { sportEmoji } from '@/lib/events/sport-emoji';
import { describeFreeSpots, selectNextEvents } from '@/lib/events/upcoming-highlights';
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

type ScreenProps = { step: number; nextEvent: SportEvent | undefined; now: Date };

function SportScreen() {
  return (
    <>
      <p className={styles.screenTitle}>Entdecken</p>
      <div className={styles.chips}>
        {sports.map((sport, index) => (
          <span key={sport} className={index === 0 ? `${styles.chip} ${styles.chipActive}` : styles.chip}>
            {sportEmoji(sport)} {sport}
          </span>
        ))}
      </div>
    </>
  );
}

function MeetupScreen({ nextEvent, now }: Omit<ScreenProps, 'step'>) {
  return (
    <>
      <p className={styles.screenTitle}>Nächstes Treffen</p>
      {nextEvent ? (
        <div className={styles.card}>
          <strong>
            {sportEmoji(nextEvent.sport)} {nextEvent.title}
          </strong>
          <span className="tabular">
            {describeDayLabel(nextEvent.startsAt, now)} {formatEventTime(nextEvent.startsAt)}
          </span>
          <span>{describeFreeSpots(nextEvent)}</span>
          <span className={styles.cardAction}>Ansehen</span>
        </div>
      ) : (
        <div className={styles.card}>
          <strong>Dein nächstes Treffen</strong>
          <span>Uhrzeit, Ort und freie Plätze stehen hier.</span>
        </div>
      )}
    </>
  );
}

function JoinedScreen() {
  return (
    <>
      <p className={styles.screenTitle}>Dein Treffen</p>
      <div className={styles.card}>
        <span className={styles.joined}>✓ Du bist dabei</span>
        <span className={styles.confirmed}>Findet statt</span>
      </div>
    </>
  );
}

// Inhalt des Handy-Bildschirms zu einem Schritt; dient auch als Mini-Bildschirm der mobilen Ansicht.
function StepScreen({ step, nextEvent, now }: ScreenProps) {
  return (
    <div className={styles.screen} data-testid={`story-screen-${step}`}>
      {step === 1 && <SportScreen />}
      {step === 2 && <MeetupScreen nextEvent={nextEvent} now={now} />}
      {step === 3 && <JoinedScreen />}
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
 * Eingaben: Ladezustand der kommenden Treffen (Schritt 2 zeigt das nächste), optional fester Bezugszeitpunkt (Tests).
 * Rückgabe: `<section id="so-funktionierts">`; Schritt 1 trägt den Anker `sportarten` und verlinkt jede Sportart.
 * Feature: F-31 (AK2, AK4)
 */
export function LandingStory({ upcoming, now: fixedNow }: { upcoming: EventListState; now?: Date }) {
  const [now] = useState(() => fixedNow ?? new Date());
  const { ref, activeStep } = useScrollStory<HTMLElement>();
  const nextEvent = upcoming.status === 'ready' ? selectNextEvents(upcoming.events, now, 1)[0] : undefined;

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
                <StepScreen step={step.number} nextEvent={nextEvent} now={now} />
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
              <StepScreen key={activeStep} step={activeStep} nextEvent={nextEvent} now={now} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
