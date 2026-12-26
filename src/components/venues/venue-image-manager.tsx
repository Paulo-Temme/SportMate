'use client';
// Bilder einer eigenen Halle pflegen: hochladen, löschen, Titelbild festlegen (F-61).
import { Star, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type ChangeEvent } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { useVenueImageQuery } from '@/hooks/use-venue-query';
import { describeActionFailure } from '@/lib/events/failure-message';
import { describeVenueImageAlt, describeVenueImageCount, findVenueImageError, venueImageLimits, type VenueImage } from '@/lib/venues/venue-images';
import type { Venue } from '@/lib/venues/venue-model';
import styles from './venue-image-manager.module.css';
import venueStyles from './venues.module.css';

/** Für die Dateiwahl erlaubte Typen. Feature: F-61 AK1 */
export const acceptedImageTypes = venueImageLimits.mimeTypes.join(',');

/** Anker des Abschnitts „Bilder“ (Ziel, wenn beim Anlegen einer Halle ein Bild scheitert, F-61 AK6). */
export const imageSectionId = 'bilder-titel';

type ImageActions = { onCover: (image: VenueImage) => void; onDelete: (image: VenueImage) => void; busy: boolean };

/** Was eine Bildkachel zeigt und anbietet; `removeVerb` unterscheidet Löschen (gespeichert) und Entfernen (nur vorgemerkt). */
export type ImageTileProps = { url: string; alt: string; index: number; isCover: boolean; busy: boolean; removeVerb: 'Löschen' | 'Entfernen'; onCover: () => void; onRemove: () => void };

/**
 * Kachel eines Hallenbilds mit „Titelbild“ bzw. „Als Titelbild“ und Löschen/Entfernen.
 * Eingaben: siehe `ImageTileProps`. Rückgabe: `<li>`. Feature: F-61 AK1, AK2, AK6
 */
export function ImageTile({ url, alt, index, isCover, busy, removeVerb, onCover, onRemove }: ImageTileProps) {
  const number = index + 1;
  return (
    <li className={styles.tile}>
      <div className={styles.thumb}>
        <Image src={url} alt={alt} fill unoptimized sizes="160px" className={styles.image} />
      </div>
      <div className={styles.tileActions}>
        {isCover ? (
          <span className={styles.cover}>
            <Star size={14} aria-hidden="true" />
            Titelbild
          </span>
        ) : (
          <button type="button" className={styles.action} disabled={busy} aria-label={`Bild ${number} als Titelbild festlegen`} onClick={onCover}>
            <Star size={14} aria-hidden="true" />
            Als Titelbild
          </button>
        )}
        <button type="button" className={styles.action} disabled={busy} aria-label={`Bild ${number} ${removeVerb.toLowerCase()}`} onClick={onRemove}>
          <Trash2 size={14} aria-hidden="true" />
          {removeVerb}
        </button>
      </div>
    </li>
  );
}

// Lädt Dateien nacheinander hoch; ungültige Dateien werden mit Dateiname gemeldet und übersprungen.
function useImageUpload(venue: Venue, count: number) {
  const { venueImages, notifyDataChanged } = useAppServices();
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const upload = async (files: readonly File[]) => {
    const found: string[] = [];
    let current = count;
    setBusy(true);
    for (const file of files) {
      const invalid = findVenueImageError(file, current);
      if (invalid) {
        found.push(`${file.name}: ${invalid}`);
        continue;
      }
      try {
        await venueImages.uploadImage(venue.id, file);
        current += 1;
      } catch (error) {
        found.push(`${file.name}: ${describeActionFailure(error)}`);
      }
    }
    setErrors(found);
    setBusy(false);
    if (current !== count) notifyDataChanged();
  };
  return { upload, errors, busy, setBusy };
}

/**
 * Abschnitt „Bilder“ im Betreiberbereich beim Bearbeiten einer eigenen Halle.
 * Eingaben: Halle (eigene; die Rechte prüft der Speicher). Rückgabe: Abschnitt mit Bildern, Dateiwahl und Meldungen.
 * Feature: F-61
 */
export function VenueImageManager({ venue }: { venue: Venue }) {
  const { venueImages, notifyDataChanged } = useAppServices();
  const showToast = useToast();
  const state = useVenueImageQuery((images) => images.listImages(venue.id), `bilder:${venue.id}`);
  const images = state.status === 'ready' ? state.value : [];
  // Die Seite lädt die Halle erst nach der Navigation; deshalb springt der Anker hier statt durch den Browser.
  useEffect(() => {
    if (window.location.hash === `#${imageSectionId}`) document.getElementById(imageSectionId)?.scrollIntoView?.();
  }, []);
  const { upload, errors, busy, setBusy } = useImageUpload(venue, images.length);

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    try {
      await action();
      notifyDataChanged();
      showToast(success);
    } catch (error) {
      showToast(describeActionFailure(error), 'error');
    } finally {
      setBusy(false);
    }
  };
  const actions: ImageActions = {
    busy,
    onCover: (image) => void run(() => venueImages.setCoverImage(venue.id, image.id), 'Titelbild festgelegt'),
    onDelete: (image) => void run(() => venueImages.deleteImage(venue.id, image.id), 'Bild gelöscht'),
  };
  const onChoose = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length > 0) void upload(files);
  };

  return (
    <section className={venueStyles.section} aria-labelledby={imageSectionId}>
      <h2 id={imageSectionId} className={venueStyles.sectionTitle}>
        Bilder
      </h2>
      <p className={venueStyles.meta}>JPEG, PNG oder WebP, höchstens 5 MB je Bild. Das erste Bild ist das Titelbild auf der Hallenseite.</p>
      {state.status === 'error' && <p role="alert">Die Bilder konnten nicht geladen werden.</p>}
      <p className={styles.count}>{describeVenueImageCount(images.length)}</p>
      {images.length > 0 && (
        <ul className={styles.tiles} aria-label="Hochgeladene Bilder">
          {images.map((image, index) => (
            <ImageTile
              key={image.id}
              url={image.url}
              alt={describeVenueImageAlt(venue.name, index)}
              index={index}
              isCover={index === 0}
              busy={actions.busy}
              removeVerb="Löschen"
              onCover={() => actions.onCover(image)}
              onRemove={() => actions.onDelete(image)}
            />
          ))}
        </ul>
      )}
      <label className={`${venueStyles.secondary} ${venueStyles.start} ${styles.upload}`} data-disabled={busy || images.length >= venueImageLimits.maxCount}>
        Bilder hinzufügen
        <input
          type="file"
          className="visually-hidden"
          accept={acceptedImageTypes}
          multiple
          disabled={busy || state.status !== 'ready' || images.length >= venueImageLimits.maxCount}
          onChange={onChoose}
        />
      </label>
      {errors.length > 0 && (
        <ul className={styles.errors} role="alert">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      <Link href={`/hallen/${encodeURIComponent(venue.id)}`} className={`${venueStyles.quiet} ${venueStyles.start}`}>
        Hallenseite ansehen
      </Link>
    </section>
  );
}
