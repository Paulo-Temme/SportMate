// Was die Betreiberin von einer Anfrage sieht: nur Angaben der verantwortlichen Person, keine Konto-Kennung (F-33 AK3, F-49, NFR-7).
import type { BookingPaymentState } from '../payments/booking-payment-state';
import type { BookingRequest, OccupancyBlock, OperatorRequestView } from './venue-model';

/**
 * Erzeugt die Sicht der Betreiberin auf eine Anfrage. Felder werden einzeln übernommen, damit künftige Felder
 * nicht unbemerkt an Betreiber gehen.
 * Eingaben: gespeicherte Anfrage, optional der Zahlungsstand der Buchung (nur Zustand und Text, F-70).
 * Rückgabe: neue `OperatorRequestView` ohne `requesterId`.
 * Feature: F-33, F-70
 */
export function toOperatorRequestView(request: BookingRequest, paymentState?: BookingPaymentState | null): OperatorRequestView {
  const view: OperatorRequestView = {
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
    finalPriceCents: request.finalPriceCents,
  };
  return paymentState ? { ...view, paymentState } : view;
}

/**
 * Kurzangabe einer Anfrage für den Kalender der Betreiberin, z. B. „Lea · 10 Personen · Volleyball“ (ohne Sportart: „Lea · 10 Personen“).
 * Eingaben: Anfrage. Rückgabe: Text. Feature: F-49
 */
export function describeBlockDetail(request: Pick<BookingRequest, 'responsibleName' | 'groupSize' | 'sport'>): string {
  const people = `${request.groupSize} ${request.groupSize === 1 ? 'Person' : 'Personen'}`;
  return [request.responsibleName, people, request.sport].filter(Boolean).join(' · ');
}

/**
 * Macht aus Anfragen die Belegungsblöcke einer Sicht. Gruppen: nur bestätigte, ohne Details (NFR-7);
 * Betreiberin: angefragte und bestätigte mit Kurzangabe. Abgelehnte und stornierte fehlen immer.
 * Eingaben: Anfragen, ob die betrachtende Person die Halle betreibt. Rückgabe: Blöcke. Feature: F-49
 */
export function toOccupancyBlocks(requests: readonly BookingRequest[], isOperator: boolean): OccupancyBlock[] {
  return requests.flatMap((request): OccupancyBlock[] => {
    if (request.status === 'confirmed' || (isOperator && request.status === 'requested')) {
      const block: OccupancyBlock = { startsAt: request.startsAt, endsAt: request.endsAt, status: request.status };
      return [isOperator ? { ...block, detail: describeBlockDetail(request) } : block];
    }
    return [];
  });
}
