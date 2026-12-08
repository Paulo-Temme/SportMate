// Übersicht im Betreiberbereich: Zahlen der Kacheln, offene Anfragen je Halle, Schild je Status (F-55).
import type { BookingStatus, OperatorRequestView } from './venue-model';

/** Zahlen der drei Kacheln oben im Betreiberbereich. */
export type OperatorOverview = { openRequests: number; bookingsThisWeek: number; venues: number };

/** Schild einer Anfrage: kurzer sichtbarer Text, ausführliche Beschreibung für Screenreader. */
export type RequestBadge = { label: string; tone: 'ok' | 'neutral' | 'danger' | 'warn'; description: string };

/** Stub (F-55). */
export function summarizeOperatorOverview(venueCount: number, requests: readonly OperatorRequestView[], now: Date): OperatorOverview {
  throw new Error(`noch nicht umgesetzt: ${venueCount} ${requests.length} ${now.toISOString()}`);
}

/** Stub (F-55). */
export function countOpenRequestsByVenue(requests: readonly OperatorRequestView[]): Map<string, number> {
  throw new Error(`noch nicht umgesetzt: ${requests.length}`);
}

/** Stub (F-55). */
export function describeRequestBadge(status: BookingStatus): RequestBadge {
  throw new Error(`noch nicht umgesetzt: ${status}`);
}
