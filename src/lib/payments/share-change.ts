// Stub, F-66: prüft, ob die Aufteilung einer Buchung geändert werden darf.
import type { SportEvent } from '../events/event-model';
import type { BookingRequest } from '../venues/venue-model';
import type { PaymentRecord } from './payment-model';

/** Stub, F-66. */
export function checkShareChange(input: { booking: BookingRequest; payments: readonly PaymentRecord[]; viewerId: string; linkedEvents: readonly SportEvent[] }): string | null {
  void input;
  return null;
}
