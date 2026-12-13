// Wählt die Hallenbuchungen, die unter „Meine Treffen“ im Reiter „Ich nehme teil“ erscheinen (F-83).
import type { PaymentRecord, PaymentShare, ShareInvitation } from '../payments/payment-model';
import type { PaymentPlan } from '../payments/payment-plan';
import type { BookingRequest } from '../venues/venue-model';
import type { SportEvent } from './event-model';
import type { CardBadge } from './my-events-overview';

/** Anteile, Zahlungen und Zahlungsart einer Buchung. */
export type BookingDetails = { shares: PaymentShare[]; records: PaymentRecord[]; plan: PaymentPlan };

/** Eine Buchungskarte unter „Meine Treffen“. */
export type BookingEntry = { bookingId: string; venueName: string; startsAt: string; endsAt: string; badges: CardBadge[] };

/** Eingaben von `selectBookingEntries`. */
export type BookingEntryInput = {
  requests: readonly BookingRequest[];
  invitations: readonly ShareInvitation[];
  events: readonly SportEvent[];
  details: Readonly<Record<string, BookingDetails>>;
  viewerId: string;
  now: Date;
};

/**
 * Wählt die Buchungskarten für „Ich nehme teil“.
 * Eingaben: eigene Anfragen, Einladungen, Treffen der Liste, Zahlungsdaten je Buchung, Konto, Zeitpunkt.
 * Rückgabe: Einträge nach Beginn sortiert. Fehlerfälle: wirft nie.
 * Feature: F-83 AK1 bis AK4
 */
export function selectBookingEntries(input: BookingEntryInput): BookingEntry[] {
  void input;
  return [];
}
