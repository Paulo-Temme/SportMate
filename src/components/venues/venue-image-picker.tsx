'use client';
// Abschnitt „Bilder“ beim Anlegen einer Halle: Bilder vormerken mit Vorschau, entfernen, Titelbild wählen (F-61 AK6).
import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { addPendingImages, choosePendingCover, removePendingImage, type PendingImages } from '@/lib/venues/pending-venue-images';
import { describeVenueImageCount, venueImageLimits } from '@/lib/venues/venue-images';
import { acceptedImageTypes, ImageTile, imageSectionId } from './venue-image-manager';
import styles from './venue-image-manager.module.css';
import venueStyles from './venues.module.css';

// Vorschau-Adressen in Auswahlreihenfolge; werden wieder freigegeben, sobald sich die Auswahl ändert.
function usePreviewUrls(files: readonly File[]): string[] {
  const urls = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);
  return urls;
}

/**
 * Bilder für eine neue Halle vormerken; hochgeladen wird erst nach dem Speichern der Halle.
 * Eingaben: Auswahl und Änderungsfunktion. Rückgabe: Abschnitt mit Vorschau, Dateiwahl und Meldungen.
 * Feature: F-61 AK6
 */
export function VenueImagePicker({ value, onChange }: { value: PendingImages<File>; onChange: (next: PendingImages<File>) => void }) {
  const [errors, setErrors] = useState<string[]>([]);
  const urls = usePreviewUrls(value.files);
  const full = value.files.length >= venueImageLimits.maxCount;
  const onChoose = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    const result = addPendingImages(value, files);
    setErrors(result.errors);
    onChange(result.state);
  };

  return (
    <section className={venueStyles.section} aria-labelledby={imageSectionId}>
      <h2 id={imageSectionId} className={venueStyles.sectionTitle}>
        Bilder
      </h2>
      <p className={venueStyles.meta}>JPEG, PNG oder WebP, höchstens 5 MB je Bild. Das Titelbild steht auf der Hallenseite vorn. Hochgeladen wird beim Speichern der Halle.</p>
      <p className={styles.count}>{describeVenueImageCount(value.files.length)}</p>
      {value.files.length > 0 && (
        <ul className={styles.tiles} aria-label="Ausgewählte Bilder">
          {urls.map((url, index) => (
            <ImageTile
              key={url}
              url={url}
              alt={`Vorschau ${index + 1}`}
              index={index}
              isCover={index === value.coverIndex}
              busy={false}
              removeVerb="Entfernen"
              onCover={() => onChange(choosePendingCover(value, index))}
              onRemove={() => onChange(removePendingImage(value, index))}
            />
          ))}
        </ul>
      )}
      <label className={`${venueStyles.secondary} ${venueStyles.start} ${styles.upload}`} data-disabled={full}>
        Bilder hinzufügen
        <input type="file" className="visually-hidden" accept={acceptedImageTypes} multiple disabled={full} onChange={onChoose} />
      </label>
      {errors.length > 0 && (
        <ul className={styles.errors} role="alert">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
