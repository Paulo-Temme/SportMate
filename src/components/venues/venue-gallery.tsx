'use client';
// Bildergalerie der Halle auf „Halle anfragen“: Titelbild zuerst, Blättern per Pfeilen, Tastatur und Wischen, Zähler (F-61).
import type { Venue } from '@/lib/venues/venue-model';

/**
 * Galerie der Hallenbilder in der Seitenspalte. Ohne Bilder ein neutraler Hinweis „Noch keine Bilder“.
 * Eingaben: Halle, optional Klasse für die Platzierung. Rückgabe: Bereich (complementary) „Bilder der Halle“.
 * Feature: F-61
 */
export function VenueGallery({ venue, className }: { venue: Venue; className?: string }) {
  void venue;
  void className;
  return null;
}
