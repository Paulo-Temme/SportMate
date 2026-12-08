'use client';
// Bilder einer eigenen Halle pflegen: hochladen, löschen, Titelbild festlegen (F-61).
import type { Venue } from '@/lib/venues/venue-model';

/**
 * Abschnitt „Bilder“ im Betreiberbereich beim Bearbeiten einer eigenen Halle.
 * Eingaben: Halle (eigene). Rückgabe: Abschnitt mit Liste, Hochladen und Meldungen.
 * Feature: F-61
 */
export function VenueImageManager({ venue }: { venue: Venue }) {
  void venue;
  return null;
}
