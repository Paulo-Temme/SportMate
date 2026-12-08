// Übersicht im Betreiberbereich: Zahlen der Kacheln, offene Anfragen je Halle, Schild je Status (F-55).
import { toBerlinDay } from '../events/event-search';
import { describeBookingStatus } from './booking-status';
import { addDays } from './berlin-clock';
import type { BookingStatus, OperatorRequestView } from './venue-model';

/** Zahlen der drei Kacheln oben im Betreiberbereich. */
export type OperatorOverview = { openRequests: number; bookingsThisWeek: number; venues: number };

/** Schild einer Anfrage: kurzer sichtbarer Text, ausführliche Beschreibung für Screenreader. */
export type RequestBadge = { label: string; tone: 'ok' | 'neutral' | 'danger' | 'warn'; description: string };

const badgeLabels: Readonly<Record<BookingStatus, Pick<RequestBadge, 'label' | 'tone'>>> = {
  requested: { label: 'Offen', tone: 'warn' },
  confirmed: { label: 'Bestätigt', tone: 'ok' },
  declined: { label: 'Abgelehnt', tone: 'danger' },
  cancelled: { label: 'Storniert', tone: 'neutral' },
};

/** Montag und Sonntag der Woche von `now` als Berliner Tage (YYYY-MM-DD). */
function findBerlinWeek(now: Date): { monday: string; sunday: string } {
  const today = toBerlinDay(now);
  const weekday = new Date(`${today}T12:00:00Z`).getUTCDay() || 7;
  const monday = addDays(today, 1 - weekday);
  return { monday, sunday: addDays(monday, 6) };
}

/**
 * Berechnet die Zahlen der Kacheln: offene Anfragen, bestätigte Buchungen der laufenden Woche (Mo–So, Berliner Zeit,
 * nach Beginn) und Anzahl Hallen.
 * Eingaben: Anzahl eigener Hallen, Anfragen zu eigenen Hallen, aktueller Zeitpunkt. Rückgabe: Zahlen.
 * Feature: F-55
 */
export function summarizeOperatorOverview(venueCount: number, requests: readonly OperatorRequestView[], now: Date): OperatorOverview {
  const week = findBerlinWeek(now);
  const inWeek = (request: OperatorRequestView) => {
    const day = toBerlinDay(request.startsAt);
    return day >= week.monday && day <= week.sunday;
  };
  return {
    openRequests: requests.filter((request) => request.status === 'requested').length,
    bookingsThisWeek: requests.filter((request) => request.status === 'confirmed' && inWeek(request)).length,
    venues: venueCount,
  };
}

/**
 * Zählt offene Anfragen je Halle.
 * Eingaben: Anfragen. Rückgabe: Kennung der Halle → Anzahl; Hallen ohne offene Anfrage fehlen.
 * Feature: F-55
 */
export function countOpenRequestsByVenue(requests: readonly OperatorRequestView[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const request of requests) {
    if (request.status === 'requested') counts.set(request.venueId, (counts.get(request.venueId) ?? 0) + 1);
  }
  return counts;
}

/**
 * Schild einer Anfragekarte: kurzer Text („Offen“), Farbton und der ausführliche Status aus `describeBookingStatus`.
 * Eingaben: Status. Rückgabe: Schild.
 * Feature: F-55
 */
export function describeRequestBadge(status: BookingStatus): RequestBadge {
  return { ...badgeLabels[status], description: describeBookingStatus(status) };
}
