// Kopplung eines Treffens an eine bestätigte Hallenbuchung: Auswahl, Übernahme von Ort und Zeit, Prüfung (F-50, SM-R20).
import { formatEventSchedule } from '../events/event-presentation';
import type { BookingRequest, Venue } from './venue-model';

/** Was ein Treffen aus einer Buchung übernimmt. */
export type EventLocationFromBooking = {
  bookingId: string;
  locationName: string;
  meetingPoint: string;
  latitude: number;
  longitude: number;
  startsAt: string;
  endsAt: string;
};

/** Meldungen der Kopplung. Einzige Stelle für diese Texte (auch für Datenbankcodes). */
export const bookingLinkMessages = {
  notFound: 'Diese Hallenbuchung gibt es nicht.',
  notOwn: 'Nur eigene Hallenbuchungen können verknüpft werden.',
  notConfirmed: 'Nur bestätigte Hallenbuchungen können verknüpft werden.',
  outside: 'Das Treffen muss im Zeitraum der Hallenbuchung liegen.',
} as const;

/**
 * Wählt die Buchungen, die sich an ein neues Treffen koppeln lassen: bestätigt und noch nicht begonnen.
 * Eingaben: eigene Anfragen, aktueller Zeitpunkt. Rückgabe: neue Liste, aufsteigend nach Beginn.
 * Feature: F-50
 */
export function selectLinkableBookings(bookings: readonly BookingRequest[], now: Date): BookingRequest[] {
  return bookings
    .filter((booking) => booking.status === 'confirmed' && Date.parse(booking.startsAt) > now.getTime())
    .sort((first, second) => Date.parse(first.startsAt) - Date.parse(second.startsAt));
}

/**
 * Übernimmt Ort (Hallenname, Adresse, Kartenpunkt) und Zeit einer Buchung für ein Treffen.
 * Eingaben: Buchung, zugehörige Halle. Rückgabe: Felder für das Treffen samt `bookingId`.
 * Feature: F-50
 */
export function buildEventLocationFromBooking(booking: BookingRequest, venue: Venue): EventLocationFromBooking {
  return {
    bookingId: booking.id,
    locationName: venue.name,
    meetingPoint: venue.address,
    latitude: venue.latitude,
    longitude: venue.longitude,
    startsAt: booking.startsAt,
    endsAt: booking.endsAt,
  };
}

/**
 * Prüft, ob ein Treffen an eine Buchung gekoppelt werden darf.
 * Eingaben: Zeiten des Treffens, Buchung (oder `undefined`, wenn unbekannt), Kennung der organisierenden Person.
 * Rückgabe: Meldung aus `bookingLinkMessages` oder `null`, wenn die Kopplung erlaubt ist.
 * Feature: F-50
 */
export function findBookingLinkError(times: { startsAt: string; endsAt: string }, booking: BookingRequest | undefined, userId: string): string | null {
  if (!booking) return bookingLinkMessages.notFound;
  if (booking.requesterId !== userId) return bookingLinkMessages.notOwn;
  if (booking.status !== 'confirmed') return bookingLinkMessages.notConfirmed;
  const inside = Date.parse(times.startsAt) >= Date.parse(booking.startsAt) && Date.parse(times.endsAt) <= Date.parse(booking.endsAt);
  return inside ? null : bookingLinkMessages.outside;
}

/**
 * Prüft, ob eine Kopplung noch gilt (nur bestätigte Buchungen).
 * Eingaben: Buchung oder `undefined`. Rückgabe: `true` bei bestätigter Buchung.
 * Feature: F-50
 */
export function isBookingLinkActive(booking: BookingRequest | undefined): boolean {
  return booking?.status === 'confirmed';
}

/**
 * Beschreibt eine Buchung für die Auswahl, z. B. „Halle Demo (Testdaten) · Di, 08.12., 18:00–20:00 Uhr · 2 Std.“.
 * Eingaben: Buchung. Rückgabe: Text. Fehler: `RangeError` bei ungültigem Datum.
 * Feature: F-50
 */
export function describeBookingOption(booking: BookingRequest): string {
  return `${booking.venueName} · ${formatEventSchedule(booking.startsAt, booking.endsAt)}`;
}
