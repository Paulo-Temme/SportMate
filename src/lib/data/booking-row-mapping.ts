// Übersetzt zwischen Zeilen aus `booking_requests` und Anfragen des Buchungspilots. Reine Funktionen (F-33, F-34).
import type { Sport } from '../events/event-model';
import type { BookingRequest, BookingRequestInput, BookingStatus } from '../venues/venue-model';

/** Zeile aus `booking_requests`, optional mit eingebettetem Hallennamen. */
export type BookingRow = {
  id: string;
  venue_id: string;
  requester_id: string;
  sport: Sport | null;
  starts_at: string;
  ends_at: string;
  group_size: number;
  responsible_name: string;
  contact: string;
  guide_price_cents: number;
  status: BookingStatus;
  decided_at: string | null;
  venue?: { name: string } | null;
};

/** Spaltenauswahl für `BookingRow` mit Hallennamen über den Fremdschlüssel. */
export const bookingRowColumns =
  'id, venue_id, requester_id, sport, starts_at, ends_at, group_size, responsible_name, contact, guide_price_cents, status, decided_at, ' +
  'venue:venues!booking_requests_venue_id_fkey(name)';

/**
 * Bildet eine Zeile auf eine Anfrage ab. Zeiten als ISO-Text in UTC.
 * Eingaben: Zeile, Hallenname als Ersatz, falls die Zeile keinen eingebetteten Namen hat. Rückgabe: neue `BookingRequest`.
 * Feature: F-33
 */
export function mapBookingRow(row: BookingRow, venueName = ''): BookingRequest {
  return {
    id: row.id,
    venueId: row.venue_id,
    venueName: row.venue?.name ?? venueName,
    sport: row.sport,
    startsAt: new Date(row.starts_at).toISOString(),
    endsAt: new Date(row.ends_at).toISOString(),
    groupSize: row.group_size,
    responsibleName: row.responsible_name,
    contact: row.contact,
    guidePriceCents: row.guide_price_cents,
    status: row.status,
    requesterId: row.requester_id,
    decidedAt: row.decided_at ? new Date(row.decided_at).toISOString() : null,
    finalPriceCents: null,
  };
}

/**
 * Baut die Parameter für `request_booking`. Name und Kontakt fehlen bewusst: die Datenbank nimmt sie aus dem Konto;
 * `p_sport` steht nur im Aufruf, wenn eine Sportart gewählt ist.
 * Eingaben: Anfrage. Rückgabe: Objekt mit `p_`-Schlüsseln, Zeiten als ISO-Text in UTC.
 * Feature: F-33, F-34
 */
export function toRequestBookingParams(input: BookingRequestInput) {
  return {
    p_venue_id: input.venueId,
    p_starts_at: new Date(input.startsAt).toISOString(),
    p_ends_at: new Date(input.endsAt).toISOString(),
    p_group_size: input.groupSize,
    p_rules_accepted: input.rulesAccepted,
    ...(input.sport === null ? {} : { p_sport: input.sport }),
  };
}
