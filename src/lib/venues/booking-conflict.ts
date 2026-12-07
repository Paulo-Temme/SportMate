// Prüft, ob sich Zeitspannen überschneiden und ob eine bestätigte Buchung einer Bestätigung im Weg steht (F-35, NFR-6).
import type { BookingRequest } from './venue-model';

/** Zeitspanne mit Beginn und Ende als ISO-Text. */
export type TimeSpan = { startsAt: string; endsAt: string };

/**
 * Prüft die Überschneidung zweier halboffener Zeitspannen [Beginn, Ende). 18–20 und 20–22 überschneiden sich nicht.
 * Eingaben: zwei Zeitspannen. Rückgabe: `true` bei Überschneidung.
 * Feature: F-35
 */
export function doTimesOverlap(first: TimeSpan, second: TimeSpan): boolean {
  return Date.parse(first.startsAt) < Date.parse(second.endsAt) && Date.parse(second.startsAt) < Date.parse(first.endsAt);
}

/**
 * Sucht eine andere bestätigte Buchung derselben Halle, die sich mit der Anfrage überschneidet.
 * Eingaben: Anfrage, alle bekannten Anfragen. Rückgabe: erste störende Buchung oder `undefined`.
 * Feature: F-35
 */
export function findConfirmedConflict(candidate: BookingRequest, bookings: readonly BookingRequest[]): BookingRequest | undefined {
  return bookings.find(
    (other) => other.id !== candidate.id && other.venueId === candidate.venueId && other.status === 'confirmed' && doTimesOverlap(other, candidate),
  );
}
