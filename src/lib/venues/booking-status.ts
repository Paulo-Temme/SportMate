// Zustände einer Hallenanfrage, ihre Anzeigetexte und die erlaubten Übergänge (F-33, F-35; Zustandsdiagramm in docs/architecture.md).
import { findFinalPriceError } from '../payments/final-price';
import { findConfirmedConflict } from './booking-conflict';
import { VenueError, venueAccessMessages } from './venue-error';
import type { BookingCancelReason, BookingRequest, BookingStatus, Venue } from './venue-model';

const statusLabels: Readonly<Record<BookingStatus, string>> = {
  requested: 'Angefragt – noch keine verbindliche Buchung',
  confirmed: 'Bestätigt',
  declined: 'Abgelehnt',
  cancelled: 'Storniert',
};

const venueDeletedLabel = 'Storniert – Halle wurde gelöscht';

/** Meldungen zu Entscheidung und Stornierung. Einzige Stelle für diese Texte (auch für Datenbankcodes). */
export const bookingMessages = {
  notOperator: 'Nur der Betreiber dieser Halle darf Anfragen bestätigen oder ablehnen.',
  alreadyDecided: 'Diese Anfrage wurde bereits entschieden.',
  conflict: 'In dieser Zeit ist die Halle bereits bestätigt vergeben.',
  started: 'Der Termin hat bereits begonnen.',
  notRequester: 'Nur die anfragende Person darf die Anfrage stornieren.',
  closed: 'Diese Anfrage ist bereits abgeschlossen.',
  notFound: 'Diese Anfrage gibt es nicht.',
} as const;

/**
 * Beschreibt den Zustand einer Anfrage. „Angefragt“ sagt ausdrücklich, dass noch nichts gebucht ist (FB-24).
 * Eingaben: gespeicherter Zustand, optional der Grund einer Stornierung. Rückgabe: Anzeigetext.
 * Feature: F-33, F-77
 */
export function describeBookingStatus(status: BookingStatus, cancelReason?: BookingCancelReason): string {
  return status === 'cancelled' && cancelReason === 'venue_deleted' ? venueDeletedLabel : statusLabels[status];
}

function requireOpenDecision(request: BookingRequest, venue: Pick<Venue, 'operatorId'>, actorId: string): void {
  if (actorId === '') throw new VenueError(venueAccessMessages.authRequired);
  if (venue.operatorId !== actorId) throw new VenueError(bookingMessages.notOperator);
  if (request.status !== 'requested') throw new VenueError(bookingMessages.alreadyDecided);
}

function requireValidFinalPrice(finalPriceCents: number): void {
  const message = findFinalPriceError(finalPriceCents);
  if (message !== null) throw new VenueError(message);
}

/**
 * Bestätigt eine Anfrage. Nur die Betreiberin der Halle, nur „Angefragt“, nur vor Beginn, nie überlappend mit einer
 * anderen bestätigten Buchung (NFR-6).
 * Eingaben: Anfrage, Halle, alle Anfragen der Halle, handelnde Person, aktueller Zeitpunkt, optional Endpreis in Cent.
 * Rückgabe: neue Anfrage mit Status `confirmed` und Endpreis (ohne Angabe `null`). Fehler: `VenueError` mit Meldung aus
 * `bookingMessages` oder, bei ungültigem Endpreis, aus `finalPriceMessages` (die Anfrage bleibt dann unverändert).
 * Feature: F-35, F-71
 */
export function confirmBooking(
  request: BookingRequest,
  venue: Pick<Venue, 'operatorId'>,
  bookings: readonly BookingRequest[],
  actorId: string,
  now: Date,
  finalPriceCents?: number,
): BookingRequest {
  if (finalPriceCents !== undefined) requireValidFinalPrice(finalPriceCents);
  requireOpenDecision(request, venue, actorId);
  if (Date.parse(request.startsAt) <= now.getTime()) throw new VenueError(bookingMessages.started);
  if (findConfirmedConflict(request, bookings)) throw new VenueError(bookingMessages.conflict);
  return { ...request, status: 'confirmed', decidedAt: now.toISOString(), finalPriceCents: finalPriceCents ?? null };
}

/**
 * Lehnt eine Anfrage ab.
 * Eingaben: Anfrage, Halle, handelnde Person, aktueller Zeitpunkt. Rückgabe: neue Anfrage mit Status `declined`.
 * Fehler: `VenueError` (nicht Betreiberin, bereits entschieden).
 * Feature: F-35
 */
export function declineBooking(request: BookingRequest, venue: Pick<Venue, 'operatorId'>, actorId: string, now: Date): BookingRequest {
  requireOpenDecision(request, venue, actorId);
  return { ...request, status: 'declined', decidedAt: now.toISOString() };
}

/**
 * Storniert eine angefragte oder bestätigte Buchung durch die anfragende Person vor Beginn (SM-R19, SM-R29).
 * Eingaben: Anfrage, handelnde Person, aktueller Zeitpunkt. Rückgabe: neue Anfrage mit Status `cancelled`.
 * Fehler: `VenueError` (andere Person, bereits abgeschlossen, begonnen).
 * Feature: F-35
 */
export function cancelBooking(request: BookingRequest, actorId: string, now: Date): BookingRequest {
  if (actorId === '') throw new VenueError(venueAccessMessages.authRequired);
  if (request.requesterId !== actorId) throw new VenueError(bookingMessages.notRequester);
  if (request.status === 'declined' || request.status === 'cancelled') throw new VenueError(bookingMessages.closed);
  if (Date.parse(request.startsAt) <= now.getTime()) throw new VenueError(bookingMessages.started);
  return { ...request, status: 'cancelled' };
}
