'use client';
// Bildergalerie der Halle auf „Halle anfragen“: Titelbild zuerst, Blättern per Pfeilen, Tastatur und Wischen, Zähler (F-61).
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useVenueImageQuery } from '@/hooks/use-venue-query';
import { describeGalleryPosition, describeVenueImageAlt, stepGalleryIndex, type VenueImage } from '@/lib/venues/venue-images';
import type { Venue } from '@/lib/venues/venue-model';
import styles from './venue-gallery.module.css';

// Mindestweg in Pixeln, ab dem eine waagerechte Bewegung als Wischen zählt.
const swipeDistance = 40;

function GallerySlides({ images, venueName }: { images: readonly VenueImage[]; venueName: string }) {
  const [rawIndex, setIndex] = useState(0);
  const swipeStart = useRef<number | null>(null);
  const total = images.length;
  // Werden Bilder gelöscht, bleibt der Index im gültigen Bereich.
  const index = Math.min(rawIndex, total - 1);
  const step = (delta: number) => setIndex(stepGalleryIndex(index, delta, total));

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') step(1);
    else if (event.key === 'ArrowLeft') step(-1);
    else return;
    event.preventDefault();
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    swipeStart.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (start === null || Math.abs(event.clientX - start) < swipeDistance) return;
    step(event.clientX < start ? 1 : -1);
  };

  const image = images[index];
  return (
    <div
      className={styles.frame}
      role="group"
      aria-roledescription="Bildergalerie"
      aria-label={`Bilder von ${venueName}`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <Image key={image.id} src={image.url} alt={describeVenueImageAlt(venueName, index)} fill unoptimized sizes="(min-width: 1024px) 320px, 100vw" className={styles.image} draggable={false} />
      {total > 1 && (
        <>
          <button type="button" className={`${styles.arrow} ${styles.previous}`} aria-label="Vorheriges Bild" onClick={() => step(-1)}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className={`${styles.arrow} ${styles.next}`} aria-label="Nächstes Bild" onClick={() => step(1)}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </>
      )}
      <p className={styles.counter} data-testid="gallery-counter" aria-live="polite">
        {describeGalleryPosition(index, total)}
      </p>
    </div>
  );
}

/**
 * Galerie der Hallenbilder in der Seitenspalte. Ohne Bilder ein neutraler Hinweis „Noch keine Bilder“.
 * Eingaben: Halle, optional Klasse für die Platzierung, `compact` für das Fenster auf der Karte (F-62).
 * Rückgabe: Bereich (complementary) „Bilder der Halle“.
 * Fehlerfälle: Ladefehler zeigt einen Hinweis statt der Bilder.
 * Feature: F-61, F-62 AK2
 */
export function VenueGallery({ venue, className, compact = false }: { venue: Venue; className?: string; compact?: boolean }) {
  const state = useVenueImageQuery((images) => images.listImages(venue.id), `bilder:${venue.id}`);
  let content;
  if (state.status === 'loading') content = <div className={styles.frame} aria-busy="true" aria-label="Bilder werden geladen" />;
  else if (state.status === 'error') content = <p className={styles.empty}>Bilder konnten nicht geladen werden.</p>;
  else if (state.value.length === 0) {
    content = (
      <div className={styles.empty}>
        <ImageOff size={22} aria-hidden="true" />
        <p>Noch keine Bilder</p>
      </div>
    );
  } else content = <GallerySlides images={state.value} venueName={venue.name} />;
  return (
    <aside className={[styles.area, compact && styles.compact, className].filter(Boolean).join(' ')} aria-label="Bilder der Halle">
      {content}
    </aside>
  );
}
