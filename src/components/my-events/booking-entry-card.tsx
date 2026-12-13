// Karte einer Hallenbuchung unter "Meine Treffen" (F-83).
import type { BookingEntry } from '@/lib/events/booking-entries';

/**
 * Zeigt eine Buchung als Karte (Stub).
 * Feature: F-83 AK5
 */
export function BookingEntryCard({ entry }: { entry: BookingEntry }) {
  return <article data-testid="booking-entry">{entry.bookingId}</article>;
}
