'use client';
// Kachelraster "Alles auf einen Blick.": Sportarten mit echter Trefferzahl, Nähe, drei Schritte, Mindestzahl, eigene Sportart, Hallenbetreiber (F-31).
import { ArrowUpRight, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState, type CSSProperties, type ReactNode } from 'react';
import type { EventListState } from '@/hooks/use-event-list';
import { buildDiscoverHref } from '@/lib/events/discover-link';
import { sports, type Sport } from '@/lib/events/event-model';
import { sportEmoji } from '@/lib/events/sport-emoji';
import { countUpcomingBySport, describeMeetupCount } from '@/lib/events/upcoming-highlights';
import { useTileReveal } from './use-tile-reveal';
import styles from './landing-bento.module.css';

const steps = [
  { title: 'Sportart wählen', text: 'Filter nach Sportart, Tag und Niveau.' },
  { title: 'Treffen finden', text: 'Auf der Karte siehst du Ort, Uhrzeit und freie Plätze.' },
  { title: 'Bin dabei', text: 'Ein Tipp, und du stehst auf der Liste.' },
];

// Feste, rein dekorative Punkte der kleinen Karte (Prozent von links/oben).
const mapDots = [
  { left: 18, top: 30 },
  { left: 78, top: 22 },
  { left: 56, top: 58 },
  { left: 34, top: 78 },
];

type TileProps = { order: number; className: string; id?: string; children: ReactNode };

// Kachel mit Reihenfolge für das gestaffelte Einblenden (Verzögerung je Spalte, damit späte Kacheln nicht lange warten).
function Tile({ order, className, id, children }: TileProps) {
  return (
    <li id={id} data-tile="" className={`${styles.tile} ${className}`} style={{ '--tile-order': order % 4 } as CSSProperties}>
      {children}
    </li>
  );
}

function SportTile({ sport, order, count }: { sport: Sport; order: number; count: string }) {
  return (
    <Tile order={order} className={styles.sportTile}>
      <Link href={buildDiscoverHref(sport)} className={styles.tileLink}>
        <span className={styles.emoji} aria-hidden="true">
          {sportEmoji(sport)}
        </span>
        <div className={styles.sportText}>
          <h3 className={styles.tileTitle}>{sport}</h3>
          <span className={`${styles.tileText} tabular`}>{count}</span>
        </div>
      </Link>
    </Tile>
  );
}

function NearbyTile({ order }: { order: number }) {
  return (
    <Tile order={order} className={styles.nearbyTile}>
      <Link href={buildDiscoverHref()} className={styles.nearbyLink}>
        <div className={styles.nearbyCopy}>
          <h3 className={styles.tileTitle}>Treffen in deiner Nähe</h3>
          <span className={styles.tileText}>Auf der Karte mit Uhrzeit und freien Plätzen.</span>
        </div>
        <span className={styles.miniMap} aria-hidden="true">
          {mapDots.map((dot) => (
            <span key={`${dot.left}-${dot.top}`} className={styles.mapDot} style={{ left: `${dot.left}%`, top: `${dot.top}%` }} />
          ))}
        </span>
      </Link>
    </Tile>
  );
}

function StepsTile({ order }: { order: number }) {
  return (
    <Tile order={order} id="so-funktionierts" className={styles.stepsTile}>
      <p className={styles.eyebrow}>In 3 Schritten</p>
      <h3 className={styles.stepsTitle}>Wählen. Finden. Mitspielen.</h3>
      <ol className={styles.stepList}>
        {steps.map((step) => (
          <li key={step.title}>
            <span className={styles.stepName}>{step.title}</span> <span className={styles.stepText}>{step.text}</span>
          </li>
        ))}
      </ol>
    </Tile>
  );
}

/**
 * Kachelraster der Startseite. Sportarten zeigen die Zahl kommender Treffen, sobald sie geladen ist.
 * Eingaben: Ladezustand der kommenden Treffen, optional fester Bezugszeitpunkt (Tests).
 * Rückgabe: `<section id="sportarten">` mit Überschrift "Alles auf einen Blick." und einer Liste von Kacheln.
 * Feature: F-31 (AK2, AK3, AK4)
 */
export function LandingBento({ upcoming, now: fixedNow }: { upcoming: EventListState; now?: Date }) {
  const [now] = useState(() => fixedNow ?? new Date());
  const gridRef = useTileReveal<HTMLUListElement>();
  const counts = upcoming.status === 'ready' ? countUpcomingBySport(upcoming.events, now) : null;
  const [first, second, ...rest] = sports;
  const countText = (sport: Sport) => (counts ? describeMeetupCount(counts[sport]) : '');

  return (
    <section id="sportarten" className={styles.section} aria-labelledby="sportarten-titel">
      <p className={styles.eyebrow}>Was bringt dich in Bewegung?</p>
      <h2 id="sportarten-titel" className={styles.sectionTitle}>
        Alles auf einen Blick.
      </h2>
      <ul ref={gridRef} className={styles.grid}>
        <SportTile sport={first} order={0} count={countText(first)} />
        <SportTile sport={second} order={1} count={countText(second)} />
        <NearbyTile order={2} />
        {rest.map((sport, index) => (
          <SportTile key={sport} sport={sport} order={index + 3} count={countText(sport)} />
        ))}
        <Tile order={7} className={styles.minimumTile}>
          <h3 className={styles.tileTitle}>Mindestzahl</h3>
          <p className={styles.tileText}>Findet statt, sobald genug dabei sind.</p>
        </Tile>
        <Tile order={8} className={styles.customTile}>
          <Link href="/erstellen" className={styles.tileLink}>
            <h3 className={styles.tileTitle}>
              <Plus size={20} aria-hidden="true" className={styles.plus} />
              Eigene Sportart
            </h3>
            <span className={styles.tileText}>Fehlt deine Sportart? Trag sie beim Erstellen einfach selbst ein.</span>
          </Link>
        </Tile>
        <StepsTile order={9} />
        <Tile order={10} className={styles.operatorTile}>
          <h3 className={styles.tileTitle}>Für Hallenbetreiber</h3>
          <p className={styles.tileText}>Hallen anbieten und Anfragen von Gruppen annehmen.</p>
          <Link href="/betreiber" className={styles.operatorLink}>
            Zum Betreiberbereich
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </Tile>
      </ul>
    </section>
  );
}
