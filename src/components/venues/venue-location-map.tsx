'use client';
// Bereich „Lage der Halle“ auf der Hallenseite: Kartenausschnitt mit Hallennadel oder Ersatzfläche (F-39, Stub).
import type { Venue } from '@/lib/venues/venue-model';

/**
 * Zeigt den Bereich „Lage der Halle“ mit nicht bedienbarem Kartenausschnitt und Adresse (Schnittstelle, noch ohne Inhalt).
 * Eingaben: die Halle. Rückgabe: Bereich (Landmark `complementary`); der Stub gibt `null` zurück.
 * Fehlerfälle: keine vorgesehen; ohne Karte (kein WebGL, kein Netz) folgt später die Ersatzfläche „Karte offline“.
 * Feature: F-39
 */
export function VenueLocationMap({ venue }: { venue: Venue }) {
  void venue;
  return null;
}
