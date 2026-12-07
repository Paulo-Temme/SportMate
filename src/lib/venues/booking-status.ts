// Zustände einer Hallenanfrage und ihre Anzeigetexte (F-33, F-35).
import type { BookingStatus } from './venue-model';

const statusLabels: Readonly<Record<BookingStatus, string>> = {
  requested: 'Angefragt – noch keine verbindliche Buchung',
  confirmed: 'Bestätigt – verbindlich gebucht',
  declined: 'Abgelehnt',
  cancelled: 'Storniert',
};

/**
 * Beschreibt den Zustand einer Anfrage. „Angefragt“ sagt ausdrücklich, dass noch nichts gebucht ist (FB-24).
 * Eingaben: gespeicherter Zustand. Rückgabe: Anzeigetext.
 * Feature: F-33
 */
export function describeBookingStatus(status: BookingStatus): string {
  return statusLabels[status];
}
