'use client';
// Kleines Fenster über dem Standort der geöffneten Halle in Entdecken: Name und Bilder zum Blättern (F-62).
import type { Venue } from '@/lib/venues/venue-model';
import { VenueGallery } from './venue-gallery';
import styles from './venue-map-popup.module.css';

/**
 * Fenster über der Halle auf der Karte: Name und kompakte Galerie (Titelbild zuerst); ohne Bilder „Noch keine Bilder“.
 * `data-venue-popup` sorgt dafür, dass Klicks darin die Details in der Liste nicht schließen.
 * Eingaben: Halle. Rückgabe: Bereich mit Überschrift und Galerie.
 * Feature: F-62 AK2, AK3
 */
export function VenueMapPopup({ venue }: { venue: Venue }) {
  return (
    <div className={styles.popup} data-venue-popup role="region" aria-label={`${venue.name} auf der Karte`}>
      <h3 className={styles.title}>{venue.name}</h3>
      <VenueGallery venue={venue} compact />
    </div>
  );
}
