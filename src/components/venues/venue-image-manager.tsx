'use client';
// Bilder einer eigenen Halle pflegen: hochladen, löschen, Titelbild festlegen (F-61).
import { Star, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState, type ChangeEvent } from 'react';
import { useAppServices } from '@/components/app/app-services';
import { useToast } from '@/components/app/toast-provider';
import { useVenueImageQuery } from '@/hooks/use-venue-query';
import { describeActionFailure } from '@/lib/events/failure-message';
import { describeVenueImageAlt, describeVenueImageCount, findVenueImageError, venueImageLimits, type VenueImage } from '@/lib/venues/venue-images';
import type { Venue } from '@/lib/venues/venue-model';
import styles from './venue-image-manager.module.css';
import venueStyles from './venues.module.css';

const acceptedTypes = venueImageLimits.mimeTypes.join(',');

type ImageActions = { onCover: (image: VenueImage) => void; onDelete: (image: VenueImage) => void; busy: boolean };

function ImageTile({ image, index, venueName, actions }: { image: VenueImage; index: number; venueName: string; actions: ImageActions }) {
  const number = index + 1;
  return (
    <li className={styles.tile}>
      <div className={styles.thumb}>
        <Image src={image.url} alt={describeVenueImageAlt(venueName, index)} fill unoptimized sizes="160px" className={styles.image} />
      </div>
      <div className={styles.tileActions}>
        {index === 0 ? (
          <span className={styles.cover}>
            <Star size={14} aria-hidden="true" />
            Titelbild
          </span>
        ) : (
          <button type="button" className={styles.action} disabled={actions.busy} aria-label={`Bild ${number} als Titelbild festlegen`} onClick={() => actions.onCover(image)}>
            <Star size={14} aria-hidden="true" />
            Als Titelbild
          </button>
        )}
        <button type="button" className={styles.action} disabled={actions.busy} aria-label={`Bild ${number} löschen`} onClick={() => actions.onDelete(image)}>
          <Trash2 size={14} aria-hidden="true" />
          Löschen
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
    <section className={venueStyles.section} aria-labelledby="bilder-titel">
      <h2 id="bilder-titel" className={venueStyles.sectionTitle}>
        Bilder
      </h2>
      <p className={venueStyles.meta}>JPEG, PNG oder WebP, höchstens 5 MB je Bild. Das erste Bild ist das Titelbild auf der Hallenseite.</p>
      {state.status === 'error' && <p role="alert">Die Bilder konnten nicht geladen werden.</p>}
      <p className={styles.count}>{describeVenueImageCount(images.length)}</p>
      {images.length > 0 && (
        <ul className={styles.tiles} aria-label="Hochgeladene Bilder">
          {images.map((image, index) => (
            <ImageTile key={image.id} image={image} index={index} venueName={venue.name} actions={actions} />
          ))}
        </ul>
      )}
      <label className={`${venueStyles.secondary} ${venueStyles.start} ${styles.upload}`} data-disabled={busy || images.length >= venueImageLimits.maxCount}>
        Bilder hinzufügen
        <input
          type="file"
          className="visually-hidden"
          accept={acceptedTypes}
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
