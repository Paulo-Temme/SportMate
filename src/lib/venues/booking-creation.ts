// Erzeugt eine neue Hallenanfrage aus geprüften Eingaben, mit Richtpreis und Status „Angefragt“ (F-33, F-34).
import { calculateGuidePriceCents } from './booking-price';
import { validateBookingInput } from './booking-validation';
import { VenueError, venueAccessMessages } from './venue-error';
import type { BookingRequest, BookingRequestInput, Venue } from './venue-model';

/**
 * Prüft und erzeugt eine Anfrage. Gespeichert werden nur Name und Kontakt der verantwortlichen Person (NFR-7).
 * Eingaben: Anfrage, Halle, Kennung der anfragenden Person (leer bei Gästen), neue Kennung, aktueller Zeitpunkt.
 * Rückgabe: neue `BookingRequest` mit Status `requested`. Fehler: `VenueError` bei Gast oder ungültiger Anfrage.
 * Feature: F-33, F-34
 */
export function createBookingRequest(input: BookingRequestInput, venue: Venue, requesterId: string, id: string, now: Date): BookingRequest {
  if (requesterId.trim() === '') throw new VenueError(venueAccessMessages.authRequired);
  validateBookingInput(input, venue, now);
  return {
    id,
    venueId: venue.id,
    venueName: venue.name,
    sport: input.sport,
    startsAt: new Date(input.startsAt).toISOString(),
    endsAt: new Date(input.endsAt).toISOString(),
    groupSize: input.groupSize,
    responsibleName: input.responsibleName.trim(),
    contact: input.contact.trim(),
    guidePriceCents: calculateGuidePriceCents(venue.pricePerHourCents, input.startsAt, input.endsAt),
    status: 'requested',
    requesterId,
    decidedAt: null,
    finalPriceCents: null,
  };
}
