// Was die Betreiberin von einer Anfrage sieht: nur Angaben der verantwortlichen Person, keine Konto-Kennung (F-33 AK3, NFR-7).
import type { BookingRequest, OperatorRequestView } from './venue-model';

/**
 * Erzeugt die Sicht der Betreiberin auf eine Anfrage. Felder werden einzeln übernommen, damit künftige Felder
 * nicht unbemerkt an Betreiber gehen.
 * Eingaben: gespeicherte Anfrage. Rückgabe: neue `OperatorRequestView` ohne `requesterId`.
 * Feature: F-33
 */
export function toOperatorRequestView(request: BookingRequest): OperatorRequestView {
  return {
    id: request.id,
    venueId: request.venueId,
    venueName: request.venueName,
    sport: request.sport,
    startsAt: request.startsAt,
    endsAt: request.endsAt,
    groupSize: request.groupSize,
    responsibleName: request.responsibleName,
    contact: request.contact,
    guidePriceCents: request.guidePriceCents,
    status: request.status,
    decidedAt: request.decidedAt,
  };
}
