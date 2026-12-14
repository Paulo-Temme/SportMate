// Anfragen und Buchungen für den Demo-Modus: bewusst leer, Buchungen entstehen nur durch echte Anfragen (F-35, F-80).
import type { BookingRequest } from './venue-model';

/**
 * Liefert die Demo-Anfragen. Es gibt keine festen Demo-Buchungen mehr, die Liste ist immer leer.
 * Eingaben: aktueller Zeitpunkt (nicht mehr benötigt, für gleiche Aufrufe beibehalten). Rückgabe: neue, leere Liste.
 * Feature: F-35, F-80
 */
export function createDemoBookings(_now: Date): BookingRequest[] {
  return [];
}
