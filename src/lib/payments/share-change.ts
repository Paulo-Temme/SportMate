// Prüft, ob die Aufteilung einer Buchung gespeichert werden darf (F-66).
import type { SportEvent } from '../events/event-model';
import type { BookingRequest } from '../venues/venue-model';
import { paymentMessages } from './payment-messages';
import type { PaymentRecord } from './payment-model';

/**
 * Prüft die Voraussetzungen zum Aufteilen: Buchung bestätigt, betrachtende Person ist die anfragende, noch keine Zahlung,
 * genau ein gekoppeltes und nicht abgesagtes Treffen.
 * Eingaben: Buchung, verbuchte Zahlungen, Konto der betrachtenden Person, Treffen mit `bookingId` dieser Buchung.
 * Rückgabe: Meldung oder `null`, wenn erlaubt. Fehlerfälle: wirft nie.
 * Feature: F-66 AK10 bis AK13, AK19, AK20
 */
export function checkShareChange(input: { booking: BookingRequest; payments: readonly PaymentRecord[]; viewerId: string; linkedEvents: readonly SportEvent[] }): string | null {
  const { booking, payments, viewerId, linkedEvents } = input;
  if (booking.status !== 'confirmed') return paymentMessages.splitNotConfirmed;
  if (booking.requesterId !== viewerId) return paymentMessages.splitNotRequester;
  if (payments.some((payment) => payment.bookingId === booking.id)) return paymentMessages.splitLocked;
  const linked = linkedEvents.filter((event) => event.bookingId === booking.id);
  if (linked.length === 0) return paymentMessages.splitNoEvent;
  if (linked.length > 1) return paymentMessages.splitSeveralEvents;
  return linked[0].status === 'cancelled' ? paymentMessages.eventCancelled : null;
}

/**
 * Prüft die Voraussetzungen zum Einladen von Freunden: wie `checkShareChange`, aber ohne gekoppeltes Treffen.
 * Eingaben: Buchung, verbuchte Zahlungen, Konto der betrachtenden Person. Rückgabe: Meldung oder `null`, wenn erlaubt. Fehlerfälle: wirft nie.
 * Feature: F-73 AK3
 */
export function checkInvitationChange(input: { booking: BookingRequest; payments: readonly PaymentRecord[]; viewerId: string }): string | null {
  const { booking, payments, viewerId } = input;
  if (booking.status !== 'confirmed') return paymentMessages.splitNotConfirmed;
  if (booking.requesterId !== viewerId) return paymentMessages.splitNotRequester;
  return payments.some((payment) => payment.bookingId === booking.id) ? paymentMessages.splitLocked : null;
}
